# Requirements Document

## Introduction

The Expense Tracker is a client-side web application built with HTML, CSS, and JavaScript. It allows users to record, view, and manage personal financial transactions entirely in the browser. The app provides visual spending insights via a pie chart, persists data across sessions using Local Storage, supports light and dark display themes, and warns users when individual transactions exceed a configurable spending limit.

## Glossary

- **App**: The Expense Tracker single-page web application.
- **Transaction**: A single spending record consisting of an item name, a positive numeric amount (in Indonesian Rupiah), and a category.
- **Category**: A classification tag for a transaction. Valid values are `Food`, `Transport`, and `Fun`.
- **Total Balance**: The sum of all transaction amounts currently stored.
- **Spending_Limit**: A configurable threshold amount (default: Rp 100,000) above which a single transaction is considered over-limit.
- **Chart**: The Chart.js pie chart that visualises spending totals broken down by category.
- **Local_Storage**: The browser's `localStorage` API used to persist transaction data and theme preference.
- **Sort_Order**: The user-selected ordering applied to the transaction list. Valid values are `newest`, `highest`, and `lowest`.
- **Theme**: The visual colour scheme of the App. Valid values are `light` and `dark`.
- **Transaction_List**: The scrollable UI region that displays all stored transactions.
- **Form**: The HTML form used to input a new transaction.

---

## Requirements

### Requirement 1: Add a Transaction

**User Story:** As a user, I want to add a new expense transaction, so that I can record what I have spent.

#### Acceptance Criteria

1. WHEN the user submits the Form with an item name between 1 and 100 characters, a numeric amount between 0.01 and 999,999,999.99, and a selected category, THE App SHALL create a new Transaction and append it to the stored transaction list.
2. WHEN the user submits the Form with an empty item name, THE App SHALL display an alert message identifying the item name field as invalid and SHALL NOT create a Transaction.
3. WHEN the user submits the Form with a zero, negative, or non-numeric amount, THE App SHALL display an alert message identifying the amount field as invalid and SHALL NOT create a Transaction.
4. WHEN the user submits the Form with no selected category, THE App SHALL display an alert message identifying the category field as invalid and SHALL NOT create a Transaction.
5. WHEN a Transaction is successfully created, THE App SHALL reset the Form fields to their default empty state within 300ms.
6. WHEN a Transaction is successfully created, THE App SHALL immediately reflect the new Transaction in the Transaction_List, Total Balance, and Chart without requiring a page reload.
7. IF Local_Storage is unavailable when adding a Transaction, THEN THE App SHALL display an error alert and SHALL NOT add the Transaction to the in-memory list.

---

### Requirement 2: Delete a Transaction

**User Story:** As a user, I want to delete an existing transaction, so that I can correct mistakes or remove outdated records.

#### Acceptance Criteria

1. WHEN the user clicks the delete button on a Transaction, THE App SHALL remove that Transaction from the stored transaction list within 100ms.
2. WHEN a Transaction is deleted, THE App SHALL immediately update the Transaction_List to reflect the removal.
3. WHEN a Transaction is deleted, THE App SHALL immediately recalculate and re-render the Total Balance.
4. WHEN a Transaction is deleted, THE App SHALL immediately update the Chart data and re-render without a page reload.
5. WHEN all Transactions have been deleted, THE App SHALL display an empty-state message in place of the Transaction entries in the Transaction_List.

---

### Requirement 3: Calculate and Display Total Balance

**User Story:** As a user, I want to see my total spending at a glance, so that I can understand how much I have spent overall.

#### Acceptance Criteria

1. THE App SHALL display the Total Balance as the arithmetic sum of all stored Transaction amounts, formatted as `Rp X` using Indonesian locale number formatting (period as thousands separator, no decimal places).
2. WHEN the transaction list is empty, THE App SHALL display a Total Balance of `Rp 0`.
3. WHEN a Transaction is added, THE App SHALL recalculate and re-render the Total Balance within 500ms.
4. WHEN a Transaction is deleted, THE App SHALL recalculate and re-render the Total Balance within 500ms.
5. IF a stored Transaction contains a non-numeric or missing amount, THEN THE App SHALL treat that amount as 0 when calculating the Total Balance.

---

### Requirement 4: Persist Data with Local Storage

**User Story:** As a user, I want my transactions and preferences to be saved between browser sessions, so that I do not lose my data when I close or refresh the page.

#### Acceptance Criteria

1. WHEN a Transaction is added or deleted, THE App SHALL write all current Transaction objects to Local_Storage under the key `expense_transactions` as a JSON-serialised array.
2. WHEN the App is loaded, THE App SHALL read the transaction list from Local_Storage and restore all previously stored Transactions before rendering any transaction-dependent UI elements.
3. WHEN the App is loaded and Local_Storage contains no data under the key `expense_transactions`, THE App SHALL initialise with an empty transaction list.
4. IF Local_Storage is unavailable or returns malformed data under the key `expense_transactions`, THEN THE App SHALL initialise with an empty transaction list, display no previously stored transactions, and log an error to the browser console.
5. WHEN the user changes the Theme, THE App SHALL write the selected Theme value to Local_Storage under the key `expense_theme` before applying the visual change.
6. WHEN the App is loaded and Local_Storage contains a Theme value under the key `expense_theme`, THE App SHALL apply that Theme before the first render so that no default theme flash is visible.
7. WHEN the App is loaded and Local_Storage contains no Theme value under the key `expense_theme`, THE App SHALL apply the `light` Theme as the default.

---

### Requirement 5: Display Pie Chart by Category

**User Story:** As a user, I want to see a pie chart of my spending by category, so that I can understand where my money is going.

#### Acceptance Criteria

1. THE App SHALL render a Chart.js pie chart where each Category's arc size is proportional to that Category's transaction sum relative to the total of all transactions.
2. WHEN no Transactions exist, THE App SHALL hide the Chart canvas and display an empty-state message in its place.
3. WHEN at least one Transaction exists, THE App SHALL display the Chart canvas and hide the empty-state message.
4. WHEN a Transaction is added, THE App SHALL update the Chart data and re-render the Chart without destroying and recreating the Chart instance.
5. WHEN a Transaction is deleted, THE App SHALL update the Chart data and re-render the Chart without destroying and recreating the Chart instance.
6. THE App SHALL assign a distinct, fixed colour to each Category segment regardless of category order in the chart data: `Food` uses `#fbbf24`, `Transport` uses `#60a5fa`, and `Fun` uses `#a78bfa`.

---

### Requirement 6: Dark Mode

**User Story:** As a user, I want to switch between light and dark themes, so that I can use the app comfortably in different lighting conditions.

#### Acceptance Criteria

1. THE App SHALL provide a toggle button that switches the Theme between `light` and `dark`.
2. WHEN the user toggles to the `dark` Theme, THE App SHALL apply the `[data-theme="dark"]` attribute to the `<html>` element, display a sun icon (☀️) on the toggle button, and save `dark` to Local_Storage under `expense_theme`, all within 100ms.
3. WHEN the user toggles to the `light` Theme, THE App SHALL apply the `[data-theme="light"]` attribute to the `<html>` element, display a moon icon (🌙) on the toggle button, and save `light` to Local_Storage under `expense_theme`, all within 100ms.
4. WHEN the App is loaded, THE App SHALL apply the previously saved Theme from Local_Storage before rendering any visible content so that no flash of the opposite theme is visible.
5. WHEN the App is loaded and no Theme is saved in Local_Storage, THE App SHALL apply the `light` Theme as the default.
6. WHILE the Theme is `dark`, THE App SHALL render all cards, inputs, buttons, and transaction items using the dark-theme CSS variable set.

---

### Requirement 7: Transaction Sorting

**User Story:** As a user, I want to sort my transaction list, so that I can find transactions by recency or amount.

#### Acceptance Criteria

1. THE App SHALL provide a sort control offering three Sort_Order options: `newest`, `highest`, and `lowest`, with `newest` selected by default on initial load.
2. WHEN the Sort_Order is `newest`, THE App SHALL render Transactions in descending order of their creation timestamp.
3. WHEN the Sort_Order is `highest`, THE App SHALL render Transactions in descending order of their absolute amount.
4. WHEN the Sort_Order is `lowest`, THE App SHALL render Transactions in ascending order of their absolute amount.
5. WHEN the user changes the Sort_Order, THE App SHALL re-render the Transaction_List in the new order within 100ms without modifying the stored transaction data.
6. THE App SHALL apply the current Sort_Order when rendering Transactions after any add or delete operation.
7. WHEN two Transactions share the same sort key value, THE App SHALL use creation timestamp descending as the tiebreaker.

---

### Requirement 8: Spending Limit Warning

**User Story:** As a user, I want to be warned when a single transaction exceeds the spending limit, so that I can be mindful of large expenses.

#### Acceptance Criteria

1. THE App SHALL define a Spending_Limit with a default numeric value of 100000 (Rp 100,000).
2. WHEN a Transaction's amount strictly exceeds the Spending_Limit, THE App SHALL render that transaction item with a visually distinct highlight style (orange-tinted background and border) that is visually distinguishable from non-highlighted transaction items.
3. WHEN a Transaction's amount is equal to or below the Spending_Limit, THE App SHALL render that transaction item without any over-limit highlight style, identical in appearance to a standard transaction item.
4. WHILE the Theme is `dark`, THE App SHALL render over-limit transaction items using a dark-compatible over-limit highlight (dark orange/red tint) that is visually distinguishable from the dark theme's standard transaction item background.
5. THE App SHALL apply the over-limit highlight check on initial page load, after adding a transaction, after deleting a transaction, and after a sort order change.
