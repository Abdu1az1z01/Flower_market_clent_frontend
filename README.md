# Flower Market · Client frontend (Customer + Seller)

Hi-fi UI/UX of the **customer and seller (florist) web app** for the Flower Shop Marketplace, built from the SAD v1.0.
Plain HTML, CSS and JavaScript. No build step.

## Run it

Open `index.html` in a browser. If your browser blocks local files, serve the folder:

```bash
python3 -m http.server 8080   # then open http://localhost:8080
```

To publish it, turn on **GitHub Pages** (Settings → Pages → Deploy from a branch → `main` / root).

Data is a built-in mock API stored in your browser (localStorage), so every screen works without the Go backend.
"Reset demo data" (on the profile page or in the store) restores the starting data.

## Demo accounts (one account per role)

| Role | Email | Password | Where |
|---|---|---|---|
| Customer | anna@example.com | Flowers123 | client site, mobile |
| Seller (florist) | irina@bloom.example | Flowers123 | client site, mobile |
| Super Admin | admin@flowershop.example | Admin12345 · 2FA code 123456 | admin panel, mobile |

Each email belongs to exactly one account with one role. Registering a second account with the same email is refused.

## Sign in & registration

- **Guests** can browse the catalog, shops and product pages and fill a cart. The guest cart moves into the account on sign-in (SAD 4.2).
- **Customer sign-up:** name, email, phone, optional address, password (8+ chars, letters and numbers), terms.
- **Seller sign-up (3 steps):** account → shop (name, address, opening hours) → verification documents.
  The shop is **live immediately**; documents wait for admin review (SAD 6.1). One shop per seller.
- **Forgot password:** single-use reset link, valid 30 minutes. The page never reveals whether an email has an account.
- Admin accounts can't sign in here (they use the admin panel).

## Screens

Customer: home, search & categories, product (sizes, stock, reviews, report), shop, favorites, cart split by shop,
checkout (delivery with one combined courier, or pickup with a time per shop; card or cash on delivery), orders,
order tracking with map and timeline, cancel, "a shop can't fulfil" decision, reviews, custom bouquet request,
private chats with price offers, notifications, profile with addresses.

Seller: dashboard, suborders (start → ready → handed over, or can't fulfil), products (create, edit, sizes, stock, publish),
custom requests with price offers, chats, shop profile, payouts, appeal when restricted.

## Structure

```
index.html              entry (App.config.area = "client")
css/styles.css          design tokens + components
js/ui.js, data.js, store.js, api.js, app.js
js/views/auth.js        sign in, customer & seller registration, password reset
js/views/customer.js    customer screens
js/views/florist.js     seller screens
js/views/common.js      notifications
```

`js/api.js` holds the REST client for the Go backend (JWT + refresh, idempotency keys). Swap store actions for API calls when the backend is ready.
