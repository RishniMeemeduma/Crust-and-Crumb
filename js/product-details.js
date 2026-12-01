(function () {
  var data = window.ccData;
  var list = document.getElementById("product-details");
  var imageContainer = document.getElementById("product-image");
  var detailsContainer = document.getElementById("product-details-data");
  var status = document.getElementById("product-status");

  function renderProductDetails(product) {

    // create product heading at the top of the page
    var heading = document.createElement("h2");
    var title = document.createElement("p");
    title.textContent = product.name;
    heading.appendChild(title);

    // Add the product image to the left column
    var image = document.createElement("img");
    image.src = data.SITE_ROOT + product.image;
    image.alt = product.alt;

    // Add the product description and allergens to the right column
    var description = document.createElement("p");
    description.textContent = product.description;

    //   var allergens = document.createElement("p");
    //   allergens.className = "allergens";
    //   allergens.textContent = allergenText(product);

    list.insertBefore(heading, list.firstChild);
    imageContainer.appendChild(image);
    detailsContainer.appendChild(description);
    //   detailsContainer.appendChild(allergens);

    //   product.variants.forEach(function (variant) {
    //     var row = document.createElement("p");
    //   row.className = "variant";
    //     row.textContent = variant.label + ", " + data.formatPrice(variant.price) + " ";

    //     // Short visible text, with the product and variant name hidden visually
    //     // but still read by screen readers, so every button has a unique name (2.4.6)
    //     // and the visible text is the start of the accessible name (2.5.3).
    //     var button = document.createElement("button");
    //     button.type = "button";
    //     var hiddenDetail = document.createElement("span");
    //     hiddenDetail.className = "visually-hidden";
    //     hiddenDetail.textContent = ": " + product.name + ", " + variant.label;
    //     if (variant.stock > 0) {
    //       button.textContent = "Add to basket";
    //       button.addEventListener("click", function () { addToBasket(product, variant); });
    //     } else {
    //       button.textContent = "Out of stock";
    //       button.disabled = true;
    //     }
    //     button.appendChild(hiddenDetail);
    //     row.appendChild(button);
    //     item.appendChild(row);
    //   });
    //   list.appendChild(item);
  };

  var params = new URLSearchParams(window.location.search);
  var productId = params.get("id");

  if (!productId) {
    status.textContent = "No product was selected. Go back to the products page and choose one.";
    return;
  }

  data.loadProductDetails(productId).then(function (product) {
    status.hidden = true;
    renderProductDetails(product);
  }).catch(function () {
    status.textContent = "Sorry, that product could not be found. Go back to the products page and choose one.";
  });
})();