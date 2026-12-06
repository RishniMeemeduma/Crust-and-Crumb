(function () {
    var data = window.ccData;
    var list = document.getElementById("products-list");
    var status = document.getElementById("products-status");

    function allergenText(product) {
      var names = Object.keys(product.allergens).filter(function (name) {
        return product.allergens[name];
      });
      return names.length ? "Contains: " + names.join(", ") : "No declared allergens";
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
      // Spoken confirmation (4.1.3). The count badge inside the button is visual
      // only, because live regions inside buttons are not reliably announced.
      window.announce(product.name + ", " + variant.label + " added. " + qty + " in basket.");
    }

    // Make every count badge match the basket in storage. Runs after the
    // cards are drawn and again whenever the basket changes.
    function refreshCounts() {
      var lines = data.readBasket();
      var badges = document.querySelectorAll(".count-badge");
      badges.forEach(function (badge) {
        var line = lines.find(function (l) { return l.variantId === badge.getAttribute("data-variant"); });
        badge.textContent = line ? String(line.qty) : "";
        // The hidden suffix turns "2" into "2 in basket" for screen readers.
        badge.nextSibling.textContent = line ? " in basket" : "";
      });
    }

    function renderProduct(product) {
      var item = document.createElement("div");
      item.className = "product";

      var heading = document.createElement("h2");
      var titleLink = document.createElement("a");
      titleLink.href = "product-details.html?id=" + encodeURIComponent(product.id);
      titleLink.textContent = product.name;
      heading.appendChild(titleLink);

      var image = document.createElement("img");
      image.src = data.SITE_ROOT + product.image;
      image.alt = product.alt;

      var description = document.createElement("p");
      description.textContent = product.description;

      var allergens = document.createElement("p");
      allergens.className = "allergens";
      allergens.textContent = allergenText(product);

      item.appendChild(heading);
      item.appendChild(image);
      item.appendChild(description);
      item.appendChild(allergens);

      product.variants.forEach(function (variant) {
        var row = document.createElement("p");
      row.className = "variant";
        row.textContent = variant.label + ", " + data.formatPrice(variant.price) + " ";

        // Short visible text, with the product and variant name hidden visually
        // but still read by screen readers, so every button has a unique name (2.4.6)
        // and the visible text is the start of the accessible name (2.5.3).
        var button = document.createElement("button");
        button.type = "button";
        if (variant.stock > 0) {
          button.textContent = "Add to basket";
          button.addEventListener("click", function () { addToBasket(product, variant); });
        } else {
          button.textContent = "Out of stock";
          button.disabled = true;
        }

        // Count badge inside the button: visible number, hidden " in basket"
        // suffix. Both empty until the size is in the basket. Accessible name
        // becomes "Add to basket 2 in basket: Seeded sourdough loaf, Small (400g)".
        var badge = document.createElement("span");
        badge.className = "count-badge";
        badge.setAttribute("data-variant", variant.id);
        var badgeSuffix = document.createElement("span");
        badgeSuffix.className = "visually-hidden";
        button.appendChild(badge);
        button.appendChild(badgeSuffix);

        var hiddenDetail = document.createElement("span");
        hiddenDetail.className = "visually-hidden";
        hiddenDetail.textContent = ": " + product.name + ", " + variant.label;
        button.appendChild(hiddenDetail);

        row.appendChild(button);
        item.appendChild(row);
      });

      list.appendChild(item);
    }

    data.loadProducts().then(function (products) {
      status.hidden = true;
      products.forEach(renderProduct);
      refreshCounts();
    }).catch(function () {
      status.textContent = "We could not load the products. Please try again later.";
    });

    // writeBasket() fires this event every time the basket is saved.
    document.addEventListener("cc:basket-updated", refreshCounts);
  })();