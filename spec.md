# spec.md: WHAT we are building

## Goal
(What problem does this solve, and for whom?)
A small shopkeeper in Karachi writes udhaar in a paper khata and makes mistakes.
This page replaces the paper khata: it records who took udhaar, who paid, and shows
who owes how much. The rules below make a wrong entry refused instead of quietly
saved, and the data survives a page refresh. One shopkeeper, one browser, no login.

## Features
- Add a customer (name, phone, udhaar limit).
- Add udhaar for a customer (amount, date).
- Record a payment from a customer (amount, date).
- Show every customer with their current balance.
- Show a clear message whenever an action is refused.
- Block or unblock a customer's phone number, so a blocked number cannot be used to register again (R8).

## Rules
(Use the same numbers as client-brief.md.)
- R1: A customer needs a name, a phone number and an udhaar limit (whole rupees, above 0). Two customers cannot have the same phone number.
- R2: Udhaar and payment amounts are whole rupees, more than 0.
- R3: Balance = all udhaar minus all payments. Each customer has a separate balance.
- R4: New udhaar cannot take the balance above the limit. Exactly at the limit is allowed.
- R5: A payment cannot be more than the balance. Exactly equal to the balance is allowed.
- R6: If something is refused, nothing changes and the page shows a clear message.
- R7: The data is still there after refreshing the page.
- R8: If a user is blocked or blacklisted, the system must reject any new registration or login attempt that uses the same identifying details (such as phone number, email). The user should be shown a clear message stating that their access is blocked.
  In this app there is no login, so "registration" is adding a customer, and the identifying detail is the phone number. A blocked phone number cannot be added as a new customer again, and the message says the number is blocked. Blocking only stops new registration: the customer, their entries and their balance stay, and they can still pay (R3, R6).

## Edge cases
(What can go wrong? What should the app do then?)
- Name or phone is empty or only spaces: refused (R1).
- Limit is 0, negative, a decimal (5000.5) or not a number (abc): refused (R1).
- Amount is 0, negative, a decimal (250.5) or not a number (abc): refused (R2). Text is never converted or rounded into a number.
- Amount typed with commas or spaces ("5,000"): refused. No silent cleaning.
- The same phone with extra spaces or dashes (" 0300-1 ") is the same customer, never a second one (R1).
- Udhaar or payment for a phone no customer has: refused with "No customer with this phone number." (R6).
- getBalance for an unknown phone: returns 0, never NaN or undefined.
- Udhaar that would cross the limit (balance + amount > limit): refused, balance unchanged (R4, R6).
- Payment bigger than the balance: refused, balance unchanged (R5, R6).
- Payment exactly equal to the balance: accepted, the balance becomes 0 (R5).
- Payment when the balance is 0: refused (R5).
- Date missing or not in the YYYY-MM-DD shape: refused. Dates in the future are allowed; there is no rule about them. Two entries on the same date are allowed and keep the order they were added.
- A refused action adds no entry, moves no balance and saves nothing (R6).
- Saved data missing, corrupted, or from an older shape: the app starts with an empty list and does not crash (R7).
- Zero customers: the page shows an empty list and a short "No customers yet" line.
- A customer name is shown as text, never as HTML. A name with < > or quotes must not break the page.
- Clicking a save button twice must not record two entries.
- Two customers may have the same name; the phone number is what tells them apart.
- A blocked phone number used to add a customer: refused with "This phone number is blocked." (R8, R6).
- A phone that is not blocked but already has a customer: refused as a duplicate, with the duplicate message (R1, R6).
- Blocking or unblocking a phone no customer has: refused with "No customer with this phone number." and nothing changes (R6).
- Blocking never deletes a customer, an entry or a balance. A blocked customer still shows in the list, marked Blocked (R8).
- The blocked flag is saved with the customer, so it is still there after a refresh and after saving and reloading (R7).

## Not included
(What are we NOT building?)
- Login and user accounts, online payment, SMS. R8 is applied to the one registration step this app has: adding a customer.
- Editing or deleting a customer, an udhaar or a payment. A wrong entry can only be offset by a correction entry.
- Search, sorting, or a total for the whole shop. Customers show in the order they were added.
- Advance/credit balance: R5 refuses any payment bigger than what is owed.
- A per-customer history of entries on the page. Each entry keeps its date, but the page shows only the balance.
- Sync between devices or browsers; data lives in this browser's localStorage only.
- Printing, export, or any currency other than whole rupees.

## Change log
- Version 1: first version. Spec filled on 2026-12-10.
- Decisions made while filling this spec, awaiting your confirmation: phone comparison ignores spaces and dashes; an unknown phone is refused rather than created; a new customer stores as typed but trimmed; a date must be YYYY-MM-DD and is not displayed yet; corrupted saved data starts empty; same-name customers are allowed.
- Version 2 (2026-12-11): client added R8 (blocked or blacklisted users). Login still does not exist, so R8 is applied to adding a customer: a blocked phone number is refused with a clear "blocked" message, and blocking keeps the customer, the entries and the balance. spec.md, plan.md and tasks.md were updated before the code.
