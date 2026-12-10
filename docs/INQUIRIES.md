# Inquiries and tracking

The site exists to bring in qualified inquiries: people who say what they want (buy, build or invest) and their rough budget. Every page ends in an inquiry form or a clear way to it, and WhatsApp is always one tap away as the faster option.

## How an inquiry travels

```
InquiryForm (browser)
  └─ POST /api/inquiry  (JSON)
       ├─ production on Cloudflare → worker/index.ts
       └─ dev / staging on Node    → src/pages/api/inquiry.ts
            └─ src/lib/inquiry.ts: validate, then deliver
                 ├─ email through Resend   (RESEND_API_KEY + INQUIRY_TO + INQUIRY_FROM)
                 └─ webhook                (INQUIRY_WEBHOOK_URL: CRM, Zapier, Make, Google Sheets)
```

Both runtimes run the same checks as every API route here: same-origin, rate limit (5 per 10 minutes per IP), 16 KB body cap, a strict schema, Turnstile when its secret is set, a honeypot field, and generic error messages.

If neither destination is set, production answers "not connected" and the form offers WhatsApp, prefilled with what the visitor typed. On `npm run dev` the inquiry is only logged to the terminal.

## What the team receives

The subject line reads `New inquiry: Buy · USD 250,000 – 500,000 · Villa name (Jane Doe)`. The body has interest, budget, project, name, email, phone, the page it came from, the campaign it came from (`utm_*` from the first page of the visit, or the referring site), and the message. Reply-to is the visitor's email.

The webhook gets the same fields as JSON, plus `subject` and `receivedAt`.

## Setting it up on Cloudflare

Cloudflare dashboard → Workers & Pages → `bbg` → Settings → Variables and Secrets. Add as **Secret**:

| Name | Example | Notes |
|---|---|---|
| `RESEND_API_KEY` | `re_…` | From resend.com, after verifying the sending domain. |
| `INQUIRY_TO` | `sales@balibuildersgroup.com` | Comma-separate several addresses. |
| `INQUIRY_FROM` | `BBG Website <website@balibuildersgroup.com>` | Must be on the domain verified in Resend. |
| `INQUIRY_WEBHOOK_URL` | `https://hooks.zapier.com/…` | Optional. Use it to log every lead in a sheet or CRM. |
| `TURNSTILE_SECRET_KEY` | `0x4…` | Optional but recommended. Pair it with the build variable `PUBLIC_TURNSTILE_SITE_KEY`. |
| `SITE_URL` | `https://balibuildersgroup.com` | Also a build variable already; the Worker uses it for the origin check. |

Then send a test inquiry from the live site and check it arrives.

For the Node server (staging), put the same names in `.env`.

## Editing the form

Keystatic → **Inquiry Form**: the labels of the three interests, the budget ranges, the thank-you text and the privacy note. The three answers themselves stay buy, build and invest, so reports stay comparable.

The budget ranges were set as a starting point. **Ask the PMs to confirm them.**

Project and service pages fill in the project themselves; each project can preselect the usual interest (Keystatic → Projects → *Inquiry: preselected interest*).

## Tracking

`src/lib/track.ts`, started on every page from `Layout.astro`, sends GA4 events through the existing consent setup (`organisms/Analytics.astro`):

| Event | When | Parameters |
|---|---|---|
| `generate_lead` | An inquiry was delivered | `interest`, `budget`, `project`, `form_location` |
| `whatsapp_click` | Any `wa.me` link was clicked | `link_location` (floating-button, project-header, inquiry-section…), `project`, `page_path` |

In GA4 → Admin → Events, mark both as **key events**. Add `interest`, `budget`, `project` and `link_location` as custom dimensions (event scope) to break leads down by them.

Without `PUBLIC_GA_ID` the events go to `window.dataLayer`, so Google Tag Manager can pick them up instead.

To mark a new area for `link_location`, put `data-track-area="name"` on its wrapper.
