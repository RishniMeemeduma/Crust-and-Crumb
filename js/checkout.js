(function () {
    var data = window.ccData;
    var reviewLines = [];
    var reviewAllergens = [];
    var reviewTotal = 0;

    function showStep(stepNumber, stepId, headingId) {
        ["step-contact", "step-slot", "step-review"].forEach(function (id) {
            document.getElementById(id).hidden = (id !== stepId);
        });
        updateSteps(stepNumber);
        document.getElementById(headingId).focus();
    }

    function setFieldError(fieldId, message) {
        var field = document.getElementById(fieldId);
        var error = document.getElementById(fieldId + "-error");
        error.textContent = message;
        error.hidden = false;
        field.setAttribute("aria-invalid", "true");
        field.setAttribute("aria-describedby", fieldId + "-hint " + fieldId + "-error");
    }

    function clearFieldError(fieldId) {
        var field = document.getElementById(fieldId);
        var error = document.getElementById(fieldId + "-error");
        error.textContent = "";
        error.hidden = true;
        field.removeAttribute("aria-invalid");
        field.setAttribute("aria-describedby", fieldId + "-hint");
    }

    function showSummary(summaryId, errors) {
        var summary = document.getElementById(summaryId);
        var list = summary.querySelector("ul");
        list.textContent = "";
        errors.forEach(function (err) {
            var item = document.createElement("li");
            var link = document.createElement("a");
            link.href = "#" + err.fieldId;
            link.textContent = err.message;
            item.appendChild(link);
            list.appendChild(item);
        });
        summary.hidden = false;
        summary.focus();
    }

    function ValidateContactForm() {
        // Implementation for validating the contact form
        var errors = [];
        var name = document.getElementById("name").value.trim();
        var phone = document.getElementById("phone").value.trim();
        var email = document.getElementById("email").value.trim();

        ["name", "phone", "email"].forEach(clearFieldError);

        if (!name) {
            errors.push({ fieldId: "name", message: "Name is required." });
        }
        if (!phone) {
            errors.push({ fieldId: "phone", message: "Phone is required." });
        }
        if (!email) {
            errors.push({ fieldId: "email", message: "Email is required." });
        }

        if (email && email.indexOf("@") === -1) {
            errors.push({ fieldId: "email", message: "Email must be a valid email address." });
        }

        errors.forEach(function (err) {
            setFieldError(err.fieldId, err.message);
        })
        return errors;
    }

    function updateSteps(stepNumber) {
        var items = document.querySelectorAll(".steps li");
        items.forEach(function (item, index) {
            item.removeAttribute("aria-current");
            item.classList.remove("step-done");
            if (index + 1 === stepNumber) {
                item.setAttribute("aria-current", "step");
            } else if (index + 1 < stepNumber) {
                item.classList.add("step-done");
            }
        });
    }

    function formatDay(isoDate) {
        var date = new Date(isoDate + "T00:00:00");
        return date.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
    }

    function renderSlots(days) {
        var container = document.getElementById("slot-groups");
        container.textContent = "";

        days.forEach(function (day) {
            var fieldset = document.createElement("fieldset");
            var legend = document.createElement("legend");
            legend.textContent = formatDay(day.date);
            fieldset.appendChild(legend);

            day.slots.forEach(function (slot) {
                var wrapper = document.createElement("div");
                wrapper.className = "radio";

                var input = document.createElement("input");
                input.type = "radio";
                input.name = "slot";
                input.id = "slot-" + slot.id;
                input.value = slot.id;

                var label = document.createElement("label");
                label.htmlFor = input.id;

                if (slot.remaining > 0) {
                    label.textContent = slot.time + " (" + slot.remaining + " remaining)";
                } else {
                    label.textContent = slot.time + " (fully booked)";
                    input.disabled = true;
                }
                wrapper.appendChild(input);
                wrapper.appendChild(label);
                fieldset.appendChild(wrapper);
            });
            container.appendChild(fieldset);
        });
    }

    function selectSlot(days) {
        var checked = document.querySelector("input[name='slot']:checked");
        if (!checked) {
            return null;
        }
        for (var i = 0; i < days.length; i++) {
            var match = days[i].slots.find(function (s) { return s.id === checked.value; });
            if (match) {
                return { id: match.id, date: days[i].date, dayText: formatDay(days[i].date), time: match.time };
            }
        }
        return null;
    }

    function renderReview(products) {
        var lines = data.readBasket();
        var tbody = document.querySelector("#review-table tbody");
        tbody.textContent = "";
        var subList = document.getElementById("substitution-list");
        subList.textContent = "";
        reviewLines = [];
        reviewAllergens = [];
        reviewTotal = 0;
        var allergenSet = {};

        lines.forEach(function (line) {
            var product = products.find(function (p) { return p.id === line.productId; });
            var variant = product && product.variants.find(function (v) { return v.id === line.variantId; });
            if (!product || !variant) { return; }

            var lineTotal = variant.price * line.qty;
            reviewTotal += lineTotal;
            reviewLines.push({
                productId: product.id, variantId: variant.id, name: product.name, label: variant.label, qty: line.qty, unitPrice: variant.price, lineTotal: lineTotal
            });

            var reviewLine = reviewLines[reviewLines.length - 1];
            var substitute = data.findSubstitute(product, products);

            if (substitute) {
                reviewLine.substituteName = substitute.name;

                var wrapper = document.createElement("div");
                wrapper.className = "radio";

                var box = document.createElement("input");
                box.type = "checkbox";
                box.id = "sub-" + variant.id;

                var label = document.createElement("label");
                label.htmlFor = box.id;
                label.textContent = "If " + product.name + " is unavailable, replace it with " + substitute.name + ".";

                wrapper.appendChild(box);
                wrapper.appendChild(label);
                subList.appendChild(wrapper);
            } else {
                var note = document.createElement("p");
                note.textContent = product.name + ": no substitute offered. If it is unavailable we will remove it from your order.";
                subList.appendChild(note);
            }

            Object.keys(product.allergens || {}).forEach(function (name) {
                if (product.allergens[name]) {
                    allergenSet[name] = true;
                }

            });

            var row = document.createElement("tr");
            [product.name + ", " + variant.label, String(line.qty), data.formatPrice(lineTotal)].forEach(function (text) {
                var cell = document.createElement("td");
                cell.textContent = text;
                row.appendChild(cell);
            });
            tbody.appendChild(row);
        });

        reviewAllergens = Object.keys(allergenSet);
        document.getElementById("review-total").textContent = data.formatPrice(reviewTotal);
        document.getElementById("review-allergens").textContent = reviewAllergens.length ? "This order contains: " + reviewAllergens.join(", ") + "." : "No declared allergens in this order.";

        var checkout = JSON.parse(sessionStorage.getItem("cc-checkout") || "{}");
        document.getElementById("review-slot").textContent = checkout.slot ? checkout.slot.dayText + ", " + checkout.slot.time : "";
        document.getElementById("review-contact").textContent = [checkout.name, checkout.phone, checkout.email].filter(Boolean).join(", ");
    }

    function validatePayment() {
        var errors = [];
        ["card-name", "card-number", "card-expiry", "card-cvc"].forEach(clearFieldError);

        var cardName = document.getElementById("card-name").value.trim();
        var cardNumber = document.getElementById("card-number").value.replace(/\s+/g, "");
        var expiry = document.getElementById("card-expiry").value.trim();
        var cvc = document.getElementById("card-cvc").value.trim();

        if (!cardName) {
            errors.push({ fieldId: "card-name", message: "Cardholder name is required." });
        }
        if (!cardNumber || !/^\d{16}$/.test(cardNumber)) {
            errors.push({ fieldId: "card-number", message: "Card number must be 16 digits." });
        }
        if (!expiry || !/^\d{2}\/\d{2}$/.test(expiry)) {
            errors.push({ fieldId: "card-expiry", message: "Expiry date must be in MM/YY format." });
        }
        if (!cvc || !/^\d{3}$/.test(cvc)) {
            errors.push({ fieldId: "card-cvc", message: "CVC must be 3 digits." });
        }

        errors.forEach(function (err) {
            setFieldError(err.fieldId, err.message);
        });
        return errors;
    }

    data.loadSlots().then(function (days) {
        renderSlots(days);

        var saved = JSON.parse(sessionStorage.getItem("cc-checkout") || "{}");
        if (saved.slot) {
            var previous = document.getElementById("slot-" + saved.slot.id);
            if (previous) {
                previous.checked = true;
            }
        }

        document.getElementById("form-slot").addEventListener("submit", function (event) {
            event.preventDefault();
            var slot = selectSlot(days);
            var errorText = document.getElementById("slot-error");
            if (!slot) {
                errorText.textContent = "Please select a slot.";
                errorText.hidden = false;
                var firstRadio = document.querySelector("input[name='slot']:not(:disabled)");
                showSummary("summary-slot", [{ fieldId: firstRadio.id, message: "Please select a slot." }]);
                return;
            }

            errorText.hidden = true;
            document.getElementById("summary-slot").hidden = true;
            var checkout = JSON.parse(sessionStorage.getItem("cc-checkout") || "{}");
            checkout.slot = slot;
            sessionStorage.setItem("cc-checkout", JSON.stringify(checkout));
            data.loadProducts().then(function (products) {
                renderReview(products);
                showStep(3, "step-review", "heading-review");
            })
        });
    });
    document.getElementById("back-to-contact").addEventListener("click", function (event) {
        showStep(1, "step-contact", "heading-contact");
    })

    document.getElementById("back-to-contact-from-review").addEventListener("click", function () {
        showStep(1, "step-contact", "heading-contact");
    });

    document.getElementById("back-to-slot").addEventListener("click", function () {
        showStep(2, "step-slot", "heading-slot");
    });

    // Expiry date: keep digits only and put the slash in after the month,
    var expiryInput = document.getElementById("card-expiry");
    expiryInput.addEventListener("input", function (event) {
        var digits = expiryInput.value.replace(/\D/g, "");
        if (digits.length > 4) {
            digits = digits.slice(0, 4);
        }
        var deleting = event.inputType && event.inputType.indexOf("delete") === 0;
        if (digits.length > 2) {
            expiryInput.value = digits.slice(0, 2) + "/" + digits.slice(2);
        } else if (digits.length === 2 && !deleting) {
            expiryInput.value = digits + "/";
        } else {
            expiryInput.value = digits;
        }
    });

    document.getElementById("form-contact").addEventListener("submit", function (event) {
        event.preventDefault();
        var errors = ValidateContactForm();
        if (errors.length > 0) {
            showSummary("summary-contact", errors);
            return;
        }
        document.getElementById("summary-contact").hidden = true;
        var checkout = JSON.parse(sessionStorage.getItem("cc-checkout") || "{}");
        checkout.name = document.getElementById("name").value.trim();
        checkout.phone = document.getElementById("phone").value.trim();
        checkout.email = document.getElementById("email").value.trim();
        sessionStorage.setItem("cc-checkout", JSON.stringify(checkout));
        showStep(2, "step-slot", "heading-slot");
    });
    document.getElementById("form-payment").addEventListener("submit", function (event) {
        event.preventDefault();
        var errors = validatePayment();
        if (errors.length > 0) {
            showSummary("summary-payment", errors);
            return;
        }

        var checkout = JSON.parse(sessionStorage.getItem("cc-checkout") || "{}");
        reviewLines.forEach(function (line) {
            var box = document.getElementById("sub-" + line.variantId);
            line.allowSubstitute = Boolean(box && box.checked);
        });

        var order = {
            reference: "CC-" + Date.now().toString(36).toUpperCase(),
            placedAt: new Date().toISOString(),
            contact: {
                name: checkout.name,
                phone: checkout.phone,
                email: checkout.email
            },
            slot: checkout.slot,
            lines: reviewLines,
            allergens: reviewAllergens,
            total: reviewTotal
        };
        localStorage.setItem("cc-order", JSON.stringify(order));
        localStorage.removeItem("cc_basket");
        sessionStorage.removeItem("cc-checkout");
        document.getElementById("form-payment").reset();
        window.location.href = "confirmation.html";
    });
})();