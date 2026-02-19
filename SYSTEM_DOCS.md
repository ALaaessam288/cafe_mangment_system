# Wanas Cafe POS — Documentation & User Guide

Wanas Cafe is a premium Point of Sale (POS) and management system designed for cafes and restaurants. It features a modern dark-themed UI, real-time updates, and robust offline-first capabilities using a local MySQL database via Electron.

---

## 🚀 Getting Started

### Installation
The application is distributed as a Windows installer:
- **Location:** `dist-electron/Wanas Cafe Setup 0.0.0.exe`
- **Process:** Run the installer, and it will install the application to your desktop.

### Database Setup
The app requires a MySQL database. Configuration is stored in a `.env` file:
```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=wanas_cafe
```
*The app automatically initializes the schema and tables on first run.*

---

## 🛠 Features Breakdown

### 1. Cashier Dashboard
The main operational hub for daily transactions.
- **Table Management:** View all tables, their status (Available, Occupied), and current bill totals.
- **Order Panel:** Intuitive interface to select categories and products, add them to a table, and save orders.
- **Financial Transactions:** Access history of invoices, settle payments, and split/merge checks.
- **Expenses Tab:** (🆕) Quick access for cashiers to log daily expenses (purchases, utilities) directly from the floor.

### 2. Admin Dashboard
Comprehensive management suite for the cafe owner.
- **Analytics (Reports):** Real-time monitoring of:
  - **Total Revenue:** Gross earnings from paid invoices.
  - **Expenses Tracking:** Complete visibility into all outflows.
  - **Net Profit:** Automatically calculated (Revenue - Expenses).
  - **Capital Management:** Set your starting capital to track "Cash in Hand".
  - **Top Selling Items:** Identify which products are driving revenue.
- **Menu Management:** Create and edit categories and products.
- **User Management:** Manage employees and their PIN access.
- **Activity Logs (Audit):** A transparent history of all sensitive actions (Logins, Deletions, Payment modifications).

### 3. Expense Management System
Integrated across both Cashier and Admin views.
- **Categories:** predefined categories include Purchases, Salaries, Rent, Utilities, Maintenance, etc.
- **Auditing:** Every expense log records **who** added it and **when**, preventing unauthorized cash outflows.

### 4. Kitchen Display System (KDS)
- A dedicated view for the kitchen staff to see active orders in real-time as they are saved by the cashier.
- Status tracking for items (New, Preparing, Done).

---

## 🔐 Security & Roles
- **Admin:** Full access to reports, settings, user management, and sensitive deletions.
- **Cashier:** Focuses on ordering, invoicing, and basic expense logging.
- **Authentication:** PIN-based login for fast switching between staff members on a single terminal.

---

## 📁 Project Structure
- `electron/`: Main and Preload scripts for the desktop environment.
- `src/data/`: Repository layer handling SQL queries.
- `src/domain/`: TypeScript interfaces and Enums (the "source of truth" for data).
- `src/ui/`: All React components, pages, and hooks.
  - `/components`: Reusable UI elements (ExpenseManager, InvoicesList, etc).
  - `/pages`: Main view containers (AdminDashboard, CashierDashboard).
  - `/hooks`: Store management using `zustand`.

---

## 👨‍💻 Development Commands
- `npm run dev:all`: Launch Vite dev server and Electron in development mode.
- `npm run build`: Compile the React frontend.
- `npm run electron:dist`: Build the final Windows installer.
