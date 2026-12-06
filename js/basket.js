(function () {
    var data = window.ccData;
    var emptyMessage = document.getElementById("basket-empty");
    var table = document.getElementById("basket-table");
    var tbody = table.querySelector("tbody");
    var totalCell = document.getElementById("basket-total");
    var allergenSection = document.getElementById("basket-allergens");
    var allergenSummary = document.getElementById("allergen-summary");
    var nextLink = document.getElementById("basket-next");
    var heading = document.querySelector("h1");

    function addCell(row, text) {
      var cell = document.createElement("td");
      cell.textContent = text;
      row.appendChild(cell);
    }

    function allergenNames(product) {
      return Object.keys(product.allergens).filter(function (name) {
        return product.allergens[name];
      });
    }

    function render(products) {
      var lines = data.readBasket();
      var hasLines = lines.length > 0;

      tbody.textContent = "";
      emptyMessage.hidden = hasLines;
      table.hidden = !hasLines;
      allergenSection.hidden = !hasLines;
      nextLink.hidden = !hasLines;
      if (!hasLines) {
        return;
      }

      var total = 0;
      var orderAllergens = {};

      lines.forEach(function (line, index) {
        var product = products.find(function (p) { return p.id === line.productId; });
        var variant = product && product.variants.find(function (v) { return v.id ===
  line.variantId; });
        if (!product || !variant) {
          return;
        }

        var row = document.createElement("tr");
        addCell(row, product.name + ", " + variant.label);
        addCell(row, allergenNames(product).join(", ") || "None declared");
        addCell(row, String(line.qty));
        addCell(row, data.formatPrice(variant.price * line.qty));

        var actions = document.createElement("td");
        var removeButton = document.createElement("button");
        removeButton.type = "button";
        removeButton.textContent = "Remove";
        var hiddenName = document.createElement("span");
        hiddenName.className = "visually-hidden";
        hiddenName.textContent = ": " + product.name + ", " + variant.label;
        removeButton.appendChild(hiddenName);
        removeButton.addEventListener("click", function () {
          removeLine(index, product.name, products);
        });
        actions.appendChild(removeButton);
        row.appendChild(actions);
        tbody.appendChild(row);

        total += variant.price * line.qty;
        allergenNames(product).forEach(function (name) {
          orderAllergens[name] = true;
        });
      });

      totalCell.textContent = data.formatPrice(total);
      var names = Object.keys(orderAllergens);
      allergenSummary.textContent = names.length
        ? "This order contains: " + names.join(", ") + "."
        : "No declared allergens in this order.";
    }

    function removeLine(index, name, products) {
      var lines = data.readBasket();
      lines.splice(index, 1);
      data.writeBasket(lines);
      render(products);
      window.announce(name + " removed. " + lines.length + " items in your basket.");
      heading.focus();
    }

    data.loadProducts().then(render).catch(function () {
      emptyMessage.textContent =
        "We could not load the product list. If you opened this page from a file on your computer, " +
        "please run it from a local server. See the README for how.";
    });
  })();