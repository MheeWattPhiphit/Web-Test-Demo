(() => {
  document.documentElement.classList.add("js");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ----- Footer year ----- */
  document.getElementById("year").textContent = new Date().getFullYear();

  /* ----- Mobile menu ----- */
  const toggle = document.querySelector(".menu-toggle");
  const menu = document.getElementById("mobile-menu");
  const setMenu = (open) => {
    document.body.classList.toggle("menu-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "ปิดเมนู" : "เปิดเมนู");
    menu.setAttribute("aria-hidden", String(!open));
    document.body.style.overflow = open ? "hidden" : "";
  };
  toggle.addEventListener("click", () => setMenu(!document.body.classList.contains("menu-open")));
  menu.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });

  /* ----- Scroll reveal (once) ----- */
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("in");
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
  document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));

  /* ----- Active nav link ----- */
  const navLinks = [...document.querySelectorAll(".nav-link")];
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navLinks.forEach((l) => {
        const on = l.getAttribute("href") === `#${entry.target.id}`;
        l.classList.toggle("active", on);
        if (on) l.setAttribute("aria-current", "true"); else l.removeAttribute("aria-current");
      });
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  navLinks.forEach((l) => {
    const target = document.querySelector(l.getAttribute("href"));
    if (target) sectionObserver.observe(target);
  });

  /* ----- Tagline word-by-word reveal ----- */
  const tagline = document.querySelector("[data-tagline]");
  if (tagline) {
    // Thai has no spaces between words; split on spaces and line breaks, which mark phrases here.
    const lines = tagline.textContent.trim().split(/\n+/).map((l) => l.trim());
    tagline.innerHTML = lines
      .map((line) => line.split(/\s+/).map((w) => `<span class="word">${w} </span>`).join(""))
      .join("<br />");
    const words = [...tagline.querySelectorAll(".word")];

    if (reduceMotion) {
      words.forEach((w) => w.classList.add("on"));
    } else {
      let ticking = false;
      const update = () => {
        const trigger = window.innerHeight * 0.72;
        words.forEach((w) => {
          w.classList.toggle("on", w.getBoundingClientRect().top < trigger);
        });
        ticking = false;
      };
      const onScroll = () => {
        if (!ticking) { ticking = true; requestAnimationFrame(update); }
      };
      // Only listen while the section is near the viewport
      new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) { window.addEventListener("scroll", onScroll, { passive: true }); update(); }
        else window.removeEventListener("scroll", onScroll);
      }).observe(tagline);
    }
  }

  /* ----- FAQ: keep one open at a time ----- */
  const faqItems = document.querySelectorAll(".faq-item");
  faqItems.forEach((item) => {
    item.addEventListener("toggle", () => {
      if (item.open) faqItems.forEach((o) => { if (o !== item) o.open = false; });
    });
  });

  /* ----- Quote form validation ----- */
  const form = document.getElementById("quote-form");

  // Pricing buttons note the chosen plan in the form
  document.querySelectorAll("[data-plan]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const detail = form.elements.namedItem("detail");
      const note = `สนใจแพ็กเกจ${btn.dataset.plan}`;
      if (!detail.value.includes(note)) detail.value = detail.value ? `${note}\n${detail.value}` : `${note}\n`;
      setTimeout(() => form.elements.namedItem("name").focus({ preventScroll: true }), 600);
    });
  });
  const success = form.querySelector(".form-success");
  const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const messages = {
    name: "กรุณากรอกชื่อ นามสกุล",
    email: "กรุณากรอกอีเมล",
    emailFormat: "รูปแบบอีเมลไม่ถูกต้อง เช่น name@company.com",
    service: "กรุณาเลือกประเภทงาน",
    detail: "กรุณาเล่ารายละเอียดงานสั้น ๆ เพื่อให้เราประเมินราคาได้",
  };

  const validateField = (el) => {
    const field = el.closest(".field");
    const error = field.querySelector(".error");
    const value = el.value.trim();
    let msg = "";
    if (!value) msg = messages[el.name];
    else if (el.name === "email" && !emailRe.test(value)) msg = messages.emailFormat;
    field.classList.toggle("invalid", !!msg);
    el.setAttribute("aria-invalid", String(!!msg));
    error.textContent = msg;
    return !msg;
  };

  form.querySelectorAll("input, select, textarea").forEach((el) => {
    el.addEventListener("blur", () => validateField(el));
    el.addEventListener("input", () => { if (el.closest(".field").classList.contains("invalid")) validateField(el); });
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const fields = [...form.querySelectorAll("input, select, textarea")];
    const results = fields.map(validateField);
    if (results.includes(false)) {
      fields[results.indexOf(false)].focus();
      return;
    }
    const btn = form.querySelector("button[type=submit]");
    const label = btn.textContent;
    btn.disabled = true;
    btn.textContent = "กำลังส่งข้อมูล";

    // TODO: เชื่อมต่อกับระบบรับข้อมูลจริง (เช่น อีเมล, Google Sheets หรือ API ของบริษัท)
    setTimeout(() => {
      const name = form.elements.namedItem("name").value.trim();
      form.reset();
      btn.disabled = false;
      btn.textContent = label;
      success.hidden = false;
      success.textContent = `ได้รับคำขอของคุณ ${name} แล้ว เราจะส่งใบเสนอราคาไปที่อีเมลภายใน 1 ชั่วโมงทำการ`;
    }, 900);
  });
})();
