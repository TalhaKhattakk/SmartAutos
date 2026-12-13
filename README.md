# SmartAutos

A web marketplace for new, used and refurbished car spare parts in Pakistan. Buyers find parts that fit their car, sellers list and fulfil orders, and administrators moderate the marketplace. Prices are in Pakistani Rupees (PKR).

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-20.19%2B-339933?logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-4-000000?logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?logo=mongodb&logoColor=white)

## Contents

- [Features](#features)
- [AI features](#ai-features)
- [Technology](#technology)
- [Architecture](#architecture)
- [Getting started](#getting-started)
- [Configuration](#configuration)
- [Demo accounts](#demo-accounts)
- [Marketplace rules](#marketplace-rules)
- [API reference](#api-reference)
- [Testing](#testing)
- [Project structure](#project-structure)
- [Security](#security)
- [Troubleshooting](#troubleshooting)
- [Limitations and roadmap](#limitations-and-roadmap)

## Features

### Buyers

- Search and filter parts by category, brand, condition, price, warranty and vehicle
- Save vehicles in **My Garage** and filter parts by the seller's declared fitment
- Compare up to four parts side by side
- Cart and checkout with cash on delivery or a sandbox online payment
- Order tracking, cancellation, delivery confirmation and reviews
- Wishlist with price-drop and back-in-stock alerts
- Request a part that is not listed and receive offers from matching sellers
- Car Problem Advisor: likely causes and matching parts for a described symptom

### Sellers

- Six-step listing form with photo upload and vehicle fitment
- Listing management: draft, edit, pause, reactivate, resubmit and delete
- Order fulfilment: confirm, dispatch and deliver
- Respond to part requests from buyers
- Dashboard showing live listings, open orders and items that need attention

### Administrators

- Approve, reject or request changes to listings
- Suspend or reactivate users and manage their roles
- Maintain vehicle models, categories, brands and fitment records
- Platform reports with date filters
- Audit log of administrative actions

One account can be both a buyer and a seller and switch between the two views.

## AI features

The AI features are **not implemented yet**. Their screens are in place: each button is labelled **"(not working yet)"**, and clicking it shows a sample layout marked **"Example only, not a real result"**.

| Planned feature | Where it appears | What works today |
| --- | --- | --- |
| Compatibility check | Product page | Seller-declared vehicle fitment |
| Used part condition analysis | Listing form, product page | Seller describes the condition |
| Smart price estimate | Listing form | Seller enters the price |
| Fake listing and fraud detection | Listing form, moderation | Administrator approval |
| Car maintenance advisor | Car Problem Advisor | Keyword-based advice (not AI) |
| Comparison summary | Compare page | Side-by-side attribute table |
| AI service monitoring | Admin console | List of planned services |

## Technology

| Layer | Tools |
| --- | --- |
| Frontend | React 18, Vite 6, Tailwind CSS 3, React Router 6, Axios, Lucide icons |
| Backend | Node.js, Express 4, Mongoose 9, Zod |
| Database | MongoDB (Atlas or a local replica set) |
| Authentication | JSON Web Tokens in HTTP-only cookies, bcrypt |
| Files and email | Multer (image uploads), Nodemailer (SMTP) |
| Testing | Node's built-in test runner |

## Architecture

```mermaid
flowchart LR
    Browser["React app<br/>(port 5173)"] -->|"/api/v1 and /uploads"| API["Express API<br/>(port 5000)"]
    API --> DB[("MongoDB")]
    API --> Files["uploads/<br/>listing photos"]
    API -.->|optional| SMTP["SMTP server"]
```

- The frontend loads one snapshot of data from `GET /api/v1/bootstrap`, limited on the server to what the signed-in user may see. It refreshes after each action and every 30 seconds while signed in.
- In development, the Vite server forwards `/api` and `/uploads` to the backend, so both appear on the same origin.
- Orders are placed inside a database transaction, so two buyers cannot buy the same last item.

## Getting started

### Requirements

- [Node.js](https://nodejs.org) 20.19 or newer, with npm
- A MongoDB Atlas cluster, or any MongoDB replica set (transactions do not work on a standalone server)

### 1. Configure the backend

From the project folder:

```bash
cd backend
cp .env.example .env
```

Skip the copy if `backend/.env` already exists. Set at least these two values in it:

- `MONGODB_URI`: your connection string, with the real database password. URL-encode characters such as `@ : / # ?` (`@` becomes `%40`).
- `JWT_SECRET`: a random string of at least 32 characters. You can generate one with:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

If you use Atlas, add your IP address under **Network Access**.

### 2. Start the backend

```bash
npm install
npm run seed
npm run dev
```

The API runs at `http://localhost:5000/api/v1`. To check it, open `http://localhost:5000/api/v1/health`.

### 3. Start the frontend

In a second terminal, from the project folder:

```bash
cd frontend
npm install
npm run dev
```

Open the address Vite prints, normally `http://localhost:5173`. If that port is busy, Vite uses another one.

### Commands

| Folder | Command | Purpose |
| --- | --- | --- |
| `backend` | `npm run dev` | Start the API and restart on code changes |
| `backend` | `npm start` | Start the API |
| `backend` | `npm run seed` | Load demo data into an empty database |
| `backend` | `npm run seed -- --reset` | **Delete the app's data** and load the demo data again |
| `backend` | `npm test` | Run the API tests |
| `frontend` | `npm run dev` | Start the development server |
| `frontend` | `npm run build` | Build for production into `frontend/dist` |
| `frontend` | `npm run preview` | Preview the production build |

## Configuration

### Backend (`backend/.env`)

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `MONGODB_URI` | Yes | | MongoDB connection string |
| `JWT_SECRET` | Yes | | Signs login sessions, at least 32 characters |
| `PORT` | No | `5000` | API port |
| `NODE_ENV` | No | | `production` enables secure cookies and hides on-screen email links |
| `CLIENT_ORIGIN` | No | `http://localhost:5173` | Frontend address used in email links |
| `NEW_LISTING_POLICY` | No | `hold` | `hold` waits for approval, `publish` goes live at once |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM` | No | | Email delivery |
| `DNS_SERVERS` | No | | Comma-separated DNS servers for this app only |

### Frontend (`frontend/.env`, optional)

| Variable | Default | Description |
| --- | --- | --- |
| `BACKEND_URL` | `http://localhost:5000` | Where the development server forwards API requests |
| `VITE_API_BASE_URL` | `/api/v1` | API address built into the app |

Never commit `.env` files, and never put secrets in `VITE_` variables, because they are visible in the browser.

## Demo accounts

Created by `npm run seed`. All use the password `Demo@1234`.

| Role | Email |
| --- | --- |
| Buyer | `buyer@smartautos.demo` |
| Seller | `seller@smartautos.demo` |
| Buyer and seller | `dual@smartautos.demo` |
| Administrator | `admin@smartautos.demo` |

In development, the login page also has one-click sign-in buttons for demo accounts. Do not seed a public deployment with these accounts.

Without SMTP settings, development mode shows the email verification and password reset links on screen.

## Marketplace rules

**Listings**

- New parts need at least 1 photo; used and refurbished parts need at least 3. Up to 8 JPG or PNG photos of 5 MB each.
- With the default policy, new listings and content changes wait for administrator approval. Changing only price, stock or fitment keeps a live listing live.
- Rejected or removed listings need approval again, even when `NEW_LISTING_POLICY=publish`.

**Orders**

```
Placed → Confirmed → Dispatched → Delivered → Completed
```

- The seller confirms, dispatches and marks delivery; the buyer confirms receipt.
- Orders can be cancelled or declined before dispatch, and the items return to stock.
- Reviews are for completed orders only.
- A cart with items from several sellers creates one order per seller.

**Part requests** stay open for 30 days.

**Online payment** is a sandbox stand-in: no card details are collected and no money moves.

## API reference

All paths start with `/api/v1`. Errors have the shape `{ "code", "message", "details" }`.

| Area | Method and path |
| --- | --- |
| Health | `GET /health` |
| Snapshot | `GET /bootstrap` |
| Authentication | `POST /auth/register`, `/auth/verify-email`, `/auth/resend-verification`, `/auth/login`, `/auth/logout`, `/auth/forgot-password`, `/auth/reset-password`, `/auth/change-password` |
| Profile | `PATCH /users/me`, `POST /users/me/seller`, `PATCH /users/me/role` |
| Garage | `POST /garage/vehicles`, `PATCH` and `DELETE /garage/vehicles/:id`, `POST /garage/vehicle-requests` |
| Notifications | `POST /notifications/:id/read`, `/notifications/read-all` |
| Listings | `GET /listings`, `GET /listings/:id`, `POST /listings`, `PATCH` and `DELETE /listings/:id`, `POST /listings/:id/{pause,reactivate,resubmit}`, `POST /listings/images` |
| Cart and payment | `PUT /cart`, `POST /payments/sessions`, `POST /payments/:id/confirm` |
| Orders and reviews | `POST /orders`, `PATCH /orders/:id/status`, `POST /reviews`, `PATCH /reviews/:id` |
| Wishlist | `POST /wishlist/toggle`, `PATCH /wishlist/:id` |
| Part requests | `POST /requests`, `POST /requests/:id/offers`, `POST /requests/:id/close` |
| Administration | `PATCH /admin/users/:id/status`, `PATCH /admin/users/:id/roles`, `POST /admin/listings/:id/moderate`, `POST /admin/vehicle-requests/:id/resolve` |
| Catalogue (admin) | `POST`, `PUT /:id` and `DELETE /:id` under `/admin/vehicle-models`, `/admin/categories`, `/admin/brands`, `/admin/fitments` |

`GET /listings` returns 20 results per page and accepts `q`, `category`, `brand`, `condition`, `minPrice`, `maxPrice`, `warranty`, `make`, `model`, `year`, `sort` (`newest`, `price_asc`, `price_desc`) and `page`.

## Testing

```bash
cd backend
npm test
```

The tests use your configured cluster but a **separate database named `smartautos_test`**, which is wiped on every run. They cover registration and verification, account lockout, access control, competing orders for the last item, payment enforcement, search results and listing approval.

## Project structure

```
smartAutos/
├── frontend/
│   └── src/
│       ├── components/    Reusable UI
│       ├── context/       Shared application state
│       ├── layouts/       Public, buyer, seller and admin layouts
│       ├── pages/         Screens, grouped by area
│       ├── routes/        Route definitions
│       ├── services/      API client
│       └── utils/         Formatting, validation, advisor rules
├── backend/
│   ├── src/
│   │   ├── config/        Environment and database
│   │   ├── models/        Mongoose schemas
│   │   ├── modules/       Routes, one file per area
│   │   ├── middleware/    Sessions, validation and errors
│   │   ├── services/      Email, notifications, alerts, matching, audit
│   │   └── jobs/          Part request expiry
│   ├── scripts/           Database seed
│   ├── seed/              Demo data
│   ├── tests/             API tests
│   └── uploads/           Listing photos
└── docs/                  Planning documents
```

## Security

- Passwords are hashed with bcrypt and never returned by the API.
- Sessions use HTTP-only, same-site cookies that expire after 8 hours. Changing or resetting a password ends other sessions.
- Five failed sign-ins lock an account for 15 minutes, and sign-in endpoints are rate limited.
- Email verification links last 24 hours; password reset links last 1 hour and work once.
- Input is validated on the server, and role checks are enforced by the API, not only the interface.
- Uploaded images are checked by their file contents, not only their names.

## Troubleshooting

| Problem | Solution |
| --- | --- |
| `querySrv ECONNREFUSED` on startup | Set `DNS_SERVERS=8.8.8.8,1.1.1.1` in `backend/.env` |
| Database authentication fails | Check the password in `MONGODB_URI` and URL-encode special characters |
| Connection times out | Add your current IP address in Atlas under **Network Access** |
| The app cannot reach the server | Start the backend, then retry |
| Demo accounts do not work | Run `npm run seed` on an empty database |

## Limitations and roadmap

**Current limitations**

- The AI features are not implemented (see [AI features](#ai-features)).
- Online payment is simulated.
- Photos are stored on the server's disk, so a hosted deployment needs persistent storage.
- No production deployment configuration is included.

**Planned next**

1. AI services for compatibility, condition, price, fraud, advice and comparison
2. A real payment gateway
3. Cloud image storage and deployment
4. Broader automated tests, including the frontend
