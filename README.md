<div align="center">

<img src="./docs/rentlo-logo.svg" alt="Rentlo Logo" width="380" />

### Borrow &amp; Lend Nearby — AI-Verified Peer-to-Peer Rental Marketplace

<p>
  <img src="https://img.shields.io/badge/React-18%20%26%2019-111311?style=for-the-badge&logo=react&logoColor=DBFA52" alt="React" />
  <img src="https://img.shields.io/badge/Next.js-15-111311?style=for-the-badge&logo=next.js&logoColor=white" alt="Next.js" />
  <img src="https://img.shields.io/badge/Node.js-Express-111311?style=for-the-badge&logo=node.js&logoColor=DBFA52" alt="Node.js" />
  <img src="https://img.shields.io/badge/MongoDB-Atlas-111311?style=for-the-badge&logo=mongodb&logoColor=DBFA52" alt="MongoDB Atlas" />
  <img src="https://img.shields.io/badge/Google-Gemini%202.5%20Flash-111311?style=for-the-badge&logo=google&logoColor=DBFA52" alt="Gemini AI" />
  <img src="https://img.shields.io/badge/PWA-Installable-DBFA52?style=for-the-badge&logoColor=111311" alt="PWA" />
</p>

Rentlo connects people who own underused gear (headphones, cameras, drones, party speakers, power tools, camping gear) with neighbors who need them—backed by **Google Gemini AI condition verification**, **live Leaflet maps**, **WebRTC video meets with AI transcription summaries**, **in-person QR handovers**, and **Rentlo Vault** payouts.

</div>

---

## Screenshots

<table>
  <tr>
    <td align="center" width="33%">
      <img src="./docs/screenshots/live-map.jpg" alt="Live Rentals and Hotspots Map" width="100%" /><br/>
      <sub><b>Live Rentals &amp; Hotspots Map</b><br/>GPS tracking + Available &amp; Rented pins</sub>
    </td>
    <td align="center" width="33%">
      <img src="./docs/screenshots/explore-cards.jpg" alt="Explore Verified Gear" width="100%" /><br/>
      <sub><b>AI-Verified Gear Catalog</b><br/>Condition scores, use-cases &amp; daily/monthly rates</sub>
    </td>
    <td align="center" width="33%">
      <img src="./docs/screenshots/leaderboard.png" alt="Neighborhood Leaderboard" width="100%" /><br/>
      <sub><b>Neighborhood Leaderboard</b><br/>1-2-3 podium + points for QR-verified handovers</sub>
    </td>
  </tr>
</table>

---

## What's Working Now

### 1. Progressive Web App (`frontend/`) &amp; Landing (`landing/`)
- **Installable PWA:** `vite-plugin-pwa` manifest &amp; service worker + native `beforeinstallprompt` install banner on the app (`http://localhost:5173`) and an auto-appearing viewport **Install App** pop-up on the Next.js landing page (`http://localhost:3000`).
- **Mobile-First &amp; Responsive Desktop UI:** Native scrollbar-free mobile layout with a floating black pill bottom bar that expands the active tab label, paired with a desktop sidebar.
- **Google OAuth + Email/OTP Auth:** Sign in with Google (`POST /api/auth/google`), email/password, or OTP, followed by a 2-step onboarding flow with GPS map pin setup.

### 2. Google Gemini AI (`gemini-2.5-flash`) in Three Places
- **Host Photo Condition Check (`POST /api/ai/check-condition`):** Cross-checks uploaded item photos against the owner's description and recommends honest condition points if any wear/damage mismatch is detected.
- **Renter Pre-Booking AI Check:** Renters can inspect or upload handover photos to verify condition before paying.
- **Suggestive Item Chatbot (`POST /api/ai/suggest`):** Natural-language concierge (e.g., *"I'm hosting a party"*) that recommends needed gear and matches real available listings &amp; hosts nearby.
- **Video Call Transcript Summarizer (`POST /api/ai/summarize-meeting`):** Summarizes live WebRTC call transcriptions into agreed terms and pickup details.

### 3. Live Maps, Hotspots &amp; Swiggy/Zomato-Style Location Picker
- **Interactive Leaflet + OpenStreetMap Map (`NearbyRentalsMap.jsx`):** Shows your live GPS position, available item pins (`₹/day`), and active rental hotspots (`● Rented`).
- **Location Picker (`LocationPicker.jsx`):** Tap **Use Current Location** for GPS + Nominatim reverse-geocoding, or drag/tap the map pin to set an exact street/landmark in Setup, Profile, and Host Item.

### 4. Multi-Step Hosting, Unique IDs &amp; Visibility Control
- **5-Step Hosting Flow (`CreateListing.jsx`):** Category → Product name, brand, model, technical points &amp; **"Where will it be used?"** tags → Condition &amp; damage notes → Photo + Gemini AI check → **Per Day (2% fee)** or **Per Month (20% fee)** + hosting duration (`maxHostDays`) &amp; pickup pin.
- **Unique User &amp; Item Codes:** Every user gets a `userCode` (e.g., `SHRI0001`) and each hosted item gets `itemCode` (`SHRI00010001`, `SHRI00010002`) to distinguish identical items.
- **Smart Visibility &amp; Auto-Hide:** Newly hosted items default to **Off-Rent** until toggled live in **Rentals → Hosted**, and automatically hide from public search while rented out.
- **Public Host Profiles (`/users/:id`):** View any member's bio, address, points, rating, and all hosted items (**Up for Rent**, **Taken / Currently Rented**, or **Rental Off**) without exposing private payment or contact details.

### 5. WebRTC Video Meet, QR Handover, Rentlo Vault &amp; Leaderboard
- **Video Conference + Live Transcription (`VideoCallModal.jsx`):** Socket.IO-signaled WebRTC video/audio calls with Mute, Camera, End Call, live Web Speech API transcription, and 1-tap Gemini AI summary posted to chat.
- **In-Person QR Handover &amp; Live Timer (`Rentals.jsx`):** Paying generates a `qrCodeToken` QR pass; scanning it with the built-in camera/manual **QR Scanner** (`POST /api/bookings/scan-handover`) starts the live rental countdown timer and awards leaderboard points (`+50` owner, `+25` renter, `+15` for 4★+ reviews).
- **Rentlo Vault (`/wallet`) &amp; Razorpay:** Interactive animated `CardFolder` sleeve showing balance &amp; lifetime earnings, **2% (day/week)** and **20% (month)** commission settlement, **UPI / Bank** withdrawals, **1:1 Gift Cards &amp; Coupons**, **Add Money**, and full transaction history.

---

## Repository Structure

```text
Rentlo/
├── backend/                  # Node.js + Express + MongoDB Atlas + Socket.IO + Gemini AI
│   ├── src/
│   │   ├── configs/          # DB (Atlas + MemoryServer fallback), Cloudinary, Razorpay, seed
│   │   ├── controllers/      # Auth, Booking, Chat, Dispute, Listing, Payment, Review, User
│   │   ├── models/           # User, Listing, Booking, WalletTransaction, Conversation, Message, Review
│   │   ├── routes/           # /api/auth, /listings, /bookings, /payments, /wallet, /ai, /users, /chat
│   │   └── services/         # Gemini AI, Razorpay + Vault settlement, Booking, Listing, Review
│   └── package.json
├── frontend/                 # React 18 + Vite PWA Web App (port 5173)
│   ├── src/
│   │   ├── components/       # CardFolder, LocationPicker, NearbyRentalsMap, VideoCallModal, AskRentloAIModal
│   │   └── pages/            # Home, Explore, Rentals, Messages, Leaderboard, Wallet, Profile, PublicProfile
│   └── package.json
├── landing/                  # Next.js 15 + React 19 Marketing Landing Page (port 3000)
│   └── src/
│       ├── app/              # Home, About, How It Works, Pricing, Docs, Contact, Privacy, Terms
│       └── components/       # InstallAppButton (PWA popup), SiteChrome, CloudShader, ContactWithGlobe
└── docs/
    ├── rentlo-logo.svg
    └── screenshots/
```

---

## Running Locally

### 1. Backend (`http://localhost:5000`)
```bash
cd backend
npm install
# Configure backend/.env (MONGODB_URI, JWT_SECRET, GEMINI_API_KEY, GOOGLE_CLIENT_ID, RAZORPAY_*, CLOUDINARY_*)
node src/server.js
```

### 2. Frontend PWA (`http://localhost:5173`)
```bash
cd frontend
npm install
# Configure frontend/.env (VITE_API_URL=http://localhost:5000/api, VITE_GOOGLE_CLIENT_ID)
npm run dev
```

### 3. Landing Page (`http://localhost:3000`)
```bash
cd landing
pnpm install
# Configure landing/.env.local (NEXT_PUBLIC_DASHBOARD_URL=http://localhost:5173)
pnpm dev
```
