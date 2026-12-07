(function () {
  var header = document.querySelector(".site-header");
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.querySelector("#site-nav");
  var year = document.querySelector("[data-year]");
  var label = toggle ? toggle.querySelector(".sr-only") : null;
  var secretButton = document.querySelector(".secret-nav-button");
  var secretContent = document.querySelector("#secret-content");
  var secretClicks = 0;

  if (secretContent) {
    if (sessionStorage.getItem("secret-page-unlocked") === "true") {
      sessionStorage.removeItem("secret-page-unlocked");
      secretContent.hidden = false;
    } else {
      window.location.replace("index.html");
    }
  }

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
        lightboxImage.alt = "";
      }
    });
  }

  function onScroll() {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 8);
  }

  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
})();
