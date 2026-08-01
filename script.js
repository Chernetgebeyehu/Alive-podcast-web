/* ============================================================
   ALIVE PODCAST — SCRIPT.JS
   Full: scroll, search, filter, counter, share, toast,
   parallax, forms, bar animations, nav
   ============================================================ */

document.addEventListener("DOMContentLoaded", function () {
  // ============================================================
  // TOAST NOTIFICATION
  // ============================================================
  var toast = document.getElementById("toast");
  var toastTimeout = null;

  function showToast(message, duration) {
    duration = duration || 2500;
    if (toastTimeout) clearTimeout(toastTimeout);
    toast.textContent = message;
    toast.classList.add("show");
    toastTimeout = setTimeout(function () {
      toast.classList.remove("show");
    }, duration);
  }

  // Spin keyframe for loading states
  var spinStyle = document.createElement("style");
  spinStyle.textContent =
    "@keyframes spin { to { transform: rotate(360deg); } }";
  document.head.appendChild(spinStyle);

  // ============================================================
  // NAVBAR — SCROLL EFFECT
  // ============================================================
  var navbar = document.getElementById("navbar");

  function handleNavScroll() {
    if (window.scrollY > 60) {
      navbar.classList.add("scrolled");
    } else {
      navbar.classList.remove("scrolled");
    }
  }
  window.addEventListener("scroll", handleNavScroll, { passive: true });
  handleNavScroll();

  // ============================================================
  // NAVBAR — MOBILE MENU
  // ============================================================
  var mobileToggle = document.getElementById("mobileToggle");
  var navLinks = document.getElementById("navLinks");

  mobileToggle.addEventListener("click", function () {
    mobileToggle.classList.toggle("active");
    navLinks.classList.toggle("open");
  });

  var allNavLinks = navLinks.querySelectorAll("a");
  for (var i = 0; i < allNavLinks.length; i++) {
    allNavLinks[i].addEventListener("click", function () {
      mobileToggle.classList.remove("active");
      navLinks.classList.remove("open");
    });
  }

  document.addEventListener("click", function (e) {
    if (!navbar.contains(e.target)) {
      mobileToggle.classList.remove("active");
      navLinks.classList.remove("open");
    }
  });

  // ============================================================
  // SMOOTH SCROLL
  // ============================================================
  var anchorLinks = document.querySelectorAll('a[href^="#"]');
  for (var a = 0; a < anchorLinks.length; a++) {
    anchorLinks[a].addEventListener("click", function (e) {
      var href = this.getAttribute("href");
      if (href === "#") return;
      e.preventDefault();
      var target = document.querySelector(href);
      if (target) {
        var offset = navbar.offsetHeight + 30;
        var pos =
          target.getBoundingClientRect().top + window.pageYOffset - offset;
        window.scrollTo({ top: pos, behavior: "smooth" });
      }
    });
  }

  // ============================================================
  // FADE-UP ON SCROLL
  // ============================================================
  var fadeObserver = new IntersectionObserver(
    function (entries) {
      for (var i = 0; i < entries.length; i++) {
        if (entries[i].isIntersecting) {
          entries[i].target.classList.add("visible");
          fadeObserver.unobserve(entries[i].target);
        }
      }
    },
    { rootMargin: "0px 0px -60px 0px", threshold: 0.1 },
  );

  var fadeElements = document.querySelectorAll(".fade-up");
  for (var f = 0; f < fadeElements.length; f++) {
    fadeObserver.observe(fadeElements[f]);
  }

  // ============================================================
  // STAGGERED CARD ANIMATIONS
  // ============================================================
  function setupStaggered(selector, opts) {
    opts = opts || {};
    var threshold = opts.threshold || 0.1;
    var step = opts.step || 0.12;
    var y = opts.y || 30;
    var cards = document.querySelectorAll(selector);

    var obs = new IntersectionObserver(
      function (entries) {
        for (var i = 0; i < entries.length; i++) {
          if (entries[i].isIntersecting) {
            var card = entries[i].target;
            var idx = Array.prototype.indexOf.call(cards, card);
            card.style.transitionDelay = idx * step + "s";
            card.style.opacity = "1";
            card.style.transform = "translateY(0)";
            obs.unobserve(card);
          }
        }
      },
      { threshold: threshold },
    );

    for (var c = 0; c < cards.length; c++) {
      cards[c].style.opacity = "0";
      cards[c].style.transform = "translateY(" + y + "px)";
      cards[c].style.transition =
        "opacity 0.7s cubic-bezier(0.16,1,0.3,1), transform 0.7s cubic-bezier(0.16,1,0.3,1), border-color 0.3s ease, box-shadow 0.3s ease";
      obs.observe(cards[c]);
    }
  }

  setupStaggered(".stat-card", { threshold: 0.2, step: 0.1, y: 20 });
  setupStaggered(".episode-card", { threshold: 0.08, step: 0.1, y: 30 });
  setupStaggered(".channel-card", { threshold: 0.08, step: 0.15, y: 30 });
  setupStaggered(".tier-card", { threshold: 0.1, step: 0.1, y: 24 });
  setupStaggered(".about-card", { threshold: 0.1, step: 0.12, y: 24 });
  setupStaggered(".demo-card", { threshold: 0.1, step: 0.1, y: 20 });
  setupStaggered(".demo-stat-big", { threshold: 0.1, step: 0.08, y: 20 });

  // ============================================================
  // ANIMATED STAT COUNTERS
  // ============================================================
  var statNumbers = document.querySelectorAll(".stat-number[data-target]");

  var counterObs = new IntersectionObserver(
    function (entries) {
      for (var i = 0; i < entries.length; i++) {
        if (entries[i].isIntersecting) {
          var el = entries[i].target;
          var target = parseInt(el.dataset.target);
          var suffix = el.textContent.replace(/[0-9]/g, "");
          animateCount(el, target, suffix);
          counterObs.unobserve(el);
        }
      }
    },
    { threshold: 0.5 },
  );

  for (var s = 0; s < statNumbers.length; s++) {
    counterObs.observe(statNumbers[s]);
  }

  function animateCount(el, target, suffix) {
    var duration = 1500;
    var startTime = performance.now();
    function tick(now) {
      var elapsed = now - startTime;
      var progress = Math.min(elapsed / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(eased * target) + suffix;
      if (progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  // ============================================================
  // DEMOGRAPHIC BAR ANIMATIONS
  // ============================================================
  var barFills = document.querySelectorAll(".demo-bar-fill");

  var barObs = new IntersectionObserver(
    function (entries) {
      for (var i = 0; i < entries.length; i++) {
        if (entries[i].isIntersecting) {
          var fill = entries[i].target;
          var width = fill.style.width;
          fill.style.width = "0%";
          setTimeout(function () {
            fill.style.width = width;
            fill.classList.add("animated");
          }, 200);
          barObs.unobserve(fill);
        }
      }
    },
    { threshold: 0.3 },
  );

  for (var b = 0; b < barFills.length; b++) {
    barObs.observe(barFills[b]);
  }

  // ============================================================
  // EPISODE SEARCH — Real-time filtering
  // ============================================================
  var searchInput = document.getElementById("episodeSearch");
  var episodesGrid = document.getElementById("episodesGrid");
  var noResults = document.getElementById("noResults");
  var allEpisodeCards = episodesGrid
    ? episodesGrid.querySelectorAll(".episode-card")
    : [];

  if (searchInput) {
    searchInput.addEventListener("input", function () {
      filterEpisodes();
    });
  }

  function filterEpisodes() {
    var query = searchInput.value.toLowerCase().trim();
    var activeFilter = getActiveFilter();
    var visibleCount = 0;

    for (var i = 0; i < allEpisodeCards.length; i++) {
      var card = allEpisodeCards[i];
      var matchesSearch = true;
      var matchesFilter = true;

      // Search check
      if (query) {
        var searchData = (card.getAttribute("data-search") || "").toLowerCase();
        var titleText = (
          card.querySelector(".episode-title") || {}
        ).textContent.toLowerCase();
        var descText = (
          card.querySelector(".episode-desc") || {}
        ).textContent.toLowerCase();
        var combined = searchData + " " + titleText + " " + descText;
        matchesSearch = combined.indexOf(query) !== -1;
      }

      // Filter check
      if (activeFilter !== "all") {
        matchesFilter = card.getAttribute("data-category") === activeFilter;
      }

      if (matchesSearch && matchesFilter) {
        card.classList.remove("hidden");
        visibleCount++;
      } else {
        card.classList.add("hidden");
      }
    }

    if (noResults) {
      noResults.style.display = visibleCount === 0 ? "block" : "none";
    }
  }

  // ============================================================
  // EPISODE FILTER TABS
  // ============================================================
  var filterTabs = document.querySelectorAll(".filter-tab");

  function getActiveFilter() {
    for (var i = 0; i < filterTabs.length; i++) {
      if (filterTabs[i].classList.contains("active")) {
        return filterTabs[i].getAttribute("data-filter");
      }
    }
    return "all";
  }

  for (var t = 0; t < filterTabs.length; t++) {
    filterTabs[t].addEventListener("click", function () {
      // Remove active from all
      for (var j = 0; j < filterTabs.length; j++) {
        filterTabs[j].classList.remove("active");
      }
      this.classList.add("active");
      filterEpisodes();
    });
  }

  // ============================================================
  // SHARE BUTTONS
  // ============================================================
  var shareButtons = document.querySelectorAll(".btn-share");

  for (var sh = 0; sh < shareButtons.length; sh++) {
    shareButtons[sh].addEventListener("click", handleShare);
  }

  function handleShare() {
    var url = this.dataset.shareUrl;
    var title = this.dataset.shareTitle || "Alive Podcast Episode";

    if (navigator.share) {
      navigator.share({ title: title, url: url }).catch(function (err) {
        if (err.name === "AbortError") return;
        copyToClipboard(url);
      });
    } else {
      copyToClipboard(url);
    }
  }

  function copyToClipboard(text) {
    if (navigator.clipboard) {
      navigator.clipboard
        .writeText(text)
        .then(function () {
          showToast("Link copied to clipboard");
        })
        .catch(function () {
          fallbackCopy(text);
        });
    } else {
      fallbackCopy(text);
    }
  }

  function fallbackCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    ta.style.left = "-9999px";
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    document.body.removeChild(ta);
    showToast("Link copied to clipboard");
  }

  // ============================================================
  // PROPOSAL FORM — Character Counter
  // ============================================================
  var bioTextarea = document.getElementById("prop-bio");
  var bioCount = document.getElementById("bioCount");

  if (bioTextarea && bioCount) {
    bioTextarea.addEventListener("input", function () {
      var len = bioTextarea.value.length;
      bioCount.textContent = len;
      bioCount.classList.remove("warn", "over");
      if (len > 500) {
        bioCount.classList.add("over");
      } else if (len > 400) {
        bioCount.classList.add("warn");
      }
    });
  }

  // ============================================================
  // PROPOSAL FORM — Submit
  // ============================================================
  var proposalForm = document.getElementById("proposalForm");

  if (proposalForm) {
    proposalForm.addEventListener("submit", function (e) {
      e.preventDefault();

      var name = document.getElementById("prop-guest-name").value.trim();
      var title = document.getElementById("prop-guest-title").value.trim();
      var category = document.getElementById("prop-category").value;
      var bio = document.getElementById("prop-bio").value.trim();

      if (!name) {
        showToast("Please enter the proposed guest name");
        document.getElementById("prop-guest-name").focus();
        return;
      }
      if (!title) {
        showToast("Please enter the guest title");
        document.getElementById("prop-guest-title").focus();
        return;
      }
      if (!category) {
        showToast("Please select a category");
        document.getElementById("prop-category").focus();
        return;
      }
      if (!bio) {
        showToast("Please write a short bio for the guest");
        document.getElementById("prop-bio").focus();
        return;
      }
      if (bio.length > 500) {
        showToast("Short bio must be 500 characters or less");
        document.getElementById("prop-bio").focus();
        return;
      }

      var btn = document.getElementById("submitBtn");
      var origHTML = btn.innerHTML;

      btn.innerHTML =
        '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" style="animation:spin 1s linear infinite"><circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2.5" stroke-dasharray="31.4 31.4" stroke-linecap="round"/></svg> Submitting...';
      btn.disabled = true;
      btn.style.opacity = "0.7";
      btn.style.pointerEvents = "none";

      setTimeout(function () {
        btn.innerHTML =
          '<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M22 4L12 14.01l-3-3" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg> Proposal Submitted!';
        btn.style.background = "#1a3d1a";
        btn.style.borderColor = "rgba(34, 197, 94, 0.3)";
        btn.style.opacity = "1";
        btn.style.pointerEvents = "none";

        showToast("Guest proposal submitted — we'll review within 48 hours");

        setTimeout(function () {
          btn.innerHTML = origHTML;
          btn.style.background = "";
          btn.style.borderColor = "";
          btn.style.opacity = "";
          btn.style.pointerEvents = "";
          btn.disabled = false;
          proposalForm.reset();
          if (bioCount) {
            bioCount.textContent = "0";
            bioCount.classList.remove("warn", "over");
          }
        }, 3500);
      }, 1800);
    });

    var resetBtn = document.getElementById("resetBtn");
    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        setTimeout(function () {
          if (bioCount) {
            bioCount.textContent = "0";
            bioCount.classList.remove("warn", "over");
          }
        }, 10);
      });
    }
  }

  // ============================================================
  // SPONSOR LEAD FORM — Submit
  // ============================================================
  var sponsorLeadForm = document.getElementById("sponsorLeadForm");

  if (sponsorLeadForm) {
    sponsorLeadForm.addEventListener("submit", function (e) {
      e.preventDefault();

      var brand = document.getElementById("sp-brand").value.trim();
      var email = document.getElementById("sp-email").value.trim();
      var objective = document.getElementById("sp-objective").value;

      if (!brand) {
        showToast("Please enter your brand name");
        document.getElementById("sp-brand").focus();
        return;
      }
      if (!email) {
        showToast("Please enter a contact email");
        document.getElementById("sp-email").focus();
        return;
      }
      if (!objective) {
        showToast("Please select a campaign objective");
        document.getElementById("sp-objective").focus();
        return;
      }

      var btn = document.getElementById("spSubmitBtn");
      var origHTML = btn.innerHTML;

      btn.innerHTML =
        '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" style="animation:spin 1s linear infinite"><circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2.5" stroke-dasharray="31.4 31.4" stroke-linecap="round"/></svg> Sending...';
      btn.disabled = true;
      btn.style.opacity = "0.7";
      btn.style.pointerEvents = "none";

      setTimeout(function () {
        btn.innerHTML =
          '<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M22 4L12 14.01l-3-3" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg> Inquiry Sent!';
        btn.style.background = "#1a3d1a";
        btn.style.borderColor = "rgba(34, 197, 94, 0.3)";
        btn.style.opacity = "1";
        btn.style.pointerEvents = "none";

        showToast(
          "Sponsorship inquiry received — our team will respond within 24 hours",
        );

        setTimeout(function () {
          btn.innerHTML = origHTML;
          btn.style.background = "";
          btn.style.borderColor = "";
          btn.style.opacity = "";
          btn.style.pointerEvents = "";
          btn.disabled = false;
          sponsorLeadForm.reset();
        }, 3500);
      }, 1800);
    });
  }

  // ============================================================
  // HERO — PARALLAX
  // ============================================================
  var hero = document.querySelector(".hero");
  var heroGradient = document.querySelector(".hero-gradient");
  var heroBgImage = document.querySelector(".hero-bg-image");

  if (hero) {
    var rafA = null,
      rafB = null;

    hero.addEventListener("mousemove", function (e) {
      var rect = hero.getBoundingClientRect();
      var x = (e.clientX - rect.left) / rect.width - 0.5;
      var y = (e.clientY - rect.top) / rect.height - 0.5;

      if (heroGradient) {
        if (rafA) cancelAnimationFrame(rafA);
        rafA = requestAnimationFrame(function () {
          heroGradient.style.transform =
            "translate(" + x * 10 + "px, " + y * 10 + "px)";
        });
      }
      if (heroBgImage) {
        if (rafB) cancelAnimationFrame(rafB);
        rafB = requestAnimationFrame(function () {
          heroBgImage.style.transform =
            "scale(1.05) translate(" + x * -6 + "px, " + y * -6 + "px)";
        });
      }
    });

    hero.addEventListener("mouseleave", function () {
      if (heroGradient) {
        heroGradient.style.transition = "transform 0.6s ease-out";
        heroGradient.style.transform = "translate(0, 0)";
        setTimeout(function () {
          heroGradient.style.transition = "none";
        }, 600);
      }
      if (heroBgImage) {
        heroBgImage.style.transition = "transform 0.8s ease-out";
        heroBgImage.style.transform = "scale(1.05) translate(0, 0)";
        setTimeout(function () {
          heroBgImage.style.transition = "none";
        }, 800);
      }
    });
  }

  // ============================================================
  // ACTIVE NAV LINK HIGHLIGHT
  // ============================================================
  var sections = document.querySelectorAll("section[id]");
  var navLinkItems = document.querySelectorAll(".nav-links li a");

  var activeObs = new IntersectionObserver(
    function (entries) {
      for (var i = 0; i < entries.length; i++) {
        if (entries[i].isIntersecting) {
          var id = entries[i].target.id;
          for (var j = 0; j < navLinkItems.length; j++) {
            var isActive = navLinkItems[j].getAttribute("href") === "#" + id;
            if (isActive) {
              navLinkItems[j].style.color = "var(--text-heading)";
              navLinkItems[j].style.background = "rgba(255,255,255,0.06)";
            } else {
              navLinkItems[j].style.color = "";
              navLinkItems[j].style.background = "";
            }
          }
        }
      }
    },
    { rootMargin: "-40% 0px -55% 0px" },
  );

  for (var sec = 0; sec < sections.length; sec++) {
    activeObs.observe(sections[sec]);
  }
});
