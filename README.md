# Zalo Mini App shop demo

A clothing shop that runs inside Zalo as a Mini App. Customers browse products, read the size guide, pick size and colour, add items to the cart and place an order. The order goes through a small Node.js server and lands in the shop's Google Sheet, where the owner confirms it with the customer.

The shop name, products and prices are sample data. Product images are SVG illustrations.

| Home | Size and colour | Cart |
| --- | --- | --- |
| ![Home](docs/screenshots/1-home.png) | ![Size picker](docs/screenshots/2-size-picker.png) | ![Cart](docs/screenshots/3-cart.png) |

## What's inside

**Mini App:** React 18 and TypeScript on `zmp-ui` and `zmp-sdk`, built with Vite. Diacritic-insensitive search ("ao thun" finds "Áo thun"), category filters, a size guide on every product, gift wrapping, a cart that merges identical lines, and phone number validation for Vietnamese numbers.

**Server:** plain Node.js with no dependencies.

- Exchanges the one-time `getPhoneNumber` token for the customer's real phone number through the Zalo Graph API. The app secret stays on the server.
- Validates every order (product, size, colour, quantity, phone, address) and recalculates the total from `catalog.json`, so a price sent by the client is never trusted.
- Writes orders to Google Sheets through an Apps Script web app protected by a shared secret. If the sheet does not accept the order, the customer is asked to retry instead of seeing a false "order received".
- 30 requests per minute per IP, 20 KB body limit, CORS allowlist, phone numbers masked in logs (`091****678`).

**Tests:** `node:test` covers order validation and pricing.

## Run it

Needs Node.js 18 or newer.

```bash
npm install
npm run dev
```

Open the URL Vite prints and switch DevTools to a phone viewport. Without a server configured, the app runs in demo mode: placing an order shows the confirmation screen and sends nothing.

```bash
npm run typecheck     # TypeScript
npm run test:server   # order validation and pricing tests
npm run build         # production build into www/
```

Running with the server, deploying a test build to Zalo, and switching the catalog to another shop are covered in the Vietnamese guide: [docs/HUONG-DAN.md](docs/HUONG-DAN.md).

## Status

Tested end to end in the browser, including orders written to a mocked Google Sheet. Not yet run inside the real Zalo app, which needs a verified Zalo Mini App owner.

## Libraries

| Library | License |
| --- | --- |
| zmp-ui, zmp-vite-plugin | ISC |
| zmp-sdk | MIT |
| react, react-dom, react-router-dom, vite, @vitejs/plugin-react | MIT |
| typescript (dev only) | Apache-2.0 |
