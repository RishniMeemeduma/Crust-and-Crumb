(function () {
    var politeRegion = document.createElement("div");
    politeRegion.setAttribute("aria-live", "polite");
    politeRegion.setAttribute("aria-atomic", "true");
    politeRegion.classList.add("visually-hidden");

    var assertiveRegion = document.createElement("div");
    assertiveRegion.setAttribute("aria-live", "assertive");
    assertiveRegion.setAttribute("aria-atomic", "true");
    assertiveRegion.classList.add("visually-hidden");

    document.body.appendChild(politeRegion);
    document.body.appendChild(assertiveRegion);

    function announce(message, priority, region) {
      var target = region;
      if (!target) {
        target = priority === "assertive" ? assertiveRegion : politeRegion;
      }
      target.textContent = "";
      setTimeout(function () {
        target.textContent = message;
      }, 100);
      setTimeout(function () {
        target.textContent = "";
      }, 5000);
    }

    window.announce = announce;
  })();
