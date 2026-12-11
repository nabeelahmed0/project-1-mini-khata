// logic.js: the rules only. No page code, no localStorage.

// A whole-rupee amount or limit: a real Number, a whole number, above 0.
// Returns the number when it is valid, or null when it is not.
function toWholeRupees(value) {
  if (typeof value === "number" && Number.isInteger(value) && value > 0) {
    return value;
  }
  return null;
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

function createKhata(savedData) {
  // Task 1: an empty in-memory list. Loading savedData comes in Task 5 (R7).
  const customers = [];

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
    if (findCustomer(customers, phone) !== null) {
      return {
        ok: false,
        error: "A customer with this phone number already exists.",
      };
    }

    // R6: only after every check passes does anything change.
    customers.push({ name: name, phone: phone, limit: limit, entries: [] });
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

  return {
    addCustomer: addCustomer,
    addUdhaar: addUdhaar,
    getBalance: getBalance,
  };
}
