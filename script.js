
(function () {
  "use strict";

  var root = document.documentElement;

 
  var year = document.getElementById("year");
  if (year) {
    var currentYear = new Date().getFullYear();
    year.textContent = currentYear;
    year.setAttribute("datetime", String(currentYear));
  }


  var page = location.pathname.split("/").pop() || "index.html";

  document
    .querySelectorAll(".site-header .primary-navigation a")
    .forEach(function (link) {
      if (link.getAttribute("href") === page) {
        link.setAttribute("aria-current", "page");
      } else {
        link.removeAttribute("aria-current");
      }
    });

  
  var THEME_KEY = "theme";
  var themeToggle = document.querySelector(".theme-toggle");
  var themeMeta = document.getElementById("meta-theme-color");
  var systemDark = window.matchMedia("(prefers-color-scheme: dark)");
  var THEME_COLORS = { light: "#f6f7fd", dark: "#0b0e1d" };

  function readStoredTheme() {
    try {
      var saved = localStorage.getItem(THEME_KEY);
      return saved === "light" || saved === "dark" ? saved : null;
    } catch (e) {
    }
  }

  function storeTheme(theme) {
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch (e) {
      
    }
  }

  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);

    if (themeMeta) {
      themeMeta.setAttribute("content", THEME_COLORS[theme]);
    }

    if (themeToggle) {
      var next = theme === "dark" ? "light" : "dark";
      themeToggle.setAttribute("aria-label", "Switch to " + next + " theme");
      themeToggle.setAttribute("title", "Switch to " + next + " theme");
    }
  }

  applyTheme(
    root.getAttribute("data-theme") ||
      readStoredTheme() ||
      (systemDark.matches ? "dark" : "light")
  );

  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";

      
      root.classList.add("theme-transition");
      window.setTimeout(function () {
        root.classList.remove("theme-transition");
      }, 400);

      applyTheme(next);
      storeTheme(next);
    });
  }

  
  function onSystemChange(event) {
    if (!readStoredTheme()) {
      applyTheme(event.matches ? "dark" : "light");
    }
  }

  if (systemDark.addEventListener) {
    systemDark.addEventListener("change", onSystemChange);
  } else if (systemDark.addListener) {
    systemDark.addListener(onSystemChange); // older Safari
  }


  var header = document.querySelector(".site-header");

  function updateHeader() {
    if (header) {
      header.classList.toggle("is-scrolled", window.scrollY > 8);
    }
  }

  window.addEventListener("scroll", updateHeader, { passive: true });
  updateHeader();


  var revealItems = document.querySelectorAll(".reveal");

  if (revealItems.length) {
    if ("IntersectionObserver" in window) {
      var observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
      );

      revealItems.forEach(function (item) {
        
        var siblings = Array.prototype.filter.call(
          item.parentElement.children,
          function (el) {
            return el.classList.contains("reveal");
          }
        );
        var index = siblings.indexOf(item);
        item.style.setProperty("--delay", Math.min(index, 5) * 70 + "ms");
        observer.observe(item);
      });
    } else {
      revealItems.forEach(function (item) {
        item.classList.add("is-visible");
      });
    }
  }

  
  var toggle = document.querySelector(".nav-toggle");
  var panel = document.getElementById("header-panel");

  if (toggle && panel) {
    var desktop = window.matchMedia("(min-width: 1024px)");

    function setMenu(open) {
      toggle.setAttribute("aria-expanded", String(open));
      panel.classList.toggle("is-open", open);
    }

    toggle.addEventListener("click", function () {
      setMenu(toggle.getAttribute("aria-expanded") !== "true");
    });

    
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
        setMenu(false);
        toggle.focus();
      }
    });

 
    panel.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        setMenu(false);
      });
    });

    document.addEventListener("click", function (event) {
      if (
        toggle.getAttribute("aria-expanded") === "true" &&
        header &&
        !header.contains(event.target)
      ) {
        setMenu(false);
      }
    });

    
    function onBreakpoint(event) {
      if (event.matches) {
        setMenu(false);
      }
    }

    if (desktop.addEventListener) {
      desktop.addEventListener("change", onBreakpoint);
    } else if (desktop.addListener) {
      desktop.addListener(onBreakpoint);
    }
  }


  var form = document.getElementById("contact-form");

  if (form) {
    var status = document.getElementById("form-status");

    var rules = {
      name: function (value) {
        return value.trim().length < 2
          ? "Please enter your name (at least 2 characters)."
          : "";
      },

      email: function (value) {
        if (!value.trim()) {
          return "Please enter your email address.";
        }

        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
          ? ""
          : "Please enter a valid email address.";
      },

      message: function (value) {
        return value.trim().length < 10
          ? "Please write a message of at least 10 characters."
          : "";
      },
    };

    function check(field) {
      var error = document.getElementById(field.id + "-error");
      var rule = rules[field.id];

      if (!rule) return true;

      var message = rule(field.value);

      field.setAttribute("aria-invalid", message ? "true" : "false");

      if (error) {
        error.textContent = message;
        error.hidden = !message;
      }

      return !message;
    }

    var fields = Array.from(form.querySelectorAll("input, textarea"));

    fields.forEach(function (field) {
      field.addEventListener("blur", function () {
        check(field);
      });

      field.addEventListener("input", function () {
        if (field.getAttribute("aria-invalid") === "true") {
          check(field);
        }

        if (status) {
          status.textContent = "";
          status.className = "form-status";
        }
      });
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      var firstInvalid = null;

      fields.forEach(function (field) {
        if (!check(field) && !firstInvalid) {
          firstInvalid = field;
        }
      });

      if (status) {
        status.className = "form-status";
        status.textContent = "";
      }

      if (firstInvalid) {
        if (status) {
          status.textContent = "Please fix the errors above and try again.";
          status.classList.add("is-error");
        }

        firstInvalid.focus();
        return;
      }

      if (status) {
        status.textContent =
          "Your details are valid! This is a demo form. No message has been sent.";
        status.classList.add("is-success");
      }

      form.reset();

      fields.forEach(function (field) {
        field.removeAttribute("aria-invalid");
      });

      form.querySelectorAll(".error-message").forEach(function (error) {
        error.textContent = "";
        error.hidden = true;
      });
    });
  }
})();
