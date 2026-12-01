(function () {
    var SITE_ROOT = document.currentScript.src.replace(/js\/data\.js(\?.*)?$/, "");
    var productsPromise = null;

    function loadProducts() {
      if (!productsPromise) {
        productsPromise = new Promise(function (resolve, reject) {
					if (window.CC_PRODUCTS) {
						resolve(window.CC_PRODUCTS);
						return;
					}
					var script = document.createElement("script");
					script.src = SITE_ROOT + "data/products.js";
					script.onload = function () {
						if (window.CC_PRODUCTS) {
							resolve(window.CC_PRODUCTS);
						} else {
							reject(new Error("Products data did not load"));
						}
					};
					script.onerror = function () {
						reject(new Error("Products data did not load"));
					};
					document.head.appendChild(script);
				});
      }
      return productsPromise;
    }

    function readBasket() {
      try {
        var lines = JSON.parse(localStorage.getItem("cc_basket") || "[]");
        return Array.isArray(lines) ? lines : [];
      } catch (error) {
        return [];
      }
    }

    function writeBasket(lines) {
      localStorage.setItem("cc_basket", JSON.stringify(lines));
      document.dispatchEvent(new CustomEvent("cc:basket-updated"));
    }

    function formatPrice(pounds) {
      return "£" + pounds.toFixed(2);
    }

    function loadProductDetails(id) {
      return loadProducts().then(function (products) {
        var product = products.find(function (p) { return String(p.id) === String(id); });
        if (!product) {
          throw new Error("Product not found: " + id);
        }
        return product;
      });
    }

    window.ccData = {
			SITE_ROOT: SITE_ROOT,
			loadProducts: loadProducts,
			readBasket: readBasket,
			writeBasket: writeBasket,
			formatPrice: formatPrice,
			loadProductDetails: loadProductDetails
    };
  })();
