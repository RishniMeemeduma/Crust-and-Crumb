(function() {
    var data = window.ccData;
    var heading = document.getElementById("confirm-heading");
    var details = document.getElementById("confirm-details");
    var order = null;

    try {
        order = JSON.parse(localStorage.getItem("cc-order") || "null");
    } catch (e) {
        console.error("Error parsing order data:", e);
        order = null;
    }

    function showEmpty(message) {
        heading.textContent = message;
        document.title = "Crust and Crumb | " + message;
        details.hidden = true;
        heading.focus();
    }

    if (!order) {
        showEmpty("No order found");
        return;
    }

    document.getElementById("confirm-reference").textContent = order.reference;
    document.getElementById("confirm-slot").textContent = "Collection: " + order.slot.dayText + " " + order.slot.time + ".";
    document.getElementById("confirm-contact").textContent = "We will contact "+ order.contact.name + " on "+ order.contact.phone + " or " + order.contact.email + ".";

    var list = document.getElementById("confirm-lines");
    order.lines.forEach(function(line) {
        var item = document.createElement("li");
        item.textContent = line.qty + " x " + line.name + ", "+line.label+ " ("+data.formatPrice(line.lineTotal)+")";
        if (line.allowSubstitute) {
            item.textContent += " If unavailable: " + line.substituteName + ".";
        } else {
            item.textContent += " No substitute: we will remove it if unavailable.";
        }
        list.appendChild(item);
    });

    document.getElementById("confirm-total").textContent = "Total: " + data.formatPrice(order.total);
    document.getElementById("confirm-allergens").textContent = order.allergens.length ? "This order contains the following allergens: " + order.allergens.join(", ") + "." : "This order contains no allergens.";
    heading.focus();

    document.getElementById("clear-order").addEventListener("click", function() {
        localStorage.removeItem("cc-order");
        showEmpty("Your details have been cleared.");
    });
})();