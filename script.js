const guestName = new URLSearchParams(window.location.search).get("to")?.trim();

if (guestName) {
  document.querySelector("#guest-name").textContent = guestName;
}

const invitationPanel = document.querySelector(".invitation-panel");
const detailSection = document.querySelector("#detail-acara");
const arrumSection = document.querySelector(".arrum-page");
const openInvitationLink = document.querySelector(".cover__button");
const backgroundMusic = document.querySelector("#background-music");
const desktopLayout = window.matchMedia("(min-width: 1024px)");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const ornamentLayers = document.querySelectorAll(".details__ornament-layer");
const namesMeasure = document.querySelector(".details__names-measure");
const typedNames = document.querySelector(".details__names-typed");
const fullNames = namesMeasure.textContent;
const nameCharacters = Array.from(fullNames);

typedNames.textContent = "";

document.documentElement.classList.add("invitation-locked");

let parallaxFrame = 0;
let namesTypingTimer = 0;
let namesTypingStarted = false;

const finishTypingNames = () => {
  window.clearTimeout(namesTypingTimer);
  namesTypingTimer = 0;
  typedNames.classList.remove("is-typing");
  typedNames.textContent = fullNames;
};

const startTypingNames = () => {
  if (namesTypingStarted) {
    return;
  }

  namesTypingStarted = true;

  if (reducedMotion.matches) {
    finishTypingNames();
    return;
  }

  let index = 0;
  typedNames.classList.add("is-typing");

  const typeNextCharacter = () => {
    typedNames.textContent = nameCharacters.slice(0, index + 1).join("");
    index += 1;

    if (index < nameCharacters.length) {
      namesTypingTimer = window.setTimeout(typeNextCharacter, 45);
    } else {
      namesTypingTimer = 0;
      typedNames.classList.remove("is-typing");
    }
  };

  namesTypingTimer = window.setTimeout(typeNextCharacter, 450);
};

const updateFloralParallax = () => {
  if (
    reducedMotion.matches ||
    !detailSection.classList.contains("details--visible") ||
    parallaxFrame
  ) {
    return;
  }

  parallaxFrame = window.requestAnimationFrame(() => {
    parallaxFrame = 0;

    const viewportHeight = desktopLayout.matches
      ? invitationPanel.clientHeight
      : window.innerHeight;
    const sectionRect = detailSection.getBoundingClientRect();
    const distanceFromCenter =
      sectionRect.top + sectionRect.height / 2 - viewportHeight / 2;
    const offset = Math.max(-8, Math.min(8, distanceFromCenter * -0.015));

    ornamentLayers.forEach((layer) => {
      const direction = layer.classList.contains("details__ornament-layer--bottom")
        ? -1
        : 1;

      layer.style.setProperty("--parallax-y", `${offset * direction}px`);
    });
  });
};

const revealDetails = () => {
  detailSection.classList.remove("details--pending");
  detailSection.classList.add("details--visible");
  startTypingNames();
  updateFloralParallax();
};

const resetDetails = () => {
  detailSection.classList.remove("details--visible");
  detailSection.classList.add("details--pending");

  window.clearTimeout(namesTypingTimer);
  namesTypingTimer = 0;
  typedNames.classList.remove("is-typing");

  if (reducedMotion.matches) {
    namesTypingStarted = true;
    typedNames.textContent = fullNames;
  } else {
    namesTypingStarted = false;
    typedNames.textContent = "";
  }

  if (parallaxFrame) {
    window.cancelAnimationFrame(parallaxFrame);
    parallaxFrame = 0;
  }

  ornamentLayers.forEach((layer) => layer.style.removeProperty("--parallax-y"));
};

const completeTypingForReducedMotion = (event) => {
  if (event.matches) {
    namesTypingStarted = true;
    finishTypingNames();
  }
};

if (typeof reducedMotion.addEventListener === "function") {
  reducedMotion.addEventListener("change", completeTypingForReducedMotion);
} else {
  reducedMotion.addListener(completeTypingForReducedMotion);
}

if (reducedMotion.matches || !("IntersectionObserver" in window)) {
  revealDetails();
} else {
  detailSection.classList.add("details--pending");

  const detailsObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (
          detailSection.classList.contains("details--visible") &&
          entry.intersectionRatio < 0.3
        ) {
          resetDetails();
        } else if (entry.isIntersecting && entry.intersectionRatio >= 0.2) {
          revealDetails();
        }
      });
    },
    { threshold: [0.2, 0.3] },
  );

  detailsObserver.observe(detailSection);
}

const revealArrumPage = () => {
  arrumSection.classList.remove("arrum-page--pending");
  arrumSection.classList.add("arrum-page--visible");
};

if (reducedMotion.matches || !("IntersectionObserver" in window)) {
  revealArrumPage();
} else {
  arrumSection.classList.add("arrum-page--pending");

  const arrumObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (
          arrumSection.classList.contains("arrum-page--visible") &&
          entry.intersectionRatio < 0.3
        ) {
          arrumSection.classList.remove("arrum-page--visible");
          arrumSection.classList.add("arrum-page--pending");
        } else if (entry.isIntersecting && entry.intersectionRatio >= 0.2) {
          revealArrumPage();
        }
      });
    },
    { threshold: [0.2, 0.3] },
  );

  arrumObserver.observe(arrumSection);
}

invitationPanel.addEventListener("scroll", updateFloralParallax, { passive: true });
window.addEventListener("scroll", updateFloralParallax, { passive: true });
window.addEventListener("resize", updateFloralParallax);

const scrollToDetails = () => {
  const scrollContainer = desktopLayout.matches
    ? invitationPanel
    : document.scrollingElement ?? document.documentElement;
  scrollContainer.classList.add("manual-scroll");
  const startPosition = scrollContainer.scrollTop;
  const targetPosition = desktopLayout.matches
    ? detailSection.getBoundingClientRect().top -
      invitationPanel.getBoundingClientRect().top +
      startPosition
    : detailSection.getBoundingClientRect().top + startPosition;

  if (reducedMotion.matches) {
    scrollContainer.scrollTop = targetPosition;
    scrollContainer.classList.remove("manual-scroll");
    return;
  }

  const duration = 1300;
  const startTime = performance.now();

  const animateScroll = (currentTime) => {
    const progress = Math.min((currentTime - startTime) / duration, 1);
    const easedProgress = 1 - (1 - progress) ** 3;

    scrollContainer.scrollTop =
      startPosition + (targetPosition - startPosition) * easedProgress;

    if (progress < 1) {
      window.requestAnimationFrame(animateScroll);
    } else {
      scrollContainer.classList.remove("manual-scroll");
    }
  };

  window.requestAnimationFrame(animateScroll);
};

openInvitationLink.addEventListener("click", (event) => {
  event.preventDefault();
  document.documentElement.classList.remove("invitation-locked");

  backgroundMusic.play().catch((error) => {
    console.error("Musik latar tidak dapat diputar.", error);
  });

  scrollToDetails();
});
