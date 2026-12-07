/*
  Shared layout components: <site-header> and <site-footer>.

  Edit the header or footer ONCE here and every page picks it up.
  No build step and no fetch(), so this works when a page is opened
  directly from disk (file://) as well as on GitHub Pages.

  Links are written relative to the site root. The root is worked out
  from this script's own URL (it lives at js/components.js), so a page
  at index.html and a page at pages/contact.html both get correct links.
*/
(function () {
  var scriptSrc = document.currentScript ? document.currentScript.src : "";
  var SITE_ROOT = scriptSrc.replace(/js\/components\.js(\?.*)?$/, "");

  var SITE_NAME = "Crust and Crumb";

  var NAV_LINKS = [
    { label: "Home", href: "index.html" },
    { label: "Products", href: "pages/products.html" },
    { label: "About Us", href: "pages/about.html" },
    { label: "Contact", href: "pages/contact.html" }
  ];

  var FOOTER_LINKS = [
    { label: "Contact us", href: "pages/contact.html" },
    { label: "Privacy notice", href: "pages/privacy.html" },
    { label: "Accessibility statement", href: "pages/accessibility.html" }
  ];

  function isCurrentPage(href) {
    var target = new URL(href, SITE_ROOT).pathname;
    var here = location.pathname;
    // Treat "/" and "/index.html" as the same page.
    if (here.endsWith("/")) { here += "index.html"; }
    return target === here;
  }

  class SiteHeader extends HTMLElement {
    connectedCallback() {
      var links = NAV_LINKS.map(function (link) {
        var current = isCurrentPage(link.href) ? ' aria-current="page"' : "";
        return '<a href="' + SITE_ROOT + link.href + '"' + current + ">" + link.label + "</a>";
      }).join("\n      ");

      this.innerHTML =
        '<a class="skip-link" href="#main">Skip to main content</a>\n' +
        "<header>\n" +
        '  <h1 class="site-name"><a href="' + SITE_ROOT + 'index.html">' + SITE_NAME + "</a></h1>\n" +
        '  <nav aria-label="Main">\n' +
        "      " + links + "\n" +
        "  </nav>\n" +
        '  <a class="basket-link" href="' + SITE_ROOT + 'pages/basket.html">Basket, <span class="basket-count">0</span> items</a>\n' +
        "</header>";

      updateBasketCount();
    }
  }

  class SiteFooter extends HTMLElement {
    connectedCallback() {
      var links = FOOTER_LINKS.map(function (link) {
        var current = isCurrentPage(link.href) ? ' aria-current="page"' : "";
        return '<a href="' + SITE_ROOT + link.href + '"' + current + ">" + link.label + "</a>";
      }).join("\n      ");

      this.innerHTML =
        "<footer>\n" +
        "  <p>&copy; 2026 " + SITE_NAME + "</p>\n" +
        '  <nav aria-label="Footer">\n' +
        "      " + links + "\n" +
        "  </nav>\n" +
        "</footer>";
    }
  }

  // Basket count in the header. Reads localStorage directly so the header
  // has no dependency on data.js and works on every page.
  function basketItemCount() {
    try {
      var lines = JSON.parse(localStorage.getItem("cc_basket") || "[]");
      return lines.reduce(function (sum, line) { return sum + (line.qty || 0); }, 0);
    } catch (error) {
      return 0;
    }
  }

  function updateBasketCount() {
    var countElement = document.querySelector(".basket-count");
    if (countElement) {
      countElement.textContent = String(basketItemCount());
    }
  }

  document.addEventListener("cc:basket-updated", updateBasketCount);

  // Adds the "is-scrolled" class to the header once the page has been
  // scrolled, so CSS can darken it. The class is visual only.
  function updateHeaderScrolled() {
    var header = document.querySelector("site-header");
    if (header) {
      header.classList.toggle("is-scrolled", window.scrollY > 0);
    }
  }

  window.addEventListener("scroll", updateHeaderScrolled, { passive: true });

  customElements.define("site-header", SiteHeader);
  customElements.define("site-footer", SiteFooter);
})();
