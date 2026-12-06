(function () {
    var SITE_ROOT = document.currentScript.src.replace(/js\/data\.js(\?.*)?$/, "");
    // One cached promise per data file, so each file is loaded at most once per page.
    var dataPromises = {};

    // Loads data/<fileName> by adding a <script> tag, which works from disk as well
    // as over HTTP. The file must assign its array to window[globalName].
    function loadDataFile(fileName, globalName) {
      if (!dataPromises[fileName]) {
        dataPromises[fileName] = new Promise(function (resolve, reject) {
          if (window[globalName]) {
            resolve(window[globalName]);
            return;
          }
          var script = document.createElement("script");
          script.src = SITE_ROOT + "data/" + fileName;
          script.onload = function () {
            if (window[globalName]) {
              resolve(window[globalName]);
            } else {
              reject(new Error(fileName + " loaded but did not define " + globalName));
            }
          };
          script.onerror = function () {
            reject(new Error("Could not load data/" + fileName));
          };
          document.head.appendChild(script);
        });
      }
      return dataPromises[fileName];
    }

    function loadProducts() {
      return loadDataFile("products.js", "CC_PRODUCTS");
    }

    function loadSlots() {
      return loadDataFile("slots.js", "CC_SLOTS");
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
    // Every allergen a product contains or may contain, as a list of names.
  function allergenNames(product) {
    var names = Object.keys(product.allergens || {}).filter(function (name) {
      return product.allergens[name];
    });
    return names.concat(product.mayContain || []);
  }

  // A same-category, in-stock product that adds no new allergen, or null.
  function findSubstitute(original, products) {
    var allowed = allergenNames(original);
    return products.find(function (candidate) {
      if (candidate.id === original.id || candidate.category !== original.category) {
        return false;
      }
      var inStock = candidate.variants.some(function (v) { return v.stock > 0; });
      var safe = allergenNames(candidate).every(function (name) {
        return allowed.indexOf(name) !== -1;
      });
      return inStock && safe;
    }) || null;
  }


    window.ccData = {
			SITE_ROOT: SITE_ROOT,
			loadProducts: loadProducts,
			loadSlots: loadSlots,
			readBasket: readBasket,
			writeBasket: writeBasket,
			formatPrice: formatPrice,
			loadProductDetails: loadProductDetails,
			allergenNames: allergenNames,
			findSubstitute: findSubstitute
    };
  })();
