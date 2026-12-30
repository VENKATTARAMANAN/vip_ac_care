# VIPAC CARE — Complete Vite + React + Firebase Project

## What is included
- `package.json` — scripts (`dev`, `build`, `preview`) and dependencies (`react`, `react-dom`, `firebase`, `vite`, `@vitejs/plugin-react`)
- `vite.config.js` — Vite React plugin config
- `index.html` — HTML entry point
- `src/main.jsx` — React root mount
- `src/contact.js` — fallback phone and Instagram config
- `src/assets/Firebase.js` — Firebase app, Auth, and Firestore setup
- `src/assets/UseSettings.js` — live Firestore listener + Google Drive / URL / tel / WhatsApp helpers
- `src/assets/Admin.jsx` — email-and-password-only admin login and website settings panel
- `src/assets/callNow.jsx` & `src/assets/CallNow.css` — desktop contact popup wired to live settings
- `src/assets/ImageSlider.jsx` — slider component (styles in `src/App.css`)
- `src/App.jsx` & `src/App.css` — full website with **Admin Login** inside the top bar above the navbar and WhatsApp-only booking
- `vercel.json` — SPA rewrite so refreshing `/admin` on Vercel does not return 404
- `firestore.rules` — Firestore security rules locking writes to your admin email
- `.gitignore` — ignores `node_modules`, `dist`, and local env files

## Quick start
1. Requires **Node.js 20.19+ or 22.12+** (required by Vite 8).
2. Copy your existing `public/` assets (`logo_vector_final.svg`, `logo.png`, `whatsapp_vector.svg`, `insta_vector.svg`) into a `public/` folder inside this project root.
3. Replace `'admin@vipaccare.in'` in **both** `src/assets/Admin.jsx` (`ADMIN_EMAILS`) and `firestore.rules` with the exact admin email enabled in Firebase Authentication (Users tab, Email/Password sign-in enabled).
4. In Firebase Console -> Firestore Database -> Rules, paste `firestore.rules` and click **Publish**.
5. Run:
   ```bash
   npm install
   npm run dev
   ```
   To verify the production build before pushing to GitHub / Vercel:
   ```bash
   npm run build
   ```
*(If your existing GitHub repo `vip-ac-care` already has a working `package.json`, keep yours and just ensure `firebase` is installed via `npm install firebase`.)*
