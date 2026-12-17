
(function () {
  var data = window.ccData;
  var status = document.getElementById('product-status');
  var details = document.getElementById('product-details-data');
  var panel = document.getElementById('product-details');
  var imageContainer = document.getElementById('product-image');
  var pageHeading = document.getElementById('product-heading') ||
                    document.getElementById('product-name');
  var controls = [];

  // Create an element with text without injecting HTML.
  function append(parent, tag, text, className) {
    var element = document.createElement(tag);
    element.textContent = text;

    if (className) {
      element.className = className;
    }

    parent.appendChild(element);
    return element;
  }

  function quantity(lines, product, variant) {
    return lines.filter(function (line) {
      return line.productId === product.id &&
             line.variantId === variant.id;
    }).reduce(function (total, line) {
      return total + line.qty;
    }, 0);
  }

  // Keep visible counts and accessible basket badges
  // synchronised with the basket in storage.
  function refreshCounts() {
    var lines = data.readBasket();

    controls.forEach(function (control) {
      var qty = quantity(
        lines,
        control.product,
        control.variant
      );

      control.count.textContent = qty + ' in basket';

      control.badge.textContent = qty > 0
        ? String(qty)
        : '';

      control.badgeSuffix.textContent = qty > 0
        ? ' in basket'
        : '';

      control.button.disabled =
        control.variant.stock === 0;

      control.button.setAttribute(
        'aria-disabled',
        String(qty >= control.variant.stock)
      );
    });
  }

  function addToBasket(product, variant) {
    var lines = data.readBasket();
    var qty = quantity(lines, product, variant);

    // Prevent quantities from exceeding available stock.
    if (qty >= variant.stock) {
      window.announce(
        'No more stock available for ' +
        variant.label + '.'
      );
      return;
    }

    var existing = lines.find(function (line) {
      return line.productId === product.id &&
             line.variantId === variant.id;
    });

    if (existing) {
      existing.qty += 1;
    } else {
      lines.push({
        productId: product.id,
        variantId: variant.id,
        qty: 1
      });
    }

    try {
      data.writeBasket(lines);
    } catch (error) {
      window.announce(
        'Unable to save your basket. Please try again.',
        'assertive'
      );
      return;
    }

    refreshCounts();

    // Spoken confirmation supporting WCAG 4.1.3.
    window.announce(
      product.name + ', ' +
      variant.label + ' added. ' +
      (qty + 1) + ' in basket.'
    );
  }

  function renderVariant(product, variant) {
    var row = append(
      details,
      'div',
      '',
      'detail-variant'
    );

    append(
      row,
      'h3',
      variant.label + ' — ' +
      data.formatPrice(variant.price)
    );

    // Stock information is communicated using text,
    // rather than colour alone (WCAG 1.4.1).
    append(
      row,
      'p',
      variant.stock > 0
        ? 'In stock: ' + variant.stock
        : 'Out of stock'
    );

    var button = append(
      row,
      'button',
      variant.stock > 0
        ? 'Add to basket'
        : 'Out of stock'
    );

    button.type = 'button';

    if (variant.stock > 0) {
      button.addEventListener('click', function () {
        addToBasket(product, variant);
      });
    } else {
      button.disabled = true;
    }

    // Preserve the existing basket count badge.
    var badge = append(
      button,
      'span',
      '',
      'count-badge'
    );

    badge.setAttribute('data-variant', variant.id);

    var badgeSuffix = append(
      button,
      'span',
      '',
      'visually-hidden'
    );

    // Unique button names that retain the visible label
    // (WCAG 2.4.6 and 2.5.3).
    append(
      button,
      'span',
      ': ' + product.name + ', ' + variant.label,
      'visually-hidden'
    );

    var count = append(
      row,
      'span',
      '',
      'detail-count'
    );

    // Avoid announcing the same quantity twice.
    count.setAttribute('aria-hidden', 'true');

    controls.push({
      product: product,
      variant: variant,
      button: button,
      badge: badge,
      badgeSuffix: badgeSuffix,
      count: count
    });
  }

  function render(product) {
    // Product-specific heading and document title
    // (WCAG 2.4.2 and 2.4.6).
    pageHeading.textContent = product.name;
    document.title = product.name + ' | Crust and Crumb';

    var image = document.createElement('img');
    image.src = data.SITE_ROOT + product.image;
    image.alt = product.alt;
    imageContainer.appendChild(image);

    append(details, 'p', product.description);

    var allergens = append(
      details,
      'section',
      '',
      'detail-allergens'
    );

    append(allergens, 'h2', 'Allergen information');

    // Keep declared allergens and potential allergens
    // separate and communicate them using text.
    var contains = Object.keys(
      product.allergens || {}
    ).filter(function (name) {
      return product.allergens[name];
    });

    append(
      allergens,
      'p',
      'Contains: ' +
      (contains.length
        ? contains.join(', ')
        : 'No declared allergens')
    );

    append(
      allergens,
      'p',
      'May contain: ' +
      ((product.mayContain || []).length
        ? product.mayContain.join(', ')
        : 'None listed')
    );

    // Preserve dietary suitability information.
    if (product.dietary && product.dietary.length) {
      append(
        allergens,
        'p',
        'Suitable for: ' +
        product.dietary.join(', ') + '.'
      );
    }

    append(
      allergens,
      'p',
      'Prototype information only. Absence of a ' +
      'listed allergen does not guarantee safety.'
    );

    append(details, 'h2', 'Sizes and availability');

    product.variants.forEach(function (variant) {
      renderVariant(product, variant);
    });

    refreshCounts();
    panel.hidden = false;
    status.textContent = '';
  }

  // writeBasket() fires this event when the basket is saved.
  document.addEventListener(
    'cc:basket-updated',
    refreshCounts
  );

  var id = new URLSearchParams(
    window.location.search
  ).get('id');

  if (!id) {
    status.textContent =
      'No product selected. Please return to the ' +
      'catalogue and choose a product.';
    return;
  }

  data.loadProductDetails(id)
    .then(render)
    .catch(function () {
      status.textContent =
        'Product details could not be loaded. ' +
        'Please return to the catalogue.';
    });
})();
