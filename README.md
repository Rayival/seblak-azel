<div align="left">

# SEBLAK AZEL — POS & KITCHEN TELEMETRY

**Zero-latency Point of Sale, real-time Kitchen Display System (KDS), and atomic inventory engine built for high-volume culinary operations.**

![React](https://img.shields.io/badge/React-18-141619?style=flat-square&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-5-141619?style=flat-square&logo=vite&logoColor=646CFF)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v3-141619?style=flat-square&logo=tailwindcss&logoColor=38BDF8)
![Firebase](https://img.shields.io/badge/Firebase-Firestore_%26_Auth-141619?style=flat-square&logo=firebase&logoColor=FFCA28)
![Chart.js](https://img.shields.io/badge/Chart.js-Analytics-141619?style=flat-square&logo=chartdotjs&logoColor=DC2626)
![Vercel](https://img.shields.io/badge/Deploy-Vercel-141619?style=flat-square&logo=vercel&logoColor=FFFFFF)

</div>

---

## Architecture Highlights

Seblak Azel POS replaces error-prone manual tallying with an event-driven web terminal engineered around four core invariants:

* **Atomic Zero-Trust Checkout**: Every transaction executes inside a Firestore `runTransaction` boundary. Unit prices are re-verified server-side, stock counts are validated against race conditions, daily queue numbers (`#SA-001`) increment sequentially, and inventory deducts atomically.
* **Sub-Second Kitchen Sync**: Orders stream directly to the Kitchen Queue via Firestore `onSnapshot` listeners with zero page reloads and single-tap state transitions (`pending` -> `cooking` -> `completed`).
* **Role-Isolated Access (RBAC)**: A single deployment serves both floor cashiers and business owners. UI routes and Firestore Security Rules strictly enforce least-privilege boundaries between `cashier` and `owner` accounts.
* **58mm / 80mm Thermal Print Engine**: Dedicated `@media print` stylesheet with a two-line item layout, pure `#000000` monochrome contrast, and safe printable margins (`48mm` / `72mm`) to eliminate right-edge clipping on Bluetooth thermal printers.

---

## Core Modules

| Module | Access Role | Key Capabilities |
| :--- | :--- | :--- |
| **POS Terminal** | `cashier`, `owner` | Category filtering, instant search, spice level selector (`Lvl 0–5`), table/takeaway routing, Tunai change calculator, QRIS settlement, and thermal receipt printing. |
| **Kitchen Queue (KDS)** | `cashier`, `owner` | Live order ticket board, active queue counter badge, spice/kitchen-note callouts, and one-tap status progression. |
| **Shift Reconciliation** | `cashier`, `owner` | Automated daily Tunai vs. QRIS breakdown, opening float input, physical cash drawer audit, and real-time discrepancy detection (`Pas`, `+Lebih`, `-Kurang`). |
| **Executive Dashboard** | `owner` only | 7-day revenue trend & top-5 toppings charts (Chart.js, excluding voided orders), full Menu/Price CRUD, low-stock alerts (`<= 10` portions), atomic order void with auto-restock, and CSV export. |

---

## Data Model & Permission Matrix

### Firestore Collections
```text
firestore/
├── users/{uid}                 # Staff profile & RBAC role ("cashier" | "owner")
├── products/{productId}        # Master catalog: name, category, price, stock
├── orders/{orderId}            # Immutable transaction ledger & KDS workflow state
├── counters/queue_YYYY-MM-DD   # Atomic daily sequential queue counter
└── shifts/{shiftId}            # End-of-shift cash drawer reconciliation logs
```

### Security Rules Enforcement (`firestore.rules`)

| Collection | Cashier (`cashier`) | Owner (`owner`) |
| :--- | :--- | :--- |
| `users` | Read own profile | Read & write all staff profiles |
| `products` | Read & deduct `stock` only (`>= 0`) | Full CRUD (create, edit price, restock, delete) |
| `orders` | Read, create, update KDS status | Read, create, update, atomic `void` & delete |
| `shifts` | Read & submit closing report | Full audit read, update & delete |
| `counters` | Read & increment on checkout | Read & write |

---

## Local Development

### Prerequisites
* Node.js `>= 18.x`
* Firebase project (Spark Plan) with **Email/Password Auth** and **Cloud Firestore** enabled

### 1. Clone & Install
```bash
git clone [https://github.com/USERNAME/seblak-azel-pos.git](https://github.com/USERNAME/seblak-azel-pos.git)
cd seblak-azel-pos
npm install
```

### 2. Environment Configuration
Create a `.env` file in the project root (ignored by Git):

```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

### 3. Deploy Firestore Security Rules
```bash
npm install -g firebase-tools
firebase login
firebase deploy --only firestore:rules --project seblak-azel-pos
```

### 4. Boot Dev Server
```bash
npm run dev
```
Open `http://localhost:5173`. Sign in with an `owner` account, navigate to **Dashboard Owner**, and click **Isi Data Menu Awal** to seed the initial catalog.

---

## Production Deployment (Vercel)

1. **SPA Routing**: Ensure `vercel.json` is present in the root directory so client-side reloads resolve cleanly to `/index.html`.
2. **Environment Variables**: Add all six `VITE_FIREBASE_*` keys under **Vercel -> Settings -> Environment Variables** and trigger a production deploy.
3. **Firebase Authorized Domains**: Add your production domain (`*.vercel.app`) under **Firebase Console -> Authentication -> Settings -> Authorized domains**.
4. **API Key Hardening**: Restrict the Firebase Web API key in **Google Cloud Console -> APIs & Services -> Credentials** using **Website restrictions (HTTP Referrers)** limited strictly to your production domain and `http://localhost:5173/*`.

---

## Thermal Printer Calibration

* **Desktop (Chrome / Edge)**: Set **Margins** to `None`, **Scale** to `100%`, and uncheck **Headers and footers**.
* **Android (Bluetooth 58mm)**: Pair via **RawBT Print Service**, configure paper width to `58mm (384 dots)`, and select RawBT from the system print dialog.

---

<div align="left">
<sub>Engineered for Seblak Azel Operations — Built with React, Tailwind CSS v3, Firebase, and Chart.js.</sub>
</div>