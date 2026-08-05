/* ============================================================
   ALIVE PODCAST — CMS-CONTENT.JS
   Progressive enhancement: applies CMS-managed content from
   /content/*.json onto the existing markup. Every step is
   defensive — if a file is missing, malformed, or a selector
   is not found, the hard-coded HTML remains untouched and the
   site behaves exactly as before.

   This file deliberately does NOT touch:
   - the hero YouTube player / latest-episode loading
   - episode cards, search, filters, share buttons
   - navigation, animations, forms
   ============================================================ */

document.addEventListener("DOMContentLoaded", function () {
  function loadJSON(path, apply) {
    fetch(path, { cache: "no-cache" })
      .then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      })
      .then(function (data) {
        try {
          apply(data);
        } catch (e) {
          /* keep hard-coded fallback content */
        }
      })
      .catch(function () {
        /* file missing or offline — keep hard-coded content */
      });
  }

  function setText(selector, value) {
    if (!value) return;
    var el = document.querySelector(selector);
    if (el) el.textContent = value;
  }

  // ============================================================
  // HOME PAGE — hero text, stats, sponsor banner
  // ============================================================
  loadJSON("content/pages/home.json", function (data) {
    if (data.hero) {
      var headline = document.querySelector(".hero-headline");
      if (
        headline &&
        data.hero.headline_line1 &&
        data.hero.headline_accent &&
        data.hero.headline_line3
      ) {
        // Rebuild with the same structure/classes as the original markup
        headline.innerHTML = "";
        headline.appendChild(
          document.createTextNode(data.hero.headline_line1),
        );
        headline.appendChild(document.createElement("br"));
        var accent = document.createElement("span");
        accent.className = "hero-inspire";
        accent.textContent = data.hero.headline_accent;
        headline.appendChild(accent);
        headline.appendChild(document.createElement("br"));
        var line3 = document.createElement("span");
        line3.className = "hero-enterprise";
        line3.textContent = data.hero.headline_line3;
        headline.appendChild(line3);
      }
      var host = document.querySelector(".hero-host strong");
      if (host && data.hero.host_name) host.textContent = data.hero.host_name;
      setText(".hero-description", data.hero.description);
    }

    if (data.stats) {
      setText(".stats-label", data.stats.label);
      if (data.stats.items && data.stats.items.length) {
        var statCards = document.querySelectorAll(".stats-grid .stat-card");
        for (var i = 0; i < statCards.length; i++) {
          var item = data.stats.items[i];
          if (!item) continue;
          var num = statCards[i].querySelector(".stat-number");
          if (num && typeof item.value === "number") {
            // script.js reads data-target when the counter animates and
            // derives the suffix from the text — safe in either order.
            num.setAttribute("data-target", String(item.value));
            num.textContent = item.value + (item.suffix || "");
          }
          var desc = statCards[i].querySelector(".stat-desc");
          if (desc && item.desc) desc.textContent = item.desc;
        }
      }
    }

    if (data.sponsor_banner) {
      setText(".sponsor-banner-tag", data.sponsor_banner.tag);
      setText(".sponsor-banner-text h3", data.sponsor_banner.heading);
      setText(".sponsor-banner-text p", data.sponsor_banner.text);
    }
  });

  // ============================================================
  // ABOUT SECTION — mission, coverage list, numbers, host
  // ============================================================
  loadJSON("content/pages/about.json", function (data) {
    if (data.mission && data.mission.length) {
      var missionCard = document.querySelector(".about-card-featured");
      if (missionCard) {
        var oldParas = missionCard.querySelectorAll("p");
        for (var r = 0; r < oldParas.length; r++) {
          missionCard.removeChild(oldParas[r]);
        }
        for (var m = 0; m < data.mission.length; m++) {
          var p = document.createElement("p");
          p.textContent = data.mission[m];
          missionCard.appendChild(p);
        }
      }
    }

    if (data.cover_items && data.cover_items.length) {
      var coverList = document.querySelector(".about-list");
      if (coverList) {
        coverList.innerHTML = "";
        for (var c = 0; c < data.cover_items.length; c++) {
          var li = document.createElement("li");
          li.textContent = data.cover_items[c];
          coverList.appendChild(li);
        }
      }
    }

    if (data.numbers && data.numbers.length) {
      var miniStats = document.querySelectorAll(".about-stat-mini");
      for (var n = 0; n < miniStats.length; n++) {
        var entry = data.numbers[n];
        if (!entry) continue;
        var val = miniStats[n].querySelector(".about-stat-num");
        var lab = miniStats[n].querySelector(".about-stat-label");
        if (val && entry.value) val.textContent = entry.value;
        if (lab && entry.label) lab.textContent = entry.label;
      }
    }

    if (data.host) {
      var hostName = document.querySelector(".host-mini strong");
      var hostRole = document.querySelector(".host-mini strong + span");
      if (hostName && data.host.name) hostName.textContent = data.host.name;
      if (hostRole && data.host.role) hostRole.textContent = data.host.role;
    }
  });

  // ============================================================
  // SPONSORS SECTION — ad placement tiers (text only; card
  // structure, animations, and Inquire buttons stay untouched)
  // ============================================================
  loadJSON("content/pages/sponsors.json", function (data) {
    if (!data.tiers || !data.tiers.length) return;
    var tierCards = document.querySelectorAll(".tiers-grid .tier-card");
    for (var i = 0; i < tierCards.length; i++) {
      var tier = data.tiers[i];
      if (!tier) continue;
      var badge = tierCards[i].querySelector(".tier-badge");
      if (badge && tier.badge) badge.textContent = tier.badge;
      var name = tierCards[i].querySelector(".tier-name");
      if (name && tier.name) name.textContent = tier.name;
      var desc = tierCards[i].querySelector(".tier-desc");
      if (desc && tier.description) desc.textContent = tier.description;
      var featureList = tierCards[i].querySelector(".tier-features");
      if (featureList && tier.features && tier.features.length) {
        featureList.innerHTML = "";
        for (var f = 0; f < tier.features.length; f++) {
          var li = document.createElement("li");
          li.textContent = tier.features[f];
          featureList.appendChild(li);
        }
      }
    }
  });

  // ============================================================
  // CONTACT & SOCIAL — footer links + contact email
  // (The YouTube channel used for episode loading in script.js
  // is NOT changed here — only visible links.)
  // ============================================================
  loadJSON("content/settings/contact.json", function (data) {
    if (data.email) {
      var mailLinks = document.querySelectorAll('a[href^="mailto:"]');
      for (var m = 0; m < mailLinks.length; m++) {
        mailLinks[m].setAttribute("href", "mailto:" + data.email);
      }
    }

    // Footer "Connect" column — match links by their visible label
    var footerLinks = document.querySelectorAll(".footer-col a");
    var socialMap = {
      YouTube: data.youtube,
      Instagram: data.instagram,
      LinkedIn: data.linkedin,
      "X / Twitter": data.twitter,
    };
    for (var i = 0; i < footerLinks.length; i++) {
      var label = footerLinks[i].textContent.trim();
      if (socialMap[label]) {
        footerLinks[i].setAttribute("href", socialMap[label]);
      }
    }
  });
});
