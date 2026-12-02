# StoreWise — Run sales. Track stock. Know your numbers.

StoreWise is a small-business sales and inventory application. The normal workflow is to record a purchase, keep the product catalogue up to date, record sales that deduct stock, and issue receipts or invoices.

## Stack

- **Frontend:** React 18, Vite, Tailwind CSS, React Router, Axios, React Hook Form
- **Backend:** Node.js, Express, MongoDB/Mongoose, JWT auth
- **Product images:** uploaded by the business owner; no generated catalogue photos

## Project structure

```text
client/  React + Vite application, local brand assets and PWA metadata
server/  Express API, Mongoose models, controllers and route handlers
```

## Run locally

### Backend

```bash
cd server
npm install
cp .env.example .env  # enter your MongoDB URI and JWT secret
npm run dev
```

The server uses port 5000 by default.

### Frontend

```bash
cd client
npm install
cp .env.example .env
npm run dev
```

The Vite client uses port 5173 by default. Set `VITE_API_BASE_URL` in the client environment file if the API is not at `http://localhost:5000/api`.

### Existing checkout handoff

When applying the supplied ZIP to an existing checkout, copy its project files over the matching folders and keep your current `.env` files and `node_modules`. No dependencies were added, so an existing install can be reused. The ZIP intentionally excludes `.git`, dependencies and environment secrets. Purchase creation uses MongoDB transactions; the configured MongoDB deployment must support transactions (MongoDB Atlas replica sets do).

## Product rules implemented

- New products and stock additions are recorded as Purchases. Products remains the editable catalogue, but product edits do not change on-hand quantity.
- Purchase unit cost is separate from selling price. Products can be added before the selling price is known; they cannot be sold until priced.
- Purchases can restock zero-stock products. Restocking does not change the current selling price.
- Ordinary sales continue to deduct stock; receipts, invoices, customers, storefront, settings, authentication and onboarding remain part of the existing app.
- Weighted-average purchase cost is stored for later analytics when prior stock cost is known.

The current roadmap scorecard is supplied separately in Word and PDF formats. The roadmap groups the work into seven phases. No remote repository changes are made by the supplied ZIP.
