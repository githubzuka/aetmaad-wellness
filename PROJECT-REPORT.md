# ASHVA Wellness — Project Report

**Project:** ASHVA Equine Wellness — Equine Nutrition Shop, Donation & Volunteer Portal
**Live URLs:** Frontend → https://aetmaad-wellness.vercel.app · Backend API → https://aetmaad-backend.onrender.com
**Repository layout:** React + Vite frontend in `/src`, Express + MongoDB backend in `/backend`

---

## 1. Problem Statement

Working horses — tonga horses, cart horses, construction and market-load horses — are the livelihood engine for thousands of low-income families across India. Yet the animals that carry the heaviest load are the ones that receive the least nutrition.

The problems this project addresses:

| # | Problem | Effect |
|---|---------|--------|
| 1 | **No affordable, balanced nutrition** | Owners feed whatever grain is cheapest. Deficiencies in minerals, amino acids and oils lead to poor stamina, weak hooves, coat loss, digestive issues and early lameness. |
| 2 | **No awareness of feeding practices** | Owners do not know correct daily quantities, gradual feed changes, or when to call a vet. |
| 3 | **NGOs work offline and invisibly** | Rescue, medical camps and welfare drives happen on paper. There is no public site to showcase impact, collect donations, or publish upcoming events. |
| 4 | **Fragmented, manual donation collection** | Small NGOs collect cash/UPI transfers by hand with no receipts, no donor records, and no audit trail — which blocks CSR funding and government grants. |
| 5 | **Volunteer programmes are unmanaged** | No structured way to onboard volunteers, assign city-level "shops"/collection points, collect weekly stock reports, or review event proposals. |
| 6 | **No fast support channel** | Visitors have routine questions (products, dosages, delivery, volunteering) that go unanswered, so orders and sign-ups are lost. |
| 7 | **No transparency** | Donors and customers cannot see what has been delivered, where money went, or what events are planned. |

**Problem statement (one line):**
> Build a single digital platform that improves working-horse nutrition through a direct-to-owner product shop, drives transparent fundraising through a verified donation flow, and organises the volunteer network into a managed, reportable operation — all with low running cost and mobile-first access.

---

## 2. Solution of the Project

ASHVA Wellness is a **single full-stack web platform** that combines three products in one application:

1. **An e-commerce shop** — a natural equine nutrition mix sold in 1 kg / 2 kg / 5 kg packs with retail and bulk pricing, product catalog, cart, checkout, order tracking and "My Orders" history.
2. **A donation platform** — one-time or monthly donations via UPI (QR code generated in-app), auto-generated receipt numbers, thank-you email to the donor and an admin notification for every donation.
3. **A volunteer management portal** — volunteer application and approval, city-level shops/collection points, weekly shop feedback, event proposals with admin approve/reject, two-way admin–volunteer messaging, and automated reminders.

Supporting layers:

- **AI Help Assistant** — a chat helper (Groq LLM with a keyword-based local fallback) answering questions about products, feeding dosage, ingredients, events, volunteering and general horse care, with veterinary disclaimers.
- **Content & trust pages** — Mission / Working Horses page, Impact section, Feeding Guidelines, FAQ, Privacy Policy, Terms & Conditions, Cookie banner.
- **Admin control panel** — dashboards for contacts, donations, events, volunteers, notifications, users and security alerts.

Every solution element answers a problem from Section 1:

| Problem | Solution in the app |
|---|---|
| Poor nutrition | Ready-made ASHVA Equine Nutrition Mix in three pack sizes with feeding guide and benefits |
| Low awareness | Feeding Guidelines component, Home FAQ, AI assistant, vet disclaimers |
| Invisible NGO | Public Mission page, Impact section, Upcoming Events board |
| Manual donations | `POST /api/donation` → receipt number, donor email, admin notification, admin donations dashboard |
| Unmanaged volunteers | Role-based volunteer dashboard, shops, weekly feedback, proposals, messaging |
| Slow support | AI chat + Contact form routed to admin notification queue |
| No transparency | Admin dashboards, my-orders page, public events and impact numbers |

---

## 3. Workflow

### 3.1 Customer purchase flow

```
Visitor opens Home → Products catalog
      ↓
Selects pack size (1 kg / 2 kg / 5 kg) → Order page /order/:productId
      ↓
Fills customer + shipping details, chooses retail or bulk price, payment method
      ↓
Adds to cart  →  Cart page  →  Checkout
      ↓
POST /api/orders (JWT protected)  →  Order saved in MongoDB (paymentStatus: pending)
      ↓
Admin sees the order in dashboard; volunteer of that city sees shop orders
      ↓
Customer tracks status in /orders (My Orders)
```

### 3.2 Donation flow

```
Donor opens /donate → picks amount and frequency (one-time / monthly)
      ↓
Fills name, email, phone, optional PAN and message
      ↓
UPI QR code shown in modal → donor pays → submits confirmation
      ↓
POST /api/donation → Donation document + receipt number (ASHVA-XXXX-000)
      ↓
Thank-you email (Nodemailer) + Admin notification created
      ↓
Admin verifies payment → status: received → verified
```

### 3.3 Volunteer lifecycle

```
Applicant submits volunteer form (/volunteer)  →  User(role=volunteer, status=pending)
      ↓
Admin reviews → approves or rejects
      ↓
Approved volunteer logs in → /volunteer/dashboard
      ↓
Manages city shops (name, address, owner, stock) and marks orders delivered
      ↓
Submits weekly shop feedback (stock / supplies note / issues)
      ↓
Proposes events → Admin approves or rejects → approved events appear publicly
      ↓
Admin ↔ Volunteer messaging thread (AdminReply model)
      ↓
Cron job flags shops not updated in 7+ days and notifies the volunteer
```

### 3.4 Support flow

```
Visitor asks a question in the chat window
      ↓
POST /api/chat → Groq LLM answer (falls back to local keyword answers if the API is unavailable)
   (or)
Visitor submits the Contact form → POST /api/contact
      ↓
Contact saved (status: new) + Admin notification
      ↓
Admin replies / marks in_progress → resolved
```

---

## 4. Tech Stack

### Frontend

| Layer | Technology | Purpose |
|---|---|---|
| UI library | **React 19** | Component-based UI |
| Build tool | **Vite 6** | Fast dev server, HMR, production build |
| Routing | **React Router DOM 7** | Client-side routing, protected/role routes |
| HTTP client | **Axios** (`api/axiosClient.js`) | Central instance with base URL + JWT interceptor |
| State | **React Context** (`AuthContext`, `CartContext`) | Session and cart state without prop drilling |
| Icons | **lucide-react**, **bootstrap-icons** | UI iconography |
| Markdown | **react-markdown** | Renders AI assistant answers |
| QR | **qrcode.react** | UPI payment QR code |
| Styling | Plain **CSS** per component | Responsive, mobile-first layout |
| Lint | ESLint 10 + React Hooks / Refresh plugins | Code quality |

### Backend

| Layer | Technology | Purpose |
|---|---|---|
| Runtime | **Node.js + Express 4** | REST API |
| Database | **MongoDB + Mongoose 8** | Document store, schemas, population |
| Auth | **JWT** (`jsonwebtoken`) + **bcryptjs** | Stateless sessions, password hashing |
| Security | **helmet**, **express-rate-limit**, **express-mongo-sanitize**, CORS allow-list | Headers, throttling, NoSQL-injection guard |
| Email | **Nodemailer** | Donation receipts and notifications |
| Scheduling | **node-cron** | Stale-shop reminders and periodic jobs |
| AI | **groq-sdk** (with **openai** SDK present) | Chat assistant inference |
| Performance | **compression** | Gzip responses |

### Infrastructure & Tooling

| Concern | Choice |
|---|---|
| Frontend hosting | **Vercel** (`vercel.json`, `VITE_API_URL` at build time) |
| Backend hosting | **Render** (`render.yaml`, `rootDir: backend`) |
| Database hosting | MongoDB Atlas |
| QA scripts | Playwright-based screenshot/smoke scripts (`run-qa.mjs`, `qa-mobile.mjs`, `contact-e2e.mjs`) |

---

## 5. System Architecture

### 5.1 High-level architecture

```
 ┌───────────────────────────────────────────────────────────────┐
 │                       CLIENT (Browser)                        │
 │  React 19 SPA (Vite build, served by Vercel CDN)              │
 │  Pages: Home, Products, ProductOrder, Cart, MyOrders,         │
 │         Donate, Contact, WorkingHorses, Legal, Login/Signup,  │
 │         AdminDashboard, VolunteerDashboard                    │
 │  Context: AuthContext (JWT user) · CartContext (cart items)   │
 │  Services: authService, productService, orderService,         │
 │            donation*, contactService, eventService, shopService│
 └───────────────────────────┬───────────────────────────────────┘
                             │ HTTPS  JSON  +  Bearer <JWT>
                             ▼
 ┌───────────────────────────────────────────────────────────────┐
 │                    APPLICATION SERVER (Render)                │
 │  Express app (backend/server.js)                              │
 │   Middleware chain:                                           │
 │     CORS allow-list → Helmet → JSON body limit →             │
 │     mongo-sanitize / malicious-input detector →              │
 │     rate limiter → route → protect/role middleware →          │
 │     controller → error middleware                             │
 │  Routes: /api/auth, /api/products, /api/orders, /api/donation,│
 │          /api/contact, /api/events, /api/shops, /api/admin,   │
 │          /api/notifications, /api/replies, /api/chat,         │
 │          /api/impact                                          │
 │  Cron jobs: stale-shop detection, notification housekeeping   │
 └───────────┬───────────────────────────┬───────────────────────┘
             │ Mongoose ODM              │ HTTPS SDK calls
             ▼                           ▼
 ┌────────────────────────┐   ┌──────────────────────────────┐
 │   MongoDB Atlas        │   │  External services           │
 │  users, products,      │   │  Groq API (AI assistant)     │
 │  orders, donations,    │   │  SMTP mail (Nodemailer)      │
 │  contacts, events,     │   │  UPI app (donor-side)        │
 │  shops, shopfeedback,  │   └──────────────────────────────┘
 │  notifications,        │
 │  adminreplies          │
 └────────────────────────┘
```

### 5.2 Data model (collections)

| Model | Key fields | Notes |
|---|---|---|
| `User` | name, email, password (hashed), city, contactNumber, **role** (`customer` / `volunteer` / `admin`), **status** (`pending` / `approved` / `rejected`) | Single login for all roles |
| `Product` | shop, name, description, retailPrice, bulkPrice, stock | Server-side product catalog |
| `Order` | product(productId, name, quantity, priceType, unitPrice, subtotal), customer, shop, totalAmount, paymentMethod, paymentStatus, shippingAddress, status | Links customer ↔ product ↔ shop |
| `Donation` | donorName, donorEmail, donorPhone, panNumber, amount, frequency (`one-time`/`monthly`), status (`received`/`verified`/`cancelled`), receiptNumber | Receipt number is unique |
| `Contact` | name, email, phone, subject, category, message, status (`new`/`in_progress`/`resolved`), adminNote, submittedIp, userAgent | Support inbox |
| `Event` | title, description, date, time, location, city, organizer, status (`pending`/`approved`/`rejected`), source (`admin`/`volunteer`), volunteerResponse, createdBy | Volunteer-proposed events require approval |
| `Shop` | name, address, city, ownerName, contactNumber, volunteer, lastUpdated, isActive | Volunteer-run city collection points |
| `ShopFeedback` | shop, volunteer, status, suppliesNote, notes, submittedAt | Weekly reporting |
| `Notification` | user, title, message, type, referenceId, read/isRead, metadata, repeatCount | In-app alert queue for admins/volunteers |
| `AdminReply` | volunteer, admin, kind, subject, messages[sender, senderRole, body], status, lastActivityAt | Two-way messaging thread |

### 5.3 Security architecture

- **Authentication:** JWT issued at login (`JWT_SECRET`, `JWT_EXPIRE=7d`); sent as `Authorization: Bearer`.
- **Authorisation:** `protect` middleware validates the token; `RoleRoute` (frontend) + role checks in controllers (backend) enforce admin-only and approved-volunteer-only access.
- **Password storage:** bcrypt hashing, never returned in API responses.
- **Transport & headers:** HTTPS enforcement, Helmet security headers, explicit CORS origin allow-list.
- **Abuse control:** rate limiting (e.g. 25 requests / 10 minutes on public write endpoints), request body size limits, input sanitisation against NoSQL injection and malicious payloads.
- **Auditability:** `securityLog.js` records security events; contacts store IP and user-agent; the admin Security panel surfaces alerts.

### 5.4 Deployment architecture

- **Frontend:** static build on Vercel; `VITE_API_URL` baked in at build time; SPA rewrites configured in `vercel.json`.
- **Backend:** Node service on Render defined by `render.yaml` (`rootDir: backend`); environment variables (`MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRE`, `ADMIN_EMAIL`, `CORS_ORIGINS`) set in the Render dashboard.
- **Database:** MongoDB Atlas cluster, connection via `MONGO_URI`.
- **Local development:** Vite dev server on :5173 with `/api` proxied to Express on :5000, so no CORS setup is needed locally.

---

## 6. Feasibility

### 6.1 Technical feasibility — **High**

- Every component is a mainstream, well-documented technology (MERN stack); the team already has a working deployment.
- Free tiers cover the initial load (Vercel Hobby, Render free instance, MongoDB Atlas M0).
- Optional third parties (Groq, SMTP) degrade gracefully: the chat controller has a built-in local keyword fallback, so the assistant keeps answering if the AI key is missing or the API fails.

### 6.2 Economic feasibility — **High**

- Recurring cost is very low at launch: hosting on free tiers, domain (~₹800–1,200/yr), email via an SMTP provider, and pay-per-use AI tokens.
- Revenue from product sales offsets hosting from the first few dozen orders.
- No physical infrastructure required beyond existing product packing and shipping.

### 6.3 Operational feasibility — **High**

- Admin panel replaces manual registers; volunteers only need a browser and a phone.
- Mobile-first responsive UI matches how volunteers and owners actually use the web.
- Automated cron reminders reduce the manual follow-up burden on the admin.

### 6.4 Schedule feasibility — **Medium–High**

- Core modules (auth, catalog, cart/orders, donations, contact, dashboards) are already built and deployed.
- Remaining effort is iterative: payment-gateway integration, richer analytics, localisation, PWA/offline.

### 6.5 Legal & ethical feasibility — **Medium**

- Donation receipts and PAN capture support 80G-style record keeping, but formal tax-exemption handling needs verification with a CA.
- Veterinary content is educational only and carries disclaimers; it must not be presented as medical advice.
- Privacy Policy, Terms, cookie consent and data minimisation (IP/user-agent logging) are already in place.

### 6.6 Risks and mitigation

| Risk | Impact | Mitigation |
|---|---|---|
| Free-tier backend sleeps / cold starts | Slow first request | Upgrade plan or add a keep-alive ping; static caching on CDN |
| Donations confirmed manually (no gateway webhook) | Fake/late confirmations | Add Razorpay/UPI webhook with signature verification |
| AI API outage or missing key | Chat degraded | Local keyword fallback already implemented |
| Volunteer data staleness | Shops not updated | Cron job flags 7-day-stale shops and notifies |
| Single admin account | Operational bottleneck | Add multiple admin roles / audit trail |
| Low digital literacy of horse owners | Low adoption | Hindi/regional language UI, WhatsApp sharing, volunteer-assisted ordering |

---

## 7. Viability

| Dimension | Assessment |
|---|---|
| **Market need** | Large, underserved base of working-horse owners and stables plus a growing equine-wellness market; very few digital-first players target it. |
| **Product fit** | A single consumable (nutrition mix) in three pack sizes with a clear trial → monthly → value ladder is easy to adopt and re-order. |
| **Unit economics** | Retail ₹250 (1 kg) / ₹480 (2 kg) / ₹900 (5 kg) with bulk pricing (₹210 / ₹420 / ₹780) gives a consistent ~13–16% bulk discount band and incentivises stables to buy volume. |
| **Distribution** | Volunteer-run "shops" per city act as a low-cost hyperlocal distribution and collection network — a physical channel built out of community goodwill. |
| **Funding** | Donations (one-time + monthly) plus CSR/grant readiness improves once receipts and impact reporting are digital. |
| **Scalability** | Stateless API + managed MongoDB scale horizontally; new cities are added by creating shops and approving volunteers — no new infrastructure. |
| **Retention** | Recurring consumable + monthly donation frequency + notifications + weekly volunteer reporting create natural repeat engagement loops. |
| **Differentiation** | Nutrition product + donation transparency + volunteer network + AI guidance in one platform, rather than three disconnected tools. |

**Verdict:** Viable for launch as a lean non-profit/commercial hybrid; growth depends on volunteer recruitment and on turning manual donation verification into an automated gateway.

---

## 8. Impact and Benefits

### 8.1 Impact on stakeholders

| Stakeholder | Impact |
|---|---|
| **Working horses** | Consistent balanced nutrition → better stamina, hoof strength, digestion, coat condition and recovery; fewer avoidable ailments. |
| **Horse owners / drivers** | Healthier animals mean more working days and higher, more stable income; affordable bulk pricing lowers feed cost per day. |
| **Veterinarians & farriers** | Fewer preventable nutrition-related cases; the platform guides owners to seek professional help early. |
| **Donors** | Transparent, receipted giving with visible impact; monthly giving option builds sustained funding. |
| **Volunteers** | A real role — run a city shop, report stock, propose events, message admins — instead of informal, unrecorded help. |
| **The NGO (ASHVA)** | Digital record keeping, auditable donations, measurable impact metrics, credible case for CSR and grants. |

### 8.2 Measurable outcomes to track

- Number of horses fed per month (orders × pack yield, e.g. 1 kg ≈ 25 days).
- Re-order rate and average order value (retail vs bulk share).
- Total donated, share of recurring donors, verified vs pending donations.
- Active volunteers, approved shops, weekly feedback compliance rate.
- Contact/chat resolution time; AI assistant deflection rate.
- Repeatable impact counters surfaced on the public Impact section.

### 8.3 Benefits summary

- **For the mission:** direct, measurable improvement in working-horse welfare.
- **For users:** one place to buy, donate, learn and get help, on any phone.
- **For operations:** automation of receipts, reminders, approvals and reporting.
- **For credibility:** transparency pages, receipts and dashboards that satisfy donors and auditors.

---

## 9. Business Model (Canvas)

### 9.1 Business Model Canvas

| Block | Description |
|---|---|
| **1. Customer Segments** | (a) Working-horse owners / tonga & cart drivers, (b) stables, stud farms and equestrian clubs, (c) individual donors and philanthropists, (d) CSR departments and grant-making foundations, (e) city volunteers and animal-welfare volunteers. |
| **2. Value Propositions** | **Owners:** affordable, ready-to-use, scientifically balanced nutrition with guidance and delivery. **Stables:** bulk pricing and reliable supply. **Donors:** transparent, receipted, impact-visible giving. **CSR/Grants:** verified records and measurable welfare outcomes. **Volunteers:** a structured, recognised role with real tools. |
| **3. Channels** | Website (Vercel), mobile web, WhatsApp/social sharing, volunteer-run city shops, veterinary clinics and farriers, welfare events and camps. |
| **4. Customer Relationships** | Self-service plus assisted ordering via volunteers; AI chat and contact inbox for support; automated email notifications; event and community engagement; loyalty through monthly packs and recurring donations. |
| **5. Revenue Streams** | Product sales margin (retail and bulk); bulk/stable contracts; one-time and monthly donations; CSR partnerships and grants; future: clinic/farrier service commissions, sponsored events, subscription nutrition plans. |
| **6. Key Resources** | ASHVA nutrition formula and brand, e-commerce platform, MongoDB data and records, volunteer network, supplier/shipping partners, admin team. |
| **7. Key Activities** | Product sourcing, blending and packing; order fulfilment; donation verification and receipting; volunteer recruitment and management; event planning; welfare outreach; platform maintenance. |
| **8. Key Partnerships** | Ingredient suppliers and packers, logistics/courier partners, veterinarians and farriers, UPI/payment providers, animal-welfare NGOs, corporate CSR sponsors, hosting/AI vendors (Vercel, Render, MongoDB Atlas, Groq). |
| **9. Cost Structure** | Cost of goods (ingredients, packing, shipping), hosting and API costs (low at MVP), marketing and outreach, volunteer support, salaries/admin, payment-gateway fees, domain and compliance. |

### 9.2 Pricing / contribution logic (from the catalog)

| Pack | Retail | Bulk | Approx. serving | Positioning |
|---|---|---|---|---|
| 1 kg | ₹250 | ₹210 | ~25 days | Trial & daily upkeep ("Best for Trial") |
| 2 kg | ₹480 | ₹420 | ~50 days | Monthly working-horse pack ("Most Popular") |
| 5 kg | ₹900 | ₹780 | ~4 months | Value / stables pack |

The staged ladder converts a first-time trial into a recurring monthly purchase, while bulk pricing secures stable and institutional buyers.

### 9.3 Sustainability model

Short term: donation-led + product margin. Medium term: stable contracts, recurring subscriptions and CSR partnerships. Long term: a self-sustaining social enterprise where product revenue funds welfare programmes, with donations reserved for rescue and medical care.

---

## 10. Technical Approach and Benefits

### 10.1 Technical approach, layer by layer

| Area | Approach | Why it was chosen |
|---|---|---|
| **Architecture** | Decoupled SPA + REST API (MERN) | Independent deploys, clear separation of UI and business logic, easy to add mobile clients later |
| **Frontend structure** | Feature-foldered `pages/`, `components/`, `services/`, `context/`, `hooks/`, `routes/` | Discoverable code; each feature owns its styles and service calls |
| **Central API client** | Single Axios instance with base URL and auth interceptor | One place for token handling and error handling; no repeated config |
| **Server-side product source** | `Product` model + `productService` (client catalog mirrors it) | Prices and stock are authoritative on the server; UI never trusts the client |
| **Dual pricing** | `priceType` = retail/bulk stored per order line | Supports both individual and institutional buyers with one schema |
| **Auth & RBAC** | JWT + `protect` middleware + role/status checks; `ProtectedRoute` / `RoleRoute` client guards | Stateless scaling; defence in depth (UI guard *and* server check) |
| **Single login, role routing** | One `/login`, redirect by role | Simpler UX; `/admin` and `/volunteer` are never advertised to customers |
| **Layered security** | Helmet, CORS allow-list, rate limiting, mongo-sanitize, malicious-input detection, body limits, HTTPS check, security logging | Protects public forms and admin APIs with minimal code |
| **Notifications** | `Notification` collection written by controllers; polled/rendered in dashboards | Decoupled, replayable, works even if the user is offline |
| **Automation** | `node-cron` jobs (stale-shop detection, notification repeats) | Replaces manual follow-up; keeps volunteer reporting honest |
| **Messaging** | Threaded `AdminReply` with `senderRole` and status | Structured admin↔volunteer conversations tied to events/volunteers |
| **AI assistant** | Groq LLM with deterministic keyword fallback and on-topic system prompt | Instant answers with graceful degradation and controlled scope |
| **Email** | Nodemailer wrapped in `sendEmail.js`, failures caught non-fatally | Donation receipts never block the transaction |
| **Resilience** | Every controller wrapped in try/catch → `errorMiddleware`; email/AI failures isolated | A third-party outage cannot take down checkout or donations |
| **Performance** | Vite build + CDN, compression, Mongo indexes on query fields | Fast first paint on low-end mobile devices |
| **Observability** | `securityLog` util, request metadata on contacts, QA screenshot scripts | Traceable incidents and visual regressions |
| **Deployment** | Vercel + Render + Atlas, env-var driven config, `.env.example` templates | Zero-code-change promotion between environments |

### 10.2 Benefits of the technical approach

**For the business**
- Low capital expenditure: free/low-cost managed services scale with demand.
- Fast iteration: separate deploys mean a UI tweak never risks the API.
- Auditability: every donation, contact and order is a persisted, queryable record.
- Extensibility: adding a payment gateway, mobile app, regional languages or analytics touches isolated layers.

**For users**
- Mobile-first responsive experience with clear flows for buying, donating and getting help.
- Immediate answers from the assistant, with a human fallback through the contact inbox.
- Traceable orders and receipted donations build confidence.

**For the team**
- Consistent patterns: controllers, services, middleware and models are predictable, so onboarding is quick.
- Defence in depth on security without bespoke cryptography.
- Existing QA scripts (`run-qa.mjs`, `qa-mobile.mjs`, `contact-e2e.mjs`) allow fast visual and end-to-end verification.

**For the mission**
- Data captured today (orders, donations, feedback, impact counters) becomes the evidence base for grants, CSR decks and outcome reports.

---

## 11. Roadmap / Future Enhancements

1. **Automated payments** — Razorpay/UPI webhook with signature verification; auto-mark donations verified and orders paid.
2. **Order-to-shop routing** — automatic assignment of orders to the nearest active volunteer shop with delivery tracking.
3. **Multilingual UI** — Hindi and key regional languages for owner-facing pages.
4. **PWA + lightweight admin app** for volunteers in low-connectivity areas.
5. **Impact analytics dashboard** — horses fed, cities covered, funds deployed, with exportable CSR reports.
6. **Inventory sync** — live stock decrement on order and low-stock alerts.
7. **Notifications** — push/WhatsApp alerts for order status, event approval and stale-shop reminders.
8. **Multi-admin roles** with audit logs and approval workflows.
9. **80G-ready donation module** — certificates, annual statements, PAN validation.

---

## 12. Conclusion

ASHVA Wellness converts a fragmented, manual welfare effort into a measurable digital operation. It solves the nutrition problem with a real product, the funding problem with a receipted donation flow, and the people problem with a managed volunteer network — supported by an AI assistant, layered security and a very low operating cost. The stack is mainstream, the deployment is live, and the architecture leaves clear, isolated paths for payments, regional languages, analytics and scale to new cities.

---

*Document generated from the current codebase: `src/` (React 19 + Vite routes, services, contexts), `backend/` (Express routes, controllers, Mongoose models, cron jobs, security middleware), `docs/` and deployment configs (`render.yaml`, `vercel.json`).*
