/* IntelliAgent — AI & Automation Solutions — site scripts */
(function () {
  "use strict";

  /* ---------- Theme toggle ---------- */
  var root = document.documentElement;
  var stored = null;
  try { stored = localStorage.getItem("intelliagent-theme"); } catch (e) {}
  if (stored === "dark" || (!stored && window.matchMedia("(prefers-color-scheme: dark)").matches)) {
    root.setAttribute("data-theme", "dark");
  }
  document.querySelectorAll("[data-theme-toggle]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var isDark = root.getAttribute("data-theme") === "dark";
      if (isDark) { root.removeAttribute("data-theme"); } else { root.setAttribute("data-theme", "dark"); }
      try { localStorage.setItem("intelliagent-theme", isDark ? "light" : "dark"); } catch (e) {}
    });
  });

  /* ---------- Sticky header shadow ---------- */
  var header = document.querySelector(".site-header");
  function onScroll() {
    if (!header) return;
    header.classList.toggle("scrolled", window.scrollY > 8);
    var btt = document.querySelector(".back-to-top");
    if (btt) btt.classList.toggle("show", window.scrollY > 500);
  }
  document.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile nav ---------- */
  var navToggle = document.querySelector(".nav-toggle");
  var navLinks = document.querySelector(".nav-links");
  if (navToggle && navLinks) {
    navToggle.addEventListener("click", function () {
      navLinks.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", navLinks.classList.contains("open"));
    });
    navLinks.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () { navLinks.classList.remove("open"); });
    });
  }

  /* ---------- Active nav link by current page ---------- */
  var currentPage = (location.pathname.split("/").pop() || "index.html");
  document.querySelectorAll(".nav-links a[href]").forEach(function (a) {
    var href = a.getAttribute("href");
    if (href === currentPage || (currentPage === "" && href === "index.html")) {
      a.classList.add("active");
    }
  });

  /* ---------- Scroll reveal ---------- */
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealEls.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------- Stat counters ---------- */
  var counters = document.querySelectorAll("[data-count]");
  if ("IntersectionObserver" in window && counters.length) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var target = parseFloat(el.getAttribute("data-count"));
        var suffix = el.getAttribute("data-suffix") || "";
        var duration = 1200;
        var startTime = null;
        function step(ts) {
          if (!startTime) startTime = ts;
          var progress = Math.min((ts - startTime) / duration, 1);
          var val = target * (1 - Math.pow(1 - progress, 3));
          el.textContent = (target % 1 === 0 ? Math.round(val) : val.toFixed(1)) + suffix;
          if (progress < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
        cio.unobserve(el);
      });
    }, { threshold: 0.4 });
    counters.forEach(function (el) { cio.observe(el); });
  }

  /* ---------- FAQ accordion ---------- */
  document.querySelectorAll(".faq-item").forEach(function (item) {
    var q = item.querySelector(".faq-q");
    var a = item.querySelector(".faq-a");
    if (!q || !a) return;
    q.addEventListener("click", function () {
      var isOpen = item.classList.contains("open");
      item.closest(".faq-list").querySelectorAll(".faq-item").forEach(function (other) {
        other.classList.remove("open");
        other.querySelector(".faq-a").style.maxHeight = null;
      });
      if (!isOpen) {
        item.classList.add("open");
        a.style.maxHeight = a.scrollHeight + "px";
      }
    });
  });

  /* ---------- Back to top ---------- */
  var backToTop = document.querySelector(".back-to-top");
  if (backToTop) {
    backToTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* ---------- Footer year ---------- */
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  /* ---------- Contact form validation ---------- */
  var contactForm = document.querySelector("#contact-form");
  if (contactForm) {
    contactForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var valid = true;
      contactForm.querySelectorAll("[required]").forEach(function (field) {
        var wrap = field.closest(".field");
        var ok = field.value.trim() !== "";
        if (field.type === "email" && ok) {
          ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value.trim());
        }
        if (wrap) wrap.classList.toggle("invalid", !ok);
        if (!ok) valid = false;
      });
      if (!valid) return;

      var successBox = document.querySelector("#form-success");
      var submitBtn = contactForm.querySelector('button[type="submit"]');
      var originalBtnText = submitBtn ? submitBtn.textContent : "";
      if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = "Sending..."; }

      /*
        Submits to Netlify Forms (works once this site is deployed on Netlify
        with the form's data-netlify="true" attribute — see contact.html).
        Netlify parses a POST to any path as long as the encoded body
        includes the matching "form-name" field, so this works without a
        dedicated backend or a third-party form service.

        If you deploy somewhere other than Netlify, swap this fetch() call
        for a form service like Formspree/Getform, or a serverless function
        once migrated to Next.js. See README.md for setup notes.
      */
      var formData = new FormData(contactForm);
      var encoded = new URLSearchParams(formData).toString();

      fetch("/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: encoded
      })
        .then(function (response) {
          if (!response.ok) throw new Error("Form submission failed (" + response.status + ")");
          contactForm.style.display = "none";
          if (successBox) successBox.classList.add("show");
        })
        .catch(function () {
          if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = originalBtnText; }
          alert("Sorry, something went wrong sending your message. Please email us directly at allan@intelliagent.pro.");
        });
    });
  }

  /* ---------- Newsletter form (footer) ---------- */
  document.querySelectorAll(".newsletter-form").forEach(function (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var input = form.querySelector("input");
      var btn = form.querySelector("button");
      if (!input || !input.value.trim()) return;
      var original = btn.textContent;
      btn.textContent = "Subscribed!";
      input.value = "";
      setTimeout(function () { btn.textContent = original; }, 2200);
    });
  });

  /* ---------- Chat widget demo ---------- */
  var chatBtn = document.querySelector(".chat-widget-btn");
  var chatPanel = document.querySelector(".chat-panel");
  if (chatBtn && chatPanel) {
    var closeBtn = chatPanel.querySelector("[data-chat-close]");
    var form = chatPanel.querySelector("form");
    var input = chatPanel.querySelector("input");
    var body = chatPanel.querySelector(".chat-panel-body");

    chatBtn.addEventListener("click", function () { chatPanel.classList.toggle("open"); markChatSeen(); });
    if (closeBtn) closeBtn.addEventListener("click", function () { chatPanel.classList.remove("open"); });

    /* ---------- "Try the demo" nudge: pulsing button + callout bubble ----------
       Shown once per browser session until the visitor opens the chat or
       dismisses the callout, so new visits still get nudged but an engaged
       or already-dismissed visitor isn't nagged again mid-session. */
    var NUDGE_KEY = "intelliagent-chat-seen";
    var chatCallout = null;

    function hasSeenChat() {
      try { return sessionStorage.getItem(NUDGE_KEY) === "1"; } catch (e) { return false; }
    }

    function markChatSeen() {
      try { sessionStorage.setItem(NUDGE_KEY, "1"); } catch (e) {}
      chatBtn.classList.remove("pulse");
      if (chatCallout) { chatCallout.remove(); chatCallout = null; }
    }

    function showNudge() {
      if (hasSeenChat()) return;
      chatBtn.classList.add("pulse");
      setTimeout(function () {
        if (hasSeenChat()) return;
        chatCallout = document.createElement("div");
        chatCallout.className = "chat-callout";
        chatCallout.textContent = "👋 Try our live AI demo — ask me anything!";
        chatCallout.addEventListener("click", function () {
          chatPanel.classList.add("open");
          markChatSeen();
        });

        var dismissBtn = document.createElement("button");
        dismissBtn.setAttribute("aria-label", "Dismiss");
        dismissBtn.textContent = "✕";
        dismissBtn.addEventListener("click", function (e) {
          e.stopPropagation();
          markChatSeen();
        });

        chatCallout.appendChild(dismissBtn);
        document.body.appendChild(chatCallout);
      }, 2500);
    }

    showNudge();

    /*
      This is a scripted demo, not a real AI backend: it matches keywords
      in what the visitor typed against the rules below and replies with
      the first match, so answers stay on-topic instead of random.
      Keep rules specific (services/pricing/location/etc.) before the
      generic fallback set at the bottom.
    */
    var demoRules = [
      { keywords: ["price", "pricing", "cost", "how much", "budget", "fee", "quote"],
        reply: "Our packages start at $1,990 for a single automation or chatbot, with Growth and Enterprise tiers above that — exact pricing depends on scope. Check our Pricing page, or book a free consultation for a custom quote." },
      { keywords: ["are you real", "are you human", "are you ai", "are you a bot", "are you a real", "real person"],
        reply: "I'm a scripted demo bot showing the kind of assistant IntelliAgent builds for clients — for a real conversation, reach our team at allan@intelliagent.pro." },
      { keywords: ["chatbot", "chat bot", "virtual assistant"],
        reply: "Yes — we build custom AI chatbots just like this one, trained on your business and deployable on your website, WhatsApp, or Messenger." },
      { keywords: ["ai agent", "agents"],
        reply: "We build custom AI agents for things like document review, research, and internal copilots — tailored to your own data and workflows." },
      /*
        secure/privacy and support must stay ABOVE data/analytics and
        service/offer below: "is my data secure" contains "data", and
        "do you offer support" contains "offer" -- without this order,
        the broader rule below would win the keyword match instead.
      */
      { keywords: ["secure", "privacy", "data safe", "confidential"],
        reply: "Yes — we follow least-privilege access, encrypt data in transit, and never train external models on your data without consent. See our Privacy Policy for details." },
      { keywords: ["automat"],
        reply: "We automate repetitive work like data entry, invoicing, reporting, and approvals — freeing up your team's time. Want a free audit of your current workflow?" },
      { keywords: ["integrat", "zapier", "n8n", "make.com", "crm", "webhook"],
        reply: "We connect your tools together using Zapier, Make, n8n, or custom APIs — CRMs, helpdesks, and spreadsheets, all synced automatically." },
      { keywords: ["data", "analytics", "dashboard", "report"],
        reply: "We turn scattered spreadsheets into live dashboards with predictive insights — see our Data & AI-Powered Analytics service." },
      { keywords: ["support", "maintenance", "after launch", "ongoing"],
        reply: "We offer ongoing support plans starting at $650/month, plus monitoring after launch — we don't just hand off a project and disappear." },
      { keywords: ["service", "offer", "what do you do", "what can you"],
        reply: "We build AI chatbots, automate business processes, develop custom AI agents, connect your tools together, and handle data & analytics. See the full list on our Services page." },
      { keywords: ["portfolio", "case stud", "example", "past work", "client", "result"],
        reply: "We've helped clients cut support tickets by 65%, speed up invoice processing by 80%, and more — see real examples on our Portfolio page." },
      { keywords: ["worked before", "work before", "companies have you worked", "company that you work", "company you worked", "previous compan", "past compan", "work experience", "where have you worked"],
        reply: "Before founding IntelliAgent, our founder Allan freelanced as an AI & Automation Specialist, Automation Specialist, and AI Specialist for companies including APEX Co., Titus Global-Tech, and SonglabAI — see the Track Record section on our About page for details and verified recommendations." },
      { keywords: ["who are you", "what is intelliagent", "about you", "tell me about", "team", "who works", "founder", "who is allan"],
        reply: "IntelliAgent is an AI & automation agency — we help businesses save time and cut costs with AI chatbots, workflow automation, and custom AI agents. We're a small senior team led by Allan Abendanio, our Founder & AI Automation Lead — see the full team on our About page." },
      { keywords: ["location", "where are you", "based", "office", "address", "country"],
        reply: "We're based in the Philippines and work with clients worldwide — fully remote-first." },
      { keywords: ["industr", "small business", "what kind of business", "who do you work with"],
        reply: "We work with businesses of all sizes across industries — retail, finance, logistics, legal, healthcare, and more. If you've got a repetitive process, we can probably automate it." },
      { keywords: ["how long", "timeline", "turnaround", "when can"],
        reply: "Simple projects usually launch in 1-3 weeks; larger custom builds take 4-8 weeks depending on scope." },
      { keywords: ["payment", "how do i pay", "invoice me"],
        reply: "We'll go over payment details during your consultation — typically a deposit to start, with the balance on delivery." },
      { keywords: ["custom", "specific need", "tailor"],
        reply: "Absolutely — most of our projects are custom-built around a client's exact workflow rather than off-the-shelf." },
      { keywords: ["free trial", "demo", "try it", "test it"],
        reply: "This chat is actually a live example of the kind of assistant we build! For a full demo tailored to your business, book a free consultation." },
      { keywords: ["contact", "contac", "talk to", "human", "call", "phone", "reach you", "email you"],
        reply: "You can reach us directly at allan@intelliagent.pro or +63 930 022 8998, or use the form on our Contact page — we reply within 1 business day." },
      { keywords: ["hi", "hello", "hey"],
        reply: "Hi there! I'm a demo of the kind of assistant we build for clients. Ask me about our services, pricing, or how automation could help your business." },
      { keywords: ["bye", "goodbye", "see you"],
        reply: "Thanks for stopping by! Reach out anytime at allan@intelliagent.pro if you'd like to talk further." },
      { keywords: ["thank"],
        reply: "You're welcome! Let us know if there's anything else you'd like to know." }
    ];

    var fallbackReplies = [
      "That's worth a proper answer from our team — want to leave your contact details, or reach us at allan@intelliagent.pro?",
      "Good question. I'm just a demo right now, so for specifics I'd recommend booking a free consultation and we'll go through it together.",
      "I don't have a scripted answer for that one — but our team does. Try our Contact page, or ask me about services, pricing, or timelines."
    ];

    function matchReply(text) {
      var lower = text.toLowerCase();
      for (var i = 0; i < demoRules.length; i++) {
        var keywords = demoRules[i].keywords;
        for (var j = 0; j < keywords.length; j++) {
          if (lower.indexOf(keywords[j]) !== -1) {
            return { reply: demoRules[i].reply, matched: true };
          }
        }
      }
      return {
        reply: fallbackReplies[Math.floor(Math.random() * fallbackReplies.length)],
        matched: false
      };
    }

    /*
      Fire-and-forget: logs a chat question the demo couldn't match to
      a rule, via the hidden "chat-log" Netlify form (see the <form
      name="chat-log" hidden> near the bottom of this page). Lets the
      site owner review real unanswered questions later and turn the
      common ones into new demoRules. Never blocks the chat UI and
      failures are silently ignored — this is a nice-to-have, not
      something a visitor should ever see fail.
    */
    function logUnmatchedQuestion(text) {
      var formBody = new URLSearchParams({
        "form-name": "chat-log",
        question: text,
        page: location.pathname
      }).toString();
      fetch("/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: formBody
      }).catch(function () {});
    }

    /*
      Real backend: POSTs to a Netlify Function (netlify/functions/chat.js)
      that calls Gemini server-side (API keys never reach the browser) and
      rotates across multiple keys if one is rate-limited or revoked. Only
      exists once deployed on Netlify -- locally (python http.server) this
      404s immediately, which is caught below and falls back to the
      scripted demoRules, so local dev still shows something working.
    */
    var chatHistory = [];
    var MAX_HISTORY_TURNS = 6;
    var STORAGE_KEY = "intelliagent_chat_state";
    var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    var LEAD_INTENT_KEYWORDS = ["quote", "get started", "book a call", "sign me up", "leave my info"];
    // Only a short, clearly-intentful message ("get me a quote") should jump
    // straight into the lead flow. A longer descriptive question that merely
    // mentions one of these words (e.g. "give me quotes for an AI chat that
    // can also handle sales and orders") deserves a real answer from Gemini
    // first, not to be hijacked before it's even read.
    var LEAD_INTENT_MAX_LENGTH = 60;

    // Captured before any JS mutates the panel, so "Start over" can restore
    // the page's own hardcoded greeting bubble exactly as shipped.
    var originalBodyHTML = body.innerHTML;

    var leadFlow = { active: false, step: null, data: {} };
    var currentQuickReplyWrap = null;

    function askGemini(text) {
      return fetch("/.netlify/functions/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, history: chatHistory, page: location.pathname })
      }).then(function (res) {
        if (!res.ok) throw new Error("chat function status " + res.status);
        return res.json();
      }).then(function (data) {
        if (!data || !data.reply) throw new Error("empty reply");
        return data.reply;
      });
    }

    function addBubble(text, who) {
      var b = document.createElement("div");
      b.className = "bubble " + who;
      b.textContent = text;
      body.appendChild(b);
      body.scrollTop = body.scrollHeight;
    }

    function addTyping() {
      var typing = document.createElement("div");
      typing.className = "bubble bot typing";
      typing.innerHTML = "<span></span><span></span><span></span>";
      body.appendChild(typing);
      body.scrollTop = body.scrollHeight;
      return typing;
    }

    /*
      Quick-reply buttons: always static labels we write ourselves (never
      user input, so no injection risk). Clicking removes the row, echoes
      the choice as a "user" bubble so the transcript still reads like a
      normal conversation, then calls onSelect(value). Only one row is
      ever live at a time -- a new one replaces whatever was still
      dangling, and typing a reply instead also clears it (see the submit
      handler below).
    */
    // Brand duotone icons (Phosphor Icons, MIT licensed) for the chat
    // widget's own buttons -- two filled shapes per icon, one in each
    // brand color (see .icon-duo-bg/.icon-duo-fg in style.css), matching
    // the same treatment used for every icon elsewhere on the site.
    // Static, trusted strings we write ourselves, never derived from user
    // input, so building them via innerHTML here is safe.
    var CHAT_ICONS = {
      dollar: {
        bg: "M224,128a96,96,0,1,1-96-96A96,96,0,0,1,224,128Z",
        fg: "M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm0,192a88,88,0,1,1,88-88A88.1,88.1,0,0,1,128,216Zm40-68a28,28,0,0,1-28,28h-4v8a8,8,0,0,1-16,0v-8H104a8,8,0,0,1,0-16h36a12,12,0,0,0,0-24H116a28,28,0,0,1,0-56h4V72a8,8,0,0,1,16,0v8h16a8,8,0,0,1,0,16H116a12,12,0,0,0,0,24h24A28,28,0,0,1,168,148Z"
      },
      clipboard: {
        bg: "M208,48V216a8,8,0,0,1-8,8H56a8,8,0,0,1-8-8V48a8,8,0,0,1,8-8H96a39.83,39.83,0,0,0-8,24v8h80V64a39.83,39.83,0,0,0-8-24h40A8,8,0,0,1,208,48Z",
        fg: "M168,152a8,8,0,0,1-8,8H96a8,8,0,0,1,0-16h64A8,8,0,0,1,168,152Zm-8-40H96a8,8,0,0,0,0,16h64a8,8,0,0,0,0-16Zm56-64V216a16,16,0,0,1-16,16H56a16,16,0,0,1-16-16V48A16,16,0,0,1,56,32H92.26a47.92,47.92,0,0,1,71.48,0H200A16,16,0,0,1,216,48ZM96,64h64a32,32,0,0,0-64,0ZM200,48H173.25A47.93,47.93,0,0,1,176,64v8a8,8,0,0,1-8,8H88a8,8,0,0,1-8-8V64a47.93,47.93,0,0,1,2.75-16H56V216H200Z"
      },
      rotate: {
        bg: "M216,128a88,88,0,1,1-88-88A88,88,0,0,1,216,128Z",
        fg: "M224,128a96,96,0,0,1-94.71,96H128A95.38,95.38,0,0,1,62.1,197.8a8,8,0,0,1,11-11.63A80,80,0,1,0,71.43,71.39a3.07,3.07,0,0,1-.26.25L44.59,96H72a8,8,0,0,1,0,16H24a8,8,0,0,1-8-8V56a8,8,0,0,1,16,0V85.8L60.25,60A96,96,0,0,1,224,128Z"
      },
      thumbsUp: {
        bg: "M80,104V208H32a8,8,0,0,1-8-8V112a8,8,0,0,1,8-8Z",
        fg: "M234,80.12A24,24,0,0,0,216,72H160V56a40,40,0,0,0-40-40,8,8,0,0,0-7.16,4.42L75.06,96H32a16,16,0,0,0-16,16v88a16,16,0,0,0,16,16H204a24,24,0,0,0,23.82-21l12-96A24,24,0,0,0,234,80.12ZM32,112H72v88H32ZM223.94,97l-12,96a8,8,0,0,1-7.94,7H88V105.89l36.71-73.43A24,24,0,0,1,144,56V80a8,8,0,0,0,8,8h64a8,8,0,0,1,7.94,9Z"
      },
      thumbsDown: {
        bg: "M80,48V152H32a8,8,0,0,1-8-8V56a8,8,0,0,1,8-8Z",
        fg: "M239.82,157l-12-96A24,24,0,0,0,204,40H32A16,16,0,0,0,16,56v88a16,16,0,0,0,16,16H75.06l37.78,75.58A8,8,0,0,0,120,240a40,40,0,0,0,40-40V184h56a24,24,0,0,0,23.82-27ZM72,144H32V56H72Zm150,21.29a7.88,7.88,0,0,1-6,2.71H152a8,8,0,0,0-8,8v24a24,24,0,0,1-19.29,23.54L88,150.11V56H204a8,8,0,0,1,7.94,7l12,96A7.87,7.87,0,0,1,222,165.29Z"
      },
      bot: {
        bg: "M200,56H56A24,24,0,0,0,32,80V192a24,24,0,0,0,24,24H200a24,24,0,0,0,24-24V80A24,24,0,0,0,200,56ZM164,184H92a20,20,0,0,1,0-40h72a20,20,0,0,1,0,40Z",
        fg: "M200,48H136V16a8,8,0,0,0-16,0V48H56A32,32,0,0,0,24,80V192a32,32,0,0,0,32,32H200a32,32,0,0,0,32-32V80A32,32,0,0,0,200,48Zm16,144a16,16,0,0,1-16,16H56a16,16,0,0,1-16-16V80A16,16,0,0,1,56,64H200a16,16,0,0,1,16,16ZM72,108a12,12,0,1,1,12,12A12,12,0,0,1,72,108Zm88,0a12,12,0,1,1,12,12A12,12,0,0,1,160,108Zm4,28H92a28,28,0,0,0,0,56h72a28,28,0,0,0,0-56Zm-24,16v24H116V152ZM80,164a12,12,0,0,1,12-12h8v24H92A12,12,0,0,1,80,164Zm84,12h-8V152h8a12,12,0,0,1,0,24Z"
      },
      clock: {
        bg: "M224,128a96,96,0,1,1-96-96A96,96,0,0,1,224,128Z",
        fg: "M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm0,192a88,88,0,1,1,88-88A88.1,88.1,0,0,1,128,216Zm64-88a8,8,0,0,1-8,8H128a8,8,0,0,1-8-8V72a8,8,0,0,1,16,0v48h48A8,8,0,0,1,192,128Z"
      },
      shield: {
        bg: "M216,56v56c0,96-88,120-88,120S40,208,40,112V56a8,8,0,0,1,8-8H208A8,8,0,0,1,216,56Z",
        fg: "M208,40H48A16,16,0,0,0,32,56v56c0,52.72,25.52,84.67,46.93,102.19,23.06,18.86,46,25.26,47,25.53a8,8,0,0,0,4.2,0c1-.27,23.91-6.67,47-25.53C198.48,196.67,224,164.72,224,112V56A16,16,0,0,0,208,40Zm0,72c0,37.07-13.66,67.16-40.6,89.42A129.3,129.3,0,0,1,128,223.62a128.25,128.25,0,0,1-38.92-21.81C61.82,179.51,48,149.3,48,112l0-56,160,0ZM82.34,141.66a8,8,0,0,1,11.32-11.32L112,148.69l50.34-50.35a8,8,0,0,1,11.32,11.32l-56,56a8,8,0,0,1-11.32,0Z"
      },
      zap: {
        bg: "M96,240l16-80L48,136,160,16,144,96l64,24Z",
        fg: "M215.79,118.17a8,8,0,0,0-5-5.66L153.18,90.9l14.66-73.33a8,8,0,0,0-13.69-7l-112,120a8,8,0,0,0,3,13l57.63,21.61L88.16,238.43a8,8,0,0,0,13.69,7l112-120A8,8,0,0,0,215.79,118.17ZM109.37,214l10.47-52.38a8,8,0,0,0-5-9.06L62,132.71l84.62-90.66L136.16,94.43a8,8,0,0,0,5,9.06l52.8,19.8Z"
      }
    };
    function iconSvg(name) {
      var icon = CHAT_ICONS[name];
      return '<svg viewBox="0 0 256 256" class="btn-icon">' +
        '<path class="icon-duo-bg" d="' + icon.bg + '"/>' +
        '<path class="icon-duo-fg" d="' + icon.fg + '"/></svg>';
    }

    function addQuickReplies(options, onSelect) {
      if (currentQuickReplyWrap) { currentQuickReplyWrap.remove(); currentQuickReplyWrap = null; }

      var wrap = document.createElement("div");
      wrap.className = "bubble bot quick-replies";

      for (var i = 0; i < options.length; i++) {
        (function (opt) {
          var label = typeof opt === "string" ? opt : opt.label;
          var value = typeof opt === "string" ? opt : (opt.value || opt.label);
          var icon = typeof opt === "string" ? null : opt.icon;
          var btn = document.createElement("button");
          btn.type = "button";
          btn.className = "qr-btn";
          if (icon) { btn.innerHTML = iconSvg(icon) + " " + label; } else { btn.textContent = label; }
          btn.addEventListener("click", function () {
            wrap.remove();
            if (currentQuickReplyWrap === wrap) currentQuickReplyWrap = null;
            addBubble(label, "user");
            onSelect(value);
          });
          wrap.appendChild(btn);
        })(options[i]);
      }

      body.appendChild(wrap);
      body.scrollTop = body.scrollHeight;
      currentQuickReplyWrap = wrap;
    }

    // Shared by every lead-flow question: shows the bot's prompt, then a
    // Cancel option alongside any step-specific choices (e.g. the plan
    // names at the service step).
    function promptFlowStep(message, options) {
      addBubble(message, "bot");
      var all = (options || []).concat([{ label: "Cancel", value: "__CANCEL__" }]);
      addQuickReplies(all, function (value) {
        if (value === "__CANCEL__") { cancelLeadFlow(); return; }
        handleFlowStep(value);
      });
    }

    /*
      Instant quote: a 2-question wizard built from plain nested callbacks,
      not a persistent state object -- every step is button-only (no free
      text to capture), so there's nothing that needs restoring across a
      page reload the way the lead flow's typed answers do. The tier is
      picked from a fixed decision table, never the LLM: Starter/Growth
      have real fixed prices, so a visitor can get an exact number on the
      spot; Enterprise is "custom pricing" by design and always falls
      through to the normal lead flow instead.
    */
    function promptInstantQuoteStep(message, options, onAnswer) {
      addBubble(message, "bot");
      addQuickReplies(options.concat(["Cancel"]), function (value) {
        if (value === "Cancel") { addBubble("No problem — let me know if you'd like a quote later.", "bot"); return; }
        onAnswer(value);
      });
    }

    function startInstantQuote() {
      promptInstantQuoteStep(
        "Sure — a couple of quick questions. How many chatbots or automations do you need?",
        ["Just 1", "2-3", "More than 3 / ongoing"],
        function (automations) {
          promptInstantQuoteStep(
            "Got it. How many tools need to connect? (CRM, calendar, payment, etc.)",
            ["1-2", "3 or more"],
            function (integrations) {
              var tierName = automations === "More than 3 / ongoing" ? "Enterprise"
                : (automations === "Just 1" && integrations === "1-2") ? "Starter"
                : "Growth";
              showInstantQuoteResult(tierName);
            });
        });
    }

    function showInstantQuoteResult(tierName) {
      if (tierName === "Enterprise") {
        addBubble("That sounds like an Enterprise-scope project — pricing is custom based on your needs. Let's get you a tailored quote.", "bot");
        startLeadFlow("Enterprise");
        return;
      }
      var tier = PRICING_TIERS.filter(function (t) { return t.name === tierName; })[0];
      addBubble("Based on what you shared, " + tier.name + " (" + tier.price + " " + tier.note + ") looks like the right fit — " + tier.blurb, "bot");
      addQuickReplies(["Get this quote", "See all plans"], function (value) {
        if (value === "Get this quote") { startLeadFlow(tier.name); } else { addPricingCards(); }
      });
    }

    // Pricing-tier data -- hand-synced from pricing.html and chat.js's
    // SYSTEM_PROMPT. If prices/tiers ever change, update all three (this
    // is the one deliberate tradeoff of rendering pricing directly in the
    // widget instead of only describing it in text). Shared by the pricing
    // cards below and the instant-quote result, so there's only one JS copy.
    var PRICING_TIERS = [
      { name: "Starter", price: "$1,990", note: "one-time", blurb: "A single automation or chatbot to prove the value fast." },
      { name: "Growth", price: "$6,490", note: "one-time", blurb: "For businesses ready to automate multiple workflows." },
      { name: "Enterprise", price: "Custom", note: "", blurb: "Custom AI systems, ongoing partnership, and dedicated support." }
    ];

    function addPricingCards() {
      var wrap = document.createElement("div");
      wrap.className = "bubble bot pricing-cards";

      var tiers = PRICING_TIERS;

      for (var i = 0; i < tiers.length; i++) {
        (function (tier) {
          var card = document.createElement("div");
          card.className = "pricing-card";

          var h = document.createElement("h4");
          h.textContent = tier.name;

          var price = document.createElement("div");
          price.className = "pricing-card-price";
          price.textContent = tier.price + (tier.note ? " " + tier.note : "");

          var blurb = document.createElement("p");
          blurb.className = "pricing-card-blurb";
          blurb.textContent = tier.blurb;

          var btn = document.createElement("button");
          btn.type = "button";
          btn.className = "qr-btn";
          btn.textContent = "Choose this plan";
          btn.addEventListener("click", function () {
            addBubble("Choose this plan: " + tier.name, "user");
            startLeadFlow(tier.name);
          });

          card.appendChild(h);
          card.appendChild(price);
          card.appendChild(blurb);
          card.appendChild(btn);
          wrap.appendChild(card);
        })(tiers[i]);
      }

      body.appendChild(wrap);
      body.scrollTop = body.scrollHeight;
    }

    function addAvailabilityBadge() {
      var badge = document.createElement("div");
      badge.className = "chat-availability";
      badge.textContent = "⚡ Replies in seconds · Available 24/7";
      body.appendChild(badge);
    }

    // Shown once, right after a fresh greeting (never alongside restored
    // history -- see restoreChatState) so first-time visitors get a guided
    // start. Each chip's value is the real question sent to askGemini();
    // the label is just the short button text.
    var FAQ_CHIPS = [
      { label: "Pricing", value: "What are your pricing plans?", icon: "dollar" },
      { label: "What can you build?", value: "What can you build for my business?", icon: "bot" },
      { label: "How fast?", value: "How fast can you deliver a project?", icon: "clock" },
      { label: "Is it secure?", value: "Is my data secure?", icon: "shield" }
    ];
    function showFaqChips() {
      addQuickReplies(FAQ_CHIPS, function (value) { processUserMessage(value); });
    }

    // Reactions only appear under real Gemini replies (never the scripted
    // demoRules fallback) -- logged via the same hidden "chat-log" Netlify
    // form logUnmatchedQuestion() already posts to, just tagged, so no new
    // form/HTML is needed anywhere. A 👎 offers a one-click escape hatch
    // into the real lead flow instead of leaving the visitor stuck.
    function addReactions(questionText) {
      var row = document.createElement("div");
      row.className = "chat-reactions";

      var up = document.createElement("button");
      up.type = "button"; up.className = "reaction-btn"; up.setAttribute("aria-label", "Good answer"); up.innerHTML = iconSvg("thumbsUp");
      var down = document.createElement("button");
      down.type = "button"; down.className = "reaction-btn"; down.setAttribute("aria-label", "Not helpful"); down.innerHTML = iconSvg("thumbsDown");

      function disableBoth() { up.disabled = true; down.disabled = true; }

      up.addEventListener("click", function () {
        disableBoth();
        logUnmatchedQuestion("[👍] " + questionText);
        var note = document.createElement("span");
        note.className = "chat-reactions-note";
        note.textContent = "Thanks for the feedback!";
        row.appendChild(note);
      });
      down.addEventListener("click", function () {
        disableBoth();
        logUnmatchedQuestion("[👎] " + questionText);
        addQuickReplies(["Talk to a real person"], function () { startLeadFlow(null); });
      });

      row.appendChild(up);
      row.appendChild(down);
      body.appendChild(row);
      body.scrollTop = body.scrollHeight;
    }

    function saveChatState() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({
          history: chatHistory,
          leadFlow: leadFlow
        }));
      } catch (e) {}
    }

    function loadChatState() {
      try {
        var raw = localStorage.getItem(STORAGE_KEY);
        return raw ? JSON.parse(raw) : null;
      } catch (e) {
        return null;
      }
    }

    function startOver() {
      chatHistory = [];
      leadFlow = { active: false, step: null, data: {} };
      currentQuickReplyWrap = null;
      try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
      body.innerHTML = originalBodyHTML;
      addAvailabilityBadge();
    }

    /*
      Lead-capture flow: a deterministic 4-question state machine, not an
      LLM tool call. A flow this important to get right (a real sales
      lead) shouldn't depend on a lite model reliably deciding to "call a
      function" -- see js/main.js's sibling comment in chat.js for why
      gemini-flash-lite-latest specifically isn't trusted with that here.
      While leadFlow.active, the submit handler below routes straight to
      handleFlowStep instead of askGemini/matchReply.
    */
    function startLeadFlow(prefillService) {
      leadFlow = { active: true, step: "name", data: { service: prefillService || null } };
      promptFlowStep("Awesome — let's get you a quick quote. What's your name?");
      saveChatState();
    }

    function cancelLeadFlow() {
      leadFlow = { active: false, step: null, data: {} };
      addBubble("No problem — let me know if you change your mind. Anything else I can help with?", "bot");
      saveChatState();
    }

    function handleFlowStep(text) {
      var step = leadFlow.step;
      var value = (text || "").toString().trim();

      if (step === "name") {
        if (!value) { promptFlowStep("I didn't catch that — what's your name?"); return; }
        leadFlow.data.name = value.slice(0, 100);
        leadFlow.step = "email";
        promptFlowStep("Thanks, " + leadFlow.data.name + "! What's the best email to reach you at?");

      } else if (step === "email") {
        if (!EMAIL_RE.test(value)) {
          promptFlowStep("That doesn't look like a valid email — mind double-checking?");
          return;
        }
        leadFlow.data.email = value.slice(0, 200);
        if (leadFlow.data.service) {
          leadFlow.step = "time";
          promptFlowStep("Got it. What's a good day/time for a quick call? (e.g. \"weekday mornings\" or \"Thu 3pm PH time\")");
        } else {
          leadFlow.step = "service";
          promptFlowStep("Which service or plan are you interested in?",
            [{ label: "Starter" }, { label: "Growth" }, { label: "Enterprise" }, { label: "Not sure yet" }]);
        }

      } else if (step === "service") {
        leadFlow.data.service = value.slice(0, 200) || "Not sure yet";
        leadFlow.step = "time";
        promptFlowStep("Got it. What's a good day/time for a quick call? (e.g. \"weekday mornings\" or \"Thu 3pm PH time\")");

      } else if (step === "time") {
        leadFlow.data.preferredTime = value.slice(0, 200) || "no preference given";
        submitLead();
      }

      saveChatState();
    }

    function submitLead() {
      var data = leadFlow.data;
      var typing = addTyping();

      fetch("/.netlify/functions/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.name,
          email: data.email,
          service: data.service,
          preferredTime: data.preferredTime,
          page: location.pathname,
          history: chatHistory,
          hp: ""
        })
      }).then(function (res) {
        if (!res.ok) throw new Error("lead status " + res.status);
        return res.json();
      }).then(function (resData) {
        if (!resData || !resData.ok) throw new Error("lead not ok");
        typing.remove();
        addBubble("Thanks " + data.name + " — I've sent this to our team and Ana will follow up at " + data.email + " soon!", "bot");
        leadFlow = { active: false, step: null, data: {} };
        saveChatState();
      }).catch(function () {
        typing.remove();
        addBubble("I couldn't send that through — reach us directly at allan@intelliagent.pro, or try again below.", "bot");
        addQuickReplies([{ label: "Try again" }], function () { submitLead(); });
        saveChatState();
      });
    }

    function rerenderCurrentFlowStep() {
      var prompts = {
        name: "Picking up where we left off — what's your name?",
        email: "What's the best email to reach you at?",
        service: "Which service or plan are you interested in?",
        time: "What's a good day/time for a quick call? (e.g. \"weekday mornings\" or \"Thu 3pm PH time\")"
      };
      var msg = prompts[leadFlow.step] || "Let's continue — go ahead.";
      if (leadFlow.step === "service") {
        promptFlowStep(msg, [{ label: "Starter" }, { label: "Growth" }, { label: "Enterprise" }, { label: "Not sure yet" }]);
      } else {
        promptFlowStep(msg);
      }
    }

    // Always-visible actions: reachable regardless of scroll position,
    // injected once between the message list and the input bar.
    var quickActionsBar = document.createElement("div");
    quickActionsBar.className = "chat-quick-actions";

    var pricingActionBtn = document.createElement("button");
    pricingActionBtn.type = "button";
    pricingActionBtn.className = "qa-btn";
    pricingActionBtn.innerHTML = iconSvg("dollar") + " Pricing";
    pricingActionBtn.addEventListener("click", function () {
      addBubble("Pricing", "user");
      addPricingCards();
    });

    var quoteActionBtn = document.createElement("button");
    quoteActionBtn.type = "button";
    quoteActionBtn.className = "qa-btn";
    quoteActionBtn.innerHTML = iconSvg("clipboard") + " Get a quote";
    quoteActionBtn.addEventListener("click", function () {
      addBubble("Get a quote", "user");
      startLeadFlow(null);
    });

    var startOverActionBtn = document.createElement("button");
    startOverActionBtn.type = "button";
    startOverActionBtn.className = "qa-btn";
    startOverActionBtn.innerHTML = iconSvg("rotate") + " Start over";
    startOverActionBtn.addEventListener("click", startOver);

    var instantQuoteActionBtn = document.createElement("button");
    instantQuoteActionBtn.type = "button";
    instantQuoteActionBtn.className = "qa-btn";
    instantQuoteActionBtn.innerHTML = iconSvg("zap") + " Instant Quote";
    instantQuoteActionBtn.addEventListener("click", function () {
      addBubble("Instant Quote", "user");
      startInstantQuote();
    });

    quickActionsBar.appendChild(pricingActionBtn);
    quickActionsBar.appendChild(quoteActionBtn);
    quickActionsBar.appendChild(instantQuoteActionBtn);
    quickActionsBar.appendChild(startOverActionBtn);
    chatPanel.insertBefore(quickActionsBar, form);

    addAvailabilityBadge();

    // Restore a visitor's conversation across page navigation/reloads --
    // the chat widget markup is duplicated per-page, so without this,
    // clicking from Pricing to Contact would otherwise look like talking
    // to a different, amnesiac bot every time.
    (function restoreChatState() {
      var saved = loadChatState();
      if (!saved) { showFaqChips(); return; }

      if (Array.isArray(saved.history) && saved.history.length) {
        chatHistory = saved.history;
        addBubble("Welcome back 👋 — picking up where we left off.", "bot");
        for (var i = 0; i < chatHistory.length; i++) {
          addBubble(chatHistory[i].text, chatHistory[i].role === "bot" ? "bot" : "user");
        }
      } else {
        showFaqChips();
      }
      if (saved.leadFlow && saved.leadFlow.active) {
        leadFlow = saved.leadFlow;
        rerenderCurrentFlowStep();
      }
    })();

    // Cycles the input's placeholder through example questions whenever
    // it's empty and unfocused, so the widget feels alive even before
    // anyone types -- purely cosmetic, no backend cost.
    var CHAT_PLACEHOLDERS = [
      "Type a message...",
      "Ask: How much does a chatbot cost?",
      "Ask: What services do you offer?",
      "Ask: How fast can you build this?",
      "Ask: Is my data secure?"
    ];
    var placeholderIndex = 0;
    setInterval(function () {
      if (document.activeElement === input || input.value) return;
      placeholderIndex = (placeholderIndex + 1) % CHAT_PLACEHOLDERS.length;
      input.setAttribute("placeholder", CHAT_PLACEHOLDERS[placeholderIndex]);
    }, 3000);

    // Shared by the submit handler and every suggested-question chip, so a
    // clicked chip behaves identically to typing the same text.
    function processUserMessage(text) {
      if (leadFlow.active) {
        handleFlowStep(text);
        return;
      }

      if (text.length <= LEAD_INTENT_MAX_LENGTH) {
        var lower = text.toLowerCase();
        for (var li = 0; li < LEAD_INTENT_KEYWORDS.length; li++) {
          if (lower.indexOf(LEAD_INTENT_KEYWORDS[li]) !== -1) {
            // Record the message that triggered the flow -- otherwise the
            // one line that actually explains what the visitor wants never
            // makes it into chatHistory, and the lead notification's
            // conversation transcript would start empty.
            chatHistory.push({ role: "user", text: text });
            startLeadFlow(null);
            return;
          }
        }
      }

      var typing = addTyping();

      askGemini(text).then(function (reply) {
        typing.remove();
        addBubble(reply, "bot");
        addReactions(text);
        chatHistory.push({ role: "user", text: text });
        chatHistory.push({ role: "bot", text: reply });
        chatHistory = chatHistory.slice(-MAX_HISTORY_TURNS * 2);
        saveChatState();
      }).catch(function () {
        typing.remove();
        var result = matchReply(text);
        addBubble(result.reply, "bot");
        if (!result.matched) logUnmatchedQuestion(text);
        saveChatState();
      });
    }

    if (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var text = input.value.trim();
        if (!text) return;

        if (currentQuickReplyWrap) { currentQuickReplyWrap.remove(); currentQuickReplyWrap = null; }

        addBubble(text, "user");
        input.value = "";
        processUserMessage(text);
      });
    }
  }
})();
