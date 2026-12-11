# tasks.md: small steps in order

Write 5 to 8 tasks. Each one needs its rule numbers and a check.

- [x] Task 1 (R1, R6): In logic.js, add createKhata with an empty in-memory list, plus addCustomer: trim name and phone, accept only a whole-rupee limit above 0, refuse a duplicate phone with a clear message, and return { ok: true } / { ok: false, error }. Check: open tests.html, T3 passes and the shop() helper no longer crashes.
- [x] Task 2 (R2, R3, R6): Add addUdhaar and getBalance. Refuse amounts that are not whole rupees above 0, refuse an unknown phone, and record accepted udhaar. Check: T1 and T4 pass, and getBalance("unknown") returns 0.
- [x] Task 3 (R4, R6): In addUdhaar, refuse when balance + amount is above the limit and accept exactly at the limit. Check: T5 and T6 pass and T6 leaves the balance at 5000.
- [x] Task 4 (R3, R5, R6): Add addPayment. Refuse only amounts bigger than the balance and accept an exact payoff down to 0. Check: T2, T7 and T8 pass.
- [x] Task 5 (R7): Add getData returning a deep copy, and make createKhata(savedData) load it, starting empty when the data is missing or corrupt. Check: a getData then createKhata round-trip keeps the same balances, and corrupt data gives an empty list.
- [x] Task 6 (R1, R2, R6): Append own tests T9 and up at the bottom of tests.js for the edge cases in spec.md (decimals, text, blank fields, phone spacing, unknown phone, exact payoff, nothing changes on refusal). Check: T1 to T8 still pass untouched and every new test passes.
- [x] Task 7 (R6, R7): Build index.html, ui.js and style.css: the three forms, one message area, the customer list, save only after a successful action, load on start, and show names as text. Check: a refused action shows a message and changes nothing, refresh keeps the data, and a name like <b>Ali</b> shows literally.
- [x] Task 8 (R1 to R7): Final pass: run the full test page and the manual checklist, and confirm test-tool.js, tests.html and T1 to T8 are unchanged. Check: every test passes and every manual check passes.
- [x] Task 9 (R8, R6, R7): Add a blocked flag to each customer, blockCustomer(phone, blocked), and the blocked message in addCustomer; add a Status column and a Block/Unblock button to the page. Check: the blocked phone cannot be added again and says "This phone number is blocked.", blocking keeps the customer and the balance, the flag survives a refresh, and T1 to T26 still pass.
