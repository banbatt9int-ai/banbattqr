# BANBATT Live Wall

Live event photo gallery, multi-language visitor comment wall, 1920x1080 projector display, and single-admin control panel.

## Included Pages

- `index.html` — Visitor Mobile Page (2-second Bangladesh flag welcome animation → direct entry to main gallery & comment boxes, plus header language switcher)
- `wall.html` — Projector Live Wall (`1920x1080` split layout with dynamic QR code & real-time approved comments)
- `admin.html` — Admin Control Panel (comment moderation, Cloudinary photo upload + auto-translation, language manager, live theme editor)

---

## 1. Push to GitHub

Run these commands inside the project folder:

```bash
git init
git add .
git commit -m "Initial commit: BANBATT Live Wall"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
git push -u origin main
```

---

## 2. Publish on Cloudflare Pages (via GitHub)

1. Open **Cloudflare Dashboard** → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
2. Select your GitHub repository.
3. Configure **Build settings**:
   - **Framework preset**: `Vite` (or `None`)
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
   *(Alternative Static Option: Leave Build command empty and set Build output directory to `/`)*
4. Click **Save and Deploy**.

Your live URLs will be:
- Visitor Page: `https://your-project.pages.dev/`
- Projector Wall: `https://your-project.pages.dev/wall.html` (or `/wall`)
- Admin Panel: `https://your-project.pages.dev/admin.html` (or `/admin`)

The QR code on `wall.html` automatically adapts to your Cloudflare Pages domain.

---

## 3. Connect Firebase (Required for Multi-Device Live Sync in Production)

Without Firebase credentials, the app runs in **Local Live Sync Mode** (`localStorage` + `BroadcastChannel`, preview admin login: `admin@banbatt.org` / `banbatt2026`) for single-browser testing.

For live multi-device sync across mobile visitors, projector screen, and admin:
1. Create a Firebase project at https://console.firebase.google.com/
2. Enable **Authentication → Email/Password** and add your single Admin user.
3. Enable **Cloud Firestore** and publish the security rules from `README.txt`.
4. Paste your `firebaseConfig` object at the top of `index.html`, `wall.html`, and `admin.html`, then commit and push to GitHub so Cloudflare Pages automatically redeploys.
