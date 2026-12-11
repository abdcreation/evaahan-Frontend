# eVaahan web (React + Vite)

The web front end for the eVaahan API (`C:\Users\USER\Downloads\evaahan-backend\evaahan-backend`, NestJS + PostgreSQL).

```
browser  ->  Vite dev server :5173  --(/api proxy)-->  NestJS API :3000  ->  PostgreSQL :54330
```

## Run the whole stack (development)

First time only: in the backend folder run `npm install` and create `.env` from `.env.example` (put a long random value in `JWT_SECRET`). In this folder run `npm install`.

Then start the three pieces, each in its own terminal:

```powershell
# 1. database (local PostgreSQL, no Docker)
cd C:\Users\USER\Downloads\evaahan-backend\evaahan-backend ; npm run dev:db
# 2. API  ->  http://localhost:3000/api/health
cd C:\Users\USER\Downloads\evaahan-backend\evaahan-backend ; npm run dev
# 3. web  ->  http://localhost:5173
cd C:\Users\USER\Downloads\evaahan-app\evaahan-app\web ; npm run dev
```

Or run `.\start-all.ps1` in this folder to open all three.

Open http://localhost:5173, enter any 10-digit number starting with 6-9, and use the code shown on the page (the server returns it in test mode instead of sending an SMS).

## What is connected

| Screen | API |
|---|---|
| Sign in / register / profile | `/auth/*`, `/me` |
| Wallet | `/wallet`, `/wallet/add`, `/wallet/send` (send needs the mobile number of another eVaahan user) |
| Vehicles, documents | `/vehicles`, `/documents` |
| FASTag, challans | `/fastag`, `/challans` |
| Service (owner and garage desk) | `/service-jobs*`, `/garages` |
| Parts shop, orders (owner and seller desk) | `/orders*` (prices are always worked out by the server) |
| Roadside / SOS (owner and desk) | `/sos*` |

Data refreshes after every action and every 8 seconds, so a request made by one role shows up on the other role's desk without a reload.

Still local to the browser (no server side yet): the cart, the IRA chat, the product catalogue view, and the insurance / emergency-contact sample data.

## Try the hand-offs

Use two browser profiles (or one normal and one private window), sign in with two numbers, and under More -> Profile switch one to **Garage & Workshop** (business name *Auto Care Garage*) or **Spare Parts Dealer**. The owner books a service for "Auto Care Garage"; the garage sees it on its **Desk** tab, accepts it and sends an estimate; the owner approves and pays; the garage delivers and is paid.

## Build for production

```powershell
npm run build      # typechecks, then writes dist/
```

Serve `dist/` from any static host with a fallback to `index.html`. Point it at the API in one of two ways:

- Same domain: route `/api` on the host to the API (reverse proxy). Nothing to configure.
- Different domain: build with `VITE_API_URL=https://api.example.com/api` and set `CORS_ORIGINS=https://your-site` on the API.

Before real users, switch off the test settings on the API (`OTP_DEV_ECHO`, `DEMO_SEED`, `ALLOW_ROLE_SWITCH`, `DB_SYNCHRONIZE`; the server refuses to start in production with them on), plug in an SMS provider, and use a payment gateway for adding money.
