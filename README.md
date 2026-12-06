# SKR Systems

A MERN web app for an IT services business: PC assembly, computer repair, networking, CCTV installation and IT support.
Customers request a service and track it with a request ID. Staff manage requests, technicians, invoices, reviews and enquiries from an admin area.

- **Client:** React 18, Vite, Tailwind CSS, React Router 6, Axios, Framer Motion, Lucide, React Hook Form + Zod
- **Server:** Node.js, Express 4, Mongoose (MongoDB Atlas), JWT in HTTP-only cookies, bcrypt, Multer + Cloudinary, Nodemailer, PDFKit, Zod

---

## Contents

1. [Features](#features)
2. [Project structure](#project-structure)
3. [Run it locally](#run-it-locally)
4. [Environment variables](#environment-variables)
5. [Before launch: fill in the placeholders](#before-launch-fill-in-the-placeholders)
6. [Deploy](#deploy) (MongoDB Atlas, Vercel)
7. [Customer notifications](#customer-notifications)
8. [Roles](#roles)
9. [Security](#security)
10. [API reference](#api-reference)

---

## Features

**Customer site**
- Home, About, Services (category tabs), Service details, Request a service, Track request, Contact, FAQ
- Request form with photo upload (JPG/PNG/WebP, up to 5 × 5 MB). The customer gets a request ID such as `TC-261206-K7QM`.
- Tracking needs the request ID **and** the mobile number or email used at booking. The page shows an 8-step timeline, updates from staff, the technician's name, the quote, the expected date and the warranty. It never shows internal remarks.
- Customers can review a request once it is completed. A review appears on the home page only after an admin approves it.
- Mobile-first layout, tested at 360, 768 and 1280 px. Touch targets are at least 44 px, and the site supports keyboard use, focus rings and reduced motion.

**Admin (`/admin`)**
- **Dashboard:** status counts and the latest requests.
- **Requests:** search, status tabs with counts, and pagination. The detail panel shows the customer, photos, technician, status, priority and charges. Staff can post an update for the customer or add an internal remark, mark a request completed or cancel it, and see notifications and history.
- **Technicians:** create, edit and remove, with a count of each person's open jobs.
- **Appointments:** open requests grouped by preferred date (Overdue, Today, Tomorrow and later).
- **Invoices:** line items and tax, numbered `INV-YYYY-0001`, with a PDF to view or download.
- **Reviews** moderation, an **Enquiries** inbox and an **Activity log** of staff actions.
- **Settings:** change your password. Superadmins also manage staff accounts here.

## Project structure

```
techcare/
├── api/index.js             Vercel serverless entry (runs the Express app)
├── client/                  React app (Vite)
│   ├── src/api/             Axios instance + endpoint functions
│   ├── src/components/      ui/ layout/ home/ services/ request/ track/ admin/
│   ├── src/context/         AuthContext (admin session), ToastContext
│   ├── src/data/            site.js (business details), services.js, categories.js, faqs.js
│   ├── src/hooks/  src/utils/  src/pages/  src/pages/admin/
├── server/                  Express API
│   ├── server.js            entry: connects DB, starts HTTP server
│   └── src/
│       ├── app.js           middleware stack and routes
│       ├── config/          env (validated), db, constants, cloudinary, business.js
│       ├── models/          Admin, Customer, ServiceRequest, Technician, Notification, Review, Invoice, Enquiry, ActivityLog, Counter
│       ├── controllers/     public + admin/
│       ├── routes/          public, auth, admin, webhooks
│       ├── middleware/      auth (protect, requireRole), validate (Zod), rateLimit, errorHandler
│       ├── services/        notify/ (email, whatsapp/{twilio,meta}), upload/, invoice/pdf.js
│       ├── validators/      Zod schemas
│       └── utils/           seedAdmin.js, requestId.js, requestView.js (safe public projection), …
├── vercel.json              Vercel build, function and rewrite settings
└── render.yaml              optional: Render blueprint for the API
```

## Run it locally

**You need:** Node.js 20 or later, plus a MongoDB connection string (a free MongoDB Atlas cluster works, or a local `mongod`).

```bash
cd techcare
npm run install:all                      # installs root, server and client dependencies

cp server/.env.example server/.env       # then edit it (see below)
cp client/.env.example client/.env       # the defaults work for local development

npm run seed:admin                       # creates the first superadmin from SEED_ADMIN_*
npm run dev                              # API on :5000, site on http://localhost:5173
```

At minimum, set these in `server/.env`:
- `MONGODB_URI`
- `JWT_SECRET`: generate one with `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`
- `SEED_ADMIN_NAME`, `SEED_ADMIN_EMAIL` and `SEED_ADMIN_PASSWORD` (the password needs at least 12 characters)

Then sign in at <http://localhost:5173/admin/login>.

- In development, Vite forwards `/api` and `/uploads` to `http://localhost:5000`. If your API runs somewhere else, set `VITE_PROXY_TARGET`.
- **Without Cloudinary**, uploaded photos are saved to `server/uploads/` (development only; production requires Cloudinary).
- **Without SMTP**, completion emails are recorded as *Failed: Email is not configured*, so staff can see the customer was not told.

| Command | What it does |
| --- | --- |
| `npm run dev` | API (nodemon) and client (Vite) together |
| `npm run lint` / `npm run format` | ESLint and Prettier for both apps |
| `npm run build` | Production build of the client into `client/dist` |
| `npm run seed:admin` | Create the superadmin (does nothing if it already exists) |
| `npm run seed:admin --prefix server -- --reset` | Reset that superadmin's password and sign out its sessions |
| `npm run seed:samples` | Development only: add 6 sample reviews (labelled “Sample review”) so the testimonials section isn't empty |
| `npm run seed:samples --prefix server -- --remove` | Delete all sample reviews and their sample requests and customers |

## Environment variables

All server settings are checked at startup. If one is missing or invalid, the server stops and names it. The full list with comments is in [`server/.env.example`](server/.env.example).

| Variable | Required | Notes |
| --- | --- | --- |
| `MONGODB_URI` | yes | Atlas connection string |
| `JWT_SECRET` | yes | at least 32 characters |
| `CLIENT_URL` | yes in prod | Exact site origin(s), comma-separated; CORS is limited to these |
| `SERVER_PUBLIC_URL` | for WhatsApp | Public API URL; used to build webhook and status-callback URLs |
| `TRUST_PROXY` | prod | `1` on Vercel, `2` for Render behind a Vercel rewrite, `0` locally |
| `SEED_ADMIN_*` | for seeding | First superadmin |
| `CLOUDINARY_*` | prod | Photo storage |
| `SMTP_*`, `MAIL_FROM` | for email | Any SMTP provider (Brevo, SES, Mailgun, Gmail app password, …) |
| `WHATSAPP_PROVIDER` | no | `none` (default), `twilio` or `meta`; see [Customer notifications](#customer-notifications) |

The client has one setting, `VITE_API_URL`. Keep it as `/api` (see [Deploy](#deploy)).

## Before launch: fill in the placeholders

The site shows placeholders instead of invented details. Replace them:

| File | Placeholders |
| --- | --- |
| `client/src/data/site.js` | `[PHONE NUMBER]`, `[WHATSAPP NUMBER]`, `[EMAIL ADDRESS]`, `[BUSINESS ADDRESS]`, `[BUSINESS HOURS]`, `[SHOP ADDRESS]`. Also set `currency` and `locale` |
| `client/src/data/site.js` | `googleReviewUrl`: your Google Business Profile review link (Profile → *Ask for reviews*). The “Review us on Google” buttons stay hidden until it is set. |
| `client/src/data/faqs.js` | `[INSPECTION CHARGE]` |
| `client/src/pages/About.jsx` | `[ADD YOUR COMPANY STORY, YEAR FOUNDED AND SERVICE AREA HERE]` |
| `server/src/config/business.js` | Name, phone, email, address, tax ID and currency printed on invoices |

Testimonials come only from approved reviews in the database. Sample reviews from `npm run seed:samples` are flagged, labelled on the site, refused in production by the seed script, and never served by a production server. Remove them with `--remove` before launch.

**Google reviews:** Google does not allow posting reviews through an API, so the site links to your Google review form: on the home page reviews section, and on the tracking page for every completed request, whatever rating the customer gave on the site (Google's policy forbids only asking happy customers).

## Deploy

The whole app runs on **Vercel**: the React build is served as static files and the Express API runs as one serverless function ([`api/index.js`](api/index.js)). Both share one domain, so the admin cookie (`SameSite=Strict`) works without any proxy.

```
Browser ──► Vercel ── static files (client/dist)
                   └─ /api/*  ──► api/index.js (Express) ──► MongoDB Atlas
                                                         ──► Cloudinary, SMTP, WhatsApp provider
```

[`vercel.json`](vercel.json) holds the build settings, so nothing needs changing in the Vercel project settings.

### 1. MongoDB Atlas
1. Create a cluster. The free M0 tier is fine to start.
2. **Database Access:** add a user with read/write access.
3. **Network Access:** add `0.0.0.0/0`. Vercel functions don't have fixed IP addresses, so Atlas can't allowlist them individually; access is protected by the database user's password.
4. Copy the connection string. You can add a database name, for example `…mongodb.net/skr-systems?retryWrites=true&w=majority`. Use exactly the same string locally and on Vercel so both see the same data.

### 2. Vercel
1. In Vercel choose **Add New → Project**, import the GitHub repo and leave **Root Directory** as the repo root. Vercel reads `vercel.json`.
2. Under **Environment Variables**, add:

   | Variable | Value |
   | --- | --- |
   | `NODE_ENV` | `production` |
   | `MONGODB_URI` | your Atlas connection string |
   | `JWT_SECRET` | a new random value (see [Run it locally](#run-it-locally)); don't reuse your local one |
   | `TRUST_PROXY` | `1` |
   | `CLIENT_URL` | your site URL, e.g. `https://your-project.vercel.app` (add a custom domain here later, comma-separated) |
   | `SERVER_PUBLIC_URL` | the same URL (used for WhatsApp webhooks) |
   | `CLOUDINARY_*` | needed for customers to attach photos; without it, requests with photos are refused and requests without photos still work |
   | `SMTP_*`, `MAIL_FROM` | needed for completion emails |

3. Click **Deploy**. Open `https://<your-site>/api/health`. It should return `{"status":"ok","db":"up"}`.
4. **Create the first admin.** Vercel has no shell, so run the seed from your computer against the same database: put the same `MONGODB_URI` and your `SEED_ADMIN_*` values in `server/.env`, then run `npm run seed:admin`. Sign in at `https://<your-site>/admin/login`.
5. Open **Activity log** and check the IP column shows real client addresses.

Every push to `main` redeploys automatically; other branches get preview URLs.

**Serverless notes**
- Rate limits are kept in memory per function instance, so they're looser than on a single server. They still stop casual abuse.
- A request runs for at most 30 seconds (`maxDuration` in `vercel.json`); notifications are sent before the response, so they're never cut off.
- After a quiet period the first request takes a second or two while the function starts and connects to MongoDB.

### Alternative: API on Render
[`render.yaml`](render.yaml) is a Render blueprint for running the API as a regular server instead. If you use it, change the `/api/:path*` rewrite in `vercel.json` to `https://<your-api>.onrender.com/api/:path*` and set `TRUST_PROXY=2` on Render.

## Customer notifications

When a request is marked completed, the server creates one `Notification` record per available channel:
- **Email:** sent whenever the customer gave an address. If SMTP isn't configured, the record is marked failed so staff can see the customer wasn't told.
- **WhatsApp:** sent only when a provider is enabled.

Delivery runs in the background. Each record's status follows these rules, and the admin panel displays them as-is:

| Status | Meaning |
| --- | --- |
| Queued | Created, not yet handed to a provider |
| Sent | The provider **accepted** the message (SMTP 250 or API 2xx). Delivery isn't confirmed yet. |
| Delivered | The provider **confirmed delivery** through a signed webhook. Nothing else ever sets this. |
| Failed | Rejected, misconfigured or reported undelivered. Admins can retry. |

- **Email:** SMTP has no delivery receipts, so email stays at **Sent** at best.
- **WhatsApp via Twilio** (`WHATSAPP_PROVIDER=twilio`):
  - Set `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN` and `TWILIO_WHATSAPP_FROM`.
  - The status callback `SERVER_PUBLIC_URL/api/webhooks/twilio/status` is registered with each message and checked with `X-Twilio-Signature`.
  - Messages to customers who haven't written to you in the last 24 hours need an approved template: set `TWILIO_CONTENT_SID`, with variables `{{1}}` = name and `{{2}}` = request ID.
- **WhatsApp via Meta Cloud API** (`WHATSAPP_PROVIDER=meta`):
  - Set `META_WA_TOKEN`, `META_WA_PHONE_NUMBER_ID`, `META_WA_VERIFY_TOKEN` and `META_WA_APP_SECRET`.
  - Register the webhook `SERVER_PUBLIC_URL/api/webhooks/meta` and subscribe it to `messages`. Payloads are checked with `X-Hub-Signature-256`.
  - For messages outside the 24-hour window, set `META_WA_TEMPLATE_NAME` and `META_WA_TEMPLATE_LANG`.
- Message text: `server/src/services/notify/templates.js`.
- To add a provider, implement the interface documented in `server/src/services/notify/whatsapp/index.js`.

## Roles

| | Technician | Admin | Superadmin |
| --- | --- | --- | --- |
| Dashboard, requests, appointments | ✓ | ✓ | ✓ |
| Change status / expected date, post updates and remarks | ✓ | ✓ | ✓ |
| Assign technician, priority, charges, complete, cancel | | ✓ | ✓ |
| Technicians, invoices, reviews, enquiries, activity log | | ✓ | ✓ |
| Staff accounts | | | ✓ |

The server enforces these permissions. The UI also hides what a role can't use.

## Security

- **Passwords and sessions**
  - Passwords are hashed with bcrypt (12 rounds).
  - The session is a JWT in an `HttpOnly`, `Secure` (production), `SameSite=Strict` cookie that expires after 1 day. "Keep me signed in" keeps it after the browser closes; otherwise it is a session cookie.
  - Changing a password, deactivating an account or changing a role signs out that person's existing sessions.
- **Sign-in**
  - Responses to a failed sign-in look and take the same whether or not the email exists, so they don't reveal which emails have accounts.
  - Rate limits apply to sign-in (5 failures per 15 minutes), tracking (15 per 15 minutes), public forms (10 per hour) and the whole API (300 per 15 minutes).
- **Input handling**
  - Every request body, query and route parameter is validated with Zod; unknown fields are rejected.
  - `express-mongo-sanitize` strips MongoDB operators from input, and search text is escaped before it goes into a regex.
  - Uploads are checked by MIME type **and** by the file's actual contents (magic bytes). Size and count limits apply.
- **Server hardening**
  - Uses `helmet`.
  - CORS only allows `CLIENT_URL`.
  - Stack traces are never returned in production.
- **Tracking:** the endpoint returns a fixed list of safe fields (`server/src/utils/requestView.js`) and the same "no match" error whether the ID is unknown or the contact doesn't match.
- **Audit trail:** every staff action and sign-in attempt is written to `ActivityLog`.
- **Spam:** both public forms have a hidden honeypot field to catch bots.

## API reference

All routes are prefixed with `/api`. Errors return `{ message, code, details? }`.

**Public**

| Method | Path | Body / notes |
| --- | --- | --- |
| GET | `/health` | `{ status, db }` |
| POST | `/requests` | multipart: `name, mobile, email?, category, serviceName?, deviceType?, brandModel?, problem, locationType, address?, preferredDate?, contactMethod, images[]` |
| POST | `/requests/track` | `{ requestId, contact }`: contact is the mobile or email |
| GET | `/reviews` | approved reviews only |
| POST | `/reviews` | `{ requestId, contact, rating, comment? }`: completed requests only |
| POST | `/enquiries` | `{ name, email?, phone?, message }` |

**Admin auth:** `POST /admin/auth/login` with `{ email, password, remember }`, `POST /admin/auth/logout`, `GET /admin/auth/me`, `PATCH /admin/me/password`

**Admin** (session cookie required; roles as in the table above)

| Method | Path |
| --- | --- |
| GET | `/admin/stats` |
| GET | `/admin/requests?search&status=all\|new\|pending\|inProgress\|completed\|cancelled&page&limit` |
| GET, PATCH | `/admin/requests/:id` |
| POST | `/admin/requests/:id/updates` · `/remarks` · `/complete` · `/cancel` |
| POST | `/admin/notifications/:id/retry` |
| GET | `/admin/appointments` |
| GET, POST, PATCH, DELETE | `/admin/technicians[/:id]` |
| GET, POST | `/admin/invoices` · GET `/admin/invoices/eligible` · GET `/admin/invoices/:id` · GET `/admin/invoices/:id/pdf[?download=1]` |
| GET, PATCH, DELETE | `/admin/reviews[/:id]` |
| GET, PATCH, DELETE | `/admin/enquiries[/:id]` |
| GET | `/admin/activity?action&entity&page` |
| GET, POST, PATCH | `/admin/users[/:id]` (superadmin) |

**Webhooks:** `POST /webhooks/twilio/status`, `GET|POST /webhooks/meta`
