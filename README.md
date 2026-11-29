# Crust & Crumb
This is a ecommerce website so that customers are able pay and collect bakery items online. This website design is inclusive and accessible to all users including users with dietory requirements, Allegeries. This is an artifact for this module

## About the project
- The problem: small food shops online often exclude disabled customers and hide allergen information behind icons, colour or hover.
- Intended users: screen reader users, keyboard-only users, people with low vision, and people with cognitive impairments, as well as customers with food allergies who need allergen information they can trust.
- Scope: a guest click-and-collect journey from browsing to a confirmed order. Accounts, reviews and order tracking are deliberately out of scope.
- Standard targeted: WCAG 2.2 Level AA.
- Module: 7WCM2028 Responsible Technology 2, University of Hertfordshire. Prototype only; no real orders, payments or data leave the browser.

## Team and roles
| Role | Owner | Responsible for |
|------|-------|-----------------|
| Browse | Chesly | Home, catalogue, product page, allergen panel and filters, product variants, accessibility statement, `data/products.json` |
| Buy | Rishni | Shared shell (header, footer, tokens), mini-basket, basket, three-step checkout, collection-slot picker, postcode lookup, promo code, substitutions, confirmation, `data/slots.json` |

The shared shell was built by Rishni in week 1 so both roles start from the same header, footer and design tokens. File-level ownership is recorded in `CONTRIBUTIONS.md`.

## User journey
1. **Home** introduces the shop and links to the catalogue.
2. **Catalogue** lists products with allergen and dietary filters.
3. **Product** shows one item, its variants, and its full allergen declaration.
4. **Basket** lists chosen lines in a table, repeats the allergen summary, and lets the customer change quantities or remove lines.
5. **Checkout** collects contact details, a collection slot, and a clearly labelled mock payment, then shows a review step before confirming.
6. **Confirmation** states the outcome in the page title and heading and repeats the order and its allergens.

## Running it locally
No build step, no packages and no server-side code. Clone the repository and open `index.html` in a browser.

If product data fails to load when opened from disk, it is because browsers block scripts from reading local files over `file://`. Serve the folder instead with any static server, for example one of:

```
npx serve .
python -m http.server 8000
```

or the Live Server extension in VS Code. Then open the address it prints. Nothing is installed into the project by any of these.

## Project structure
```
index.html              Home
pages/                  All other pages
css/base.css            Design tokens and base element styles
css/style.css           Layout and component styles
css/main.css            Single entry point that imports base.css and style.css
js/components.js        Shared <site-header> and <site-footer> components
js/announce.js          Shared live-region helper, window.announce()
js/                     One script per feature (minibasket, basket, checkout, ...)
data/products.json      Product catalogue (owned by Browse)
data/slots.json         Collection slots (owned by Buy)
images/products/        Product photographs
docs/decisions.md       Design decisions mapped to WCAG, law and codes of conduct
docs/test-log.md        Dated record of every accessibility and security test
evidence/baseline/      WAVE and Lighthouse results for the untouched template
evidence/final/         Results after the work, for comparison
```

The header, navigation and footer are written once in `js/components.js`, and every page includes them with `<site-header></site-header>` and `<site-footer></site-footer>`. Each page links one stylesheet, `css/main.css`, so new stylesheets are added there rather than in every page.

## Data and the Browse/Buy contract

### `data/products.json`
An array of products. Every product has:

| Field | Meaning |
|-------|---------|
| `id` | Stable identifier, e.g. `p001`. Never reused. |
| `name`, `category`, `description` | Display text. Categories: `bread`, `pastry`, `cake`, `deli`. |
| `image`, `alt` | Path relative to the site root (e.g. `images/products/croissant.jpg`) and a description of what the photo shows. Scripts prefix the site root when rendering. |
| `variants[]` | Each has `id` (`productId-size`), `label` including the size or quantity in words, `price` in pounds, `stock` as an integer. `stock: 0` means unavailable. |
| `allergens` | **Always all 14 UK regulated allergens**, each `true` or `false`. Buy relies on every key being present. |
| `mayContain[]` | Precautionary cross-contamination allergens, from the same 14 names. |
| `dietary[]` | `vegan`, `vegetarian`, or empty. Must be consistent with `allergens` (vegan requires `milk` and `eggs` to be `false`). |

### `data/slots.json`
An array of dates, each with `slots[]` of `{ id, time, remaining }`. `time` is written as text (e.g. `09:00–10:00`) so it is never conveyed by position or colour alone. `remaining: 0` means fully booked.

### localStorage
| Key | Written by | Read by | Shape |
|-----|-----------|---------|-------|
| `cc_basket` | Browse (add to basket) and Buy (quantity, remove) | Buy | Array of `{ productId, variantId, qty }` |
| `cc_order` | Buy (checkout) | Buy (confirmation) | Order summary: lines, slot, contact details. **Never card details.** |

After writing to `cc_basket`, the writer dispatches a `cc:basket-updated` event on `document` so the mini-basket can re-render in the same tab. (The browser's `storage` event only fires in other tabs.)

Browse owns `products.json` and never reads `cc_order`. Buy reads `products.json` and never edits it.

## Design tokens
Colours, the type scale and spacing are defined once as CSS custom properties at the top of `css/base.css`. Every colour pair used for text, borders or focus rings was checked with WebAIM's Contrast Checker against WCAG 1.4.3 (4.5:1 for text) and 1.4.11 (3:1 for non-text). The ratios are recorded in `evidence/contrast-test-log.md`. Changing a token means re-running that one list, not auditing every page.

## Accessibility approach
- **Automated:** WAVE browser extension and Lighthouse on every page after every feature.
- **Manual:** keyboard-only walk of the whole journey; NVDA with Firefox and Chrome; 320px viewport; 400% zoom; Windows high contrast; operating-system reduce-motion setting.
- **Evidence:** `evidence/baseline/` holds the untouched template's results so improvement is shown, not claimed. `evidence/final/` holds the end state. Every test, pass or fail, is a dated row in `docs/test-log.md`.
- **Accessibility statement:** `pages/accessibility.html` (Browse) lists what was tested and the known issues, and does not claim full conformance.

## Responsible design
- **Inclusiveness:** plain-language labels and errors, no time limits, nothing that depends on hover or colour alone.
- **No dark patterns:** no pre-ticked boxes, no fake urgency, no fees introduced at the last step, "remove" as easy as "add".
- **Allergen safety:** the 14 regulated allergens are declared per product and repeated in the basket and at the review step; a substitute is never offered if it adds an allergen the original did not have (Food Information Regulations 2014).
- **Data minimisation:** checkout asks only for a name and one contact method, says why each field is asked for, and nothing leaves the browser (UK GDPR Art. 5 and 13).
- **Security:** the mock payment is labelled as such and card details are never stored anywhere, including localStorage; pages are built with `textContent` and `createElement`, never `innerHTML` with data; HTTPS is a stated production requirement (OWASP Top 10).
- **Professional practice:** pull requests, a test log, a decisions log and an honest accessibility statement.

The reasoning behind each decision, and what it connects to in WCAG, the ACM and BCS codes and UK law, is in `docs/decisions.md`.

## Workflow
One branch per feature, merged into protected `main` by pull request. Commit messages name the WCAG success criterion they address, e.g. `Add skip link (2.4.1)`. Each pull request description lists what was tested. Milestones are tagged (`v0.1-skeleton`, `v1.0-submission`).

## Credits and licences
- Starter template: module starter template "Barry's Stationery Shop", provided for 7WCM2028. Restructured and extended for this project.
- Product photographs from Unsplash under the Unsplash Licence (free to use, attribution appreciated):
  - `sourdough-bread.jpg`: TODO photographer name and link
  - `croissant.jpg`: TODO
  - `cakes.jpg`: TODO
  - `cakes-2.jpg`: TODO
  - `cheese.jpg`: TODO
  - `cheese-2.jpg`: TODO
- Contrast checking: WebAIM Contrast Checker.
- Patterns followed: WAI-ARIA Authoring Practices Guide; GOV.UK Design System.

## Status
**Week of 24 Nov 2026:** shared shell, design tokens and contrast log done. `feature/data-and-contract` in progress: products, `announce.js`, this README.

**Next:** `feature/thin-journey` (basket, one-form checkout, confirmation working end to end, tagged `v0.1-skeleton`), then the mini-basket drawer, full checkout with error summary, slot picker, postcode lookup, promo code and substitutions. Code freeze 12 Dec, report drafted by 16 Dec, submission by 17 Dec.
