# Put the Bandung trip app online with a shared bill splitter

This works the same way as the Chengdu site. Your friend opens one normal web link, with no Claude or Google account needed. You both see the same expenses, and you can add the site to your home screen as an app.

You need about 10 minutes.

---

## Part 1: Google Sheet (stores the expenses)

1. Go to sheets.new and name the sheet **Bandung split**.
2. Open the menu **Extensions → Apps Script**.
3. Delete everything in the editor, paste the whole of `Code.gs`, then press **Save**.
4. Click **Deploy → New deployment**.
   - Click the gear next to "Select type" and choose **Web app**.
   - Execute as: **Me**
   - Who has access: **Anyone**
   - Click **Deploy**.
5. Authorise it with **Advanced → Go to (project name) (unsafe) → Allow**. The warning appears because Google hasn't reviewed your own script. The script only touches this one sheet.
6. Copy the **Web app URL**, which ends in `/exec`.

## Part 2: Edit config.js

Open `config.js` in TextEdit and change two things:

```
window.TRAVELLERS = ["Zaini", "Your friend's name"];
window.SPLIT_API = "https://script.google.com/macros/s/AKfy.../exec";
```

Leave `SPLIT_CODE` as it is, because it matches the code in `Code.gs`. Save the file.

## Part 3: GitHub Pages (hosts the website)

1. On github.com, click **+ → New repository**, name it `Bandung-Trip`, set it to **Public**, and click **Create repository**.
2. Click **uploading an existing file**. Drag in all the files in this folder except `Code.gs` and `SETUP.md`:
   - `index.html`, `config.js` and `manifest.webmanifest`
   - `icon-192.png`, `icon-512.png`, `apple-touch-icon.png` and `favicon-32.png`
   - every `.jpg` photo

   Everything sits at one level, so nothing gets lost when GitHub flattens folders. Click **Commit changes**.
3. Go to **Settings → Pages**. Under "Branch", choose **main** and **/ (root)**, then click **Save**.
4. After 1 to 2 minutes your link appears: `https://zayn1992.github.io/Bandung-Trip/`

## Add it to your phone as an app

- **iPhone:** open the link in Safari, tap **Share**, then **Add to Home Screen**.
- **Android:** open the link in Chrome, tap the **⋮** menu, then **Install app** or **Add to Home screen**.

---

## Good to know

- Each phone syncs every 20 seconds and whenever you reopen the app.
- Adding an expense needs internet. If saving fails, the form keeps what you typed, so tap Add again later.
- The Google Sheet is the master copy. Open it anytime to fix a typo.
- If you edit `Code.gs` later, go to **Deploy → Manage deployments → pencil → Version: New version → Deploy**. The URL stays the same.
