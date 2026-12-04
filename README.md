# StoreWise

**Run sales. Track stock. Know your numbers.**

StoreWise is a web application for small businesses that need one place to record stock purchases, keep a product catalogue, record sales, and look up customer and business records. It has a browser-based interface and a separate server that stores the records in MongoDB.

This README describes what is in this repository today. It is written for business owners as well as developers who may need to install, operate, or maintain the software.

## What you can do in StoreWise

| Area | What it is for |
| --- | --- |
| Dashboard | See sales recorded today and this month, recent sales, and products at or below the low-stock threshold. |
| Purchases | Record new stock or restock an existing product, including quantity, purchase unit cost, date, and optional supplier or notes. A purchase increases stock. |
| Products | Browse the business's product catalogue and edit product details, such as the selling price. The catalogue is also where the current quantity on hand is shown. |
| Sales | Record a sale, review past sales, and open a sale's details. A recorded sale reduces the product quantities in stock and creates a receipt record. |
| Customers | Save customer contact details and review the customer's related sales and invoices. |
| Receipts | View receipts created from sales. A receipt can have a shareable public link; revoking/deleting the receipt disables that link but does not delete the sale or restore stock. |
| Invoices | Create and review invoices, track their status, and share a public invoice view. Creating an invoice alone does not reduce stock. Marking an invoice paid is record-keeping; it does not collect money through a payment provider. |
| Expenses | Record, edit, and remove day-to-day business expenses, such as transport, utilities, or staff costs. |
| Analytics | View date-range financial and stock reports when the business has active Premium access. |
| Storefront | Manage the business storefront and display its public page at a StoreWise URL. The interface describes storefront hosting as paid, but checkout and billing are not connected yet. |
| Settings | Manage business details, account details, receipt appearance, and the saved light or dark appearance preference. |

The app also includes a landing page, account registration and login, business onboarding, and a web app manifest and icons. Product photos are supplied by the business owner; StoreWise does not generate catalogue photos.

## How the main workflow works

1. Create an account and sign in.
2. Complete the business setup. Business details are used in the workspace and customer-facing documents.
3. Record a purchase to add a new product or increase the stock of an existing product.
4. Review and edit the product in the Products catalogue. Purchase cost and selling price are separate. A product may be recorded before its selling price is known, but it cannot be sold until a valid selling price is set.
5. Record a sale. StoreWise checks that there is enough stock and then reduces the on-hand quantity. A receipt record is created for the sale.
6. Use the dashboard and history pages to review activity. Record expenses separately from purchases: a purchase adds goods for resale, while an expense records another cost of running the business.

## Important rules and current limitations

- Products are added through the purchase flow, not by entering an opening quantity directly on the Products page. Editing product details does not itself change stock quantity.
- A purchase increases stock and records purchase cost separately from selling price. Restocking does not automatically change the product's selling price.
- Sales reduce stock. The current API does not yet provide a separate stock-count adjustment workflow or a completed sale cancellation, return, or refund workflow that restores stock. Do not treat receipt revocation as a sale cancellation: it only disables the receipt link.
- Purchase records and stock changes are written in a MongoDB transaction so they stay together. The MongoDB server must support transactions. MongoDB Atlas supports this; a standalone local MongoDB server may not.
- The app stores weighted-average purchase cost when enough cost history is available. For older sales without known cost, Analytics reports incomplete cost coverage rather than guessing a profit figure.
- Analytics is protected by a Premium subscription check. The API looks for an active Premium subscription record. There is no payment-provider checkout or in-app subscription purchase flow in this repository yet.
- Payment provider values in `server/.env.example` are placeholders, not a working Paystack or Flutterwave integration. Receipt and invoice limits and storefront billing are not currently enforced through a payment flow.
- Image uploads require a Cloudinary cloud name and an unsigned upload preset in the frontend environment. Other app functions can be tested without configuring photo uploads.
- The web manifest and icons are present, but this README does not claim offline operation. Install behavior depends on the browser and the deployed site's configuration.

## Technology in plain language

- **Frontend:** React 18 displays the pages in the browser. Vite runs the development server and builds the files for deployment. React Router handles page navigation, and Axios sends requests to the API.
- **Backend:** Node.js and Express receive requests, check access, and apply the application's business rules.
- **Database:** MongoDB stores accounts, business details, products, purchases, sales, expenses, invoices, receipts, and related records. Mongoose is the library used by the server to work with MongoDB.
- **Sign-in:** Passwords are hashed by the server. After a successful login, the browser sends a signed access token with protected API requests.
- **Images:** Product images are uploaded from the browser to Cloudinary when the frontend Cloudinary settings are configured. The app stores the resulting image URL with the product.

## Requirements

- Node.js **20.19 or newer**, or **22.12 or newer**. These versions satisfy the Vite version used by the frontend.
- npm, included with Node.js.
- A MongoDB database. MongoDB Atlas is suitable; any database used for purchases must support replica-set transactions.
- Optional: a Cloudinary account configured with an unsigned image-upload preset if product photo uploads are needed.

There is no package manifest at the repository root. Install and run the client and server separately.

## Run the project on your computer

Open two terminal windows in the project folder: one for the server and one for the client.

### 1. Set up the server

```bash
cd server
npm install
cp .env.example .env
```

Open `server/.env` and set at least:

```dotenv
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=7d
```

Use your own MongoDB connection string and a long, private, randomly generated `JWT_SECRET`. Keep `.env` private and do not commit it to Git. The Cloudinary server keys and payment keys shown in the example are not required for the current browser-based product image upload or an active payment flow; those payment integrations are not implemented.

Start the server:

```bash
npm run dev
```

The server listens on port `5000` by default. Check that it is responding at `http://localhost:5000/api/health`. If `MONGO_URI` is missing, the server can start but will skip connecting to the database, so database-backed features will not work.

### 2. Set up the frontend

In the second terminal:

```bash
cd client
npm install
```

Create a file named `client/.env` with valid dotenv syntax. For local use, the minimum setting is:

```dotenv
VITE_API_BASE_URL=http://localhost:5000/api
VITE_MAINTENANCE_MODE=false
```

For product photo uploads, also add the Cloudinary values:

```dotenv
VITE_CLOUDINARY_CLOUD_NAME=your_cloud_name
VITE_CLOUDINARY_UPLOAD_PRESET=your_unsigned_upload_preset
```

The current `client/.env.example` is a notes-style file rather than a valid dotenv template; use the settings above when creating `client/.env`. Do not put a Cloudinary API secret or payment secret in a `VITE_` variable, because frontend variables are visible to browser users.

Start the frontend:

```bash
npm run dev
```

Open the local address printed by Vite, normally `http://localhost:5173`.

### Stop the local app

Press `Ctrl+C` in each terminal window to stop the frontend and server.

## Useful commands

Run these commands from the relevant folder.

| Folder | Command | Purpose |
| --- | --- | --- |
| `client/` | `npm run dev` | Start the frontend development server. |
| `client/` | `npm run build` | Create an optimized frontend build in `client/dist/`. |
| `client/` | `npm run preview` | Preview a previously created frontend build. |
| `client/` | `npm run lint` | Runs ESLint, but currently errors because this repository has no ESLint configuration file. |
| `server/` | `npm run dev` | Start the API server with automatic restart during development. |
| `server/` | `npm start` | Start the API server without the development watcher. |

## Main pages and API groups

The browser pages include `/`, `/login`, `/register`, and `/onboarding`; the signed-in workspace includes `/dashboard`, `/products`, `/purchases`, `/sales`, `/customers`, `/receipts`, `/invoices`, `/expenses`, `/analytics`, `/storefront`, and `/settings`. The public receipt, invoice, and storefront views use a receipt token, invoice token, or storefront slug. Most workspace pages require the user to sign in and finish business setup.

The API is served under `/api`. Its main groups are `/auth`, `/business`, `/products`, `/purchases`, `/sales`, `/customers`, `/receipts`, `/invoices`, `/expenses`, `/analytics`, and `/storefront`. The basic health check is `/api/health`.

## Project map

```text
client/
  public/                 App icons, web manifest, and public metadata
  src/pages/              Landing, onboarding, dashboard, and business pages
  src/components/         Shared buttons, forms, layout, and reusable UI
  src/context/            Browser sign-in state
  src/services/           Frontend API connection
  src/utils/              Helpers such as image upload
  src/index.css           Shared layout, responsive styling, and themes

server/
  config/                 Database connection
  controllers/             Business rules for API requests
  middleware/              Authentication, rate limiting, and error handling
  models/                  MongoDB data definitions
  routes/                  API endpoint definitions
  utils/                   Token, analytics, and other helpers
  server.js                Express server entry point
```

## Troubleshooting

- **The frontend cannot reach the API:** Confirm that the server is running, `VITE_API_BASE_URL` ends with `/api`, and `CLIENT_URL` in `server/.env` matches the frontend address. Restart Vite after changing a `.env` file.
- **The server starts but pages show database errors:** Set a valid `MONGO_URI`. Confirm the database is reachable and that its deployment supports transactions for purchase recording.
- **A purchase fails when using a local MongoDB installation:** The database may be running as a standalone server without transaction support. Use MongoDB Atlas or a properly configured replica set.
- **Product photo uploads fail:** Configure `VITE_CLOUDINARY_CLOUD_NAME` and `VITE_CLOUDINARY_UPLOAD_PRESET` in `client/.env`, using an unsigned preset intended for browser uploads.
- **Analytics is locked:** Analytics requires an active Premium subscription record. Payment checkout and subscription activation are not connected in the current app.
- **A public receipt link no longer opens:** The receipt may have been revoked. Revoking a receipt disables its public link but leaves the underlying sale and stock record unchanged.

## Handling customer and business data

The application stores business and customer information in the configured MongoDB database. Use a private database connection string, keep environment files out of shared repositories, and restrict production database access to the server. Use HTTPS when running the app on a public network. Before changing the database or deploying a new version, make a backup using the procedures for the MongoDB service you use.
