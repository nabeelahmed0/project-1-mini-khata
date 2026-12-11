# plan.md: HOW we will build it

## Files
(What does each file do?)
- index.html: the page. Three forms (add customer, add udhaar, take payment), one message area, and the customer list. Markup and ids only, no rules, no storage. Loads logic.js and then ui.js with normal script tags.
- ui.js: the page side. Reads the forms, calls the logic functions, shows each { ok, error } result, draws a Block/Unblock button on every customer row, redraws the list, and is the only file that reads and writes localStorage.
- logic.js: the rules only. Holds createKhata and the five functions the tests call. No DOM, no localStorage, no reading the page.
- style.css: layout and colours only.
- tests.html, test-tool.js, tests.js: given files. tests.html and test-tool.js are not touched. T1 to T8 in tests.js are not touched; our own tests are appended at the bottom of tests.js.

## Data
(What do we save, and what does it look like?)
- localStorage key "miniKhata.v1" holds one JSON object:
  { "version": 1,
    "customers": [
      { "name": "Ahmed", "phone": "0300-1", "limit": 5000, "blocked": false,
        "entries": [
          { "type": "udhaar", "amount": 1500, "date": "2026-12-01" },
          { "type": "payment", "amount": 500, "date": "2026-12-02" }
        ] }
    ] }
- Every amount, limit and version is a Number, never a string, so a reloaded balance is the same number.
- The balance is never stored. It is computed from the entries every time, so it cannot drift (R3).
- The phone is stored trimmed, as typed. Comparing two phones ignores spaces and dashes (R1).
- getData() returns a deep copy of this object, so no caller can reach in and break a rule.
- createKhata(savedData) accepts this shape. Missing, corrupt, or wrong shape: start with an empty list (R7).
- savedData is the same object passed to createKhata, so a saved and reloaded khata gives identical balances.
- Each customer has a blocked flag (true or false), saved with the customer (R8). Blocking flips only that flag: name, phone, limit and entries stay, and so does the balance.

## Functions
(Which function follows which rule?)
- createKhata(savedData): loads savedData (R7) and returns { addCustomer, addUdhaar, addPayment, getBalance, getData, blockCustomer }. savedData is optional.
- addCustomer({ name, phone, limit }): R1 (name and phone not blank, limit a whole number above 0, phone not already used), R8 (a blocked phone number gets the "blocked" message instead of the duplicate message) and R6 (refusal shape).
- blockCustomer(phone, blocked): R8. Refuses an unknown phone (R6); otherwise sets the flag to true or false and returns { ok: true }. Nothing else changes.
- addUdhaar(phone, amount, date): R2 (whole rupees above 0), unknown phone refused, R4 (balance + amount must not pass the limit), R3 (entry recorded), R6.
- addPayment(phone, amount, date): R2 (whole rupees above 0), unknown phone refused, R5 (amount not more than the balance), R3 (entry recorded), R6.
- getBalance(phone): R3. Always returns a Number; 0 for an unknown phone.
- getData(): R7. Returns the deep copy that ui.js saves.
- All three add functions return { ok: true } or { ok: false, error: "clear message" }.
- Validation order inside every add function: check the input, find the customer, check the rule, and only then change data. Any failed step returns { ok: false, error } and changes nothing (R6).
- Helpers, only used inside logic.js (the tests do not call them): toWholeRupees(value), isDateText(value), normalisePhone(phone), findCustomer(phone).

## How we will test
- Open tests.html in the browser. T1 to T8 must pass unchanged.
- Add own tests T9 and up at the bottom of tests.js, one per edge case in spec.md: decimal amount refused, "abc" refused, blank name refused, limit 0 refused, phone with spaces counts as the same customer, unknown phone refused, payment exactly clearing the balance, getData then createKhata keeps the balances, corrupt savedData gives an empty khata.
- For R8: a blocked phone cannot be added again and returns the blocked message, blocking keeps the customer and the balance, blocking an unknown phone is refused, the flag survives getData then createKhata, and unblocking leaves the normal duplicate message.
- Manual checks in index.html: a refused action shows a message and leaves the list and balances unchanged (R6); refresh page keeps the data (R7); a name like <b>Ali</b> shows as plain text; double clicking the add button records one entry.
- Do not touch test-tool.js, tests.html, or tests T1 to T8.
