(function () {
  var data = window.ccData;
  var status = document.getElementById('product-status');
  var details = document.getElementById('product-details-data');
  var panel = document.getElementById('product-details');
  var controls = [];
  function append(parent, tag, text) {
    var element = document.createElement(tag);
    element.textContent = text;
    parent.appendChild(element);
    return element;
  }
  function quantity(lines, variant) {
    return lines.filter(function (line) { return line.variantId === variant.id; })
      .reduce(function (total, line) { return total + line.qty; }, 0);
  }
  function refreshCounts() {
    var lines = data.readBasket();
    controls.forEach(function (control) {
      var qty = quantity(lines, control.variant);
      control.count.textContent = qty + ' in basket';
      control.button.disabled = control.variant.stock === 0;
      control.button.setAttribute('aria-disabled', String(qty >= control.variant.stock));
    });
  }
  function addToBasket(product, variant) {
    var lines = data.readBasket();
    var qty = quantity(lines, variant);
    if (qty >= variant.stock) {
      window.announce('No more stock available for ' + variant.label + '.');
      return;
    }
    var existing = lines.find(function (line) { return line.variantId === variant.id; });
    if (existing) { existing.qty += 1; }
    else { lines.push({productId: product.id, variantId: variant.id, qty: 1}); }
    try { data.writeBasket(lines); }
    catch (error) { window.announce('Unable to save your basket. Please try again.', 'assertive'); return; }
    window.announce(product.name + ', ' + variant.label + ' added. ' + (qty + 1) + ' in basket.');
  }
  function render(product) {
    document.getElementById('product-heading').textContent = product.name;
    document.title = product.name + ' | Crust and Crumb';
    var image = document.createElement('img');
    image.src = data.SITE_ROOT + product.image;
    image.alt = product.alt;
    document.getElementById('product-image').appendChild(image);
    append(details, 'p', product.description);
    var allergens = append(details, 'section', '');
    allergens.className = 'detail-allergens';
    append(allergens, 'h2', 'Allergen information');
    var names = Object.keys(product.allergens || {}).filter(function (name) { return product.allergens[name]; });
    append(allergens, 'p', 'Contains: ' + (names.length ? names.join(', ') : 'No declared allergens'));
    append(allergens, 'p', 'May contain: ' + ((product.mayContain || []).length ? product.mayContain.join(', ') : 'None listed'));
    append(allergens, 'p', 'Prototype information only. Absence of a listed allergen does not guarantee safety.');
    append(details, 'h2', 'Sizes and availability');
    product.variants.forEach(function (variant) {
      var row = append(details, 'div', '');
      row.className = 'detail-variant';
      append(row, 'h3', variant.label + ' — ' + data.formatPrice(variant.price));
      append(row, 'p', variant.stock > 0 ? 'In stock: ' + variant.stock : 'Out of stock');
      var button = append(row, 'button', variant.stock > 0 ? 'Add to basket' : 'Out of stock');
      button.type = 'button';
      button.setAttribute('aria-label', button.textContent + ': ' + product.name + ', ' + variant.label);
      button.addEventListener('click', function () { addToBasket(product, variant); });
      var count = append(row, 'span', '');
      count.className = 'detail-count';
      controls.push({variant: variant, button: button, count: count});
    });
    refreshCounts();
    panel.hidden = false;
    status.textContent = '';
  }
  document.addEventListener('cc:basket-updated', refreshCounts);
  var id = new URLSearchParams(window.location.search).get('id');
  if (!id) { status.textContent = 'No product selected. Please return to the catalogue.'; return; }
  data.loadProductDetails(id).then(render).catch(function () {
    status.textContent = 'Product details could not be loaded. Please return to the catalogue.';
  });
})();
