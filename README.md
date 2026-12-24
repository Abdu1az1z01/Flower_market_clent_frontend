# Florist · Web frontend (Customer, Seller, Admin)

Hi-fi web front end of the **Florist** multi-vendor flower marketplace (SAD v1.0), following the Figma hi-fi design.
Plain HTML, CSS and JavaScript. No build step.

## Run it

Open `index.html` in a browser. If your browser blocks local files, serve the folder:

```bash
python3 -m http.server 8080   # then open http://localhost:8080
```

To publish it, turn on **GitHub Pages** (Settings → Pages → Deploy from a branch → `main` / root).

Data is a built-in mock API stored in your browser (localStorage), so every screen works without the Go backend.
"Reset demo data" (on the profile page) restores the starting data.

## Demo accounts (one account per role)

| Role | Email | Password |
|---|---|---|
| Customer | anna@example.com | Flowers123 |
| Seller (customer account with a shop) | irina@bloom.example | Flowers123 |
| Super Admin | admin@flowershop.example | Admin12345 · 2FA code 123456 |

One email = one account. Registering a second account with the same email is refused.

## Design

Built from the Figma hi-fi file **Florist Marketplace – Hi-fi** (soft floral style):

| Token | Value |
|---|---|
| bg/page · bg/surface | `#FBF7F4` · `#FFFFFF` |
| bg/blush · bg/green-soft | `#F7E6E3` · `#E6EFEA` |
| accent/rose · accent/rose-dark | `#D9828B` · `#B05A66` |
| brand/green · text/primary · text/muted | `#24463A` · `#1E2A24` · `#6E7672` |
| border/default · border/strong | `#EADFDA` · `#CDBFB8` |

Headlines use **Fraunces**, text and UI use **DM Sans** (Google Fonts). All tokens are CSS variables at the top of
`css/styles.css`. Bouquet pictures are drawn in SVG (`js/ui.js → art()`); swap them for real product photos when the backend serves images.

## Entry, sign in & registration

- **Entry page** (`#/welcome`): Sign in, Create account, or Browse as guest.
- **One shared sign-in** for every role. Customers and sellers land on the **marketplace**;
  admins enter a **2FA code** and then see the admin panel. 5 failed attempts lock an admin account for 15 minutes.
- **Create account** is one form with **one account type** (no buyer/seller choice).
- **Become a Seller** starts from **Profile**: step 1 **Shop** (name, address, opening hours), step 2 **Verification**
  (documents). The same account gets a shop: no second registration. The shop goes live right away; admins review
  documents later. One shop per account.
- After activation **Profile** shows **Seller Dashboard**; the dashboard has **Back to Marketplace**.
- A seller keeps shopping with the same account. On their **own product** they see “This is your product”,
  stock and **Edit product** instead of Add to cart; they can't buy from their own shop.
- **Admins can't sign up.** The Super Admin creates them in *Admins & permissions*.
- **Forgot password:** single-use link, valid 30 minutes; the page never reveals whether an email has an account.
- **Guests** can browse and fill a cart; the cart moves into the account on sign-in.

## Screens

- **Customer:** home, search & filters, product (sizes, stock, reviews, report), shop, favorites, cart split by shop,
  checkout (delivery with one courier, or pickup with a time per shop; card or cash on delivery), orders,
  order tracking with map and timeline, cancel, custom bouquet request, private chat with price offers, notifications, profile.
- **Seller:** dashboard, suborders (accept → preparing → ready, or can't fulfil), products (create, edit, sizes, stock, publish),
  custom requests with price offers, chats, shop profile, payouts.
- **Admin:** verifications, shops, reports, appeals, categories, admins & permissions, audit log.
  Admins never see private chat content.

## Languages (EN / RU)

Use the EN / RU switch in the header, on the sign-in screens, in the footer, in Profile or in the dashboard sidebar. The choice is saved in the browser (`florist.lang`).
All texts live in `js/i18n.js`: the views render English and this file swaps in Russian, including toasts, errors, dates and plural forms.
To add a text, add one line to the `RU` dictionary (`#` stands for a number, `{x}` for a name or product).

## Structure

```
index.html              entry (App.config.area = "client")
css/styles.css          design tokens + components (soft floral)
js/ui.js                icons, bouquet art, badges, toasts, modals
js/data.js, store.js    mock data + mock API (localStorage)
js/api.js               REST client for the Go backend (JWT + refresh, idempotency keys)
js/app.js               router + shells (header, footer, sidebar, tab bar)
js/views/auth.js        entry, shared sign-in, create account, Become a Seller, password reset, 2FA
js/views/customer.js    customer screens
js/views/florist.js     seller screens
js/views/admin.js       admin screens
js/views/common.js      notifications
```
