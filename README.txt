================================================================================
BANBATT LIVE WALL — COMPLETE SETUP & DEPLOYMENT GUIDE
================================================================================

FILES INCLUDED:
1. index.html   — Visitor Mobile Page (2s Welcome animation -> Main Gallery & Comments + Header Language Switcher)
2. wall.html    — Projector Live Wall Page (1920x1080 2-column QR + Real-Time Approved Comments)
3. admin.html   — Single-Admin Control Panel (Moderation, Photos, Languages, Theme Editor)
4. README.md    — GitHub Push & Cloudflare Pages Deployment Guide
5. README.txt   — Complete Setup & Security Rules Guide

--------------------------------------------------------------------------------
MODE 1: INSTANT LOCAL PREVIEW (ZERO SETUP)
--------------------------------------------------------------------------------
Out of the box, firebaseConfig.apiKey is set to "PASTE_HERE" in each HTML file.
In this mode, all three pages run in Local Live Sync Mode using localStorage and
BroadcastChannel—open index.html, wall.html, and admin.html in separate tabs in
the same browser to test real-time comments, approvals, themes, and languages
instantly.

Default Local Preview Admin Credentials:
- Email:    admin@banbatt.org
- Password: banbatt2026

--------------------------------------------------------------------------------
MODE 2: PRODUCTION SETUP WITH FIREBASE + CLOUDINARY + CLOUDFLARE PAGES
--------------------------------------------------------------------------------

STEP 1 — CREATE FIREBASE PROJECT
1. Go to https://console.firebase.google.com/ and create a new project.
2. Enable Authentication:
   - Open Build -> Authentication -> Get Started.
   - Enable "Email/Password" sign-in provider.
   - Go to Users -> Add User and create your single Admin account (email + password).
3. Enable Cloud Firestore:
   - Open Build -> Firestore Database -> Create Database.
   - Choose Production Mode and select your nearest region.
4. Register Web App & Copy Config:
   - Project Settings (gear icon) -> Your Apps -> Add Web App (</>).
   - Copy the firebaseConfig object.
5. Paste firebaseConfig into all 3 HTML files:
   - Open index.html, wall.html, and admin.html.
   - Replace the placeholder const firebaseConfig = { apiKey: "PASTE_HERE", ... }
     near the top of the <script type="module"> block in each file.

STEP 2 — CONFIGURE FIRESTORE SECURITY RULES
Paste the following rules in Firestore Database -> Rules -> Publish:

rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    function isAdmin() {
      return request.auth != null;
    }

    match /settings/{docId} {
      allow read: if true;
      allow write: if isAdmin();
    }

    match /languages/{langId} {
      allow read: if true;
      allow write: if isAdmin();
    }

    match /translations/{keyId} {
      allow read: if true;
      allow write: if isAdmin();
    }

    match /photos/{photoId} {
      allow read: if true;
      allow write: if isAdmin();
    }

    match /scans/{scanId} {
      allow read: if true;
      allow create: if request.resource.data.keys().hasAll(['language_selected', 'created_at'])
                    && request.resource.data.language_selected is string
                    && request.resource.data.language_selected.size() <= 16;
      allow update, delete: if isAdmin();
    }

    match /comments/{commentId} {
      allow read: if true;
      allow create: if request.resource.data.keys().hasAll(['name', 'message', 'language', 'status', 'created_at'])
                    && request.resource.data.status == 'approved'
                    && request.resource.data.name is string
                    && request.resource.data.name.size() <= 60
                    && request.resource.data.message is string
                    && request.resource.data.message.size() >= 1
                    && request.resource.data.message.size() <= 400;
      allow update, delete: if isAdmin();
    }
  }
}

STEP 3 — CLOUDINARY PHOTO & LOGO HOSTING
1. Create a free account at https://cloudinary.com/.
2. Upload your event photos and logo in the Cloudinary Media Library and copy
   the HTTPS URLs, OR create an Unsigned Upload Preset in Settings -> Upload ->
   Upload Presets so you can upload directly from admin.html.
3. Paste your Logo URL inside admin.html -> Theme & Content -> Logo URL.
4. Add event photos inside admin.html -> Photos -> Add Event Photo.

STEP 4 — GOOGLE TRANSLATE API KEY (OPTIONAL)
- Inside admin.html -> Theme & Content, you can paste a Google Cloud Translation
  API key. All photo titles, descriptions, welcome text, and newly added
  languages will auto-translate using Google Translate.
- If left blank, the app automatically falls back to LibreTranslate / MyMemory /
  built-in phrasebooks and English fallback (never leaving fields blank).

STEP 5 — DEPLOY TO CLOUDFLARE PAGES (STATIC HTML)
1. Put index.html, wall.html, admin.html (and any custom assets) into one folder.
2. Open Cloudflare Dashboard -> Workers & Pages -> Create -> Pages -> Direct Upload.
3. Upload the folder and deploy.
4. Open https://your-domain.pages.dev/wall.html on the projector screen.
   The QR code automatically updates to match your live domain!
5. Open https://your-domain.pages.dev/admin.html on your laptop/phone to moderate
   comments, upload photos, and manage languages live.
================================================================================
