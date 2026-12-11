// The 8 given tests. Do not change them. Add your own at the bottom.
function shop() {
  const k = createKhata();
  accepted(
    k.addCustomer({ name: "Ahmed", phone: "0300-1", limit: 5000 }),
    "Add customer",
  );
  return k;
}

test("T1 (R3) Udhaar of 1,500 makes the balance 1,500", () => {
  const k = shop();
  accepted(k.addUdhaar("0300-1", 1500, "2026-12-01"));
  equal(k.getBalance("0300-1"), 1500, "Balance");
});
test("T2 (R3) Payment of 500 makes the balance 1,000", () => {
  const k = shop();
  k.addUdhaar("0300-1", 1500, "2026-12-01");
  accepted(k.addPayment("0300-1", 500, "2026-12-02"));
  equal(k.getBalance("0300-1"), 1000, "Balance");
});
test("T3 (R1) The same phone number twice is refused", () => {
  const k = shop();
  refused(
    k.addCustomer({ name: "Sara", phone: "0300-1", limit: 3000 }),
    "Second customer",
  );
});
test("T4 (R2) Amounts of 0 and -100 are refused", () => {
  const k = shop();
  refused(k.addUdhaar("0300-1", 0, "2026-12-01"), "Amount 0");
  refused(k.addUdhaar("0300-1", -100, "2026-12-01"), "Amount -100");
  equal(k.getBalance("0300-1"), 0, "Balance");
});
test("T5 (R4) Udhaar exactly up to the limit is accepted", () => {
  const k = shop();
  k.addUdhaar("0300-1", 4000, "2026-12-01");
  accepted(k.addUdhaar("0300-1", 1000, "2026-12-02"));
  equal(k.getBalance("0300-1"), 5000, "Balance");
});
test("T6 (R4, R6) Rs 1 above the limit is refused and the balance stays the same", () => {
  const k = shop();
  k.addUdhaar("0300-1", 5000, "2026-12-01");
  refused(k.addUdhaar("0300-1", 1, "2026-12-02"));
  equal(k.getBalance("0300-1"), 5000, "Balance");
});
test("T7 (R5) A payment bigger than the balance is refused", () => {
  const k = shop();
  k.addUdhaar("0300-1", 1000, "2026-12-01");
  refused(k.addPayment("0300-1", 1001, "2026-12-02"));
  equal(k.getBalance("0300-1"), 1000, "Balance");
});
test("T8 (R3) Two customers have separate balances", () => {
  const k = shop();
  accepted(k.addCustomer({ name: "Sara", phone: "0300-2", limit: 3000 }));
  k.addUdhaar("0300-1", 700, "2026-12-01");
  k.addUdhaar("0300-2", 200, "2026-12-01");
  equal(k.getBalance("0300-1"), 700, "Ahmed");
  equal(k.getBalance("0300-2"), 200, "Sara");
});

// MY TESTS (added for the edge cases in spec.md)
test("T9 (R2) A decimal udhaar amount is refused", () => {
  const k = shop();
  refused(k.addUdhaar("0300-1", 250.5, "2026-12-01"), "Decimal udhaar");
  equal(k.getBalance("0300-1"), 0, "Balance");
});
test("T10 (R2) Text and commas are refused, never converted", () => {
  const k = shop();
  refused(k.addUdhaar("0300-1", "abc", "2026-12-01"), "Text udhaar");
  refused(k.addUdhaar("0300-1", "5,000", "2026-12-01"), "Comma udhaar");
  refused(k.addPayment("0300-1", "abc", "2026-12-01"), "Text payment");
  equal(k.getBalance("0300-1"), 0, "Balance");
});
test("T11 (R1) A blank name is refused", () => {
  const k = shop();
  refused(
    k.addCustomer({ name: "   ", phone: "0300-3", limit: 1000 }),
    "Blank name",
  );
});
test("T12 (R1) A blank phone is refused", () => {
  const k = shop();
  refused(
    k.addCustomer({ name: "Bilal", phone: "   ", limit: 1000 }),
    "Blank phone",
  );
});
test("T13 (R1) A limit of 0, a decimal and text are refused", () => {
  const k = shop();
  refused(
    k.addCustomer({ name: "Bilal", phone: "0300-4", limit: 0 }),
    "Limit 0",
  );
  refused(
    k.addCustomer({ name: "Bilal", phone: "0300-4", limit: 5000.5 }),
    "Decimal limit",
  );
  refused(
    k.addCustomer({ name: "Bilal", phone: "0300-4", limit: "abc" }),
    "Text limit",
  );
});
test("T14 (R1) The same phone with spaces is the same customer", () => {
  const k = shop();
  refused(
    k.addCustomer({ name: "Sara", phone: " 0300-1 ", limit: 3000 }),
    "Spaced phone",
  );
});
test("T15 (R6) An unknown phone is refused with the given message", () => {
  const k = shop();
  const r = k.addUdhaar("0999", 500, "2026-12-01");
  refused(r, "Unknown phone");
  equal(r.error, "No customer with this phone number.", "Message");
});
test("T16 (R5) A payment exactly equal to the balance is accepted", () => {
  const k = shop();
  k.addUdhaar("0300-1", 1500, "2026-12-01");
  accepted(k.addPayment("0300-1", 1500, "2026-12-02"));
  equal(k.getBalance("0300-1"), 0, "Balance");
});
test("T17 (R5) A payment when the balance is 0 is refused", () => {
  const k = shop();
  refused(k.addPayment("0300-1", 100, "2026-12-01"), "Payment at 0");
  equal(k.getBalance("0300-1"), 0, "Balance");
});
test("T18 (R3) getBalance for an unknown phone is the number 0", () => {
  const k = shop();
  equal(k.getBalance("0999"), 0, "Unknown balance");
});
test("T19 (R7) getData then createKhata keeps the same balances", () => {
  const k = shop();
  k.addUdhaar("0300-1", 1500, "2026-12-01");
  k.addPayment("0300-1", 500, "2026-12-02");
  const saved = JSON.parse(JSON.stringify(k.getData()));
  const again = createKhata(saved);
  equal(again.getBalance("0300-1"), 1000, "Reloaded balance");
});
test("T20 (R7) Corrupt saved data gives an empty khata", () => {
  const empty = JSON.stringify({ version: 1, customers: [] });
  equal(JSON.stringify(createKhata("nonsense").getData()), empty, "Text");
  equal(
    JSON.stringify(
      createKhata({ version: 1, customers: [{ name: "Ali" }] }).getData(),
    ),
    empty,
    "Bad customer",
  );
});
test("T21 (R6) A refused udhaar adds no entry and moves no balance", () => {
  const k = shop();
  k.addUdhaar("0300-1", 4000, "2026-12-01");
  refused(k.addUdhaar("0300-1", 1001, "2026-12-02"), "Over limit");
  equal(k.getBalance("0300-1"), 4000, "Balance");
  equal(k.getData().customers[0].entries.length, 1, "Entries");
});
test("T22 (R7) A date not in YYYY-MM-DD is refused", () => {
  const k = shop();
  refused(k.addUdhaar("0300-1", 500, "12-01-2026"), "Wrong date shape");
  refused(k.addUdhaar("0300-1", 500, ""), "Empty date");
  refused(k.addUdhaar("0300-1", 500), "No date");
  refused(k.addPayment("0300-1", 100, "2026/12/01"), "Slash date");
  equal(k.getBalance("0300-1"), 0, "Balance");
});
test("T23 (R7) Two entries on the same date keep their order", () => {
  const k = shop();
  k.addUdhaar("0300-1", 100, "2026-12-01");
  k.addUdhaar("0300-1", 200, "2026-12-01");
  const entries = k.getData().customers[0].entries;
  equal(entries.length, 2, "Entry count");
  equal(entries[0].amount, 100, "First entry");
  equal(entries[1].amount, 200, "Second entry");
});
test("T24 (R1, R6) A duplicate customer changes nothing", () => {
  const k = shop();
  refused(
    k.addCustomer({ name: "Sara", phone: "0300-1", limit: 3000 }),
    "Duplicate",
  );
  equal(k.getData().customers.length, 1, "Customer count");
});
test("T25 (R7) getData returns a deep copy", () => {
  const k = shop();
  k.addUdhaar("0300-1", 1500, "2026-12-01");
  const d = k.getData();
  d.customers[0].entries[0].amount = 1;
  equal(k.getBalance("0300-1"), 1500, "Balance after tampering");
});
test("T26 (R7) Saved data with a bad date is treated as corrupt", () => {
  const bad = createKhata({
    version: 1,
    customers: [
      {
        name: "Ali",
        phone: "0300-9",
        limit: 100,
        entries: [{ type: "udhaar", amount: 10, date: "01-12-2026" }],
      },
    ],
  });
  equal(bad.getData().customers.length, 0, "Customers");
});

// MY TESTS (added for R8: a blocked phone number cannot register again)
test("T27 (R8, R6) A blocked phone cannot be added again and says it is blocked", () => {
  const k = shop();
  accepted(k.blockCustomer("0300-1", true), "Block");
  const r = k.addCustomer({ name: "Imran", phone: "0300-1", limit: 2000 });
  refused(r, "Blocked registration");
  equal(r.error, "This phone number is blocked.", "Message");
  equal(k.getData().customers.length, 1, "Customer count");
});
test("T28 (R8, R6) Blocking keeps the customer, the entries and the balance", () => {
  const k = shop();
  k.addUdhaar("0300-1", 1500, "2026-12-01");
  accepted(k.blockCustomer("0300-1", true), "Block");
  equal(k.getData().customers[0].blocked, true, "Blocked flag");
  equal(k.getBalance("0300-1"), 1500, "Balance");
  equal(k.getData().customers[0].entries.length, 1, "Entries");
  refused(k.blockCustomer("0999", true), "Unknown phone");
  equal(k.getData().customers.length, 1, "Customer count");
});
test("T29 (R8, R7) The blocked flag survives saving and reloading", () => {
  const k = shop();
  k.blockCustomer("0300-1", true);
  const again = createKhata(JSON.parse(JSON.stringify(k.getData())));
  const r = again.addCustomer({ name: "Imran", phone: "0300-1", limit: 2000 });
  refused(r, "Blocked after reload");
  equal(r.error, "This phone number is blocked.", "Message");
});
test("T30 (R8, R6) After unblocking, the phone gives the normal duplicate message", () => {
  const k = shop();
  k.blockCustomer("0300-1", true);
  accepted(k.blockCustomer("0300-1", false), "Unblock");
  const r = k.addCustomer({ name: "Imran", phone: "0300-1", limit: 2000 });
  refused(r, "Duplicate after unblock");
  equal(r.error, "A customer with this phone number already exists.", "Message");
});

