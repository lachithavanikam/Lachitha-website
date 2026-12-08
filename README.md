# Lachitha Global Marketplace

CREATE A PREMIUM INTERNATIONAL B2B TRADING WEBSITE FOR LACHITHA GLOBAL

Build a sophisticated, premium, multinational-style corporate website for LACHITHA GLOBAL, an international food commodity trading company.

The company specializes in four main product divisions:

Dry Fruits

Nuts

Dairy Products

Saffron Stigma

The company operates as a B2B trader involved in international buying, selling, importing, exporting, wholesale trading, bulk supply and business partnerships.

Do not position this business as a supply chain management company, logistics provider, warehouse operator, food manufacturer or retail grocery store.

BRAND IDENTITY

Company: LACHITHA GLOBAL Parent business: Lachitha Vanikam

Tagline: "Connecting Markets. Delivering Quality."

Corporate descriptor: INTERNATIONAL FOOD COMMODITY TRADING

Use the uploaded original Lachitha Vanikam logo throughout the website.

Preserve the original logo artwork, green lettering, botanical emblem, nuts illustration, typography and proportions. Never generate a replacement logo.

BRAND COLORS

Forest Green: #245E3C

Deep Green: #123B2A

Champagne Gold: #C6A15B

Ivory: #F8F6F0

Natural Beige: #E8DDC8

Charcoal: #222722

DESIGN DIRECTION

Create a premium international corporate website inspired by established global food trading companies.

Use:

Elegant serif headlines.

Modern sans-serif typography.

Premium food photography.

Clean white and ivory backgrounds.

Forest green navigation.

Gold accent details.

Smooth animations.

Spacious layouts.

Luxury product presentations.

Responsive desktop, tablet and mobile design.

WEBSITE NAVIGATION

Home

About Us

Products

Dry Fruits

Nuts

Dairy Products

Saffron Stigma

International Trading

Quality Standards

Global Markets

Business Partnerships

Contact Us

Request a Quote

HOMEPAGE HERO

Headline:

"Your Trusted Partner in Premium Global Food Commodity Trading."

Description:

"Connecting international buyers and suppliers through quality-focused trading of premium dry fruits, nuts, dairy products and saffron stigma."

Buttons:

Explore Our Products

Request a Bulk Quote

Become a Business Partner

Use premium photography featuring dry fruits, almonds, cashews, pistachios, dairy products and saffron threads.

PRODUCT DIVISION 1: DRY FRUITS

Create a dedicated category page featuring:

Raisins

Dates

Dried Figs

Dried Apricots

Prunes

Dried Cranberries

Dried Blueberries

Dried Cherries

Dried Mango

Dried Pineapple

Dried Papaya

PRODUCT DIVISION 2: NUTS

Create a dedicated category page featuring:

Almonds

Cashew Nuts

Pistachios

Walnuts

Hazelnuts

Macadamia Nuts

Brazil Nuts

Pecans

Pine Nuts

PRODUCT DIVISION 3: DAIRY PRODUCTS

Create a professional dairy commodity trading category featuring:

Milk Powder

Whole Milk Powder

Skimmed Milk Powder

Butter

Ghee

Cheese

Dairy Cream

Dairy Ingredients

Other Dairy Products

Make product listings configurable through the administrator dashboard. Display only products actually offered by the company.

PRODUCT DIVISION 4: SAFFRON STIGMA

Create a luxurious dedicated saffron product page.

Featured products:

Premium Saffron Stigma

Whole Saffron Threads

Bulk Saffron Stigma

Export-Grade Saffron

Include product specifications:

Product form

Country of origin

Product grade

Moisture content

Crocin value

Safranal value

Picrocrocin value

ISO 3632 classification, where verified

Laboratory reports

Batch identification

Packaging options

Minimum order quantity

Use high-resolution macro photography of genuine red saffron stigmas.

Do not invent product specifications, purity claims, laboratory results or certifications.

PRODUCT DETAIL PAGES

Every product must have:

Product name

High-quality images

Product description

Country of origin

Available varieties

Grades

Technical specifications

Packaging options

Minimum order quantity

Bulk supply options

Quality documentation

Request a Quote button

INTERNATIONAL TRADING

Create a dedicated corporate page showcasing:

International import trading

International export trading

Global commodity sourcing

Wholesale trading

Bulk purchasing

B2B product supply

International buyer relationships

Supplier partnerships

Commercial quotations

Long-term trading partnerships

GLOBAL MARKETS

Create an interactive world map showing configurable sourcing countries and destination markets.

Allow the administrator to update countries and business locations.

Clearly distinguish actual company operations from potential markets.

QUALITY STANDARDS

Create a section explaining:

Product inspection

Product grading

Supplier documentation

Product specifications

Laboratory testing

Food safety documents

Packaging specifications

Batch traceability

Only display verified certificates and quality claims.

B2B BUYER EXPERIENCE

Create a professional buyer registration and login portal.

Features:

Company registration

Business profile

Product enquiries

Bulk RFQ submissions

Sample requests

Quotation history

Quotation acceptance

Enquiry tracking

Document downloads

Communication history

REQUEST A QUOTE FORM

Include:

Full name

Company name

Business email

Country

WhatsApp number

Product category

Product name

Required quantity

Unit of measurement

Product grade

Packaging preference

Destination country

Target price (optional)

Additional requirements

On submission:

Save the validated enquiry in the database and return its generated reference.
For RFQ and sample submissions, send the request details to sales and email the buyer their reference through the Zoho SMTP Worker endpoint.

Allow the sales

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/c52df2c4-5a10-5cd4-9414-01e01acafc72).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

## Cloudflare Worker deployment

The Worker entry is the Nitro output at `.output/server/index.mjs`; public assets are served from `.output/public`. Build and deploy with:

```sh
npm run deploy
```

`SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `ZOHO_EMAIL`, and `ZOHO_SMTP_HOST` are tracked in `wrangler.jsonc` so they remain consistent on deploys. Configure these secrets in the Cloudflare Worker environment:

- `SUPABASE_SERVICE_ROLE_KEY` as an optional Worker secret for server-side enquiry inserts that bypass RLS.
- `ZOHO_APP_PASSWORD` as a Worker secret.

Nodemailer uses the Worker's `node:net` and `node:tls` compatibility APIs for implicit TLS on port 465. Cloudflare blocks outbound SMTP on port 25, so keep the Zoho transport on port 465.

The quote email endpoint accepts same-origin POSTs with validated RFQ/sample details and is rate-limited per client IP. Enquiry storage is best-effort; a reference is still returned and emails are attempted if Supabase is unavailable. The sender address is `sales@lachithavanikam.com`; Zoho must authorize that address for the configured SMTP account.
