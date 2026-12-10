// logic.js: the rules only. No page code, no localStorage.

// A whole-rupee amount or limit: a real Number, a whole number, above 0.
function isWholeRupees(value) {
  return typeof value === "number" && Number.isInteger(value) && value > 0;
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
    const limit = data.limit;

    // R1: name, phone and limit are all required.
    if (name === "") {
      return { ok: false, error: "Customer name is required." };
    }
    if (phone === "") {
      return { ok: false, error: "Phone number is required." };
    }
    if (!isWholeRupees(limit)) {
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

  return { addCustomer: addCustomer };
}
