# Contributions

Who built what in Crust and Crumb. Every row can be checked against the commit history
(`git log --no-merges -- <file>`) and the merged pull requests.

Last updated: 13 December 2026.

## Summary

| Person | Role | Commits (excluding merges) | Dates |
|---|---|---|---|
| Rishni | Buy, shared shell, repository | 21 | 21 November to 13 December 2026 |
| Chesly | Browse | 3 | 2 to 4 December 2026 |

## File ownership

### Shared shell and data

| File | Built by | Notes |
|---|---|---|
| `js/components.js` | Rishni | Header and footer used by every page; basket count; current-page marking |
| `css/base.css`, `css/main.css` | Rishni | Design tokens, base styles, skip link, reduced-motion rule |
| `css/style.css` | Rishni | Layout, header and footer bands, product cards, basket, checkout, confirmation |
| `js/announce.js` | Rishni | Live regions for status messages |
| `js/data.js` | Rishni | Product and slot loading, basket read and write, price formatting, substitution rule |
| `data/slots.js` | Rishni | Collection slots |
| `data/products.js` | Rishni and Chesly | Rishni created the file and data shape; Chesly updated product images and alt text |

### Browse

| File | Built by | Notes |
|---|---|---|
| `index.html` | Chesly | Home page content, rebuilt from the template page Rishni set up |
| `css/home.css`, `js/home.js` | Chesly | Home page styling and featured products |
| `images/products/*.webp` | Chesly | Product photographs, documented in `docs/product-image-documentation.md` |
| `docs/product-image-documentation.md` | Chesly | Image sources and alt text decisions |
| `pages/products.html`, `js/products.js` | Rishni, with one change by Chesly | Catalogue. Assigned to Browse in the README; built by Rishni before Chesly joined |
| `pages/product-details.html`, `js/product-details.js` | Rishni | Product page. Assigned to Browse in the README; built by Rishni |
| `pages/about.html` | Rishni | Placeholder content |
| `pages/accessibility.html` | Rishni | Assigned to Browse in the README; added by Rishni |

### Buy

| File | Built by | Notes |
|---|---|---|
| `pages/basket.html`, `js/basket.js` | Rishni | Basket table, remove buttons, allergen summary |
| `pages/checkout.html`, `js/checkout.js` | Rishni | Three steps: contact details, collection slot, review and mock payment; error summary; substitutions |
| `pages/confirmation.html`, `js/confirmation.js` | Rishni | Order summary and "clear my details" button |
| `pages/privacy.html` | Rishni | Privacy notice |
| `pages/contact.html` | Rishni | Carried over from the template; not connected |

### Documentation and evidence

| File | Built by | Notes |
|---|---|---|
| `README.md` | Rishni | |
| `docs/decisions.md` | Rishni | Design decisions mapped to WCAG, law and codes of conduct |
| `evidence/baseline/` | Rishni | Lighthouse and WAVE results for the unmodified template, 24 November 2026 |
| `evidence/before/`, `evidence/after/`, `evidence/final/` | Rishni | Screenshots |
| `evidence/contrast-test-log.md` | Rishni | Contrast ratios for every colour pair |

## Planned but not built

The README lists these under Buy. They were dropped to keep the core journey working:

- mini-basket drawer
- postcode lookup
- promo code

## Pull requests

All merges into `main` went through pull requests, numbers 1 to 16.

| Pull requests | Branch | Content |
|---|---|---|
| 1 | `feature/shell` | Shared header, footer and tokens |
| 2 | `feature/data-and-contract` | Sample data and the Browse/Buy contract |
| 4, 6 | `feature/thin-journey` | Catalogue, basket, checkout and confirmation end to end |
| 8, 9, 10, 13, 14, 15 | `feature/checkout` | Three-step checkout, fixes, privacy notice, header and footer styling |
| 16 | `feature/browse-home` | Home page (Chesly) |
| 3, 5, 7, 11, 12 | `develop`, `main` | Branch synchronisation |

## Use of generative AI

Rishni used an AI coding assistant (Claude Code) during this project. "Built by Rishni" above
means committed by Rishni; it does not mean every line was written unaided.

**Code suggested by the assistant and typed in by Rishni:**

- shared header and footer components, design tokens and `js/announce.js`
- basket page
- most of the three-step checkout and `js/confirmation.js`
- the substitution rule in `js/data.js`
- checkout and confirmation styles

**Code and content written directly by the assistant at Rishni's request:**

- `pages/privacy.html`
- `pages/accessibility.html` (the version dated 13 December 2026)
- `pages/product-details.html` and `js/product-details.js` (rewrite)
- the substitution options in the checkout review step and on the confirmation page
- automatic formatting of the card expiry field
- header and footer colour bands, the scrolled header style, footer links and copyright line
- small checkout fixes: restored hint paragraphs, back buttons, clearing payment errors

**Not AI-assisted:** repository set-up and pull requests, the baseline audit, test evidence and
screenshots, the contrast log, product and slot data, team coordination, and browser testing.
