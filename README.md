# Wedding Invitation Website

A sealed envelope that guests tap to open. The card slides out and the full invitation follows:
countdown, your story, ceremony and reception details with directions, the day's schedule,
dress code, gallery, an RSVP form, FAQs, and an "Add to calendar" button.

## 1. Add your details

Open `index.html` and find the `CONFIG` block near the bottom (look for ✏️).
Change the names, date, venues, schedule, story, FAQs and so on there. Nothing else needs editing.

- **Photos**: put them in a `photos/` folder next to `index.html`, then set
  `couplePhoto: "photos/couple.jpg"` and `gallery: ["photos/1.jpg", "photos/2.jpg", ...]`.
- **Music**: add `music.mp3` to the folder and set `music: "music.mp3"`. It starts playing when the envelope is opened.
- **Personalised links**: add `?to=` to the link you send each guest:
  `https://your-site.pages.dev/?to=The%20Khan%20Family`
  The envelope then reads "Dear The Khan Family", and their name is already filled in on the RSVP form.

## 2. Deploy to Cloudflare Pages

### Option A: Wrangler (recommended, includes RSVP saving)
```bash
npx wrangler login
npx wrangler pages deploy . --project-name=our-wedding
```
Your site goes live at `https://our-wedding.pages.dev`.

### Option B: Drag and drop
Cloudflare dashboard → Workers & Pages → Create → Pages → Upload assets → drag this folder in.
Drag-and-drop does not run the `functions/` folder, so RSVPs fall back to opening
**WhatsApp** (set `whatsapp:` in CONFIG) or **email** (set `email:`).

## 3. Turn on RSVP saving (optional, Option A only)

1. Dashboard → Storage & Databases → **KV** → Create namespace (e.g. `wedding-rsvps`).
2. Your Pages project → Settings → **Bindings** → Add → KV namespace. Set the variable name to `RSVPS` and choose the namespace.
3. Settings → **Variables and secrets** → add `ADMIN_KEY` = a password you choose.
4. Redeploy (run the `wrangler pages deploy` command again).

To see every reply plus a headcount, open:
`https://our-wedding.pages.dev/api/rsvp?key=YOUR_ADMIN_KEY`

## Custom domain
Pages project → Custom domains → Set up a custom domain (e.g. `sarahandadam.com`).
