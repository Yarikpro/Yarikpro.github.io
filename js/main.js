(function () {
  var secretContent = document.querySelector("#secret-content");
  var secretClicks = 0;

  if (secretContent) {
    if (sessionStorage.getItem("secret-page-unlocked") === "true") {
      sessionStorage.removeItem("secret-page-unlocked");
      secretContent.hidden = false;
      injectSecretChrome();
    } else {
      window.location.replace("index.html");
      return;
    }
  }

  var header = document.querySelector(".site-header");
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.querySelector("#site-nav");
  var year = document.querySelector("[data-year]");
  var label = toggle ? toggle.querySelector(".sr-only") : null;
  var secretButton = document.querySelector(".secret-nav-button");

  configureFooterContacts();

  if (year) {
    year.textContent = String(new Date().getFullYear());
  }

  var current = (location.pathname.split("/").pop() || "index.html").toLowerCase();
  var links = document.querySelectorAll(".site-nav a");

  links.forEach(function (link) {
    var href = (link.getAttribute("href") || "").toLowerCase();
    var isCurrent = href === current || ((current === "" || current === "/") && href === "index.html");
    if (isCurrent) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });

  function setOpen(open) {
    if (!nav || !toggle) return;
    nav.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    document.body.classList.toggle("nav-open", open);
    if (label) label.textContent = open ? "Close menu" : "Open menu";
  }

  if (toggle) {
    toggle.addEventListener("click", function () {
      setOpen(toggle.getAttribute("aria-expanded") !== "true");
    });
  }

  links.forEach(function (link) {
    link.addEventListener("click", function () {
      setOpen(false);
    });
  });

  if (secretButton) {
    secretButton.addEventListener("click", function () {
      secretClicks += 1;
      if (secretClicks === 3) {
        sessionStorage.setItem("secret-page-unlocked", "true");
        window.location.href = "secret.html";
      }
    });

    document.addEventListener("click", function (event) {
      if (!secretButton.contains(event.target)) secretClicks = 0;
    });
  }

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      setOpen(false);
      if (photoLightbox && photoLightbox.open) photoLightbox.close();
    }
  });

  window.addEventListener("resize", function () {
    if (window.innerWidth > 767) setOpen(false);
  });

  var photoLightbox = document.querySelector("#photo-lightbox");
  if (photoLightbox) {
    var lightboxImage = photoLightbox.querySelector(".photo-lightbox-image");
    var lightboxClose = photoLightbox.querySelector(".lightbox-close");
    var photoButtons = document.querySelectorAll("[data-lightbox]");

    photoButtons.forEach(function (button) {
      button.addEventListener("click", function () {
        var thumbnail = button.querySelector("img");
        if (!thumbnail || !lightboxImage) return;
        lightboxImage.src = thumbnail.currentSrc || thumbnail.src;
        lightboxImage.alt = thumbnail.alt;
        photoLightbox.showModal();
      });
    });

    if (lightboxClose) {
      lightboxClose.addEventListener("click", function () {
        photoLightbox.close();
      });
    }

    photoLightbox.addEventListener("click", function (event) {
      if (event.target === photoLightbox) photoLightbox.close();
    });

    photoLightbox.addEventListener("close", function () {
      if (lightboxImage) {
        lightboxImage.removeAttribute("src");
        lightboxImage.alt = "Expanded project photo preview";
      }
    });
  }

  function injectSecretChrome() {
    var skip = document.createElement("a");
    skip.className = "skip";
    skip.href = "#secret-content";
    skip.textContent = "Skip to content";

    var secretHeader = document.createElement("header");
    secretHeader.className = "site-header";
    secretHeader.innerHTML = '<div class="wrap header-bar">' +
      '<a class="brand" href="index.html"><img src="images/yarik.webp" alt="Yariktf2 logo" width="40" height="30"><span>Yariktf2</span></a>' +
      '<button class="nav-toggle" type="button" aria-expanded="false" aria-controls="site-nav"><span class="nav-toggle-bars" aria-hidden="true"></span><span class="sr-only">Open menu</span></button>' +
      '<nav id="site-nav" class="site-nav" aria-label="Primary"><ul>' +
      '<li><a href="index.html">Home</a></li><li><a href="about.html">About</a></li>' +
      '<li><a href="projects.html">Projects</a></li><li><a href="game.html">Play</a></li>' +
      '<li><button class="secret-nav-button" type="button" aria-label="Secret button">:3</button></li>' +
      '</ul></nav></div>';

    var secretFooter = document.createElement("footer");
    secretFooter.className = "site-footer";
    secretFooter.innerHTML = '<div class="wrap footer-bar"><div>' +
      '<p class="footer-name">Yaroslav Medvediev</p>' +
      '<p class="footer-note">Computer Science · Ada University · International student</p></div>' +
      '<p class="footer-copy">© <time datetime="2026-12-07">07.12.2026</time></p>' +
      '<a class="github-link" href="https://github.com/Yarikpro/Yarikpro.github.io" aria-label="GitHub" target="_blank" rel="noopener">' +
      '<svg viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8z"/></svg>' +
      '</a></div>';

    document.body.insertBefore(skip, secretContent);
    document.body.insertBefore(secretHeader, secretContent);
    document.body.appendChild(secretFooter);
  }

  function configureFooterContacts() {
    document.querySelectorAll(".footer-bar").forEach(function (footerBar) {
      if (footerBar.querySelector(".footer-contacts")) return;
      var github = footerBar.querySelector(".github-link");
      if (!github) return;

      var contacts = document.createElement("nav");
      contacts.className = "footer-contacts";
      contacts.setAttribute("aria-label", "Contact links");
      footerBar.insertBefore(contacts, github);

      github.classList.add("contact-link");
      github.target = "_blank";
      github.rel = "noopener";
      github.setAttribute("aria-label", "GitHub");
      var githubLabel = document.createElement("span");
      githubLabel.textContent = "GitHub";
      github.appendChild(githubLabel);
      contacts.appendChild(github);

      contacts.appendChild(createContactLink("YouTube", "https://www.youtube.com/@yariktf", "youtube"));
      contacts.appendChild(createContactLink("Steam", "https://steamcommunity.com/id/yariktf2/", "steam"));
      contacts.appendChild(createContactLink("Email", "mailto:" + buildEmailAddress(), "email"));
    });
  }

  function createContactLink(labelText, href, iconName) {
    var iconContent = {
      youtube: '<path fill="currentColor" d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31.7 31.7 0 0 0 0 12a31.7 31.7 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31.7 31.7 0 0 0 24 12a31.7 31.7 0 0 0-.5-5.8ZM9.6 15.6V8.4L15.8 12Z"/>',
      steam: '<circle cx="16.5" cy="7.5" r="4.5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="7.5" cy="17" r="3.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="m10.5 15.5 4-5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="16.5" cy="7.5" r="1.5" fill="currentColor"/>',
      email: '<rect x="2" y="4" width="20" height="16" rx="1" fill="none" stroke="currentColor" stroke-width="2"/><path d="m3 6 9 7 9-7" fill="none" stroke="currentColor" stroke-width="2"/>'
    };
    var link = document.createElement("a");
    var icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    var label = document.createElement("span");
    link.className = "contact-link";
    link.href = href;
    link.target = "_blank";
    link.rel = "noopener";
    link.setAttribute("aria-label", labelText);
    icon.setAttribute("viewBox", "0 0 24 24");
    icon.setAttribute("aria-hidden", "true");
    icon.innerHTML = iconContent[iconName];
    label.textContent = labelText;
    link.append(icon, label);
    return link;
  }

  function buildEmailAddress() {
    return ["medvedev", "141007"].join("") + "@" + ["gmail", "com"].join(".");
  }

  function onScroll() {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 8);
  }

  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
})();
