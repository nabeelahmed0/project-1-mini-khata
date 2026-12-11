// logic.js: the rules only. No page code, no localStorage.

// A whole-rupee amount or limit: a real Number, a whole number, above 0.
// Returns the number when it is valid, or null when it is not.
function toWholeRupees(value) {
  if (typeof value === "number" && Number.isInteger(value) && value > 0) {
    return value;
  }
  return null;
}

// The spec asks for dates that look like "2026-12-09" (YYYY-MM-DD).
function isDateText(value) {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);
}

// Phones are compared without spaces and dashes, so " 0300-1 " is "03001".
function normalisePhone(phone) {
  return String(phone).replace(/[\s-]/g, "");
}

function findCustomer(customers, phone) {
  const wanted = normalisePhone(phone);
  for (let i = 0; i < customers.length; i++) {
    if (normalisePhone(customers[i].phone) === wanted) {
      return customers[i];
    }
  }
  return null;
}

// R7: deep copies, so nobody outside this file can reach the real entries.
function copyEntries(entries) {
  const copy = [];
  for (let i = 0; i < entries.length; i++) {
    const entry = entries[i];
    copy.push({ type: entry.type, amount: entry.amount, date: entry.date });
  }
  return copy;
}

function copyCustomers(customers) {
  const copy = [];
  for (let i = 0; i < customers.length; i++) {
    const customer = customers[i];
    copy.push({
      name: customer.name,
      phone: customer.phone,
      limit: customer.limit,
      blocked: customer.blocked === true,
      entries: copyEntries(customer.entries),
    });
  }
  return copy;
}

// R7: accept only the version 1 shape, and only entries that obey the rules.
// Anything missing, corrupt or from an older shape gives an empty list.
function loadCustomers(savedData) {
  if (savedData === null || typeof savedData !== "object") {
    return [];
  }
  if (savedData.version !== 1 || !Array.isArray(savedData.customers)) {
    return [];
  }

  const loaded = [];
  for (let i = 0; i < savedData.customers.length; i++) {
    const item = savedData.customers[i];
    if (item === null || typeof item !== "object") {
      return [];
    }

    const name = typeof item.name === "string" ? item.name.trim() : "";
    const phone = typeof item.phone === "string" ? item.phone.trim() : "";
    const limit = toWholeRupees(item.limit);
    if (name === "" || phone === "" || limit === null) {
      return [];
    }

    // R1: one customer per phone number, even in saved data.
    if (findCustomer(loaded, phone) !== null) {
      return [];
    }
    if (!Array.isArray(item.entries)) {
      return [];
    }

    // Replay the entries: a saved entry that breaks R4 or R5 is corrupt data.
    const entries = [];
    let balance = 0;
    for (let j = 0; j < item.entries.length; j++) {
      const entry = item.entries[j];
      if (entry === null || typeof entry !== "object") {
        return [];
      }
      const amount = toWholeRupees(entry.amount);
      if (amount === null || !isDateText(entry.date)) {
        return [];
      }
      if (entry.type === "udhaar") {
        if (balance + amount > limit) {
          return [];
        }
        balance += amount;
      } else if (entry.type === "payment") {
        if (amount > balance) {
          return [];
        }
        balance -= amount;
      } else {
        return [];
      }
      entries.push({ type: entry.type, amount: amount, date: entry.date });
    }

    loaded.push({
      name: name,
      phone: phone,
      limit: limit,
      blocked: item.blocked === true,
      entries: entries,
    });
  }
  return loaded;
}

function createKhata(savedData) {
  // R7: load saved data once; missing or corrupt data starts an empty list.
  const customers = loadCustomers(savedData);

  function addCustomer(input) {
    const data = input || {};
    const name = typeof data.name === "string" ? data.name.trim() : "";
    const phone = typeof data.phone === "string" ? data.phone.trim() : "";
    const limit = toWholeRupees(data.limit);

    // R1: name, phone and limit are all required.
    if (name === "") {
      return { ok: false, error: "Customer name is required." };
    }
    if (phone === "") {
      return { ok: false, error: "Phone number is required." };
    }
    if (limit === null) {
      return {
        ok: false,
        error: "Udhaar limit must be a whole number of rupees above 0.",
      };
    }

    // R1: two customers cannot share a phone number.
    // R8: a blocked phone number cannot be registered again, and the message
    // must say that the number is blocked.
    const existing = findCustomer(customers, phone);
    if (existing !== null) {
      if (existing.blocked === true) {
        return { ok: false, error: "This phone number is blocked." };
      }
      return {
        ok: false,
        error: "A customer with this phone number already exists.",
      };
    }

    // R6: only after every check passes does anything change.
    customers.push({
      name: name,
      phone: phone,
      limit: limit,
      blocked: false,
      entries: [],
    });
    return { ok: true };
  }

  // R3: the balance is computed from the entries, never stored.
  function getBalance(phone) {
    const customer = findCustomer(customers, phone);
    if (customer === null) {
      return 0;
    }
    let balance = 0;
    for (let i = 0; i < customer.entries.length; i++) {
      const entry = customer.entries[i];
      if (entry.type === "udhaar") {
        balance += entry.amount;
      } else if (entry.type === "payment") {
        balance -= entry.amount;
      }
    }
    return balance;
  }

  // R2, R6: a whole-rupee amount above 0 for a customer we already know.
  function addUdhaar(phone, amount, date) {
    const rupees = toWholeRupees(amount);
    if (rupees === null) {
      return {
        ok: false,
        error: "Udhaar amount must be a whole number of rupees above 0.",
      };
    }
    if (!isDateText(date)) {
      return { ok: false, error: "Date must look like 2026-12-09." };
    }

    const customer = findCustomer(customers, phone);
    if (customer === null) {
      return { ok: false, error: "No customer with this phone number." };
    }

    // R4: exactly at the limit is allowed; one rupee more is refused.
    const balance = getBalance(customer.phone);
    if (balance + rupees > customer.limit) {
      return {
        ok: false,
        error:
          "This udhaar would take the balance above the limit of " +
          customer.limit +
          " rupees.",
      };
    }

    // R3: accepted udhaar is recorded.
    customer.entries.push({ type: "udhaar", amount: rupees, date: date });
    return { ok: true };
  }

  // R2, R5, R6: a whole-rupee amount above 0, never more than the balance.
  function addPayment(phone, amount, date) {
    const rupees = toWholeRupees(amount);
    if (rupees === null) {
      return {
        ok: false,
        error: "Payment amount must be a whole number of rupees above 0.",
      };
    }
    if (!isDateText(date)) {
      return { ok: false, error: "Date must look like 2026-12-09." };
    }

    const customer = findCustomer(customers, phone);
    if (customer === null) {
      return { ok: false, error: "No customer with this phone number." };
    }

    // R5: exactly the balance is allowed; one rupee more is refused.
    const balance = getBalance(customer.phone);
    if (rupees > balance) {
      return {
        ok: false,
        error:
          "The payment is more than the balance of " + balance + " rupees.",
      };
    }

    // R3: accepted payment is recorded.
    customer.entries.push({ type: "payment", amount: rupees, date: date });
    return { ok: true };
  }

  // R7: what ui.js saves, as a deep copy.
  function getData() {
    return { version: 1, customers: copyCustomers(customers) };
  }

  // R8, R6: block or unblock a customer's phone number, so it cannot be used
  // for a new registration. Only the flag changes: the customer, the entries
  // and the balance stay, and an unknown phone is refused.
  function blockCustomer(phone, blocked) {
    const customer = findCustomer(customers, phone);
    if (customer === null) {
      return { ok: false, error: "No customer with this phone number." };
    }
    customer.blocked = blocked === true;
    return { ok: true };
  }

  return {
    addCustomer: addCustomer,
    addUdhaar: addUdhaar,
    addPayment: addPayment,
    getBalance: getBalance,
    getData: getData,
    blockCustomer: blockCustomer,
  };
}
