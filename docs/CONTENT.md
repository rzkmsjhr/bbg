# Content guide for the BBG team

Everything on the site is edited in Keystatic, the CMS at `/keystatic` (reach it through the CMS link on the staging site). No developer needed.

**How a change goes live.** Keystatic saves every change as a commit in the site's Git repository. Cloudflare rebuilds the site when the repository changes, and the new version is live a few minutes later. For the team to edit online (not on a developer's laptop), Keystatic must run in GitHub mode (`KEYSTATIC_STORAGE_KIND=github`, see `docs/AGENCY_STANDARDS.md` or ask the developer). In local mode, changes stay on the computer they were made on until a developer commits and pushes them.

## Where things live

| You want to change… | Keystatic → |
|---|---|
| A project: status, facts, photos, text | **Projects** |
| A service and its page | **Services** |
| Home, About, Buying in Bali, Contact, the Projects and Services overview pages | **Pages** |
| Budget ranges and labels of the inquiry form | **Inquiry Form** |
| Phone, email, office address, logo, default social image | **Site Settings** |
| Menu links and the header button | **Navigation** |
| An old or changed URL that should forward | **Redirects** |

## Adding a project

1. Projects → **Add**. The name becomes the URL (`/projects/<name>/`).
2. **Status** drives the filter on the Projects page.
3. **Key facts**: label + value pairs, shown at the top of the page and on the card (first three). Only confirmed facts: bedrooms, land size, ownership, handover, price "from" if the PMs approve it. Never estimate.
4. **Cover photo**: landscape, at least 1600px wide. It is also the picture when someone shares the link on WhatsApp or Instagram. Fill in the alt text (what the photo shows).
5. **Gallery**: as many photos as you like; the page shows five and the rest open in the viewer.
6. **Map: place** adds the Location section with a Google map and the "View on map" link. Enter what you would type into Google Maps: an area ("Seminyak, Bali"), an address or coordinates. Tick **this is the exact location** only when it is; otherwise the page says the map shows the area. Leave the place empty for no map.
7. **Inquiry: preselected interest**: what most people asking about this project want (usually *Buy*).
8. **Show on the homepage** puts it in the home gallery. **Order**: lower numbers first.

Photos you upload are resized automatically for phones; upload the best original you have.

## Changing a project's URL or removing a project

Add a redirect (Keystatic → Redirects) from the old URL to the new one, or to `/projects/`, so links in old Instagram posts still work.

## Writing rules

- Short. Most visitors read on a phone, coming from Instagram.
- Every page ends with one next step: the inquiry form or WhatsApp.
- No invented facts, figures, prices or legal statements. If something is missing, ask the PMs.

## Open questions for the PMs

Nothing below was guessed: where an answer was missing, the site leaves the item out or hands the question to the team ("ask us"). Fill these in through Keystatic once confirmed.

| # | Question | Where it goes | Now on the site |
|---|---|---|---|
| 1 | Status of each development: for sale, under construction, coming soon, sold out? | Projects → Status | Bingin Sentosa I, II, III and The Icons show **Ask for availability** |
| 2 | Are Villa Sentosa Seminyak and Villa Lovina finished, client builds, or for sale? And where exactly is Villa Lovina? | Projects → Status, Location | Both **Completed**; Lovina location "Beachfront, Bali", and no map until the place is confirmed |
| 3 | Prices, or a "from" price, per project, if the PMs want them public | Projects → Key facts | None shown |
| 4 | Ownership type and term per project (leasehold years, extension, freehold via PT PMA…) | Projects → Key facts | None shown |
| 5 | Handover or completion dates | Projects → Key facts | None shown |
| 6 | Budget ranges for the inquiry form | Inquiry Form → Budgets | Five placeholder ranges (under USD 250k up to over USD 1M, plus "Not sure yet"). **Confirm or replace before launch.** |
| 7 | The experience figure: the old site says 20+ years, 30+ years combined, and 12 years in different places. Which is right? | Pages → Home → Facts; Services → Construction text | Home shows 20+, 30+, 12 and 5 as on the old site |
| 8 | Bingin Sentosa I land size: 2,253.21 m² or 2,242 m²? | Projects → Bingin Sentosa I → Key facts | 2,253.21 m² |
| 9 | Buying in Bali: how can a foreigner hold property, the buying process, costs and taxes, permits and typical timelines. Reviewed by BBG's notary or legal advisor. | Pages → Buying in Bali | Steps describe BBG's own services only; the FAQ answers say "ask us". The page is **hidden from Google** (SEO → No index) until this is written. |
| 10 | Team: names, roles and photos, if they should appear on About | Pages → About us | Not shown |
| 11 | Client reviews or testimonials with permission to publish | A new section on Home or About | Not shown |
| 12 | Which inbox receives inquiries, and from which address they are sent | Cloudflare secrets `INQUIRY_TO`, `INQUIRY_FROM` (`docs/INQUIRIES.md`) | Not connected: the form asks visitors to use WhatsApp |
| 13 | The exact address or Google Maps pin of each project, or confirmation that only the area may be public | Projects → Map: place | Maps show the area only (Bingin Beach, Babakan, Seminyak) |

Background and sources for each question: `docs/notes/content-inventory.md`.
