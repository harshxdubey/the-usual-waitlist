# the usual. waitlist: connect to Google Sheet

About 5 minutes. Do it from the Google account you want to own the list.

## 1. Make the sheet
1. Open https://sheets.new and name the sheet **the usual. waitlist**.
2. Share it with Param (Editor) if he should see signups too.

## 2. Add the script
1. In the sheet: **Extensions → Apps Script**.
2. Delete what's in `Code.gs` and paste everything from `google-sheet-script.gs`.
3. Click **Save** (disk icon).

## 3. Publish it as a web app
1. **Deploy → New deployment**.
2. Gear icon next to "Select type" → **Web app**.
3. Execute as: **Me**. Who has access: **Anyone**.
4. Click **Deploy**, then **Authorize access** and allow it with your Google account.
   (Google shows "Google hasn't verified this app". That's normal for your own script:
   **Advanced → Go to … (unsafe)**.)
5. Copy the **Web app URL** (ends in `/exec`).

Check: open that URL in a browser. It should say `{"status":"live"}`.

## 4. Connect the page
In `index.html`, find this line near the bottom:

```js
const WAITLIST_ENDPOINT = "";
```

and paste the URL between the quotes.

## 5. Test
Open the page, join with your own number. A **Waitlist** tab appears in the sheet with:

| Joined at | Name | Phone | Wants | Source | Status | WhatsApp |
|---|---|---|---|---|---|---|

- **Wants**: which "I want this" button they tapped (blank if they used the main button)
- **Source**: from the link, e.g. share `yourlink?src=wework` or `?src=insta`; friends' shares come in as `friend`
- **Status**: dropdown: new / contacted / converted / not interested
- **WhatsApp**: click **Message** to open a chat with a hello already typed

Joining twice with the same number doesn't add a second row; the page says "You're already in".

## If you edit the script later
**Deploy → Manage deployments → pencil icon → Version: New version → Deploy.**
This keeps the same URL. ("New deployment" would give you a new URL to paste again.)
