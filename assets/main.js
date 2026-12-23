(() => {
  document.documentElement.classList.add("js");

  const themeToggle = document.getElementById("themeToggle");
  const themeMedia = window.matchMedia("(prefers-color-scheme: dark)");
  const themeMetas = document.querySelectorAll('meta[name="theme-color"]');

  const resolvedTheme = () => {
    const chosen = document.documentElement.getAttribute("data-theme");
    if (chosen === "light" || chosen === "dark") return chosen;
    return themeMedia.matches ? "dark" : "light";
  };

  const syncThemeChrome = () => {
    const theme = resolvedTheme();
    if (themeToggle) {
      const next = theme === "dark" ? "light" : "dark";
      const action = next === "dark" ? "Turn on dark mode" : "Turn on light mode";
      themeToggle.setAttribute("aria-label", action);
      themeToggle.setAttribute("title", action);
    }
    themeMetas.forEach((meta) => {
      const media = meta.getAttribute("media") || "";
      if (document.documentElement.hasAttribute("data-theme")) {
        meta.setAttribute("content", theme === "dark" ? "#050505" : "#FFFFFF");
        meta.removeAttribute("media");
      } else if (media.includes("dark")) {
        meta.setAttribute("content", "#050505");
      } else if (media.includes("light")) {
        meta.setAttribute("content", "#FFFFFF");
      }
    });
  };

  themeToggle?.addEventListener("click", () => {
    const next = resolvedTheme() === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    try {
      localStorage.setItem("drizzy-theme", next);
    } catch (error) {}
    syncThemeChrome();
  });

  themeMedia.addEventListener("change", () => {
    if (!document.documentElement.hasAttribute("data-theme")) syncThemeChrome();
  });
  syncThemeChrome();

  const year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

  const toast = document.getElementById("toast");
  let toastTimer = 0;
  const showToast = (message) => {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 2200);
  };

  const copyText = async (text, message) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const area = document.createElement("textarea");
        area.value = text;
        document.body.appendChild(area);
        area.select();
        document.execCommand("copy");
        area.remove();
      }
      showToast(message || "Copied");
    } catch (error) {
      showToast("Copy failed — select the text and copy it yourself.");
    }
  };

  const toggle = document.getElementById("menuToggle");
  const drawer = document.getElementById("mobileDrawer");

  const setDrawer = (open) => {
    if (!toggle || !drawer) return;
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    drawer.classList.toggle("is-open", open);
    drawer.hidden = !open;
    document.body.style.overflow = open ? "hidden" : "";
  };

  toggle?.addEventListener("click", () => {
    setDrawer(toggle.getAttribute("aria-expanded") !== "true");
  });

  drawer?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setDrawer(false));
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setDrawer(false);
  });

  const tabs = [...document.querySelectorAll(".demo-tab")];
  const panels = [...document.querySelectorAll(".demo-panel")];

  const showDemo = (id, focusTab) => {
    tabs.forEach((tab) => {
      const selected = tab.getAttribute("aria-controls") === id;
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
      if (selected && focusTab) tab.focus();
    });
    panels.forEach((panel) => {
      panel.hidden = panel.id !== id;
    });
  };

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => showDemo(tab.getAttribute("aria-controls"), false));
  });

  document.querySelector(".demo-switch")?.addEventListener("keydown", (event) => {
    const index = tabs.indexOf(document.activeElement);
    if (index < 0) return;
    let next = index;
    if (event.key === "ArrowRight") next = (index + 1) % tabs.length;
    if (event.key === "ArrowLeft") next = (index - 1 + tabs.length) % tabs.length;
    if (next === index) return;
    event.preventDefault();
    showDemo(tabs[next].getAttribute("aria-controls"), true);
  });

  const hashDemo = {
    "#demo-fade": "demo-fade",
    "#demo1": "demo-fade",
    "#demo-strong": "demo-strong",
    "#demo2": "demo-strong",
    "#demo-clean": "demo-clean",
    "#demo3": "demo-clean",
    "#demo-store": "demo-store",
    "#demo4": "demo-store",
  };
  if (hashDemo[location.hash]) showDemo(hashDemo[location.hash], false);
  else showDemo("demo-fade", false);

  const scrollToSection = (id) => {
    const target = document.getElementById(id);
    if (!target) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  };

  document.querySelectorAll("[data-hero-demo]").forEach((card) => {
    card.addEventListener("click", (event) => {
      const demoId = card.getAttribute("data-hero-demo");
      if (!demoId) return;
      event.preventDefault();
      showDemo(demoId, false);
      scrollToSection("work");
      if (history.replaceState) history.replaceState(null, "", "#work");
    });
  });

  const serviceList = document.getElementById("serviceList");
  const selectedService = document.getElementById("selectedService");
  const selectedDuration = document.getElementById("selectedDuration");
  const bookConfirm = document.getElementById("bookConfirm");

  serviceList?.querySelectorAll(".pick-btn").forEach((button) => {
    button.addEventListener("click", () => {
      serviceList.querySelectorAll(".pick-btn").forEach((other) => other.classList.remove("is-selected"));
      button.classList.add("is-selected");
      selectedService.textContent = `${button.dataset.name} — $${button.dataset.price}`;
      selectedDuration.textContent = button.dataset.dur;
      if (bookConfirm) bookConfirm.hidden = true;
    });
  });

  document.getElementById("bookBtn")?.addEventListener("click", () => {
    if (!bookConfirm) return;
    bookConfirm.hidden = false;
    bookConfirm.textContent = `✓ Demo booking noted for ${selectedService.textContent}. On a live site this sends a confirmation text to the customer and adds it to the shop’s calendar.`;
  });

  const leadForm = document.getElementById("demoLeadForm");
  const leadError = document.getElementById("leadError");
  const leadSuccess = document.getElementById("leadSuccess");
  const isEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

  leadForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = document.getElementById("leadName").value.trim();
    const email = document.getElementById("leadEmail").value.trim();
    const bad = name.length < 2 || !isEmail(email);
    if (leadError) leadError.hidden = !bad;
    if (bad) return;
    leadSuccess.hidden = false;
    leadSuccess.textContent = `✓ Thanks, ${name.split(" ")[0]} — you’re in! On a live site, this lands straight in the coach’s inbox and sends you a confirmation email.`;
    leadForm.reset();
  });

  const quote = {
    mult: 1,
    typeName: "Regular clean",
    bed: 2,
    bath: 1,
    sqft: 1000,
    disc: 0,
    freqName: "One-time",
    extras: [],
    total: "$107",
  };

  const money = (value) => `$${Math.round(value)}`;

  const calcQuote = () => {
    const base = 65 + quote.bed * 12 + quote.bath * 14 + Math.max(0, quote.sqft - 800) * 0.018;
    const extrasTotal = quote.extras.reduce((sum, item) => sum + item.price, 0);
    const beforeDisc = base * quote.mult + extrasTotal;
    const discAmt = beforeDisc * quote.disc;
    const total = beforeDisc - discAmt;
    quote.total = money(total);

    const totalPrice = document.getElementById("totalPrice");
    const totalNote = document.getElementById("totalNote");
    const breakdown = document.getElementById("breakdown");
    if (totalPrice) totalPrice.textContent = quote.total;
    if (totalNote) totalNote.textContent = `per visit · ${quote.typeName} · ${quote.freqName}`;
    if (!breakdown) return total;

    const rows = [
      [`Base clean (${quote.bed} bed · ${quote.bath} bath · ${quote.sqft.toLocaleString()} sq ft)`, money(base)],
      [`${quote.typeName} rate`, `× ${quote.mult}`],
    ];
    if (extrasTotal > 0) rows.push([`Extras: ${quote.extras.map((item) => item.name).join(", ")}`, `+${money(extrasTotal)}`]);
    if (discAmt > 0) rows.push(["Frequency saving", `−${money(discAmt)}`]);
    rows.push(["Estimated total", quote.total]);
    breakdown.innerHTML = rows
      .map(([label, value]) => `<li><span>${label}</span><b>${value}</b></li>`)
      .join("");
    return total;
  };

  const bindSeg = (id, onPick) => {
    const group = document.getElementById(id);
    group?.querySelectorAll("button").forEach((button) => {
      button.addEventListener("click", () => {
        group.querySelectorAll("button").forEach((other) => other.classList.remove("is-active"));
        button.classList.add("is-active");
        onPick(button);
        calcQuote();
      });
    });
  };

  bindSeg("cleanType", (button) => {
    quote.mult = Number(button.dataset.mult);
    quote.typeName = button.dataset.name;
  });
  bindSeg("freq", (button) => {
    quote.disc = Number(button.dataset.disc);
    quote.freqName = button.dataset.name;
  });

  document.querySelectorAll("[data-step]").forEach((button) => {
    button.addEventListener("click", () => {
      const key = button.dataset.step;
      const dir = Number(button.dataset.dir);
      quote[key] = Math.min(6, Math.max(0, quote[key] + dir));
      const value = document.getElementById(`${key}Val`);
      if (value) value.textContent = String(quote[key]);
      calcQuote();
    });
  });

  document.getElementById("sqft")?.addEventListener("input", (event) => {
    quote.sqft = Number(event.target.value);
    const label = document.getElementById("sqftLabel");
    if (label) label.textContent = `${quote.sqft.toLocaleString()} sq ft`;
    calcQuote();
  });

  document.querySelectorAll("#extras .toggle").forEach((button) => {
    button.addEventListener("click", () => {
      button.classList.toggle("is-active");
      const price = Number(button.dataset.price);
      const name = button.dataset.name;
      if (button.classList.contains("is-active")) quote.extras.push({ name, price });
      else quote.extras = quote.extras.filter((item) => item.name !== name);
      calcQuote();
    });
  });

  calcQuote();

  const bookingSummary = document.getElementById("bookingSummary");
  const copyBooking = document.getElementById("copyBooking");

  document.getElementById("generateBooking")?.addEventListener("click", () => {
    const name = document.getElementById("bookName").value.trim() || "(your name)";
    const date = document.getElementById("bookDate").value || "(pick a date)";
    const text =
      "BOOKING REQUEST — CleanQuote Demo\n" +
      `Name: ${name}\n` +
      `Preferred date: ${date}\n` +
      `Clean: ${quote.typeName} · ${quote.freqName}\n` +
      `Home: ${quote.bed} bed · ${quote.bath} bath · ${quote.sqft.toLocaleString()} sq ft\n` +
      (quote.extras.length ? `Extras: ${quote.extras.map((item) => item.name).join(", ")}\n` : "") +
      `Estimated total: ${quote.total} per visit`;
    if (bookingSummary) {
      bookingSummary.hidden = false;
      bookingSummary.textContent = text;
    }
    if (copyBooking) {
      copyBooking.hidden = false;
      copyBooking.dataset.text = text;
    }
  });

  copyBooking?.addEventListener("click", () => {
    copyText(copyBooking.dataset.text || "", "Booking summary copied");
  });

  const bag = [];
  const bagList = document.getElementById("bagList");
  const bagEmpty = document.getElementById("bagEmpty");
  const bagTotals = document.getElementById("bagTotals");
  const bagCount = document.getElementById("bagCount");
  const checkoutForm = document.getElementById("checkoutForm");
  const checkoutConfirm = document.getElementById("checkoutConfirm");
  const bagPanel = document.getElementById("bagPanel");
  const bagToggle = document.getElementById("bagToggle");

  const moneyInt = (value) => `$${value}`;

  const renderBag = () => {
    const count = bag.reduce((sum, item) => sum + item.qty, 0);
    const subtotal = bag.reduce((sum, item) => sum + item.price * item.qty, 0);
    const shipping = subtotal === 0 ? 0 : subtotal >= 150 ? 0 : 12;
    if (bagCount) bagCount.textContent = String(count);
    if (bagEmpty) bagEmpty.hidden = bag.length > 0;
    if (bagTotals) bagTotals.hidden = bag.length === 0;
    if (checkoutForm && checkoutConfirm?.hidden !== false) checkoutForm.hidden = bag.length === 0;
    if (bagList) {
      bagList.innerHTML = bag
        .map(
          (item, index) => `<li>
            <div>
              <strong>${item.name}</strong>
              <span>${item.variant || "Standard"} · ${moneyInt(item.price)}</span>
            </div>
            <div class="bag-qty">
              <button type="button" data-bag="${index}" data-dir="-1" aria-label="Decrease ${item.name}">−</button>
              <b>${item.qty}</b>
              <button type="button" data-bag="${index}" data-dir="1" aria-label="Increase ${item.name}">+</button>
              <button type="button" class="bag-remove" data-remove="${index}">Remove</button>
            </div>
          </li>`
        )
        .join("");
    }
    const subtotalEl = document.getElementById("bagSubtotal");
    const shippingEl = document.getElementById("bagShipping");
    const totalEl = document.getElementById("bagTotal");
    if (subtotalEl) subtotalEl.textContent = moneyInt(subtotal);
    if (shippingEl) shippingEl.textContent = shipping === 0 && subtotal > 0 ? "Complimentary" : moneyInt(shipping);
    if (totalEl) totalEl.textContent = moneyInt(subtotal + shipping);
  };

  document.querySelectorAll("[data-store-filter]").forEach((button) => {
    button.addEventListener("click", () => {
      const value = button.getAttribute("data-store-filter");
      document.querySelectorAll("[data-store-filter]").forEach((other) => {
        other.setAttribute("aria-pressed", String(other === button));
      });
      document.querySelectorAll(".product-card").forEach((card) => {
        const match = value === "all" || card.getAttribute("data-category") === value;
        card.hidden = !match;
      });
    });
  });

  document.querySelectorAll(".add-bag").forEach((button) => {
    button.addEventListener("click", () => {
      const card = button.closest(".product-card");
      if (!card) return;
      const select = card.querySelector("select");
      const variantLabel = select?.getAttribute("data-variant");
      const variant = select ? `${variantLabel}: ${select.value}` : "Standard";
      const existing = bag.find((item) => item.id === card.dataset.id && item.variant === variant);
      if (existing) existing.qty += 1;
      else {
        bag.push({
          id: card.dataset.id,
          name: card.dataset.name,
          price: Number(card.dataset.price),
          variant,
          qty: 1,
        });
      }
      if (checkoutConfirm) checkoutConfirm.hidden = true;
      renderBag();
      showToast(`${card.dataset.name} added to the bag`);
      if (window.matchMedia("(max-width: 980px)").matches) {
        bagPanel?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  });

  bagList?.addEventListener("click", (event) => {
    const target = event.target.closest("button");
    if (!target) return;
    if (target.dataset.remove != null) {
      bag.splice(Number(target.dataset.remove), 1);
    } else if (target.dataset.bag != null) {
      const item = bag[Number(target.dataset.bag)];
      if (!item) return;
      item.qty += Number(target.dataset.dir);
      if (item.qty < 1) bag.splice(Number(target.dataset.bag), 1);
    }
    renderBag();
  });

  bagToggle?.addEventListener("click", () => {
    const open = bagToggle.getAttribute("aria-expanded") !== "true";
    bagToggle.setAttribute("aria-expanded", String(open));
    bagPanel?.classList.toggle("is-open", open);
    if (open) bagPanel?.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  checkoutForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = document.getElementById("checkoutName").value.trim();
    const email = document.getElementById("checkoutEmail").value.trim();
    const error = document.getElementById("checkoutError");
    const bad = name.length < 2 || !isEmail(email) || bag.length === 0;
    if (error) error.hidden = !bad;
    if (bad) return;
    const total = document.getElementById("bagTotal")?.textContent || "$0";
    checkoutForm.hidden = true;
    if (checkoutConfirm) checkoutConfirm.hidden = false;
    const copy = document.getElementById("checkoutCopy");
    if (copy) {
      copy.textContent = `✓ Demo order placed for ${name}. ${bag.reduce((sum, item) => sum + item.qty, 0)} item(s), ${total}. On a live store this would take payment and send a receipt to ${email}.`;
    }
  });

  document.getElementById("resetStore")?.addEventListener("click", () => {
    bag.length = 0;
    checkoutForm?.reset();
    if (checkoutConfirm) checkoutConfirm.hidden = true;
    renderBag();
  });

  renderBag();

  const form = document.getElementById("ideaForm");
  const brief = document.getElementById("briefCard");
  const confirmPanel = document.getElementById("confirmPanel");
  const mailtoLink = document.getElementById("mailtoLink");
  const whatsappLink = document.getElementById("whatsappLink");
  const resetBrief = document.getElementById("resetBrief");
  const briefOutput = document.getElementById("briefOutput");

  const typeLabels = {
    website: "Small business website",
    landing: "Landing page",
    tool: "Simple app / tool",
    store: "Online store",
    unsure: "Not sure yet — advise me",
  };

  const setInvalid = (id, invalid) => {
    const field = document.getElementById(id)?.closest(".field");
    field?.classList.toggle("is-invalid", invalid);
  };

  form?.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = document.getElementById("name").value.trim();
    const message = document.getElementById("message").value.trim();
    const budget = document.getElementById("budget").value;
    const timeline = document.getElementById("timeline").value;
    const type = form.querySelector('input[name="projectType"]:checked')?.value || "website";
    const typeText = typeLabels[type] || "Small business website";

    const nameBad = name.length < 2;
    const messageBad = message.length < 12;
    setInvalid("name", nameBad);
    setInvalid("message", messageBad);
    if (nameBad || messageBad) {
      form.querySelector(".is-invalid input, .is-invalid textarea")?.focus();
      return;
    }

    const body =
      "PROJECT BRIEF FOR DRIZZY STUDIOS\n" +
      "------------------------\n" +
      `From: ${name}\n` +
      `I need: ${typeText}\n` +
      `Budget: ${budget}\n` +
      `Timeline: ${timeline}\n\n` +
      `About the project:\n${message}\n\n` +
      "Please reply with a plan, exact price and timeline. Thanks!";

    if (briefOutput) briefOutput.textContent = body;
    mailtoLink.href = `mailto:canadiandrizzy@gmail.com?subject=${encodeURIComponent("Project brief for Drizzy Studios")}&body=${encodeURIComponent(body)}`;
    whatsappLink.href = `https://wa.me/2347061734919?text=${encodeURIComponent(body)}`;

    brief.classList.add("is-sent");
    confirmPanel.hidden = false;
    confirmPanel.classList.add("is-visible");
  });

  document.getElementById("copyBrief")?.addEventListener("click", () => {
    copyText(briefOutput?.textContent || "", "Brief copied");
  });

  resetBrief?.addEventListener("click", () => {
    form.reset();
    brief.classList.remove("is-sent");
    confirmPanel.hidden = true;
    confirmPanel.classList.remove("is-visible");
    ["name", "message"].forEach((id) => setInvalid(id, false));
    document.getElementById("name")?.focus();
  });

  const reveals = document.querySelectorAll(".reveal");
  const allowMotion = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (allowMotion) document.documentElement.classList.add("motion");

  if ("IntersectionObserver" in window && allowMotion) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
    );
    reveals.forEach((el) => observer.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-in"));
  }
})();
