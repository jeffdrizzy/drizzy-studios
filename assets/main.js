(() => {
  const year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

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

  const filters = document.querySelectorAll("[data-filter]");
  const workItems = document.querySelectorAll(".work-item");
  filters.forEach((button) => {
    button.addEventListener("click", () => {
      const value = button.getAttribute("data-filter");
      filters.forEach((other) => {
        other.setAttribute("aria-pressed", String(other === button));
      });
      workItems.forEach((item) => {
        const match = value === "all" || item.getAttribute("data-category") === value;
        item.classList.toggle("is-hidden", !match);
      });
    });
  });

  const form = document.getElementById("ideaForm");
  const brief = document.getElementById("briefCard");
  const confirmPanel = document.getElementById("confirmPanel");
  const mailtoLink = document.getElementById("mailtoLink");
  const whatsappLink = document.getElementById("whatsappLink");
  const resetBrief = document.getElementById("resetBrief");

  const typeLabels = {
    shipping: "Shipping / Logistics",
    crypto: "Crypto Brokerage",
    banking: "Online Banking",
    ecommerce: "E-commerce",
    custom: "Custom / Other",
  };

  const setInvalid = (id, invalid) => {
    const field = document.getElementById(id)?.closest(".field");
    field?.classList.toggle("is-invalid", invalid);
  };

  const isEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

  form?.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const message = document.getElementById("message").value.trim();
    const budget = document.getElementById("budget").value || "Not specified";
    const type = form.querySelector('input[name="projectType"]:checked')?.value || "custom";
    const typeText = typeLabels[type] || "Custom / Other";

    const nameBad = name.length < 2;
    const emailBad = !isEmail(email);
    const messageBad = message.length < 12;
    setInvalid("name", nameBad);
    setInvalid("email", emailBad);
    setInvalid("message", messageBad);
    if (nameBad || emailBad || messageBad) {
      form.querySelector(".is-invalid input, .is-invalid textarea")?.focus();
      return;
    }

    const body =
      `Name: ${name}\n` +
      `Email: ${email}\n` +
      `Project Type: ${typeText}\n` +
      `Budget: ${budget}\n\n` +
      `Project Idea:\n${message}`;

    const subject = `Project Idea from ${name} — ${typeText}`;
    mailtoLink.href = `mailto:canadiandrizzy@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    whatsappLink.href = `https://wa.me/2347061734919?text=${encodeURIComponent(body)}`;

    brief.classList.add("is-sent");
    confirmPanel.hidden = false;
    confirmPanel.classList.add("is-visible");
    confirmPanel.querySelector("h3")?.focus?.();
  });

  resetBrief?.addEventListener("click", () => {
    form.reset();
    brief.classList.remove("is-sent");
    confirmPanel.hidden = true;
    confirmPanel.classList.remove("is-visible");
    ["name", "email", "message"].forEach((id) => setInvalid(id, false));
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
