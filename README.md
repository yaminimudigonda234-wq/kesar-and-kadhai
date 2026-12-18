# Kesar & Kadhai — South Asian Culinary Journal

An editorial food blog and seasonal recipe journal celebrating Indian and South Asian home cooking. Built with pure HTML, CSS, and vanilla JavaScript — zero build tools required, ready to host on **GitHub** and deploy in under a minute on **Vercel**.

## Features

- **Editorial Magazine Layout**: Warm parchment palette, serif masthead typography (`Cormorant Garamond` + `Lora`), asymmetric hero spread, drop caps, pull quotes, and custom food photography.
- **Seasonal & Format Filtering**: Browse across **Monsoon**, **Winter**, **Summer**, and **Festive** tables, and switch between **Stories** and **Recipes**.
- **Interactive Recipe & Story Reader**:
  - Dynamic **Servings Scaler** (`2`, `4`, `6`, `8`) that recalculates ingredient quantities automatically.
  - Checkable ingredient list.
  - Step-by-step **Cook Mode** with large readable typography and progress bar.
  - Clean print stylesheet for printing recipes directly.
- **Live Search (`Ctrl+K` / `Cmd+K`)**: Instant client-side search across titles, regions, seasons, authors, and ingredients.
- **Saved Reading List**: Bookmark favorite recipes and essays (persisted in browser `localStorage`).
- **Interactive Spice Pantry Shelf**: Reference guide covering six foundational South Asian staples.
- **Newsletter Signup**: Client-side validated subscription form with confirmation feedback.

## Project Structure

```text
kesar-and-kadhai/
├── index.html          # Main semantic editorial markup
├── styles.css          # Design system, layout, modals & print styles
├── data.js             # Stories, tested recipes & pantry glossary data
├── app.js              # Filtering, search, cook mode, scaler & bookmarks
├── vercel.json         # Clean URLs, caching & security headers for Vercel
├── .gitignore
└── assets/
    └── images/         # Bespoke editorial food photography
```

## Run Locally

Open `index.html` directly in your browser — no `npm install` or build step needed.

## Deploy with GitHub & Vercel

### Step 1: Put the project on GitHub
1. Create a new empty repository on [github.com/new](https://github.com/new) named `kesar-and-kadhai`.
2. **Option A (No Git required — easiest in browser):** On the new repository page, click **uploading an existing file**, drag all files and the `assets/` folder into the uploader, and click **Commit changes**.
3. **Option B (Using Git CLI):**
   ```bash
   git init
   git add .
   git commit -m "Initial commit: Kesar & Kadhai culinary journal"
   git branch -M main
   git remote add origin https://github.com/<your-username>/kesar-and-kadhai.git
   git push -u origin main
   ```

### Step 2: Deploy on Vercel
1. Go to [vercel.com/new](https://vercel.com/new) and sign in with GitHub.
2. Click **Import** next to your `kesar-and-kadhai` repository.
3. Leave the **Framework Preset** as **Other** (and **Build Command** / **Output Directory** blank — this is a zero-build static site).
4. Click **Deploy**. Your site will be live on a `https://*.vercel.app` URL with automatic redeployments every time you push updates to GitHub!

## Adding a New Recipe or Story

Open `data.js` and add a new object inside `window.JOURNAL_ENTRIES` following the existing fields (`id`, `type`, `season`, `region`, `title`, `excerpt`, `image`, `ingredients`, `steps`, `chefNote`). Commit the change to GitHub and Vercel will automatically redeploy.
