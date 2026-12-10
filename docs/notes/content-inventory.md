# Content inventory: balibuildersgroup.com (old WordPress site)

Captured 2026-12-10 with curl from the live site (WordPress + Elementor, Rank Math SEO). Text below is quoted or lightly cleaned from the pages; spelling mistakes of the source are kept where quoted (marked "sic" when it matters). Nothing here is invented: if a field is not on the site it says **not stated**. Items marked **(uncertain)** are inferences or likely errors on the old site and must be checked with the client before reuse.

Raw captures (HTML, extracted text, media index, Drive tree) were kept in the session scratchpad only, not in the repo.

---

## Old URLs

Source: `/sitemap_index.xml` (Rank Math). `/wp-sitemap.xml` and `/sitemap.xml` return the same index. `/post-sitemap.xml` and `/project-sitemap.xml` are 404. The index lists `page-sitemap1.xml`, `page-sitemap2.xml`, `page-sitemap3.xml` and `projects-sitemap.xml`.

### Pages (15 public URLs)

| URL | Page title (`<title>`) | Kind |
| --- | --- | --- |
| https://balibuildersgroup.com/ | Bali Builders Group \| Premium Bali Properties | Home |
| https://balibuildersgroup.com/about-us/ | About us - BALI BUILDERS GROUP | About |
| https://balibuildersgroup.com/projects/ | Projects - BALI BUILDERS GROUP | Project overview |
| https://balibuildersgroup.com/projects/bingin-sentosa-iii/ | Bingin Sentosa III Project - BALI BUILDERS GROUP | Project (custom post type `projects`, the only item in `projects-sitemap.xml`) |
| https://balibuildersgroup.com/bingin-sentosa-ii/ | Bingin Sentosa II - BALI BUILDERS GROUP | Project (page) |
| https://balibuildersgroup.com/bingin-sentosa-i/ | Bingin Sentosa I - BALI BUILDERS GROUP | Project (page) |
| https://balibuildersgroup.com/the-icons-at-babakan/ | The Icons at Babakan - BALI BUILDERS GROUP | Project (page) |
| https://balibuildersgroup.com/villa-sentosa-seminyak/ | Villa Sentosa Seminyak - BALI BUILDERS GROUP | Project (page) |
| https://balibuildersgroup.com/villa-lovina/ | Villa Lovina - BALI BUILDERS GROUP | Project (page) |
| https://balibuildersgroup.com/bbg-development/ | BBG Development - BALI BUILDERS GROUP | Service |
| https://balibuildersgroup.com/bbg-construction/ | BBG Construction - BALI BUILDERS GROUP | Service |
| https://balibuildersgroup.com/bbg-architectural/ | BBG Architectural - BALI BUILDERS GROUP | Service |
| https://balibuildersgroup.com/bbg-sourcing/ | BBG Sourcing - BALI BUILDERS GROUP | Service |
| https://balibuildersgroup.com/bbg-selling/ | BBG Selling - BALI BUILDERS GROUP | Service |
| https://balibuildersgroup.com/contact-us/ | Contact Us - BALI BUILDERS GROUP | Contact |

Note: Bingin Sentosa III is the only project under `/projects/<slug>/`; the other five projects are top-level pages. A rebuild that moves them under `/projects/` needs redirects for `/bingin-sentosa-i/`, `/bingin-sentosa-ii/`, `/the-icons-at-babakan/`, `/villa-sentosa-seminyak/`, `/villa-lovina/`, and the five `/bbg-*/` service pages if their slugs change.

### Posts, categories, other

- Blog posts: none. `wp-json/wp/v2/posts` returns `[]`; no post sitemap.
- Categories: only `Uncategorized` (https://balibuildersgroup.com/category/uncategorized/, 0 posts).
- Media library: `X-WP-Total: 588` attachments (the REST API returned 400 of them).

### Meta descriptions (from `<meta name="description">`)

| Page | Meta description |
| --- | --- |
| Home | Invest in Bali with Bali Builders Group (BBG). Explore premium villas, land, and real estate opportunities with a trusted Indonesian company. |
| BBG Development | Explore projects of all sizes, delivered by BBG's experienced in-house team from concept to completion. |
| Bingin Sentosa III | Prime land in Bingin, Uluwatu, minutes from beaches, restaurants, beach clubs, and shops, with stunning ocean views and world-class surfing. |
| Villa Sentosa Seminyak | Spacious 4-bedroom villa by BBG featuring en-suite bathrooms, a private pool, gazebo, modern interiors, and beautiful paddy field views. |
| Projects | Projects Archive - BALI BUILDERS GROUP |
| Others | First ~160 characters of the page's body copy (auto-generated). |

### Main menu (header)

- Home → `/`
- About us → `/about-us/`
- Services (no link, `#`) with sub-menu:
  - Development → `/bbg-development/`
  - Construction → `/bbg-construction/`
  - Architectural → `/bbg-architectural/`
  - Sourcing → `/bbg-sourcing/`
  - Selling → `/bbg-selling/`
- Projects → `/projects/`
- Contact Us → `/contact-us/`

The project detail pages are not in the menu; they are reached from `/projects/` cards ("Find out more") and from the service pages.

### Footer

- Headings: "Link", "Office", "Contact".
- Link: Home, About us, Projects, Contact Us.
- Office: "Bali Builders Group, Jl. Raya Babakan Canggu, Canggu, Kuta Utara District, Badung Regency, Bali 80351" (linked to Google Maps: https://goo.gl/maps/C7aGFEPTAvvn9BBw8).
- Contact: `+6282133530606` (tel link), `marketing@balibuildersgroup.com`, `@balibuildersgroup` (Instagram).
- "Created by MadeIndonesia" → https://madeindonesia.com
- Floating WhatsApp button → https://wa.me/6282133530606

---

## Projects

All six project pages share one Elementor template: intro section, a list of drive times, a "DEVELOPMENT PLAN" list, "FLOOR PLAN", "IMPRESSION EXTERIOR", "Impression Interior". Several pages still carry text copied from another project's template (flagged below).

**Fields not stated on any project page:** price, status (for sale / sold out / under construction / completed), ownership (leasehold/freehold, lease length), number of units, building size (except the two villas), number of bathrooms (except the two villas), completion or handover dates, payment terms, rental yield/ROI. The words "sold", "available", "price", "USD", "IDR", "leasehold", "freehold", "handover" do not appear anywhere on the site.

On `/projects/` the six projects are listed in this order: Bingin Sentosa III, Bingin Sentosa II, Bingin Sentosa I, The Icons At Babakan, Villa Sentosa Seminyak, Villa Lovina. Each card has an image, title, excerpt and "Find out more".

### Bingin Sentosa I

- URL: https://balibuildersgroup.com/bingin-sentosa-i/
- Local images: `public/images/bbg/projects/bingin-sentosa-i/` (file list under "Downloaded images").
- Gallery sections on the page: masterplan (`Masterplan-Bingin-1-1-scaled-1.jpg`, `MASTERPLAN-7-scaled-1.webp`); floor plans (`Bingin-1-1-bedroom.jpg`, `1718010424645-…_1.jpg`, `Bingin-1-2-floors.jpg`); exterior renders (`Bingin-1-Exterior-1/2`, `Bingin-1-2-Bedrooms(-2)`, `Bingin-1-2-Floors-1/2`); interior renders (`Bingin-1-One-Bedroom-Interior1-4.png`, `Bingin-1-2-Bedrooms-Interior1-4.png`; the "Two Bedrooms & Two Floors" gallery reuses the same four two-bedroom images). `230713-Bingin-Sentosa-2.webp` is a parallax section background (not in a gallery).
- H1: "Bingin Sentosa I Project". Section heading: "THE ICONS - BINGIN SENTOSA I".
- Location: Bingin, Uluwatu (Bali).
- Type: villa development; "Luxurious one or two bedroom villas".
- Status: **not stated**.
- Land: "Total land size 2.253,21m²" (detail page and meta description). The `/projects/` card says "The plot of land (2'242m²)". **Conflict: 2,253.21 m² vs 2,242 m²; confirm with client.**
- Plots: "Subdivided in plots of 186m²".
- Number of units: **not stated** (the masterplan image may show it).
- Villa types (floor plans and interiors): "One bedroom & One floor", "Two bedrooms & One floor", "Two bedrooms – Two floors".
- Bathrooms, building size, ownership, price, dates: **not stated**.
- Development plan bullets: Total land size 2.253,21m²; Subdivided in plots of 186m²; Luxurious one or two bedroom villas; Private access; Private parking; Easy accessible; Premium location.
- Drive times: Airport 40 minutes; Bingin Beach 3-5 minutes; Beach Clubs 10 minutes; Local and international amenities 5 minutes.
- Description (verbatim, light cleanup):
  > The plot of land (2.253,21m²) is located in Bingin, Uluwatu, which is one of the most popular areas of Bali. The land is strategically located close to restaurants, bars, beach clubs and local amenities. Uluwatu is renowned for its beautiful (ocean) views, white sand beaches and is very popular amongst surfers. Besides, as Canggu and Seminyak are becoming more crowded, the number of expats and tourists visiting this area is increasing rapidly. With this in mind, the most popular restaurants and beach clubs from Canggu also decided to open new outlets in this up and coming area.
  >
  > The local infrastructure supports this growth and access to this new plot of land is relatively easy, even though it's situated in the center of Bingin. Additionally, a new road will be constructed with direct access to this development from the main road, which is expected to boost the properties' valuations.
- Images are renders (masterplan, exterior and interior impressions, floor plans). No photography of a finished build on this page.

### Bingin Sentosa II

- URL: https://balibuildersgroup.com/bingin-sentosa-ii/
- Local images: `public/images/bbg/projects/bingin-sentosa-ii/` (file list under "Downloaded images").
- Gallery sections on the page: masterplan (`Masterplan-Bingin-2-scaled-1.jpg`, `MASTERPLAN-BIRD-EYES-PERSPECTIVE-3.webp`); floor plans (`Bingin-2-Floorplan.jpg`, `BINGIN-SENTOSA-II-FLOOR-PLAN-1-FINAL.jpg`, `…-2-FINAL.jpg`, the last two are identical in size and may be the same image); exterior (`ChatGPT-Image-Mar-16-2026…`, `ChatGPT-Image-Mar-17-2026…`, `ssss-scaled.jpg`, `CORR_DSC04786-HDR`); interior "One Floor" (`CORR_DSC00575/00580/08878/08875`) and "Two Floors" (`CORR_DSC00848/00929/00786-HDR/00833`). `CORR_DSC03522-HDR` is a parallax section background (not in a gallery).
- H2: "Bingin Sentosa II Project"; section heading "THE ICONS - BINGIN SENTOSA II". (This page has no H1.)
- Location: Bingin, Uluwatu.
- Type: "Luxurious two bedroom villas", in "1 Floor" and "2 Floors" versions ("One Floor Villa", "Two Floors Villa").
- Status: **not stated**. The interior sections ("One Floor", "Two Floors") use real photographs (files `CORR_DSC…`, uploaded 2025-12), and the exterior section mixes real photos (`CORR_DSC04786-HDR`, `ssss`) with two AI-generated images (`ChatGPT-Image-Mar-16-2026…`, `ChatGPT-Image-Mar-17-2026…`). This suggests at least some villas are built, **but the site does not say so (uncertain)**.
- Land: "Total land size 2.319,53m²".
- Plots: "Subdivided in plots of 183m² - 225m²".
- Number of units, bathrooms, building size, ownership, price, dates: **not stated**.
- Development plan bullets: Total land size 2.319,53m²; Subdivided in plots of 183m² - 225m²; Luxurious two bedroom villas; Private access; Private parking; Easy accessible; Premium location.
- Drive times: Airport 40 minutes; Bingin Beach 3-5 minutes; Beach Clubs 10 minutes; Local and international amenities 1-5 minutes.
- Description (verbatim, light cleanup):
  > The plot of land is situated in Bingin, Uluwatu, which is one of the most popular areas of Bali. The land is strategically located close to restaurants, bars, beach clubs and local amenities. Uluwatu is renowned for its beautiful (ocean) views, white sand beaches and enjoys immense popularity among surfers. Furthermore, as Canggu and Seminyak become increasingly crowded, the number of expatriates and tourists flocking to this area is increasing rapidly. With this in mind, many of the most renowned restaurants and beach clubs from Canggu have chosen to expand and establish new branches in this up and coming area.
  >
  > The local infrastructure supports this surge in activity, ensuring relatively straightforward access to this centrally located plot of land in Bingin. Additionally, a new road construction project will create a direct route from the main road to this development, promising to further enhance the value of these properties.

### Bingin Sentosa III

- URL: https://balibuildersgroup.com/projects/bingin-sentosa-iii/
- Local images: `public/images/bbg/projects/bingin-sentosa-iii/` (file list under "Downloaded images").
- Gallery: `Outyard-Villa-Femora`, `Outyard-Villa-Askala`, `Living-Area-Villa-Askala`, `Living-area-Villa-Sorea`, `Bedroom-Villa-Panah`, `Dinning-and-Kithen-Area-villa-Panah`, `EDITED_DSC09970-HDR`, `EDITED_DSC09994-HDR`; location map `Map-Bingin-Sentosa-296x300-1.jpeg` (only 296×300). Card image `Outyard-Villa-Chava` is already in `public/images/bbg/`.
- H1: "Bingin Sentosa III Project"; section heading "THE ICONS - Bingin Sentosa III".
- Location: "in the heart of Bingin, Uluwatu".
- Type: **not stated** on the detail page (no development plan, no floor plan section). Interior images are captioned with villa names: Villa Femora, Villa Askala, Villa Sorea, Villa Panah (and the project card image is "Outyard Villa Chava"). These names match folders in the Google Drive (see below).
- Status: the text says "a new road is currently under construction" (about the road, not the villas). Villa status **not stated**.
- Land size, plots, units, bedrooms, bathrooms, ownership, price, dates: **not stated**.
- Drive-time list: none on this page. A location map image (`Map-Bingin-Sentosa-296x300-1.jpeg`) is shown.
- Card excerpt on `/projects/`:
  > This land is in Bingin, Uluwatu — one of the hottest spots in Bali. Just minutes from restaurants, bars, beach clubs, and local shops, it's the perfect location. Uluwatu is famous for its stunning ocean views, white sand beaches, and world-class surf.
- Description (verbatim, light cleanup):
  > This land is located in the heart of Bingin, Uluwatu—one of the most sought-after destinations in Bali. Known for its natural beauty and laid-back lifestyle, Bingin is just minutes away from popular restaurants, beach clubs, bars, and all the essentials that both tourists and expats look for when staying or living in Bali.
  >
  > Uluwatu has gained a strong reputation for its breathtaking ocean views, dramatic cliffs, white sand beaches, and legendary surf spots. As areas like Canggu and Seminyak become more crowded, Uluwatu is quickly becoming the top choice for those who want a more peaceful and scenic environment without sacrificing convenience or lifestyle. Because of this growing popularity, many famous restaurants and beach clubs originally based in Canggu have started opening their new branches in Uluwatu.
  >
  > The area is experiencing rapid development, and the local infrastructure is improving to match this growth. Access to the land is already easy, but what's even more exciting is that a new road is currently under construction. Once completed, this road will connect directly to the main road, making the location even more strategic and increasing the land's overall value for both investment and development.
- Section heading "Impression Interior Design" holds: Outyard Villa Femora, Outyard Villa Askala, Living Area Villa Askala, Living area Villa Sorea, Bedroom Villa Panah, "Dinning and Kithen Area villa Panah" (sic), EDITED DSC09970 HDR, EDITED DSC09994 HDR. The file names suggest photographs, not renders (uncertain).

### The Icons at Babakan

- URL: https://balibuildersgroup.com/the-icons-at-babakan/
- Local images: `public/images/bbg/projects/the-icons-at-babakan/` (file list under "Downloaded images").
- Gallery sections on the page: intro (`Artboard-1-1.webp`, `projects-banner.webp`); floor plans A/B/C, 1st and 2nd floor (`floor-plan-a-1`, `a-2`, `b-1`, `b-2`, `c-1`, `c-2`); exterior (`CORR_DSC00860-HDR-edit`, already in `public/images/bbg/`, and `CORR_DSC03366-HDR-edit`); "One Bedroom" (`10`, `2-edited-1`, `bd-2-edited`, `11`, `L1`-`L4`, `B1`, `B2`, renders); "Two Bedrooms" (five `ChatGPT-Image-Mar-18-2026…` images plus photos `CORR_20250818_DSC05867`, `CORR_R1-20250709_DSC00655-HDR`, `CORR_DSC06773-HDR`, `CORR_DSC01284`, `CORR_DSC01488`).
- H1: "The Icons at Babakan".
- Location: "Babakan Street in Canggu".
- Type: "Luxurious two bedroom villas" (development plan). The interior gallery is split into "One Bedroom" and "Two Bedrooms", so one-bedroom units may also exist (**uncertain; the development plan only says two bedroom**).
- Status: **not stated**. The "Two Bedrooms" gallery mixes real photos (`CORR_…`, uploaded 2025-12 and 2026-03) with five AI-generated images (`ChatGPT-Image-Mar-18-2026…`).
- Land: "Total land size 950m²".
- Plots: "Subdivided in plots of 136m² - 168m²".
- Floor plans: three types, A, B and C, each with "1st floor" and "2nd floor" plans (so two-storey villas).
- Units, bathrooms, building size, ownership, price, dates: **not stated**.
- Development plan bullets: Total land size 950m²; Subdivided in plots of 136m² - 168m²; Luxurious two bedroom villas; Private access; Private parking; Easy accessible; Premium location; Paddy field views.
- Drive times: Airport 45 minutes; Canggu Beach 10 minutes; Beach Clubs 10 minutes; Local and international amenities 1-5 minutes. ("Airport 45 minutes" is listed twice on the page.)
- Description (verbatim, light cleanup):
  > The plot of land (950m²) is located at Babakan Street in Canggu, one of the most popular area's on Bali for tourists and expats to live in. The vibrant area is packed with numerous restaurants bars and beach clubs. Additionally, International schools, kids clubs and many other amenities are all within a 5 – 10 minute drive as this location provides quick access to the main roads in Canggu.
  >
  > You can enjoy Bali's famous sunsets as the beach is easy accessible by car and/or motorbike. At home you have direct access to beautiful views as the land is located right next to a large paddy field which makes this development a very calm and peaceful place to live.
- A "youtube.com" link (bare `https://www.youtube.com`, no video) is in the page markup; likely a leftover social icon. No project video found.

### Villa Sentosa Seminyak

- URL: https://balibuildersgroup.com/villa-sentosa-seminyak/
- Local images: `public/images/bbg/projects/villa-sentosa-seminyak/` (file list under "Downloaded images").
- Gallery sections on the page: intro and exterior photos (`DSCF0256`, `DSCF0248`, `Component-9.png`, `1-edited3.webp`); floor plans (The Icons type A plans, see template note above); interior photos (`3-edited`, `11-edited`, `4-edited`, `5-scaled-1`, `6-edited`, `10-edited-1`). Card image `19-edited.webp` is already in `public/images/bbg/`.
- H1: "VILLA SENTOSA SEMINYAK"; section heading "THE ICONS - VILLA SENTOSA SEMINYAK".
- Location: Seminyak (from the name only; no street or area given). Overlooks paddy fields.
- Type: single villa, "designed and constructed by BBG".
- Status: **not stated** (the past tense "was designed and constructed" suggests completed; uncertain). Whether it is for sale or rent: **not stated**.
- Land size: "275 m2". Building size: "280 m2 divided over 2 floors".
- Bedrooms: 4, "with en-suite bathrooms" (so 4 bathrooms at least; powder room not mentioned).
- Features: "a spacious living area, dining room, fully equipped kitchen, a luxurious upstairs hangout area overlooking paddy fields and a garden with a swimming pool and gazebo."
- Description (verbatim):
  > This spacious and modern villa was designed and constructed by BBG. The total land size is 275 m2 and the total building size is 280 m2 divided over 2 floors. It features 4 bedrooms with en-suite bathrooms, a spacious living area, dining room, fully equipped kitchen, a luxurious upstairs hangout area overlooking paddy fields and a garden with a swimming pool and gazebo.
- **Template leftovers (do not reuse):** the "DEVELOPMENT PLAN" block on this page is copied from The Icons at Babakan ("Total land size 950m²", "Subdivided in plots of 136m² - 168m²", "Luxurious one or two bedroom villas", "Paddy field views"), the floor plans shown are The Icons type A plans (`floor-plan-a-1`, `floor-plan-a-2`), and the drive times (Airport 45 min, Canggu Beach 10 min…) are the Canggu ones. These contradict the 275 m² single villa.
- Ownership, price, dates: **not stated**.

### Villa Lovina

- URL: https://balibuildersgroup.com/villa-lovina/
- Local images: `public/images/bbg/projects/villa-lovina/` (file list under "Downloaded images").
- Gallery sections on the page: intro (`WhatsApp-Image-2023-07-13-at-09.55.45.jpeg`, `Description-image.jpeg`); floor plan (`Lovina-Floorplan-1-e1718272232275.png`, 4393×2778); exterior photos (`Description-image.jpeg` and WhatsApp images 09.55.38/39/40/41); interior renders (`Lovina-Interior-1…6.png`, 3840×2160, ~9-12 MB each). Homepage slider also uses `Lovina-Slider.webp`.
- H1: "Villa Lovina Project"; section heading "THE ICONS - VILLA LOVINA".
- Location: Lovina (from the name; Lovina is on Bali's north coast). Described as "beachfront". No address.
- Type: single villa: "one main villa and 2 smaller separated guest room villas", "designed and constructed by BBG".
- Status: **not stated** (past tense; likely completed, uncertain). For sale or not: **not stated**.
- Land size: "1150 m2" (also "1.150 m²"). Building size: "300m2" (sic "dived over").
- Bedrooms: 4 "with en-suite bathrooms". Pool: "100m2 swimming pool".
- Features: "spacious living area, outside and inside dining area, fully equipped kitchen."
- Description (verbatim):
  > This tropical and modern beachfront villa was designed and constructed by BBG. The total land size is 1150 m2 and the total building size is 300m2 dived over one main villa and 2 smaller separated guest room villas. The villa features a 100m2 swimming pool, 4 bedrooms with en-suite bathrooms, spacious living area, outside and inside dining area, fully equipped kitchen.
- Development plan bullets: Total land size 1.150 m²; "Subdivided in plots of 300m²" (**probably wrong: 300 m² is the building size**); Luxurious four bedrooms villa; Private access; Private parking; Easy accessible; Premium location.
- **Template leftovers (do not reuse):** the drive times "Airport 45 minutes, Canggu Beach 10 minutes, Beach Clubs 10 minutes" are the Canggu template, not Lovina.
- Exterior photos are WhatsApp images dated 2023-07-13 (1280×960); interiors are renders (`Lovina-Interior-1…6.png`).
- Ownership, price, dates: **not stated**.

### Other developments (not on the website)

The Google Drive folder "01. BINGIN SENTOSA" lists 34 named villas (see "Google Drive"). None of these names has a page on the site except the captions on Bingin Sentosa III (Femora, Askala, Sorea, Panah, Chava).

---

## Services

The site lists five services. Each has its own page with an H1, one paragraph and an image gallery. No service page states a process, steps, timeline, pricing or fees.

The About page introduces them with: "As an all-round real estate company BBG can help you with every step a long the way (sic). The team of BBG has over 30 years of combined experience in the Indonesian real estate market." and the list "Services of BBG include: Development, Construction, Architectural/Technical/Interior Design, Sourcing, Selling".

### BBG Development

- URL: https://balibuildersgroup.com/bbg-development/ (H1 "BBG Development Services")
- Text (verbatim): "BBG has experience developing several smaller to larger projects. The entire process was managed by the in-house experienced team. Some more information about projects developed by BBG can be find below." (sic)
- Section "Our Developments": three masterplan images (Bingin Sentosa I, Bingin Sentosa II, The Icons).
- Images: `Overview-6.png` (hero), `Masterplan-Bingin-1-1-scaled-1.jpg`, `Masterplan-Bingin-2-scaled-1.jpg`, `Masterplan-The-Icons-scaled-1.jpg`.

### BBG Construction

- URL: https://balibuildersgroup.com/bbg-construction/ (H1 "BBG Construction Services")
- Text (verbatim): "BBG has an experienced team of construction workers that have been with the company for a long time. BBG has been training their team over the course of 12 years making sure they all understand the expectations and meet all the standards of our, mostly foreign, clients."
- Section "Our Construction": "Below some images of construction progress and some finished products that have been constructed by BBG." Sub-sections "Construction Progress" (6 photos) and "Finished product" (6 photos).
- Images: `Copy-of-DSC_2419-_1_-scaled-1.webp` (hero), `Construction-Progress1…6-scaled-1.jpg`, `Finished-Project1…6-scaled-1.jpg`. Which projects the finished photos show is not stated.

### BBG Architectural (called "BBG Architect" on the About page)

- URL: https://balibuildersgroup.com/bbg-architectural/ (H1 "BBG Architectural Services")
- Text (verbatim): "BBGs team includes several architects for exterior and interior design. The team also includes civil engineers that can make technical drawings and calculate all the correct requirements for construction. Next to that the team also includes people that are able to do topographical measurements and draw these out."
- Section "Our designs" with galleries "Exterior" (3), "Interior" (3 Enscape renders), "Floor plans" (3), "Technical" (3, which are The Icons floor plans a/b/c).
- Images: `Uluwatu-Bingin-Garden-2.3.jpg` (hero), `230713-Bingin-Sentosa-4.jpg`, `230419-Uluwatu-Bingin-Garden-2-scaled-1.jpg`, `2BR-2FL-3.jpg`, `Enscape_2023-05-16-15-23-39_Kitchen-1.webp`, `Enscape_2023-05-16-15-56-41_Bedroom-1_1.webp`, `Enscape_2023-05-16-15-56-41_bedroom-2.webp`, `FLOOR-PLAN-1-FLOOR.jpg`, `FLOOR-PLAN-2-LT1.jpg`, `FLOOR-PLAN-2-LT2.jpg`, `floor-plan-c-2.jpg`, `floor-plan-a-1-scaled-1.jpg`, `floor-plan-b-2-scaled-1.jpg`.

### BBG Sourcing

- URL: https://balibuildersgroup.com/bbg-sourcing/ (H1 "BBG Sourcing Services")
- Text (verbatim): "What area is best to invest in? How do I make sure I get the right price? How do I check the legal status of the land? These are just a few of the challenges you may encounter when looking for your perfect slice of paradise. The experienced team of BBG can help you find the perfect plot of land suiting to all your wants and needs."
- Images: `The-Icons-map-Landscape-2-1.png` (map).

### BBG Selling

- URL: https://balibuildersgroup.com/bbg-selling/ (H1 "BBG Selling Services")
- Text (verbatim): "BBG can help you sell your finished properties. Please contact us here if you want to buy or sell your finished villa."
- Button: "Contact Us via WhatsApp" (wa.me/6282133530606).
- No property-management or rental-management service is mentioned anywhere on the site.

Shared page banner on all service pages: `Hero.webp` (1440×468).

---

## About

Source: https://balibuildersgroup.com/about-us/ (H1 "About bali builders group") and the home page "ABOUT US" block.

- Company description (verbatim):
  > Bali Builders Group ("BBG") is an Indonesian based all-round real estate company with an initial focus on the beautiful island of Bali. Investing in Bali has become increasingly interesting as the island reopened its borders after almost being closed for 2 years during the Covid pandemic. In 2023 foreign visitors was almost at pre-Covid levels and expectations are that the island will break its 2019 record in 2024. However, doing business on the island, finding the right locations and monitoring the construction from abroad remains challenging.

  (The tourism forecast for 2024 is dated; do not reuse as current.)
- Experience figures, as stated (they are not consistent with each other):
  - Home and `/projects/`: "Bali Builders Group has over 20 years of experience in developing, designing, and purchashing (sic) property in Indonesia."
  - About: "The team of BBG has over 30 years of combined experience in the Indonesian real estate market."
  - Construction: "BBG has been training their team over the course of 12 years".
  **Confirm which figure the client wants to use.**
- Home page slogan (H1): "Building your dreams brick by brick".
- Service cards on the About page: BBG Development, BBG Construction, BBG Architect, BBG Sourcing, BBG Selling (same texts as the service pages, each with "Learn more").
- Founders / team members / roles: **not stated anywhere** (no names).
- Founding year, company legal name (PT …), licences, NIB, number of projects completed, number of staff: **not stated**.
- Values / mission: **not stated**.
- Office address: Jl. Raya Babakan Canggu, Canggu, Kuta Utara District, Badung Regency, Bali 80351.

---

## Buying in Bali / FAQ

**The site contains no content about buying property in Bali as a foreigner.** No page or text mentions leasehold, freehold, Hak Pakai, PT PMA, nominee structures, notary/PPAT, taxes (BPHTB, PPh, PPN), PBG/IMB/SLF permits, zoning, the purchase process, timelines or an FAQ. The only related lines are:

- Sourcing: "How do I check the legal status of the land?" (posed as a question, not answered).
- About: "doing business on the island, finding the right locations and monitoring the construction from abroad remains challenging."

A buying guide for the rebuild would need to be written from scratch and checked by the client's notary or lawyer; nothing on the old site can be quoted for it.

---

## Contact

- Phone / WhatsApp: +62 821 3353 0606 (shown as `+6282133530606`; WhatsApp link `https://wa.me/6282133530606`). Whether it is the same number for calls and WhatsApp: the site uses the one number for both.
- Email: marketing@balibuildersgroup.com
- Address: Bali Builders Group, Jl. Raya Babakan Canggu, Canggu, Kuta Utara District, Badung Regency, Bali 80351. Map link: https://goo.gl/maps/C7aGFEPTAvvn9BBw8
- Instagram: @balibuildersgroup (https://www.instagram.com/balibuildersgroup/). Home has a "follow us on instagram" block with a "Follow Us on Instagram" button. No Facebook, LinkedIn, TikTok or YouTube accounts are linked (a bare `https://www.youtube.com` link on The Icons page points nowhere specific).
- Opening hours: **not stated**.
- Contact page (https://balibuildersgroup.com/contact-us/): H1 "Do you have further questions?", text "Please fill in the contact page with any inquiries you may have. We will make sure to contact you as soon as possible." Banner image `KCP-MI-2-edited-1.webp`.
- Contact form (Elementor form, heading "contact us", on every page): fields First name (text), Last name (text), Email (email), Phone (tel), Message (textarea), checkbox "Send me offers & updates", button "Send message". First name, Last name, Email, Phone and Message are all marked `required`; the opt-in checkbox is optional. No privacy-policy link next to the form.
- No privacy policy, terms or cookie policy pages exist in the sitemap.

---

## Testimonials

None. No testimonials, reviews, ratings, partner logos, press mentions or awards on any page.

---

## Blog

None. The WordPress posts endpoint is empty and there is no post sitemap. The only category ("Uncategorized") has 0 posts.

---

## Google Drive

Folder: https://drive.google.com/drive/folders/1cO7-1PqmOPUlVj0LhamweNq8lz8ybX8x

- **Publicly listable without login.** Folder title: "01. BINGIN SENTOSA". Listed through Google's public `embeddedfolderview` page, recursively (all levels).
- **No text documents.** There are no Google Docs, Sheets, Slides, PDFs or brochures anywhere in the tree, so there are no fact sheets, price lists or FAQs to read. The content is photography only.
- Totals (as listed): 11,837 files: 10,136 JPEG, 9 PNG, 2 MP4 videos, 1,688 Drive shortcuts (almost all to `.jpg` photos, plus five shortcuts named "00. COVER"), 2 `.DS_Store` files. 18 sub-folders were empty or not listable. Not downloaded (task scope: site images only).
- File names are camera/edit names (`CORR_DSC01242.jpg`, `Edit_CORR_DSC03118-HDR.jpg`, `DJI_…MP4` drone clip). Sub-folders are usually photo-shoot dates, then rooms (e.g. "01. BEDROOM 1", "05. KITCHEN & DINING", "07. FACADE", "08. OUTDOOR", "12. NIGHT PHOTO", "13. MODEL"). Some villas have "00. CHOSEN" or "EDITED" selections; Kamaya has an "03. AI EDITED" folder.
- The folder names give **villa names only**: no specs, prices or status. Which Bingin Sentosa phase (I, II or III) each villa belongs to is not stated. Shoot dates in folder names run from Aug 2025 to Nov 2026, which suggests these villas are built or being finished (**uncertain; confirm with client**). Five of them (Sorea, Askala, Femmora/Femora, Chava, Panah) appear as captions on the Bingin Sentosa III page.

| Villa folder | Files | Sub-folders (shoots) | Non-image files |
| --- | --- | --- | --- |
| 01. ALUA VILLA | 275 | 01. VILLA ALUA_NOV 25; 02. VILLA ALUA_13 FEBRUARY 26 | - |
| 02. SOLANA | 166 | 01. VILLA SOLANA_OCT 25; 02. VILLA SOLANA_24 AUG 26 | - |
| 03. SIROCCO | 364 | 01. Edit Internal; 02. 29 Des Bingin 3 Sirocco ; 03. SIROCCO_10 MARCH 26; 04. VILLA SIROCCO_20 NOVEMBER 2026 | 00. COVER |
| 04. SANTAI SARI | 60 | 01. Santai Sari; 02. SANTAI SARI_09 MARCH 26 | - |
| 05. PALMERA | 56 | 01. VILLA PALMERA_JAN 26; BS Villa 5  | - |
| 06. PALMA | 100 | 01. VILLA PALMA_AUG 25; 02. VILLA PALMA 1_JAN 26; 03. VILLA PALMA 2_JAN 26; 04. VILLA PALMA 4BR_JAN 26 | - |
| 07. ZAFIRA | 393 | 01. VILLA ZAFIRA_OCT 25; 02. VILLA ZAFIRA_NOV 25; 03. VILLA ZAFIRA_19 NOVEMBER 2026 | .DS_Store |
| 08. AZURE | 26 | 01. VILLA AZURE_AUG 25; 02. VILLA AZURE_OCT 25 | - |
| 09. ALTISSIMA | 22 | 01. VILLA ALTISSIMA_JAN 26 | - |
| 10. KAMAYA | 35 | 01. VILLA KAMAYA_AUG 25; 02. VILLA KAMAYA_OCT 25; 03. AI EDITED; POOL & GARDEN | - |
| 11. YUNIQUE | 112 | 01. VILLA YUNIQUE_AUG 25; 02. YUNIQUE VILLA_OCT 25; 03. YUNIQUE VILLA_JAN 26 | 00. COVER |
| 12. YUNIQUE FAMILY | 296 | 01. VILLA YUNIQUE FAMILY_AUG 25; 01. YUNIQUE FAMILY WITH VOS_OCT 25; 02. YUNIQUE FAMILY VILLA_27 AUGUST 26 | - |
| 13. DUA BULAN | 0 | 01. VILLA DUA BULAN_AUG 25 | - |
| 14. SOLINA | 422 | 01. VILLA SOLINA_OCT 25; 02. VILLA SOLINA_24 AUG 26 | - |
| 15. SANTARA | 261 | 01. VILLA SANTARA_NOV 25 | - |
| 16. AMORA | 627 | 01. VILLA AMORA_NOV 25; 02. VILLA AMORA_11 MARCH 26; 03. VILLA AMORA_11 JULY 26; 04. VILLA AMORA_19 NOVEMBER 26 | 00. COVER |
| 17. VILLA SERENE SENJA | 1035 | 01. 18 DECEMBER 25_SERENE SENJA 1 & 2; 02. 11 MARCH 26_SERENE SENJA 1 & 2; 03. SERENE SENJA_17 NOVEMBER 2026 | 00. COVER |
| 18. VILLA MALUA | 425 | 08. VILLA MALUA_JAN 26; Bathroom 1; Bathroom 2; Bedroom 1; Bedroom 2 ; Dining Room ; Exterior; Kitchen ; Living Room ; Pool; Powder Room  | - |
| 19. TANEA | 233 | 01. VILLA TANEA_JAN 26 | - |
| 20. SUNDAYS | 509 | 01. SUNDAYS VILLA_JAN 26 | - |
| 21. NAVARA | 492 | 01. NAVARA_10 FEBRUARY 26 | - |
| 22. SAMBHUYA | 341 | 01. 10 FEBRUAY 26_SAMBHUYA | - |
| 23. ULANA | 578 | 01. 10 MARCH_ULANA | - |
| 24. XABIRU | 702 | 01. VILLA XABIRU_30 MAY 26; 02. VILLA XABIRU_17 NOVEMBER 26 | - |
| 25. VILLA BOLI | 486 | 01. VILLA BOLI_10 JULY 2026; 02. VILLA BOLI_19 NOVEMBER 26 | - |
| 26. VILLA NAMI | 214 | 01. VILLA NAMI_13 JULY 2026 | - |
| 27. VILLA FLORAMAR | 468 | 01. VILLA FLORAMAR_31 JULY 2026 | - |
| 28. VILLA SOREA | 400 | 01. VILLA SOREA_01 AUGUST 26; 02. VILLA SOREA_17 NOVEMBER 26 | - |
| 29. VILLA ASKALA | 633 | 01. VILLA ASKALA_26 AUGUST 26; 02. VILLA ASKALA_23 NOVEMBER 26_REV COLOR; 03. VILLA ASKALA_17 NOVEMBER 26 | .DS_Store |
| 30. VILLA FEMMORA | 343 | 01. VILLA FEMORA_28 AUGUST 26 | - |
| 31. VILLA CHAVA | 348 | 01. VILLA CHAVA_26 SEPT 2026; 02. VILLA CHAVA_20 NOVEMBER 26 | - |
| 32. VILLA IRO | 412 | 01. VILLA IRO_27 SEPT 2026 | - |
| 33. VILLA SARAH | 512 | 01. VILLA SARAH_16 OKTOBER 26; 02. VILLA SARAH_17 NOVEMBER 26 | - |
| 34. VILLA PANAH | 491 | 01. VILLA PANAH_18 NOVEMBER 2026 | - |

Folder "13. DUA BULAN" lists one sub-folder ("01. VILLA DUA BULAN_AUG 25") with no visible files. The site's Bingin Sentosa I card image is named `back-dua-bulan.jpg`, so Villa Dua Bulan may be in Bingin Sentosa I (**uncertain**). Two MP4 videos: a DJI drone clip in "16. AMORA / VIDEO" and one clip in "29. VILLA ASKALA / … / 06. LIVING".

---

## Downloaded images (local paths)

All files come from `https://balibuildersgroup.com/wp-content/uploads/…` only, saved under `public/images/bbg/` with their original WordPress file names. Each file was checked by magic bytes (JPEG/PNG/WebP); none had to be deleted. Where the full-size original is over ~600 KB, the WordPress 1536px variant was saved next to it. Images already in `public/images/bbg/` (the homepage set) were skipped.

### `public/images/bbg/projects/bingin-sentosa-i/`

- `1718010424645-41ee89f9-ebe0-44e3-8bd8-96014becbac9_1.jpg` (724x1024, 103 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/1718010424645-41ee89f9-ebe0-44e3-8bd8-96014becbac9_1.jpg
- `230713-Bingin-Sentosa-2.webp` (1920x1080, 279 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/230713-Bingin-Sentosa-2.webp
- `Bingin-1-1-bedroom.jpg` (724x1024, 103 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/Bingin-1-1-bedroom.jpg
- `Bingin-1-2-Bedrooms-2.jpg` (1920x1080, 1533 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/Bingin-1-2-Bedrooms-2.jpg; 1536px: `Bingin-1-2-Bedrooms-2-1536x864.jpg` (172 KB)
- `Bingin-1-2-Bedrooms-Interior.png` (1920x1080, 2809 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/Bingin-1-2-Bedrooms-Interior.png; 1536px: `Bingin-1-2-Bedrooms-Interior-1536x864.png` (1443 KB)
- `Bingin-1-2-Bedrooms-Interior2.png` (1920x1080, 2657 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/Bingin-1-2-Bedrooms-Interior2.png; 1536px: `Bingin-1-2-Bedrooms-Interior2-1536x864.png` (1317 KB)
- `Bingin-1-2-Bedrooms-Interior3.png` (1920x1080, 2636 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/Bingin-1-2-Bedrooms-Interior3.png; 1536px: `Bingin-1-2-Bedrooms-Interior3-1536x864.png` (1424 KB)
- `Bingin-1-2-Bedrooms-Interior4.png` (1920x1080, 2442 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/Bingin-1-2-Bedrooms-Interior4.png; 1536px: `Bingin-1-2-Bedrooms-Interior4-1536x864.png` (1234 KB)
- `Bingin-1-2-Bedrooms.jpg` (1920x1080, 1588 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/Bingin-1-2-Bedrooms.jpg; 1536px: `Bingin-1-2-Bedrooms-1536x864.jpg` (199 KB)
- `Bingin-1-2-Floors-1-scaled-1.jpg` (2560x1440, 699 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/Bingin-1-2-Floors-1-scaled-1.jpg; 1536px: `Bingin-1-2-Floors-1-scaled-1-1536x864.jpg` (243 KB)
- `Bingin-1-2-Floors-2.jpg` (1920x1080, 1705 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/Bingin-1-2-Floors-2.jpg; 1536px: `Bingin-1-2-Floors-2-1536x864.jpg` (208 KB)
- `Bingin-1-2-floors.jpg` (1024x724, 95 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/Bingin-1-2-floors.jpg
- `Bingin-1-Exterior-1.jpg` (1920x1080, 1450 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/Bingin-1-Exterior-1.jpg; 1536px: `Bingin-1-Exterior-1-1536x864.jpg` (170 KB)
- `Bingin-1-Exterior-2.jpg` (1920x1080, 1694 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/Bingin-1-Exterior-2.jpg; 1536px: `Bingin-1-Exterior-2-1536x864.jpg` (212 KB)
- `Bingin-1-One-Bedroom-Interior.png` (1920x1080, 3116 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/Bingin-1-One-Bedroom-Interior.png; 1536px: `Bingin-1-One-Bedroom-Interior-1536x864.png` (1558 KB)
- `Bingin-1-One-Bedroom-Interior2.png` (1920x1080, 2966 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/Bingin-1-One-Bedroom-Interior2.png; 1536px: `Bingin-1-One-Bedroom-Interior2-1536x864.png` (1468 KB)
- `Bingin-1-One-Bedroom-Interior3.png` (1920x1080, 2711 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/Bingin-1-One-Bedroom-Interior3.png; 1536px: `Bingin-1-One-Bedroom-Interior3-1536x864.png` (1427 KB)
- `Bingin-1-One-Bedroom-Interior4.png` (1920x1080, 2935 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/Bingin-1-One-Bedroom-Interior4.png; 1536px: `Bingin-1-One-Bedroom-Interior4-1536x864.png` (1485 KB)
- `MASTERPLAN-7-scaled-1.webp` (2560x1440, 4148 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/MASTERPLAN-7-scaled-1.webp; 1536px: `MASTERPLAN-7-scaled-1-1536x864.webp` (1526 KB)
- `Masterplan-Bingin-1-1-scaled-1.jpg` (2560x1440, 769 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/Masterplan-Bingin-1-1-scaled-1.jpg; 1536px: `Masterplan-Bingin-1-1-scaled-1-1536x864.jpg` (310 KB)

### `public/images/bbg/projects/bingin-sentosa-ii/`

- `BINGIN-SENTOSA-II-FLOOR-PLAN-1-FINAL.jpg` (1024x724, 67 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/BINGIN-SENTOSA-II-FLOOR-PLAN-1-FINAL.jpg
- `BINGIN-SENTOSA-II-FLOOR-PLAN-2-FINAL.jpg` (1024x724, 67 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/BINGIN-SENTOSA-II-FLOOR-PLAN-2-FINAL.jpg
- `Bingin-2-Floorplan.jpg` (1024x724, 68 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/Bingin-2-Floorplan.jpg
- `MASTERPLAN-BIRD-EYES-PERSPECTIVE-3.webp` (1920x1080, 1860 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/MASTERPLAN-BIRD-EYES-PERSPECTIVE-3.webp; 1536px: `MASTERPLAN-BIRD-EYES-PERSPECTIVE-3-1536x864.webp` (1139 KB)
- `Masterplan-Bingin-2-scaled-1.jpg` (2560x1440, 886 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/Masterplan-Bingin-2-scaled-1.jpg; 1536px: `Masterplan-Bingin-2-scaled-1-1536x864.jpg` (356 KB)
- `CORR_DSC00575-scaled.jpg` (2048x1365, 140 KB) ← https://balibuildersgroup.com/wp-content/uploads/2025/12/CORR_DSC00575-scaled.jpg
- `CORR_DSC00580-scaled.jpg` (2048x1365, 132 KB) ← https://balibuildersgroup.com/wp-content/uploads/2025/12/CORR_DSC00580-scaled.jpg
- `CORR_DSC00786-HDR-scaled.jpg` (2048x1365, 123 KB) ← https://balibuildersgroup.com/wp-content/uploads/2025/12/CORR_DSC00786-HDR-scaled.jpg
- `CORR_DSC00833-scaled.jpg` (2048x1365, 76 KB) ← https://balibuildersgroup.com/wp-content/uploads/2025/12/CORR_DSC00833-scaled.jpg
- `CORR_DSC00848-scaled.jpg` (2048x1365, 122 KB) ← https://balibuildersgroup.com/wp-content/uploads/2025/12/CORR_DSC00848-scaled.jpg
- `CORR_DSC00929-scaled.jpg` (2048x1365, 186 KB) ← https://balibuildersgroup.com/wp-content/uploads/2025/12/CORR_DSC00929-scaled.jpg
- `CORR_DSC08875-scaled.jpg` (2048x1152, 82 KB) ← https://balibuildersgroup.com/wp-content/uploads/2025/12/CORR_DSC08875-scaled.jpg
- `CORR_DSC08878-scaled.jpg` (2048x1152, 160 KB) ← https://balibuildersgroup.com/wp-content/uploads/2025/12/CORR_DSC08878-scaled.jpg
- `CORR_DSC03522-HDR-scaled.jpg` (2048x1365, 184 KB) ← https://balibuildersgroup.com/wp-content/uploads/2026/03/CORR_DSC03522-HDR-scaled.jpg
- `CORR_DSC04786-HDR-scaled.jpg` (2048x1365, 236 KB) ← https://balibuildersgroup.com/wp-content/uploads/2026/03/CORR_DSC04786-HDR-scaled.jpg
- `ChatGPT-Image-Mar-16-2026-01_56_19-PM.png` (1536x1024, 693 KB) ← https://balibuildersgroup.com/wp-content/uploads/2026/03/ChatGPT-Image-Mar-16-2026-01_56_19-PM.png **AI-generated image (file name), check before reuse**
- `ChatGPT-Image-Mar-17-2026-02_45_40-PM.png` (1536x1024, 718 KB) ← https://balibuildersgroup.com/wp-content/uploads/2026/03/ChatGPT-Image-Mar-17-2026-02_45_40-PM.png **AI-generated image (file name), check before reuse**
- `ssss-scaled.jpg` (2048x1365, 232 KB) ← https://balibuildersgroup.com/wp-content/uploads/2026/03/ssss-scaled.jpg

### `public/images/bbg/projects/bingin-sentosa-iii/`

- `Bedroom-Villa-Panah-scaled.jpg` (113 KB) ← https://balibuildersgroup.com/wp-content/uploads/2025/04/Bedroom-Villa-Panah-scaled.jpg
- `Dinning-and-Kithen-Area-villa-Panah-scaled.jpg` (254 KB) ← https://balibuildersgroup.com/wp-content/uploads/2025/04/Dinning-and-Kithen-Area-villa-Panah-scaled.jpg
- `EDITED_DSC09970-HDR-scaled.jpg` (71 KB) ← https://balibuildersgroup.com/wp-content/uploads/2025/04/EDITED_DSC09970-HDR-scaled.jpg
- `EDITED_DSC09994-HDR-scaled.jpg` (71 KB) ← https://balibuildersgroup.com/wp-content/uploads/2025/04/EDITED_DSC09994-HDR-scaled.jpg
- `Living-Area-Villa-Askala-scaled.jpg` (118 KB) ← https://balibuildersgroup.com/wp-content/uploads/2025/04/Living-Area-Villa-Askala-scaled.jpg
- `Living-area-Villa-Sorea-scaled.jpg` (76 KB) ← https://balibuildersgroup.com/wp-content/uploads/2025/04/Living-area-Villa-Sorea-scaled.jpg
- `Map-Bingin-Sentosa-296x300-1.jpeg` (10 KB) ← https://balibuildersgroup.com/wp-content/uploads/2025/04/Map-Bingin-Sentosa-296x300-1.jpeg
- `Outyard-Villa-Askala-scaled.jpg` (289 KB) ← https://balibuildersgroup.com/wp-content/uploads/2025/04/Outyard-Villa-Askala-scaled.jpg
- `Outyard-Villa-Femora-scaled.jpg` (343 KB) ← https://balibuildersgroup.com/wp-content/uploads/2025/04/Outyard-Villa-Femora-scaled.jpg

### `public/images/bbg/projects/the-icons-at-babakan/`

- `10.webp` (1920x1080, 431 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/10.webp
- `11.webp` (2496x1404, 569 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/11.webp
- `2-edited-1.webp` (1536x864, 597 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/2-edited-1.webp
- `Artboard-1-1.webp` (684x317, 164 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/Artboard-1-1.webp
- `B1-scaled-1.webp` (2560x1440, 182 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/B1-scaled-1.webp
- `B2-scaled-1.webp` (2560x1440, 113 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/B2-scaled-1.webp
- `L1-scaled-1.webp` (2560x1440, 262 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/L1-scaled-1.webp
- `L2-scaled-1.webp` (2560x1440, 332 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/L2-scaled-1.webp
- `L3.webp` (2304x1296, 276 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/L3.webp
- `L4-scaled-1.webp` (2560x1440, 208 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/L4-scaled-1.webp
- `bd-2-edited-scaled-1.webp` (2560x1440, 221 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/bd-2-edited-scaled-1.webp
- `floor-plan-a-1-scaled-1.jpg` (2560x2027, 321 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/floor-plan-a-1-scaled-1.jpg
- `floor-plan-a-2-1.jpg` (2421x2207, 477 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/floor-plan-a-2-1.jpg
- `floor-plan-b-1-scaled-1.jpg` (2560x2011, 374 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/floor-plan-b-1-scaled-1.jpg
- `floor-plan-b-2-scaled-1.jpg` (2560x2023, 275 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/floor-plan-b-2-scaled-1.jpg
- `floor-plan-c-1.jpg` (1961x1543, 374 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/floor-plan-c-1.jpg
- `floor-plan-c-2.jpg` (1959x1535, 271 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/floor-plan-c-2.jpg
- `projects-banner.webp` (1440x800, 463 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/projects-banner.webp
- `CORR_20250818_DSC05867-scaled.jpg` (2048x1365, 100 KB) ← https://balibuildersgroup.com/wp-content/uploads/2025/12/CORR_20250818_DSC05867-scaled.jpg
- `CORR_DSC01284-scaled.jpg` (2048x1365, 109 KB) ← https://balibuildersgroup.com/wp-content/uploads/2025/12/CORR_DSC01284-scaled.jpg
- `CORR_DSC01488-scaled.jpg` (2048x1365, 74 KB) ← https://balibuildersgroup.com/wp-content/uploads/2025/12/CORR_DSC01488-scaled.jpg
- `CORR_DSC03366-HDR-edit-scaled.jpg` (2048x1365, 176 KB) ← https://balibuildersgroup.com/wp-content/uploads/2025/12/CORR_DSC03366-HDR-edit-scaled.jpg
- `CORR_R1-20250709_DSC00655-HDR-scaled.jpg` (2048x1365, 139 KB) ← https://balibuildersgroup.com/wp-content/uploads/2025/12/CORR_R1-20250709_DSC00655-HDR-scaled.jpg
- `CORR_DSC06773-HDR-scaled.jpg` (2048x1365, 210 KB) ← https://balibuildersgroup.com/wp-content/uploads/2026/03/CORR_DSC06773-HDR-scaled.jpg
- `ChatGPT-Image-Mar-18-2026-10_02_16-AM.png` (1536x1024, 826 KB) ← https://balibuildersgroup.com/wp-content/uploads/2026/03/ChatGPT-Image-Mar-18-2026-10_02_16-AM.png **AI-generated image (file name), check before reuse**
- `ChatGPT-Image-Mar-18-2026-10_07_59-AM.png` (1536x1024, 818 KB) ← https://balibuildersgroup.com/wp-content/uploads/2026/03/ChatGPT-Image-Mar-18-2026-10_07_59-AM.png **AI-generated image (file name), check before reuse**
- `ChatGPT-Image-Mar-18-2026-10_25_09-AM.png` (1536x1024, 677 KB) ← https://balibuildersgroup.com/wp-content/uploads/2026/03/ChatGPT-Image-Mar-18-2026-10_25_09-AM.png **AI-generated image (file name), check before reuse**
- `ChatGPT-Image-Mar-18-2026-10_32_15-AM.png` (1536x1024, 725 KB) ← https://balibuildersgroup.com/wp-content/uploads/2026/03/ChatGPT-Image-Mar-18-2026-10_32_15-AM.png **AI-generated image (file name), check before reuse**
- `ChatGPT-Image-Mar-18-2026-10_44_01-AM.png` (1536x1024, 685 KB) ← https://balibuildersgroup.com/wp-content/uploads/2026/03/ChatGPT-Image-Mar-18-2026-10_44_01-AM.png **AI-generated image (file name), check before reuse**

### `public/images/bbg/projects/villa-lovina/`

- `Description-image.jpeg` (1280x960, 276 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/Description-image.jpeg
- `Lovina-Floorplan-1-e1718272232275.png` (4393x2778, 11428 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/Lovina-Floorplan-1-e1718272232275.png; 1536px: `Lovina-Floorplan-1-e1718272232275-1536x971.png` (1508 KB)
- `Lovina-Interior-1.png` (3840x2160, 10961 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/Lovina-Interior-1.png; 1536px: `Lovina-Interior-1-1536x864.png` (1236 KB)
- `Lovina-Interior-2.png` (3840x2160, 10882 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/Lovina-Interior-2.png; 1536px: `Lovina-Interior-2-1536x864.png` (1197 KB)
- `Lovina-Interior-3.png` (3840x2160, 12291 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/Lovina-Interior-3.png; 1536px: `Lovina-Interior-3-1536x864.png` (1391 KB)
- `Lovina-Interior-4.png` (3840x2160, 10854 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/Lovina-Interior-4.png; 1536px: `Lovina-Interior-4-1536x864.png` (1194 KB)
- `Lovina-Interior-5.png` (3840x2160, 9182 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/Lovina-Interior-5.png; 1536px: `Lovina-Interior-5-1536x864.png` (958 KB)
- `Lovina-Interior-6.png` (3840x2160, 8723 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/Lovina-Interior-6.png; 1536px: `Lovina-Interior-6-1536x864.png` (872 KB)
- `WhatsApp-Image-2023-07-13-at-09.55.38-1.jpeg` (1280x960, 189 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/WhatsApp-Image-2023-07-13-at-09.55.38-1.jpeg
- `WhatsApp-Image-2023-07-13-at-09.55.39.jpeg` (1280x960, 230 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/WhatsApp-Image-2023-07-13-at-09.55.39.jpeg
- `WhatsApp-Image-2023-07-13-at-09.55.40.jpeg` (1280x960, 300 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/WhatsApp-Image-2023-07-13-at-09.55.40.jpeg
- `WhatsApp-Image-2023-07-13-at-09.55.41-1.jpeg` (1280x960, 221 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/WhatsApp-Image-2023-07-13-at-09.55.41-1.jpeg
- `WhatsApp-Image-2023-07-13-at-09.55.45.jpeg` (1280x720, 198 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/WhatsApp-Image-2023-07-13-at-09.55.45.jpeg

### `public/images/bbg/projects/villa-sentosa-seminyak/`

- `1-edited3.webp` (1510x1007, 608 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/1-edited3.webp
- `10-edited-1.webp` (2304x1536, 932 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/10-edited-1.webp
- `11-edited.webp` (1980x1320, 696 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/11-edited.webp; 1536px: `11-edited-1536x1024.webp` (119 KB)
- `3-edited.webp` (1980x1320, 732 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/3-edited.webp; 1536px: `3-edited-1536x1024.webp` (96 KB)
- `4-edited.webp` (1980x1320, 719 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/4-edited.webp; 1536px: `4-edited-1536x1024.webp` (109 KB)
- `5-scaled-1.webp` (2560x1707, 193 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/5-scaled-1.webp
- `6-edited.webp` (1980x1338, 632 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/6-edited.webp; 1536px: `6-edited-1536x1038.webp` (104 KB)
- `Component-9.png` (552x412, 421 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/Component-9.png
- `DSCF0248-scaled-1.jpeg` (2560x1707, 635 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/DSCF0248-scaled-1.jpeg; 1536px: `DSCF0248-scaled-1-1536x1024.jpeg` (244 KB)
- `DSCF0256-scaled-1.jpg` (2560x1707, 640 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/DSCF0256-scaled-1.jpg; 1536px: `DSCF0256-scaled-1-1536x1024.jpg` (257 KB)
- `floor-plan-a-1-scaled-1.jpg` (2560x2027, 321 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/floor-plan-a-1-scaled-1.jpg
- `floor-plan-a-2-1.jpg` (2421x2207, 477 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/floor-plan-a-2-1.jpg

### `public/images/bbg/projects/homepage-slider/`

Home page hero slider backgrounds and one parallax section background (`THE-ICONS-1-scaled-1.webp`). The slides have no captions, so which project each photo shows is **not stated** (the `CORR_…` photos are probably from the Bingin Sentosa villas; uncertain).

- `Lovina-Slider.webp` (1134x646, 417 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/Lovina-Slider.webp
- `THE-ICONS-1-scaled-1.webp` (1920x1080, 167 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/THE-ICONS-1-scaled-1.webp
- `CORR_DSC09980-HDR-scaled.jpg` (2560x1707, 823 KB) ← https://balibuildersgroup.com/wp-content/uploads/2025/10/CORR_DSC09980-HDR-scaled.jpg; 1536px: `CORR_DSC09980-HDR-1536x1024.jpg` (368 KB)
- `CORR_20250818_DSC05679-scaled.jpg` (2048x1365, 311 KB) ← https://balibuildersgroup.com/wp-content/uploads/2025/11/CORR_20250818_DSC05679-scaled.jpg
- `CORR_DSC02040-HDR-scaled.jpg` (2048x1365, 230 KB) ← https://balibuildersgroup.com/wp-content/uploads/2025/11/CORR_DSC02040-HDR-scaled.jpg
- `Copy-of-CORR_20250828_DSC08836-HDR-scaled.jpg` (2048x1365, 262 KB) ← https://balibuildersgroup.com/wp-content/uploads/2025/11/Copy-of-CORR_20250828_DSC08836-HDR-scaled.jpg
- `Edit_CORR_20250820_DSC07527-HDR-scaled.jpg` (2048x1365, 206 KB) ← https://balibuildersgroup.com/wp-content/uploads/2025/11/Edit_CORR_20250820_DSC07527-HDR-scaled.jpg
- `Salinan-USED-1_Edit-scaled.jpg` (2048x1363, 186 KB) ← https://balibuildersgroup.com/wp-content/uploads/2025/11/Salinan-USED-1_Edit-scaled.jpg

### `public/images/bbg/projects/`

Banner of the `/projects/` page and The Icons at Babakan intro.

- `projects-banner.webp` (1440x800, 463 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/projects-banner.webp

### `public/images/bbg/services/`

Images from the five service pages and the About page service cards (`Exterior-1-1.jpg`, `Hero-1.webp`), plus the Contact page banner `KCP-MI-2-edited-1.webp`. Several are project renders reused (masterplans, The Icons floor plans).

- `Hero.webp` (1440x468, 158 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/Hero.webp
- `Masterplan-Bingin-1-1-scaled-1.jpg` (2560x1440, 769 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/Masterplan-Bingin-1-1-scaled-1.jpg; 1536px: `Masterplan-Bingin-1-1-scaled-1-1536x864.jpg` (310 KB)
- `Masterplan-Bingin-2-scaled-1.jpg` (2560x1440, 886 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/Masterplan-Bingin-2-scaled-1.jpg; 1536px: `Masterplan-Bingin-2-scaled-1-1536x864.jpg` (356 KB)
- `Masterplan-The-Icons-scaled-1.jpg` (2560x1440, 1075 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/Masterplan-The-Icons-scaled-1.jpg; 1536px: `Masterplan-The-Icons-scaled-1-1536x864.jpg` (414 KB)
- `Overview-6.png` (3840x2160, 14064 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/Overview-6.png; 1536px: `Overview-6-1536x864.png` (1930 KB)
- `Construction-Progress1-scaled-1.jpg` (2560x1703, 222 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/Construction-Progress1-scaled-1.jpg
- `Construction-Progress2-scaled-1.jpg` (2560x1703, 508 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/Construction-Progress2-scaled-1.jpg
- `Construction-Progress3-scaled-1.jpg` (2560x1703, 417 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/Construction-Progress3-scaled-1.jpg
- `Construction-Progress4-scaled-1.jpg` (2560x1703, 320 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/Construction-Progress4-scaled-1.jpg
- `Construction-Progress5-scaled-1.jpg` (2560x1703, 472 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/Construction-Progress5-scaled-1.jpg
- `Construction-Progress6-scaled-1.jpg` (2560x1703, 470 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/Construction-Progress6-scaled-1.jpg
- `Copy-of-DSC_2419-_1_-scaled-1.webp` (2560x1703, 585 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/Copy-of-DSC_2419-_1_-scaled-1.webp
- `Finished-Project1-scaled-1.jpg` (2560x1703, 848 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/Finished-Project1-scaled-1.jpg; 1536px: `Finished-Project1-scaled-1-1536x1022.jpg` (357 KB)
- `Finished-Project2-scaled-1.jpg` (2560x1703, 626 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/Finished-Project2-scaled-1.jpg; 1536px: `Finished-Project2-scaled-1-1536x1022.jpg` (263 KB)
- `Finished-Project3-scaled-1.jpg` (2560x1703, 334 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/Finished-Project3-scaled-1.jpg
- `Finished-Project4-scaled-1.jpg` (2560x1703, 635 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/Finished-Project4-scaled-1.jpg; 1536px: `Finished-Project4-scaled-1-1536x1022.jpg` (270 KB)
- `Finished-Project5-scaled-1.jpg` (2560x1707, 490 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/Finished-Project5-scaled-1.jpg
- `Finished-Project6-scaled-1.jpg` (2560x1707, 356 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/Finished-Project6-scaled-1.jpg
- `230419-Uluwatu-Bingin-Garden-2-scaled-1.jpg` (2560x1440, 533 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/230419-Uluwatu-Bingin-Garden-2-scaled-1.jpg
- `230713-Bingin-Sentosa-4.jpg` (1920x1080, 1595 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/230713-Bingin-Sentosa-4.jpg; 1536px: `230713-Bingin-Sentosa-4-1536x864.jpg` (187 KB)
- `2BR-2FL-3.jpg` (1920x1080, 1705 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/2BR-2FL-3.jpg; 1536px: `2BR-2FL-3-1536x864.jpg` (208 KB)
- `Enscape_2023-05-16-15-23-39_Kitchen-1.webp` (1920x1080, 121 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/Enscape_2023-05-16-15-23-39_Kitchen-1.webp
- `Enscape_2023-05-16-15-56-41_Bedroom-1_1.webp` (1920x1080, 90 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/Enscape_2023-05-16-15-56-41_Bedroom-1_1.webp
- `Enscape_2023-05-16-15-56-41_bedroom-2.webp` (1920x1080, 111 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/Enscape_2023-05-16-15-56-41_bedroom-2.webp
- `FLOOR-PLAN-1-FLOOR.jpg` (2171x2560, 731 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/FLOOR-PLAN-1-FLOOR.jpg; 1536px: `FLOOR-PLAN-1-FLOOR-1303x1536.jpg` (276 KB)
- `FLOOR-PLAN-2-LT1.jpg` (2171x2560, 649 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/FLOOR-PLAN-2-LT1.jpg; 1536px: `FLOOR-PLAN-2-LT1-1303x1536.jpg` (256 KB)
- `FLOOR-PLAN-2-LT2.jpg` (2171x2560, 622 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/FLOOR-PLAN-2-LT2.jpg; 1536px: `FLOOR-PLAN-2-LT2-1303x1536.jpg` (234 KB)
- `Uluwatu-Bingin-Garden-2.3.jpg` (1920x1080, 1341 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/Uluwatu-Bingin-Garden-2.3.jpg; 1536px: `Uluwatu-Bingin-Garden-2.3-1536x864.jpg` (145 KB)
- `floor-plan-a-1-scaled-1.jpg` (2560x2027, 321 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/floor-plan-a-1-scaled-1.jpg
- `floor-plan-b-2-scaled-1.jpg` (2560x2023, 275 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/floor-plan-b-2-scaled-1.jpg
- `floor-plan-c-2.jpg` (1959x1535, 271 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/floor-plan-c-2.jpg
- `The-Icons-map-Landscape-2-1.png` (5880x3621, 1434 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/The-Icons-map-Landscape-2-1.png; 1536px: `The-Icons-map-Landscape-2-1-1536x946.png` (570 KB)
- `Exterior-1-1.jpg` (768x427, 325 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/Exterior-1-1.jpg
- `Hero-1.webp` (1440x468, 174 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/Hero-1.webp
- `KCP-MI-2-edited-1.webp` (1920x400, 182 KB) ← https://balibuildersgroup.com/wp-content/uploads/2024/06/KCP-MI-2-edited-1.webp

### Skipped (already in `public/images/bbg/`)

- https://balibuildersgroup.com/wp-content/uploads/2025/04/Outyard-Villa-Chava.jpg (used on projects_bingin-sentosa-iii)
- https://balibuildersgroup.com/wp-content/uploads/2025/04/Outyard-Villa-Chava-scaled.jpg (used on projects_bingin-sentosa-iii)
- https://balibuildersgroup.com/wp-content/uploads/2025/12/CORR_DSC00860-HDR-edit-scaled.jpg (used on the-icons-at-babakan)
- https://balibuildersgroup.com/wp-content/uploads/2024/06/WhatsApp-Image-2023-07-13-at-09.55.38.jpeg (used on villa-lovina)
- https://balibuildersgroup.com/wp-content/uploads/2024/06/19-edited.webp (used on villa-sentosa-seminyak)
- https://balibuildersgroup.com/wp-content/uploads/2022/08/19-edited.webp (used on projects)
- https://balibuildersgroup.com/wp-content/uploads/2022/08/WhatsApp-Image-2023-07-13-at-09.55.38.jpeg (used on projects)
- https://balibuildersgroup.com/wp-content/uploads/2022/10/CORR_DSC00860-HDR-edit.jpg (used on projects)
- https://balibuildersgroup.com/wp-content/uploads/2022/10/CORR_DSC00860-HDR-edit-scaled.jpg (used on projects)
- https://balibuildersgroup.com/wp-content/uploads/2023/07/back-dua-bulan.jpg (used on projects)
- https://balibuildersgroup.com/wp-content/uploads/2023/07/back-dua-bulan-scaled.jpg (used on projects)
- https://balibuildersgroup.com/wp-content/uploads/2024/04/CORR_DSC03366-HDR-edit-1.jpg (used on projects)
- https://balibuildersgroup.com/wp-content/uploads/2024/04/CORR_DSC03366-HDR-edit-1-scaled.jpg (used on projects)

Total downloaded: 191 files, 200.4 MB.

---

## Gaps

Facts a rebuild would need that the old site does not state. Each needs input from the client; none should be filled in by guesswork.

**Projects**
- Status of every project (for sale, sold out, under construction, completed, coming soon). The site never states it.
- Prices or price ranges, currency, payment schedule, what is included (furniture, pool, permits).
- Ownership type and term (leasehold years, extension options, freehold via PT PMA, etc.).
- Number of units per development and which are still available. The masterplan images may show unit counts but no text does.
- Building sizes per villa type, bathroom counts (only the two single villas give 4 en-suite bathrooms), plot-by-plot sizes.
- Completion, construction start and handover dates.
- Bingin Sentosa III: land size, number and type of villas, bedrooms, floor plans, drive times. The page has only the location text and photos.
- Correct facts for Villa Sentosa Seminyak and Villa Lovina: their development-plan blocks, floor plans and drive times are copied from The Icons at Babakan. Lovina's "plots of 300m²" is likely the building size.
- Bingin Sentosa I land size: 2,253.21 m² (detail page) vs 2,242 m² (projects card).
- Exact locations or addresses of each project (only area names are given), and map pins.
- Which photos show finished builds and which are renders. Several galleries mix real photography with images whose file names show they were generated with ChatGPT (Bingin Sentosa II exterior, The Icons at Babakan two-bedroom gallery). Confirm these may be shown and whether they need an "artist impression" label.
- Whether the 34 villas in the Drive folder belong to Bingin Sentosa I, II or III, and their specs (no text in the Drive).
- Rental income, occupancy or ROI figures: none stated (and none should be invented).

**Company**
- Founders and team: names, roles, photos. None on the site.
- Founding year and legal entity name (PT …), NIB/licences, memberships.
- One agreed experience figure: the site says "over 20 years" (home, projects), "over 30 years of combined experience" (about) and "over the course of 12 years" (construction team).
- Number of projects or villas delivered, team size.
- Testimonials, client reviews, partner logos, awards, press. None exist.

**Services**
- Process steps, timelines and deliverables for each service (development, construction, architecture/design, sourcing, selling). Each page has one paragraph only.
- Fees or pricing model for any service; budget ranges or cost per m² for construction.
- Whether BBG offers property or rental management (not mentioned anywhere).
- Whether "Selling" means brokerage of third-party villas, resale of BBG villas, or both.

**Buying in Bali**
- Everything: ownership options for foreigners, purchase process and steps, due diligence, notary/PPAT, taxes and fees, permits (PBG/SLF), timelines, FAQ. The old site has no such content, so it must come from the client and be checked by their legal advisor.

**Contact and legal**
- Opening hours.
- Whether the WhatsApp number is also the phone number for calls, and whether there are separate sales contacts per project.
- Privacy policy, terms of use, cookie notice (none exist; the form has a marketing opt-in checkbox "Send me offers & updates" with no privacy link).
- Social accounts other than Instagram (none linked).

**Content freshness**
- The About text cites 2023 visitor numbers and a 2024 forecast; it needs a current version from the client.
