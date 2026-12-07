(function () {
  var header = document.querySelector(".site-header");
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.querySelector("#site-nav");
  var year = document.querySelector("[data-year]");
  var label = toggle ? toggle.querySelector(".sr-only") : null;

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

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") setOpen(false);
  });

  window.addEventListener("resize", function () {
    if (window.innerWidth > 720) setOpen(false);
  });

  function onScroll() {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 8);
  }

  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
})();
