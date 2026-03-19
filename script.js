document.documentElement.classList.add("js");

const revealables = document.querySelectorAll("[data-reveal]");

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.14 },
  );

  revealables.forEach((element) => revealObserver.observe(element));
} else {
  revealables.forEach((element) => element.classList.add("is-visible"));
}

const scrim = document.getElementById("scrim");
const overlays = document.querySelectorAll(".floating-demo");
let activeOverlay = null;
let lastTrigger = null;

function showElement(element, className) {
  element.hidden = false;
  requestAnimationFrame(() => {
    element.classList.add(className);
  });
}

function hideElement(element, className, delay = 220) {
  element.classList.remove(className);
  window.setTimeout(() => {
    element.hidden = true;
  }, delay);
}

function openOverlay(id, trigger) {
  const overlay = document.getElementById(id);

  if (!overlay) {
    return;
  }

  if (activeOverlay && activeOverlay !== overlay) {
    activeOverlay.classList.remove("is-open");
    activeOverlay.hidden = true;
  }

  activeOverlay = overlay;
  lastTrigger = trigger ?? null;
  document.body.classList.add("no-scroll");
  showElement(scrim, "is-open");
  showElement(overlay, "is-open");

  const focusTarget = overlay.querySelector("input, button, select, [href], [tabindex]:not([tabindex='-1'])");
  focusTarget?.focus();
}

function closeOverlay() {
  if (!activeOverlay) {
    return;
  }

  hideElement(activeOverlay, "is-open");
  hideElement(scrim, "is-open");
  activeOverlay = null;
  document.body.classList.remove("no-scroll");
  lastTrigger?.focus();
}

document.querySelectorAll("[data-open]").forEach((button) => {
  button.addEventListener("click", () => {
    openOverlay(button.dataset.open, button);
  });
});

document.querySelectorAll("[data-close]").forEach((button) => {
  button.addEventListener("click", () => {
    closeOverlay();
  });
});

let activeFloatingPanel = null;

function closeFloatingPanel() {
  if (!activeFloatingPanel) {
    return;
  }

  activeFloatingPanel.panel.classList.remove("is-open");
  activeFloatingPanel.trigger.setAttribute("aria-expanded", "false");
  window.setTimeout(() => {
    activeFloatingPanel.panel.hidden = true;
  }, 180);
  activeFloatingPanel = null;
}

document.querySelectorAll("[data-float-toggle]").forEach((button) => {
  button.addEventListener("click", (event) => {
    event.stopPropagation();
    const panel = document.getElementById(button.dataset.floatToggle);
    const isSamePanel = activeFloatingPanel?.panel === panel;

    closeFloatingPanel();

    if (isSamePanel || !panel) {
      return;
    }

    panel.hidden = false;
    requestAnimationFrame(() => panel.classList.add("is-open"));
    button.setAttribute("aria-expanded", "true");
    activeFloatingPanel = { trigger: button, panel };
  });
});

document.querySelectorAll("[data-tabs]").forEach((tabsRoot) => {
  const buttons = tabsRoot.querySelectorAll("[data-tab]");
  const panels = tabsRoot.querySelectorAll("[data-tab-panel]");

  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      buttons.forEach((candidate) => {
        const isActive = candidate === button;
        candidate.classList.toggle("is-active", isActive);
        candidate.setAttribute("aria-selected", String(isActive));
      });

      panels.forEach((panel) => {
        const isActive = panel.dataset.tabPanel === button.dataset.tab;
        panel.classList.toggle("is-active", isActive);
        panel.hidden = !isActive;
      });
    });
  });
});

const stepTitles = [
  {
    title: "Choose a plan",
    copy: "The pattern itself communicates sequence and progress.",
  },
  {
    title: "Invite teammates",
    copy: "Each step owns a chunk of the overall task instead of all content at once.",
  },
  {
    title: "Review and launch",
    copy: "Steppers are best when users should feel they are moving toward completion.",
  },
];

document.querySelectorAll("[data-stepper]").forEach((stepper) => {
  const title = stepper.querySelector("[data-step-title]");
  const copy = stepper.querySelector("[data-step-copy]");
  const dots = stepper.querySelectorAll(".step-dot");
  const buttons = stepper.querySelectorAll("[data-step-direction]");
  let index = 0;

  const render = () => {
    title.textContent = stepTitles[index].title;
    copy.textContent = stepTitles[index].copy;

    dots.forEach((dot, dotIndex) => {
      dot.classList.toggle("is-active", dotIndex <= index);
    });

    buttons.forEach((button) => {
      const direction = Number(button.dataset.stepDirection);
      button.disabled = (direction < 0 && index === 0) || (direction > 0 && index === stepTitles.length - 1);
      button.style.opacity = button.disabled ? "0.5" : "1";
      button.style.cursor = button.disabled ? "default" : "pointer";
    });
  };

  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      const direction = Number(button.dataset.stepDirection);
      const nextIndex = index + direction;

      if (nextIndex < 0 || nextIndex >= stepTitles.length) {
        return;
      }

      index = nextIndex;
      render();
    });
  });

  render();
});

const toast = document.getElementById("toast-demo");
let toastTimer = null;

function showToast(message = "Changes saved.") {
  toast.textContent = message;
  toast.hidden = false;
  requestAnimationFrame(() => toast.classList.add("is-open"));
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    toast.classList.remove("is-open");
    window.setTimeout(() => {
      toast.hidden = true;
    }, 180);
  }, 2600);
}

document.querySelectorAll("[data-show-toast]").forEach((button) => {
  button.addEventListener("click", () => {
    showToast(button.dataset.toastMessage || "Changes saved.");
  });
});

const combobox = document.querySelector("[data-combobox]");
const comboboxInput = document.getElementById("combobox-input");
const comboboxResults = document.getElementById("combobox-results");
const comboOptions = ["Avery", "Camila", "Mina", "Rosa", "Arun", "Jonas", "Priya"];

function renderCombobox(filter = "") {
  if (!comboboxResults) {
    return;
  }

  const normalized = filter.trim().toLowerCase();
  const matches = comboOptions.filter((option) => option.toLowerCase().includes(normalized));
  const entries = matches.length ? matches : ["No match"];

  comboboxResults.innerHTML = "";

  entries.forEach((entry) => {
    const option = document.createElement("button");
    option.type = "button";
    option.className = "combo-option";
    option.textContent = entry;

    if (entry !== "No match") {
      option.addEventListener("click", () => {
        comboboxInput.value = entry;
        closeCombobox();
      });
    } else {
      option.disabled = true;
    }

    comboboxResults.append(option);
  });
}

function openCombobox() {
  if (!comboboxResults) {
    return;
  }

  renderCombobox(comboboxInput.value);
  comboboxResults.hidden = false;
}

function closeCombobox() {
  if (comboboxResults) {
    comboboxResults.hidden = true;
  }
}

if (comboboxInput) {
  closeCombobox();

  comboboxInput.addEventListener("focus", openCombobox);
  comboboxInput.addEventListener("input", openCombobox);
}

const paletteSearch = document.getElementById("palette-search");
const paletteResults = document.getElementById("palette-results");
const paletteRows = Array.from(paletteResults?.querySelectorAll(".palette-row") ?? []);

if (paletteSearch && paletteResults) {
  paletteSearch.addEventListener("input", () => {
    const query = paletteSearch.value.trim().toLowerCase();

    paletteRows.forEach((row) => {
      row.hidden = !row.textContent.toLowerCase().includes(query);
    });
  });
}

scrim.addEventListener("click", () => {
  closeOverlay();
  closeFloatingPanel();
  closeCombobox();
});

document.addEventListener("click", (event) => {
  if (
    activeFloatingPanel &&
    !activeFloatingPanel.panel.contains(event.target) &&
    !activeFloatingPanel.trigger.contains(event.target)
  ) {
    closeFloatingPanel();
  }

  if (combobox && !combobox.contains(event.target)) {
    closeCombobox();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeOverlay();
    closeFloatingPanel();
    closeCombobox();
  }

  if (
    event.key === "/" &&
    !event.metaKey &&
    !event.ctrlKey &&
    !event.altKey &&
    !["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName ?? "")
  ) {
    event.preventDefault();
    openOverlay("palette-demo");
  }
});

overlays.forEach((overlay) => {
  overlay.addEventListener("click", (event) => {
    event.stopPropagation();
  });
});
