const destinations = {
  staff: "staff-applications/",
  media: "media-applications/",
  vote: "voting/"
};

const dialog = document.querySelector(".link-dialog");
const closeButtons = dialog?.querySelectorAll(".dialog-close, .dialog-button") ?? [];

document.querySelectorAll("[data-destination]").forEach((card) => {
  const destination = destinations[card.dataset.destination];

  if (destination && destination !== "#") {
    card.href = destination;
    return;
  }

  card.addEventListener("click", (event) => {
    event.preventDefault();
    dialog?.showModal();
  });
});

closeButtons.forEach((button) => {
  button.addEventListener("click", () => dialog.close());
});

dialog?.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();
});

const copyButton = document.querySelector(".copy-ip");
copyButton?.addEventListener("click", async () => {
  const serverIp = copyButton.dataset.serverIp;
  const label = copyButton.querySelector(".copy-label");

  try {
    await navigator.clipboard.writeText(serverIp);
    label.textContent = "COPIED TO CLIPBOARD";
  } catch {
    label.textContent = serverIp;
  }

  window.setTimeout(() => {
    label.textContent = serverIp.toUpperCase();
  }, 1800);
});

const year = document.querySelector("#year");
if (year) year.textContent = new Date().getFullYear();

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const sceneImage = document.querySelector(".scene-image");
const particleField = document.querySelector(".particles");
const modeIcons = document.querySelectorAll(".mode-icon");
const intro = document.querySelector(".intro");
let modeMessageTimer;

function hasPlayedPageTransition() {
  try {
    return sessionStorage.getItem("loomwood-transition-played") === "true";
  } catch {
    return false;
  }
}

function markPageTransitionPlayed() {
  try {
    sessionStorage.setItem("loomwood-transition-played", "true");
  } catch {
    // The transition can still play if storage is unavailable.
  }
}

function runPageTransition() {
  if (reducedMotion.matches || hasPlayedPageTransition()) return;

  const transition = document.createElement("div");
  const title = document.createElement("span");

  transition.className = "page-transition";
  transition.setAttribute("aria-hidden", "true");
  title.className = "page-transition__title";
  title.textContent = "LOOMWOOD";
  transition.appendChild(title);

  document.body.classList.add("page-is-entering");
  document.body.prepend(transition);
  markPageTransitionPlayed();

  transition.addEventListener("animationend", (event) => {
    if (event.animationName !== "transition-fade") return;
    transition.remove();
    document.body.classList.remove("page-is-entering");
  }, { once: true });

  window.setTimeout(() => {
    transition.remove();
    document.body.classList.remove("page-is-entering");
  }, 1800);
}

function restoreIntroMessage() {
  if (!intro) return;
  intro.textContent = intro.dataset.defaultText;
  intro.classList.remove("is-mode-message");
}

function createPortalSparks(source, color) {
  if (reducedMotion.matches) return;

  const rect = source.getBoundingClientRect();
  const originX = rect.left + rect.width / 2;
  const originY = rect.top + rect.height / 2;

  for (let index = 0; index < 14; index += 1) {
    const spark = document.createElement("span");
    const angle = (Math.PI * 2 * index) / 14 + Math.random() * 0.38;
    const distance = 36 + Math.random() * 54;

    spark.className = "portal-spark";
    spark.style.setProperty("--spark-x", `${originX}px`);
    spark.style.setProperty("--spark-y", `${originY}px`);
    spark.style.setProperty("--spark-dx", `${Math.cos(angle) * distance}px`);
    spark.style.setProperty("--spark-dy", `${Math.sin(angle) * distance}px`);
    spark.style.setProperty("--spark-size", `${3 + Math.random() * 5}px`);
    spark.style.setProperty("--spark-color", color);
    document.body.appendChild(spark);

    spark.addEventListener("animationend", () => spark.remove(), { once: true });
  }
}

modeIcons.forEach((icon) => {
  icon.addEventListener("click", () => {
    const glow = getComputedStyle(icon).getPropertyValue("--glow").trim() || "#ffe1a0";

    modeIcons.forEach((modeIcon) => modeIcon.classList.remove("is-active"));
    icon.classList.add("is-active");
    window.setTimeout(() => icon.classList.remove("is-active"), 700);

    if (intro) {
      window.clearTimeout(modeMessageTimer);
      intro.textContent = icon.dataset.modeMessage;
      intro.classList.add("is-mode-message");
      modeMessageTimer = window.setTimeout(restoreIntroMessage, 3200);
    }

    createPortalSparks(icon, glow);
  });
});

function createParticles() {
  if (reducedMotion.matches || !particleField) return;

  const fragment = document.createDocumentFragment();

  for (let index = 0; index < 28; index += 1) {
    const particle = document.createElement("span");
    const size = 2 + Math.random() * 4;

    particle.className = "particle";
    particle.style.setProperty("--x", `${Math.random() * 100}%`);
    particle.style.setProperty("--size", `${size}px`);
    particle.style.setProperty("--duration", `${12 + Math.random() * 15}s`);
    particle.style.setProperty("--delay", `${Math.random() * -24}s`);
    particle.style.setProperty("--drift", `${-80 + Math.random() * 160}px`);
    particle.style.setProperty("--opacity", `${0.25 + Math.random() * 0.55}`);
    fragment.appendChild(particle);
  }

  particleField.appendChild(fragment);
}

let scrollFrame;

function updateScene() {
  if (!sceneImage) return;
  scrollFrame = undefined;
  const scrollProgress = Math.min(window.scrollY / Math.max(window.innerHeight, 1), 1.5);
  const blur = Math.min(scrollProgress * 2.4, 3.5);
  const shift = Math.min(window.scrollY * -0.035, 0);

  sceneImage.style.setProperty("--scene-blur", `${blur.toFixed(2)}px`);
  sceneImage.style.setProperty("--scene-shift", `${shift.toFixed(2)}px`);
}

window.addEventListener("scroll", () => {
  if (reducedMotion.matches || scrollFrame) return;
  scrollFrame = window.requestAnimationFrame(updateScene);
}, { passive: true });

runPageTransition();
createParticles();
