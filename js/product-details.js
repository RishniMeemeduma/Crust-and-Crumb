(function () {
  var data = window.ccData;
  var body = document.getElementById("product-details");
  var imageContainer = document.getElementById("product-image");
  var detailsContainer = document.getElementById("product-details-data");
  var pageHeading = document.getElementById("product-name");
  var status = document.getElementById("product-status");

  // Small helper: make an element with text and add it to the details column.
  function addText(tagName, text, className) {
    var element = document.createElement(tagName);
    element.textContent = text;
    if (className) {
      element.className = className;
    }
    detailsContainer.appendChild(element);
    return element;
  }

  function addToBasket(product, variant) {
    var lines = data.readBasket();
    var existing = lines.find(function (line) { return line.variantId === variant.id; });
    if (existing) {
      existing.qty += 1;
    } else {
      lines.push({ productId: product.id, variantId: variant.id, qty: 1 });
    }
    data.writeBasket(lines);
    var qty = existing ? existing.qty : 1;
    // Spoken confirmation (4.1.3), same wording as the products page.
    window.announce(product.name + ", " + variant.label + " added. " + qty + " in basket.");
  }

  // Make every count badge match the basket in storage.
  function refreshCounts() {
    var lines = data.readBasket();
    document.querySelectorAll(".count-badge").forEach(function (badge) {
      var line = lines.find(function (l) { return l.variantId === badge.getAttribute("data-variant"); });
      badge.textContent = line ? String(line.qty) : "";
      // The hidden suffix turns "2" into "2 in basket" for screen readers.
      badge.nextSibling.textContent = line ? " in basket" : "";
    });
  }

  function renderVariant(product, variant) {
    var row = document.createElement("p");
    row.className = "variant";
    row.textContent = variant.label + ", " + data.formatPrice(variant.price) + " ";

    var button = document.createElement("button");
    button.type = "button";
    if (variant.stock > 0) {
      button.textContent = "Add to basket";
      button.addEventListener("click", function () { addToBasket(product, variant); });
    } else {
      // The reason is in the text, not shown by colour alone (1.4.1).
      button.textContent = "Out of stock";
      button.disabled = true;
    }

    var badge = document.createElement("span");
    badge.className = "count-badge";
    badge.setAttribute("data-variant", variant.id);
    var badgeSuffix = document.createElement("span");
    badgeSuffix.className = "visually-hidden";
    button.appendChild(badge);
    button.appendChild(badgeSuffix);

    // Hidden product and size, so each button has a unique name (2.4.6)
    // that still starts with its visible text (2.5.3).
    var hiddenDetail = document.createElement("span");
    hiddenDetail.className = "visually-hidden";
    hiddenDetail.textContent = ": " + product.name + ", " + variant.label;
    button.appendChild(hiddenDetail);

    row.appendChild(button);
    detailsContainer.appendChild(row);
  }

  function renderProductDetails(product) {
    // The product name is the page's main heading and its title (2.4.2, 2.4.6).
    pageHeading.textContent = product.name;
    document.title = "Crust and Crumb | " + product.name;

    var image = document.createElement("img");
    image.src = data.SITE_ROOT + product.image;
    image.alt = product.alt;
    imageContainer.appendChild(image);

    addText("p", product.description);

    // Allergens as text, with "contains" and "may contain" kept apart
    // (Food Information Regulations 2014; 1.1.1, 1.4.1).
    addText("h2", "Allergens");
    var contains = Object.keys(product.allergens || {}).filter(function (name) {
      return product.allergens[name];
    });
    addText("p", contains.length ? "Contains: " + contains.join(", ") + "." : "No declared allergens.");
    if (product.mayContain && product.mayContain.length) {
      addText("p", "May contain: " + product.mayContain.join(", ") + ".");
    }
    if (product.dietary && product.dietary.length) {
      addText("p", "Suitable for: " + product.dietary.join(", ") + ".");
    }

    addText("h2", "Sizes and prices");
    product.variants.forEach(function (variant) {
      renderVariant(product, variant);
    });

    body.hidden = false;
    refreshCounts();
  }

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

  // writeBasket() fires this event every time the basket is saved.
  document.addEventListener("cc:basket-updated", refreshCounts);
})();
