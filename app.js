(() => {
  const CFG = window.SITE_CONFIG || {};
  const DATA = window.CATALOG_DATA || {};

  const state = {
    cat: "All",
    techFilter: "",
    search: "",
    selectedPackage: "",
    step: "form", // form | confirm | done
    formData: {
      name: "",
      phone: "",
      course: "",
      budget: "",
      project: ""
    },
    order: null,
    receipt: null
  };

  const $ = (sel) => document.querySelector(sel);
  const esc = (str) =>
    String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  function initBranding() {
    const brand = CFG.brandName || "[YOUR BRAND]";
    $("#brand-name").textContent = brand;
    $("#footer-brand").textContent = brand;
    if (CFG.tagline) $("#footer-tagline").textContent = CFG.tagline;

    const logoEl = $("#brand-logo");
    if (CFG.logoImageUrl) {
      logoEl.innerHTML = `<img src="${esc(CFG.logoImageUrl)}" alt="${esc(brand)} logo">`;
    } else {
      logoEl.textContent = CFG.logoText || brand.charAt(0).toUpperCase() || "P";
    }

    $("#fee-policy-copy").textContent =
      CFG.bookingFee?.policySummary ||
      "100% adjusted against your package price or refunded if we cannot match a project.";
    $("#confirm-policy-callout").textContent =
      CFG.bookingFee?.policySummary ||
      "100% adjusted against your package price or refunded if we cannot match a project.";

    const waFab = $("#whatsapp-fab");
    if (CFG.contact?.whatsappNumber) {
      const msg = encodeURIComponent(CFG.contact.whatsappDefaultMessage || "Hi, I want to enquire about a Final Year Project.");
      waFab.href = `https://wa.me/${CFG.contact.whatsappNumber.replace(/\D/g, "")}?text=${msg}`;
      waFab.target = "_blank";
      waFab.rel = "noopener";
    } else {
      waFab.href = "#consult";
    }

    const ig = $("#footer-instagram");
    const li = $("#footer-linkedin");
    if (CFG.social?.instagram) ig.href = CFG.social.instagram;
    else ig.addEventListener("click", (e) => { e.preventDefault(); openPolicyModal("social"); });
    if (CFG.social?.linkedin) li.href = CFG.social.linkedin;
    else li.addEventListener("click", (e) => { e.preventDefault(); openPolicyModal("social"); });
  }

  function initNav() {
    const toggle = $("#nav-toggle");
    const nav = $("#primary-nav");
    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
    });
    nav.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => {
        nav.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  function renderStaticSections() {
    $("#hero-points").innerHTML = (DATA.heroPoints || [])
      .map(
        (p) => `
        <div class="hero-point">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2F5BFF" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="10" fill="#EAF0FF" stroke="none"></circle>
            <path d="M7.5 12.5l3 3 6-6.5"></path>
          </svg>
          <span>${esc(p)}</span>
        </div>`
      )
      .join("");

    $("#hero-floats").innerHTML = (DATA.floats || [])
      .map(
        (f) => `
        <div class="float-badge">
          <span class="float-icon" style="background:${esc(f.bg)};color:${esc(f.fg)}">${esc(f.icon)}</span>
          <span>${esc(f.t)}</span>
        </div>`
      )
      .join("");

    $("#stats-grid").innerHTML = (DATA.stats || [])
      .map(
        (s) => `
        <div class="stat-card">
          <div class="stat-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#2F5BFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="${esc(s.icon)}"></path>
            </svg>
          </div>
          <div>
            <div class="stat-big">${esc(s.big)}</div>
            <div class="stat-small">${esc(s.small)}</div>
          </div>
        </div>`
      )
      .join("");

    const track = $("#stories-track");
    const realTestimonials = (CFG.testimonials || []).filter((t) => !t.sample);
    if (realTestimonials.length > 0) {
      $("#stories-eyebrow").textContent = "STUDENT STORIES";
      $("#stories-heading").textContent = "What students say about their project";
      $("#stories-controls").hidden = false;
      track.className = "stories-track";
      track.innerHTML = realTestimonials
        .map((t) => {
          const initials = (t.name || "ST").replace(/[^A-Za-z ]/g, "").trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase() || "ST";
          return `
          <article class="story-card">
            <div class="story-quote">${esc(t.quote)}</div>
            <div class="story-author">
              <div class="story-avatar">${esc(initials)}</div>
              <div>
                <div class="story-name">${esc(t.name)}</div>
                <div class="story-course">${esc(t.course)}</div>
                <div class="story-project">${esc(t.project)}</div>
              </div>
            </div>
          </article>`;
        })
        .join("");
      $("#stories-prev").addEventListener("click", () => track.scrollBy({ left: -350, behavior: "smooth" }));
      $("#stories-next").addEventListener("click", () => track.scrollBy({ left: 350, behavior: "smooth" }));
    } else {
      $("#stories-controls").hidden = true;
      track.className = "outcomes-grid";
      track.innerHTML = (DATA.degreeOutcomes || [])
        .map(
          (o) => `
          <article class="outcome-card">
            <span class="outcome-tag">${esc(o.tag)}</span>
            <h3>${esc(o.title)}</h3>
            <p>${esc(o.desc)}</p>
            <div class="outcome-highlight">${esc(o.highlight)}</div>
          </article>`
        )
        .join("");
    }

    $("#services-grid").innerHTML = (DATA.services || [])
      .map(
        (sv) => `
        <article class="service-card">
          <div class="service-icon">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="${esc(sv.icon)}"></path>
            </svg>
          </div>
          <h3>${esc(sv.t)}</h3>
          <p>${esc(sv.d)}</p>
        </article>`
      )
      .join("");

    $("#workflow-grid").innerHTML = (DATA.workflow || [])
      .map(
        (w) => `
        <article class="workflow-card">
          <span class="workflow-step">STEP ${esc(w.step)}</span>
          <h3>${esc(w.title)}</h3>
          <p>${esc(w.desc)}</p>
        </article>`
      )
      .join("");

    $("#packages-grid").innerHTML = (CFG.packages || [])
      .map(
        (pk) => `
        <article class="package-card ${pk.featured ? "featured" : ""}">
          <div class="package-badge">${esc(pk.badge)}</div>
          <h3 class="package-name">${esc(pk.name)}</h3>
          <div class="package-desc">${esc(pk.desc)}</div>
          <div class="package-price">${esc(pk.price)}</div>
          <div class="package-items">
            ${(pk.items || [])
              .map(
                (it) => `
              <div class="package-item">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#16A34A" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex:none;margin-top:2px">
                  <path d="M5 12.5l4.5 4.5L19 7.5"></path>
                </svg>
                <span>${esc(it)}</span>
              </div>`
              )
              .join("")}
          </div>
          <button type="button" class="package-btn" data-package-id="${esc(pk.id)}">Choose ${esc(pk.name)}</button>
        </article>`
      )
      .join("");

    $("#package-footnote").textContent = CFG.packageFootnote || "";
    document.querySelectorAll("[data-package-id]").forEach((btn) => {
      btn.addEventListener("click", () => selectPackageAndScroll(btn.getAttribute("data-package-id")));
    });

    $("#faq-list").innerHTML = (DATA.faqs || [])
      .map(
        (f) => `
        <details class="faq-item">
          <summary><span>${esc(f.q)}</span><span class="faq-plus" aria-hidden="true">+</span></summary>
          <div class="faq-answer">${esc(f.a)}</div>
        </details>`
      )
      .join("");
  }

  function getTypeBadgeClass(type) {
    if (type === "App") return "type-app";
    if (type === "Web + App") return "type-webapp";
    if (type === "AI" || type === "AI/ML") return "type-ai";
    return "";
  }

  function getFilteredProjects() {
    const q = state.search.trim().toLowerCase();
    const tf = state.techFilter.trim().toLowerCase();
    return (DATA.projects || []).filter((p) => {
      const catOk = state.cat === "All" || p.cat === state.cat;
      if (!catOk) return false;
      if (tf && !p.tech.toLowerCase().includes(tf)) return false;
      if (!q) return true;
      return (
        p.t.toLowerCase().includes(q) ||
        p.d.toLowerCase().includes(q) ||
        p.tech.toLowerCase().includes(q) ||
        p.type.toLowerCase().includes(q) ||
        p.cat.toLowerCase().includes(q) ||
        String(p.no).padStart(2, "0").includes(q)
      );
    });
  }

  function renderTechCoverage() {
    $("#tech-coverage-grid").innerHTML = (DATA.techCoverage || [])
      .map(
        (item) => `
        <button type="button" class="tech-card ${state.techFilter === item.filterKey ? "active" : ""}" data-tech-key="${esc(item.filterKey)}">
          <div class="tech-card-title">${esc(item.tech)}</div>
          <div class="tech-card-sub">${esc(item.suitable)}</div>
        </button>`
      )
      .join("");

    document.querySelectorAll("[data-tech-key]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.getAttribute("data-tech-key");
        state.techFilter = state.techFilter === key ? "" : key;
        renderCatalog();
        $("#projects").scrollIntoView({ behavior: "smooth" });
      });
    });
  }

  function renderProjectThumb(p, numLabel) {
    const primaryTech = p.tech.split(",")[0].trim();
    const isAi = p.type === "AI" || p.type === "AI/ML";
    const isAppOnly = p.type === "App";
    const isWebApp = p.type === "Web + App";

    if (isAi) {
      return `
      <div class="project-thumb thumb-ai" aria-hidden="true">
        <div class="thumb-chrome">
          <span></span><span></span><span></span>
          <small>${esc(numLabel)} · ${esc(p.type)} Engine</small>
        </div>
        <div class="thumb-ai-panel">
          <div class="thumb-ai-bars">
            <div class="thumb-ai-bar"><span style="width:88%"></span></div>
            <div class="thumb-ai-bar"><span style="width:72%"></span></div>
            <div class="thumb-ai-bar"><span style="width:94%"></span></div>
          </div>
          <div class="thumb-ai-foot">
            <span>${esc(primaryTech)}</span>
            <span>Model Ready</span>
          </div>
        </div>
      </div>`;
    }

    if (isAppOnly) {
      return `
      <div class="project-thumb thumb-app" aria-hidden="true">
        <div class="thumb-chrome">
          <span></span><span></span><span></span>
          <small>${esc(numLabel)} · Mobile App</small>
        </div>
        <div class="thumb-ui">
          <div class="thumb-phone">
            <div class="thumb-phone-screen">
              <div class="thumb-phone-bar"></div>
              <div class="thumb-phone-box"></div>
            </div>
          </div>
          <div class="thumb-content">
            <div class="thumb-panel">
              <span>Android / iOS</span>
              <span class="thumb-pill">${esc(primaryTech)}</span>
            </div>
            <div class="thumb-row">
              <div class="thumb-box"></div>
              <div class="thumb-box accent"></div>
            </div>
          </div>
        </div>
      </div>`;
    }

    return `
    <div class="project-thumb ${isWebApp ? "thumb-webapp" : ""}" aria-hidden="true">
      <div class="thumb-chrome">
        <span></span><span></span><span></span>
        <small>${esc(numLabel)} · ${esc(p.type)}</small>
      </div>
      <div class="thumb-ui">
        <div class="thumb-nav"></div>
        <div class="thumb-content">
          <div class="thumb-row">
            <div class="thumb-box"></div>
            <div class="thumb-box"></div>
            <div class="thumb-box accent"></div>
          </div>
          <div class="thumb-panel">
            <span>${esc(isWebApp ? "Web + Mobile" : p.cat)}</span>
            <span class="thumb-pill">${esc(primaryTech)}</span>
          </div>
        </div>
      </div>
    </div>`;
  }

  function renderCatalog() {
    const allProjects = DATA.projects || [];
    const cats = DATA.categories || [];
    $("#category-chips").innerHTML = cats
      .map((c) => {
        const count = c === "All" ? allProjects.length : allProjects.filter((p) => p.cat === c).length;
        return `<button type="button" role="tab" aria-selected="${state.cat === c}" class="chip-btn ${state.cat === c ? "active" : ""}" data-cat="${esc(c)}">${esc(c)} (${count})</button>`;
      })
      .join("");

    document.querySelectorAll("[data-cat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.cat = btn.getAttribute("data-cat");
        renderCatalog();
      });
    });

    const techBar = $("#tech-filter-bar");
    if (state.techFilter) {
      techBar.hidden = false;
      $("#active-tech-label").textContent = state.techFilter;
    } else {
      techBar.hidden = true;
    }

    const shown = getFilteredProjects();
    $("#catalog-meta").textContent = shown.length
      ? `Showing ${shown.length} of ${allProjects.length} projects`
      : "No projects match that filter. Try clearing the search or technology filter.";

    $("#projects-grid").innerHTML = shown
      .map((p) => {
        const numLabel = `#${String(p.no).padStart(2, "0")}`;
        return `
        <article class="project-card">
          ${renderProjectThumb(p, numLabel)}
          <div class="project-body">
            <div class="project-meta-top">
              <span class="project-cat">${esc(numLabel)} · ${esc(p.cat)}</span>
              <span class="project-type-badge ${getTypeBadgeClass(p.type)}">${esc(p.type)}</span>
            </div>
            <h3 class="project-title">${esc(p.t)}</h3>
            <p class="project-desc">${esc(p.d)}</p>
            <div class="project-tech"><strong>Tech:</strong> ${esc(p.tech)}</div>
            <div class="project-actions">
              <button type="button" class="btn-card btn-card-outline" data-view-id="${esc(p.id)}">View Details</button>
              <button type="button" class="btn-card btn-card-primary" data-enquire-title="${esc(p.t)}">Enquire Now</button>
            </div>
          </div>
        </article>`;
      })
      .join("");

    document.querySelectorAll("[data-view-id]").forEach((btn) => {
      btn.addEventListener("click", () => openProjectModal(btn.getAttribute("data-view-id")));
    });
    document.querySelectorAll("[data-enquire-title]").forEach((btn) => {
      btn.addEventListener("click", () => selectProjectAndScroll(btn.getAttribute("data-enquire-title")));
    });

    renderTechCoverage();
  }

  function populateFormSelects() {
    const courseSel = $("#c-course");
    (DATA.courses || []).forEach((c) => courseSel.add(new Option(c, c)));

    const budgetSel = $("#c-budget");
    (DATA.budgets || []).forEach((b) => budgetSel.add(new Option(b, b)));

    const projSel = $("#c-project");
    (DATA.projects || []).forEach((p) => {
      const label = `#${String(p.no).padStart(2, "0")} – ${p.t} (${p.type})`;
      projSel.add(new Option(label, p.t));
    });
    projSel.add(new Option("Not sure yet – help me choose", "Not sure yet – help me choose"));
  }

  function selectProjectAndScroll(projectTitle) {
    state.step = "form";
    const projSel = $("#c-project");
    projSel.value = projectTitle;
    state.formData.project = projectTitle;
    updateConsultView();
    $("#consult").scrollIntoView({ behavior: "smooth" });
    setTimeout(() => $("#c-name").focus(), 350);
  }

  function selectPackageAndScroll(pkgId) {
    const pkg = (CFG.packages || []).find((p) => p.id === pkgId);
    if (!pkg) return;
    state.selectedPackage = `${pkg.name} (${pkg.price})`;
    if (pkg.suggestedBudget && !$("#c-budget").value) {
      $("#c-budget").value = pkg.suggestedBudget;
    }
    state.step = "form";
    updateConsultView();
    $("#consult").scrollIntoView({ behavior: "smooth" });
    setTimeout(() => $("#c-name").focus(), 350);
  }

  function updateConsultView() {
    const idx = state.step === "form" ? 0 : state.step === "confirm" ? 1 : 2;
    const stepsMeta = [
      { n: 1, t: "Share your details" },
      { n: 2, t: "Confirm & pay ₹11 booking fee" },
      { n: 3, t: "Talk to our project consultant" }
    ];
    $("#consult-steps").innerHTML = stepsMeta
      .map(
        (s, i) => `
        <div class="step-row ${idx >= i ? "active" : ""}">
          <span class="step-num">${s.n}</span>
          <span class="step-title">${esc(s.t)}</span>
        </div>`
      )
      .join("");

    const pkgBanner = $("#selected-package-banner");
    if (state.selectedPackage) {
      pkgBanner.hidden = false;
      $("#selected-pkg-name").textContent = state.selectedPackage;
    } else {
      pkgBanner.hidden = true;
    }

    $("#consult-form").hidden = state.step !== "form";
    $("#consult-confirm").hidden = state.step !== "confirm";
    $("#consult-done").hidden = state.step !== "done";
  }

  function validateForm() {
    const name = $("#c-name").value.trim();
    const rawPhone = $("#c-phone").value.trim();
    const digits = rawPhone.replace(/\D/g, "");
    const course = $("#c-course").value;
    const budget = $("#c-budget").value;
    const project = $("#c-project").value;

    if (name.length < 2) return "Please enter your full name (at least 2 characters).";
    if (!(digits.length === 10 || (digits.length === 12 && digits.startsWith("91")))) {
      return "Please enter a valid 10-digit WhatsApp / mobile number.";
    }
    if (!course) return "Please select your course.";
    if (!budget) return "Please select your budget range.";
    if (!project) return "Please select the project you are interested in.";

    state.formData = { name, phone: rawPhone, course, budget, project };
    return null;
  }

  function renderConfirmSummary() {
    const d = state.formData;
    const rows = [
      ["Name", d.name],
      ["WhatsApp", d.phone],
      ["Course", d.course],
      ["Project", d.project],
      ["Budget", d.budget]
    ];
    if (state.selectedPackage) rows.push(["Package", state.selectedPackage]);

    $("#confirm-summary").innerHTML =
      rows
        .map(([k, v]) => `<div class="summary-row"><span>${esc(k)}</span><span>${esc(v)}</span></div>`)
        .join("") +
      `<div class="summary-total"><span>Booking Fee</span><span>₹${CFG.bookingFee?.amountInr || 11}</span></div>`;
  }

  function ensureRazorpayLoaded() {
    if (typeof window.Razorpay === "function") return Promise.resolve(true);
    return new Promise((resolve) => {
      const s = document.createElement("script");
      s.src = "https://checkout.razorpay.com/v1/checkout.js";
      s.async = true;
      s.onload = () => resolve(typeof window.Razorpay === "function");
      s.onerror = () => resolve(false);
      document.head.appendChild(s);
    });
  }

  async function startRazorpayPayment() {
    const payBtn = $("#pay-btn");
    const errEl = $("#payment-error");
    errEl.hidden = true;

    payBtn.disabled = true;
    payBtn.textContent = "Loading Razorpay...";

    const sdkReady = await ensureRazorpayLoaded();
    if (!sdkReady) {
      errEl.textContent = "Razorpay Checkout script could not load. Please check your internet connection and reload.";
      errEl.hidden = false;
      payBtn.disabled = false;
      payBtn.textContent = "Pay ₹11 & Book Consultation";
      return;
    }

    payBtn.textContent = "Creating payment order...";

    try {
      const orderRes = await fetch("./api/create-order.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...state.formData,
          selected_package: state.selectedPackage || ""
        })
      });
      const orderData = await orderRes.json().catch(() => ({}));
      if (!orderRes.ok || !orderData.ok) {
        throw new Error(orderData.error || "Unable to create Razorpay order. Please check Razorpay server configuration.");
      }

      state.order = orderData;

      const options = {
        key: orderData.key_id,
        amount: orderData.amount,
        currency: orderData.currency || "INR",
        name: CFG.brandName && CFG.brandName !== "[YOUR BRAND]" ? CFG.brandName : "Project Consultation",
        description: "Final Year Project Consultation Booking Fee (₹11)",
        order_id: orderData.order_id,
        prefill: {
          name: state.formData.name,
          contact: state.formData.phone
        },
        notes: {
          inquiry_id: orderData.inquiry_id,
          course: state.formData.course,
          project: state.formData.project,
          budget: state.formData.budget,
          package: state.selectedPackage || "Not specified"
        },
        theme: { color: "#2F5BFF" },
        modal: {
          ondismiss: () => {
            payBtn.disabled = false;
            payBtn.textContent = "Pay ₹11 & Book Consultation";
          }
        },
        handler: async (response) => {
          payBtn.textContent = "Verifying payment...";
          try {
            const verifyRes = await fetch("./api/verify-payment.php", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                inquiry_id: orderData.inquiry_id,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature
              })
            });
            const verifyData = await verifyRes.json().catch(() => ({}));
            if (!verifyRes.ok || !verifyData.ok) {
              throw new Error(verifyData.error || "Payment verification failed. Contact support with your payment ID.");
            }
            state.receipt = verifyData;
            showDoneScreen();
          } catch (verifyErr) {
            errEl.textContent = verifyErr.message;
            errEl.hidden = false;
            payBtn.disabled = false;
            payBtn.textContent = "Pay ₹11 & Book Consultation";
          }
        }
      };

      const rzp = new window.Razorpay(options);
      rzp.on("payment.failed", (resp) => {
        const reason = resp?.error?.description || "Payment failed or was cancelled.";
        errEl.textContent = reason;
        errEl.hidden = false;
        payBtn.disabled = false;
        payBtn.textContent = "Pay ₹11 & Book Consultation";
      });
      rzp.open();
    } catch (err) {
      errEl.textContent = err.message;
      errEl.hidden = false;
      payBtn.disabled = false;
      payBtn.textContent = "Pay ₹11 & Book Consultation";
    }
  }

  function showDoneScreen() {
    state.step = "done";
    updateConsultView();
    $("#done-name").textContent = state.formData.name;
    $("#done-phone").textContent = state.formData.phone;
    $("#done-inquiry-id").textContent = state.receipt?.inquiry_id || state.order?.inquiry_id || "-";
    $("#done-payment-id").textContent = state.receipt?.payment_id || "-";

    const waBtn = $("#done-whatsapp-link");
    if (CFG.contact?.whatsappNumber) {
      const msg = encodeURIComponent(
        `Hi! I just booked a consultation (Inquiry ID: ${$("#done-inquiry-id").textContent}, Payment ID: ${$("#done-payment-id").textContent}) for ${state.formData.project}.`
      );
      waBtn.href = `https://wa.me/${CFG.contact.whatsappNumber.replace(/\D/g, "")}?text=${msg}`;
      waBtn.hidden = false;
    } else {
      waBtn.hidden = true;
    }
  }

  function initConsultationFlow() {
    populateFormSelects();
    updateConsultView();

    $("#clear-pkg-btn").addEventListener("click", () => {
      state.selectedPackage = "";
      updateConsultView();
    });

    $("#consult-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const err = validateForm();
      const errBox = $("#form-error");
      if (err) {
        errBox.textContent = err;
        errBox.hidden = false;
        return;
      }
      errBox.hidden = true;
      state.step = "confirm";
      renderConfirmSummary();
      updateConsultView();
    });

    $("#back-btn").addEventListener("click", () => {
      $("#payment-error").hidden = true;
      state.step = "form";
      updateConsultView();
    });

    $("#pay-btn").addEventListener("click", startRazorpayPayment);

    $("#book-another-btn").addEventListener("click", () => {
      $("#consult-form").reset();
      state.selectedPackage = "";
      state.order = null;
      state.receipt = null;
      state.step = "form";
      $("#pay-btn").disabled = false;
      $("#pay-btn").textContent = "Pay ₹11 & Book Consultation";
      updateConsultView();
    });
  }

  function openProjectModal(projectId) {
    const p = (DATA.projects || []).find((item) => item.id === projectId);
    if (!p) return;
    $("#modal-project-cat").textContent = `#${String(p.no).padStart(2, "0")} · ${p.cat}`;
    $("#modal-project-title").textContent = p.t;
    $("#modal-project-desc").textContent = p.d;
    $("#modal-project-type").textContent = p.type;
    $("#modal-project-tech").textContent = p.tech;
    $("#modal-project-duration").textContent = p.duration || "3–5 days";
    $("#modal-project-modules").innerHTML = (p.modules || []).map((m) => `<li>${esc(m)}</li>`).join("");
    $("#modal-project-deliverables").innerHTML = (p.deliverables || []).map((d) => `<li>${esc(d)}</li>`).join("");
    $("#modal-enquire-btn").onclick = () => {
      closeModal("#project-modal");
      selectProjectAndScroll(p.t);
    };
    $("#project-modal").hidden = false;
    $("#project-modal-close").focus();
  }

  function openPolicyModal(type) {
    const brand = CFG.brandName || "[YOUR BRAND]";
    const policies = {
      privacy: {
        title: "Privacy Policy",
        html: `<p><strong>${esc(brand)}</strong> collects your name, WhatsApp number, course, and project preferences solely to schedule your consultation and share project details.</p><p>We never sell or share your contact number with third-party marketers. Payments are processed securely via Razorpay.</p>`
      },
      terms: {
        title: "Terms & Conditions",
        html: `<p>Projects, source code, documentation, and live practical training provided by <strong>${esc(brand)}</strong> are intended for educational learning, guided final-year development, and viva preparation.</p><p>Internship certificates are awarded after completing the required training and evaluation tasks in the Premium package.</p>`
      },
      refund: {
        title: "Refund & Booking Fee Policy",
        html: `<p>The <strong>₹11 consultation booking fee</strong> is 100% adjusted against any project package you choose.</p><p>If our team cannot match a suitable project or technology stack for your college requirements during the consultation, the ₹11 fee is refunded to your original payment method within 5–7 business days.</p>`
      },
      social: {
        title: "Social Links Coming Soon",
        html: `<p>Official social media profile links for <strong>${esc(brand)}</strong> will be added shortly. Use the consultation form to connect directly.</p>`
      }
    };
    const item = policies[type] || policies.privacy;
    $("#policy-modal-title").textContent = item.title;
    $("#policy-modal-body").innerHTML = item.html;
    $("#policy-modal").hidden = false;
    $("#policy-modal-close").focus();
  }

  function closeModal(selector) {
    $(selector).hidden = true;
  }

  function initModalsAndSearch() {
    $("#project-modal-close").addEventListener("click", () => closeModal("#project-modal"));
    $("#policy-modal-close").addEventListener("click", () => closeModal("#policy-modal"));

    ["#project-modal", "#policy-modal"].forEach((sel) => {
      $(sel).addEventListener("click", (e) => {
        if (e.target === $(sel)) closeModal(sel);
      });
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeModal("#project-modal");
        closeModal("#policy-modal");
      }
    });

    document.querySelectorAll("[data-policy]").forEach((btn) => {
      btn.addEventListener("click", () => openPolicyModal(btn.getAttribute("data-policy")));
    });

    $("#project-search").addEventListener("input", (e) => {
      state.search = e.target.value;
      renderCatalog();
    });

    $("#clear-tech-btn").addEventListener("click", () => {
      state.techFilter = "";
      renderCatalog();
    });

    $("#reset-filters-btn").addEventListener("click", () => {
      state.cat = "All";
      state.techFilter = "";
      state.search = "";
      $("#project-search").value = "";
      renderCatalog();
    });
  }

  function initVideoAndStickyCta() {
    const video = $("#hero-video");
    const overlay = $("#video-overlay");
    const soundBtn = $("#video-sound-btn");

    if (video && overlay && soundBtn) {
      soundBtn.addEventListener("click", () => {
        video.currentTime = 0;
        video.muted = false;
        video.loop = false;
        video.controls = true;
        video.play().catch(() => {});
        overlay.hidden = true;
      });
    }

    const stickyBar = $("#mobile-sticky-cta");
    const heroEl = $("#hero-section");
    const consultEl = $("#consult");
    if (stickyBar && heroEl && consultEl && "IntersectionObserver" in window) {
      let heroVisible = true;
      let consultVisible = false;
      const sync = () => {
        stickyBar.hidden = heroVisible || consultVisible;
      };
      const obs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.target === heroEl) heroVisible = entry.isIntersecting;
            if (entry.target === consultEl) consultVisible = entry.isIntersecting;
          });
          sync();
        },
        { threshold: 0.1 }
      );
      obs.observe(heroEl);
      obs.observe(consultEl);
    }
  }

  initBranding();
  initNav();
  renderStaticSections();
  renderCatalog();
  initConsultationFlow();
  initModalsAndSearch();
  initVideoAndStickyCta();
})();
