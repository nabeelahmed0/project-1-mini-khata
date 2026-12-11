// ui.js: the page side. Reads the forms, calls logic.js, saves with localStorage.

const STORAGE_KEY = "miniKhata.v1";

function loadSavedData() {
  try {
    const text = localStorage.getItem(STORAGE_KEY);
    return text === null ? null : JSON.parse(text);
  } catch (error) {
    // Missing, blocked or corrupt storage: start empty. logic.js checks the shape.
    return null;
  }
}

function saveData() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(khata.getData()));
  } catch (error) {
    // Storage can be blocked or full. The page still works until the next refresh.
  }
}

const khata = createKhata(loadSavedData());

function showMessage(text, isError) {
  const box = document.getElementById("message");
  box.textContent = text;
  box.className = isError ? "message error" : "message ok";
}

// Only plain digits become a Number. Anything else stays text, so logic.js
// refuses it (R2) instead of the page guessing or cleaning the input.
function readRupees(text) {
  return /^[0-9]+$/.test(text) ? Number(text) : text;
}

function addCell(row, text, className) {
  const cell = document.createElement("td");
  cell.textContent = text;
  if (className) {
    cell.className = className;
  }
  row.appendChild(cell);
}

function render() {
  const list = document.getElementById("customers");
  list.textContent = "";

  const customers = khata.getData().customers;
  if (customers.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty";
    empty.textContent = "No customers yet";
    list.appendChild(empty);
    return;
  }

  const table = document.createElement("table");
  const headRow = document.createElement("tr");
  const headings = ["Name", "Phone", "Limit", "Balance", "Status", "Action"];
  for (let i = 0; i < headings.length; i++) {
    const th = document.createElement("th");
    th.textContent = headings[i];
    headRow.appendChild(th);
  }
  table.appendChild(headRow);

  for (let i = 0; i < customers.length; i++) {
    const customer = customers[i];
    const row = document.createElement("tr");
    if (customer.blocked) {
      row.className = "blocked-row";
    }
    addCell(row, customer.name);
    addCell(row, customer.phone);
    addCell(row, "Rs " + customer.limit, "num");
    addCell(row, "Rs " + khata.getBalance(customer.phone), "num");
    addCell(row, customer.blocked ? "Blocked" : "Active", customer.blocked ? "blocked" : "active");

    const action = document.createElement("td");
    action.className = "row-action";
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = customer.blocked ? "Unblock" : "Block";
    button.addEventListener("click", function () {
      toggleBlock(customer.phone, !customer.blocked);
    });
    action.appendChild(button);
    row.appendChild(action);

    table.appendChild(row);
  }
  list.appendChild(table);
}

// Save and redraw only after a successful action (R6). Resetting the form also
// means a second click submits empty fields, so a double click records one entry.
function finish(result, form, successText) {
  if (result.ok) {
    saveData();
    form.reset();
    showMessage(successText, false);
    render();
    return;
  }
  showMessage(result.error, true);
}

// R8: block or unblock a phone number. Save and redraw only when it worked (R6).
function toggleBlock(phone, blocked) {
  const result = khata.blockCustomer(phone, blocked);
  if (!result.ok) {
    showMessage(result.error, true);
    return;
  }
  saveData();
  showMessage(blocked ? "Phone number blocked." : "Phone number unblocked.", false);
  render();
}

document.getElementById("customer-form").addEventListener("submit", function (event) {
  event.preventDefault();
  const result = khata.addCustomer({
    name: document.getElementById("customer-name").value,
    phone: document.getElementById("customer-phone").value,
    limit: readRupees(document.getElementById("customer-limit").value),
  });
  finish(result, document.getElementById("customer-form"), "Customer added.");
});

document.getElementById("udhaar-form").addEventListener("submit", function (event) {
  event.preventDefault();
  const result = khata.addUdhaar(
    document.getElementById("udhaar-phone").value,
    readRupees(document.getElementById("udhaar-amount").value),
    document.getElementById("udhaar-date").value,
  );
  finish(result, document.getElementById("udhaar-form"), "Udhaar added.");
});

document.getElementById("payment-form").addEventListener("submit", function (event) {
  event.preventDefault();
  const result = khata.addPayment(
    document.getElementById("payment-phone").value,
    readRupees(document.getElementById("payment-amount").value),
    document.getElementById("payment-date").value,
  );
  finish(result, document.getElementById("payment-form"), "Payment recorded.");
});

render();
