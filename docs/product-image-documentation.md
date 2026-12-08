
# Product Image Documentation

## Project Information

- Project: Crust & Crumb
- Module: 7WCM2028 – Responsible Technology 2
- Contributor: Mc Chesly Michael
- Date: 4 December 2026
- Development Area: Browse

## 1. Purpose

The original product images were replaced to improve visual
consistency, product representation and accessibility across
the website.

## 2. Image Source

The replacement product images were generated using OpenAI
ChatGPT's image generation capability for this educational
prototype.

The images are illustrative representations and do not
depict actual products available for purchase.

## 3. Product Image Inventory

| Product | Image filename |
| --- | --- |
| Seeded sourdough loaf | sourdough.webp |
| Butter croissant | croissant.webp |
| Victoria sponge | victoria-sponge.webp |
| Carrot and walnut cake | carrot-cake.webp |
| Mature cheddar | cheddar.webp |

All replacement images are stored in the images/products
directory.

## 4. Accessibility Considerations

Alternative text was reviewed and updated within
data/products.js to provide meaningful descriptions of
the replacement images for users of assistive technologies.

This supports WCAG 2.2 Success Criterion 1.1.1:
Non-text Content (Level A).

## 5. Responsible Computing Considerations

The use of AI-generated imagery is documented to promote
transparency and accountability.

The images are intended solely for illustrative purposes
within an educational prototype.

Product descriptions, prices and allergen information
are maintained independently of the generated images.

The images must not be relied upon to determine product
ingredients, allergens or suitability for consumption.

## 6. Technical Implementation

The replacement images were integrated through the
centralised product data file, data/products.js.

This allows the home page, product catalogue and individual
product pages to retrieve consistent product imagery.

## 7. Troubleshooting

During implementation, the replacement images initially
failed to display because their filenames contained
duplicate .webp extensions.

The duplicate extensions were removed to ensure consistency
between the filenames and the JavaScript image references.

The images subsequently displayed successfully in Chrome.

## 8. Verification

Product image rendering and alternative text were reviewed
during development.

Chrome Developer Tools was used to investigate resource
loading and JavaScript errors.

Full integration testing will be conducted once the
remaining website functionality is completed.

## 9. Limitations

AI-generated images may not accurately represent the
appearance, size, ingredients or composition of real
food products.

A production version of the website should use verified
photographs of the actual products being offered.
