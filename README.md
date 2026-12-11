# Wedding Invitation Website

A sealed envelope that guests tap to open. The card slides out and the full invitation follows:
countdown, your story, ceremony and reception details with directions, the day's schedule,
dress code, gallery, an RSVP form, FAQs, and an "Add to calendar" button.

## 1. Add your details

Open `public/index.html` and find the `CONFIG` block near the bottom (look for ✏️).
Change the names, date, venues, schedule, story, FAQs and so on there. Nothing else needs editing.

- **Photos**: put them in `public/photos/`, then set
  `couplePhoto: "photos/couple.jpg"` and `gallery: ["photos/1.jpg", "photos/2.jpg", ...]`.
- **Music**: add `public/music.mp3` and set `music: "music.mp3"`. It starts playing when the envelope is opened.
- **Personalised links**: add `?to=` to the link you send each guest:
  `https://your-site.workers.dev/?to=The%20Khan%20Family`
  The envelope then reads "Dear The Khan Family", and their name is already filled in on the RSVP form.

## Project layout

```
public/index.html   the invitation page
src/worker.js       serves the page and handles /api/rsvp
wrangler.jsonc      Cloudflare Workers config
```

## 2. Deploy to Cloudflare (Workers, connected to GitHub)

Dashboard → Workers & Pages → Create → Import a repository → pick this repo.
Leave the build command empty and keep the deploy command `npx wrangler deploy`. Click **Deploy**.
Every push to `main` then redeploys automatically.

Until RSVP saving is set up, the form falls back to opening **WhatsApp** (set `whatsapp:` in CONFIG)
or **email** (set `email:`).

## 3. Turn on RSVP saving (optional)

1. Dashboard → Storage & Databases → **KV** → Create namespace (e.g. `wedding-rsvps`). Copy its **ID**.
2. In `wrangler.jsonc`, uncomment the `kv_namespaces` line and paste the ID in.
3. Your Worker → Settings → **Variables and Secrets** → add a **Secret** `ADMIN_KEY` = a password you choose.
4. Push the change. Cloudflare redeploys by itself.

To see every reply plus a headcount, open:
`https://your-site.workers.dev/api/rsvp?key=YOUR_ADMIN_KEY`

## Custom domain
Your Worker → Settings → Domains & Routes → Add a custom domain (e.g. `sarahandadam.com`).
