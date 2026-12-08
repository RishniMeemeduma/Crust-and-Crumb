
// Crust & Crumb - Home page functionality

// Retrieve the existing product data
const products = window.CC_PRODUCTS;

// Locate the featured products container
const featuredContainer = document.getElementById("featured-products");

// Generate an individual product card
function renderFeaturedProduct(product) {

    // Create the product card
    const card = document.createElement("article");
    card.className = "featured-card";

    // Create the product image
    const image = document.createElement("img");
    image.src = product.image;
    image.alt = product.alt;

    // Create the product heading
    const heading = document.createElement("h3");
    heading.textContent = product.name;

    // Identify available product variants
    const availableVariants = product.variants.filter(
        variant => variant.stock > 0
    );

    // Create the product price
    const price = document.createElement("p");
    price.className = "featured-price";

    if (availableVariants.length > 0) {

        const lowestPrice = Math.min(
            ...availableVariants.map(variant => variant.price)
        );

        price.textContent = "From £" + lowestPrice.toFixed(2);

    } else {

        price.textContent = "Currently out of stock";

    }

    // Create the product details link
    const link = document.createElement("a");
    link.className = "featured-link";

    link.href = "pages/product-details.html?id=" +
        encodeURIComponent(product.id);

    link.textContent = "View " + product.name;

    // Insert the elements into the product card
    card.appendChild(image);
    card.appendChild(heading);
    card.appendChild(price);
    card.appendChild(link);

    // Insert the product card into the home page
    featuredContainer.appendChild(card);

}

// Verify that the product data is available
if (Array.isArray(products) && products.length > 0) {

    // Select the first three products
    const featuredProducts = products.slice(0, 3);

    // Generate a card for each selected product
    featuredProducts.forEach(renderFeaturedProduct);

} else {

    featuredContainer.textContent =
        "Featured products are currently unavailable.";

}
