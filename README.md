# Cafe Wanas POS System

A modern, offline-first Point of Sale (POS) system for Cafe Wanas, built with React, TypeScript, and Firebase.

## Features

-   **Point of Sale (POS)**: Fast and efficient order taking with a touch-friendly interface.
-   **Table Management**: Visual layout of tables with status indicators (Available, Occupied, Reserved).
-   **Advanced Table Ops**: Move orders between tables and merge tables.
-   **Receipt Printing**: Direct thermal printing for Customer Receipts (80mm) and Kitchen Tickets.
-   **Admin Dashboard**: Manage Products, Categories, and Tables.
-   **User Management**: Role-based access (Admin, Cashier) with PIN authentication.
-   **Analytics**: Sales reports, top-selling items, and revenue stats.
-   **Secure**: Firebase Authentication and Firestore database.

## Tech Stack

-   **Frontend**: React 19, TypeScript, Vite
-   **State Management**: Zustand
-   **Styling**: Tailwind CSS
-   **Database**: Firebase Firestore
-   **Printing**: react-to-print

## Getting Started

### Prerequisites

-   Node.js (v18 or higher)
-   npm

### Installation

1.  Clone the repository.
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Create a `.env` file in the root directory with your Firebase credentials (see `.env.example` or ask the admin).
    ```env
    VITE_FIREBASE_API_KEY=...
    VITE_FIREBASE_AUTH_DOMAIN=...
    ...
    ```

### Development

Start the development server:

```bash
npm run dev
```

### Mobile Access (Local Network)

To use the app on your mobile device (on the same Wi-Fi):

1.  Run `npm run dev`.
2.  Look at the terminal output for the **Network** URL (e.g., `http://192.168.1.5:5173`).
3.  Open that URL in your mobile browser (Chrome/Safari).
4.  **Note**: Ensure your firewall allows Node.js to access the network.

### Build

Build for production:

```bash
npm run build
```

The output will be in the `dist` folder.

## Deployment

### Vercel / Netlify

1.  Connect your repository.
2.  Set the Framework Preset to **Vite**.
3.  Add the environment variables from your `.env` file to the project settings.
4.  Deploy.

### Firebase Hosting

1.  Install Firebase tools: `npm install -g firebase-tools`
2.  Login: `firebase login`
3.  Init: `firebase init` (Select Hosting, use `dist` as public directory, configure as single-page app).
4.  Deploy: `firebase deploy`

## Usage

-   **Login**:
    -   Default Admin PIN: `0000` (Use this for initial setup).
-   **Printing**:
    -   Ensure thermal printer is set as Default Printer in system settings.
    -   Paper size: 80mm.
    -   Margins: None/Minimum.
