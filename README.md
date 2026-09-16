# 🛍️ Services Marketplace Backend Engine (Urban Clap Variant)

A production-ready, role-based backend architecture designed to support a high-retention, two-sided gig-economy marketplace (Customers & Service Providers). This infrastructure bridges the gap between deep technical implementation and critical marketplace growth economics.

---

## 📑 Core Strategic Context & Product Alignment

Every architectural decision in this codebase was engineered to address specific user behavior patterns, lower transaction friction, and mitigate churn risks typical of localized marketplace platforms.

🔗 **Read the Deep-Dive Strategic Framework:** [When ₹30 Feels Like a Tax: Fixing a Silent Churn Driver in Small-Town Quick Commerce](https://notion.site)

### 🎯 Key Product Strategy Solves:
* **The Trust & Access Vector:** Designed a strict role-based architecture with modular permission levels to establish platform authority between non-technical service professionals and retail clients.
* **Churn Mitigation Pipeline:** Implemented secure transactional states to protect the booking-to-review loop, explicitly reducing off-platform transaction leakage (a primary failure metric in localized service marketplaces).

---

## 🚀 Key Product Capabilities & Technical Features

* **Two-Sided Identity Layer:** Fully separated customer and vendor profiles allowing context-specific metadata tracking (pricing tiers, service areas, and availability matrixes).
* **Robust Lifecycle Integrity:** Secured state changes from initial request booking, through active status updates, to post-service user verification loops.
* **Security & Verification Infrastructure:** End-to-end stateless authorization workflows powered by JWT tokens, ensuring fast mobile API handshakes and secure session states.

---

## 🛠️ Technology Stack & Architecture

* **Runtime & Framework:** Node.js, Express.js (High-concurrency, asynchronous routing engine)
* **Identity Management:** Stateless JSON Web Tokens (JWT Auth) for cryptographically signed access tokens
* **Data Layer Integration:** Modular schema validation mapping distinct relations for service matching engines

---

## 🏗️ Technical PM Trade-Off Analysis

During development, critical system trade-offs were made to balance engineering performance against market-facing user experiences:

* **Stateless JWT vs. Stateful Sessions:** Chose stateless JWT authentication pipelines to keep API gateway loads minimal for mobile clients in low-connectivity regions (Tier 2/3 markets), prioritizing immediate app responsiveness over server-side instant token revocation control.
* **Modular Permissioning Architecture:** Implemented role checks directly inside the routing layer rather than burying rules inside data controllers. This design choice shortens future feature iteration cycles for growth squads testing custom multi-tier fee structures or priority service lanes.

---

## ⚡ Setup & Local Execution

### Prerequisites
* Ensure you have **Node.js** (v16.x or higher) and **npm** installed.

### Installation
1. Clone the repository:
   ```bash
   git clone https://github.com
   cd urban-clap-api
   ```

2. Install production dependencies:
   ```bash
   npm install
   ```

3. Configure environmental layers (`.env` file initialization):
   ```env
   PORT=5000
   JWT_SECRET=your_secure_cryptographic_key_here
   ```

4. Launch the local environment:
   ```bash
   npm start
   ```
   The engine will initialize and start serving endpoint schemas on `http://localhost:5000`.

---

## 📈 System Metrics & Evaluation Goals
* **North Star Objective:** Zero data mismatch during high-frequency matching intervals.
* **Target Latency Profile:** Sub-200ms verification checks across standard REST endpoints to lower checkout drop-off rates.
