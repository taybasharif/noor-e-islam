# NOOR E ISLAM (نورِ اسلام)

Complete bilingual (**Urdu / Arabic**, RTL) Islamic platform built with React, TypeScript, Tailwind CSS, Express, Node.js (`node:sqlite`), and astronomical Pakistan prayer calculations (`adhan`).

## Run on PC (Local)
```bash
npm install
npm run build
npm start
```
Or in development mode:
```bash
npm run dev
```
Open `http://localhost:3000`.

## Deploy to GitHub & Vercel
1. Push this repository to GitHub (`main` branch). The verified SQLite database (`data/noor-e-islam.db` with all 114 Surahs / 6,236 Ayat and 3,000 Hadith) is included and ready.
2. Import the GitHub repository in **Vercel**:
   - Framework Preset: **Other** (configured automatically by `vercel.json`)
   - Node.js Version: **24.x** (specified in `package.json`)
   - Build Command: `npm run build`
   - Output Directory: `dist/public`
3. Set Environment Variables in Vercel Project Settings (recommended for production):
   - `SESSION_SECRET`: 32+ character random string for admin cookies
   - `ADMIN_INITIAL_PASSWORD`: Admin password for `/admin` (username: `anabia`)

## Testing
```bash
npm test
```
