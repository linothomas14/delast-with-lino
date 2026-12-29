const guestName = new URLSearchParams(window.location.search).get('to')?.trim();

if (guestName) {
  document.querySelector('#guest-name').textContent = guestName;
}

const invitationPanel = document.querySelector('.invitation-panel');
const detailSection = document.querySelector('#detail-acara');
const arrumSection = document.querySelector('.arrum-page');
const openInvitationLink = document.querySelector('.cover__button');
const backgroundMusic = document.querySelector('#background-music');
const desktopLayout = window.matchMedia('(min-width: 1024px)');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const namesMeasure = document.querySelector('.details__names-measure');
const typedNames = document.querySelector('.details__names-typed');
const introductionSection = document.querySelector('#perkenalan');
const introductionFadeTargets = introductionSection.querySelectorAll(
  '.introduction-page__heading, .introduction-profile__photo, .introduction-profile__name, .introduction-profile__full-name, .introduction-profile__parents, .introduction-profile__instagram',
);
const countdownEl = document.querySelector('#countdown');
const countdownMessageEl = document.querySelector('#countdown-message');
const countdownDaysEl = document.querySelector('#countdown-days');
const countdownHoursEl = document.querySelector('#countdown-hours');
const countdownMinutesEl = document.querySelector('#countdown-minutes');
const countdownSecondsEl = document.querySelector('#countdown-seconds');
const fullNames = namesMeasure.textContent;
const nameCharacters = Array.from(fullNames);
const weddingDate = new Date('2027-01-30T00:00:00+07:00').getTime();

typedNames.textContent = '';

document.documentElement.classList.add('invitation-locked');

const updateCountdown = () => {
  const distance = weddingDate - Date.now();

  if (distance <= 0) {
    countdownEl.hidden = true;
    countdownMessageEl.hidden = false;
    return;
  }

  const days = Math.floor(distance / 86400000);
  const hours = Math.floor((distance % 86400000) / 3600000);
  const minutes = Math.floor((distance % 3600000) / 60000);
  const seconds = Math.floor((distance % 60000) / 1000);

  countdownDaysEl.textContent = String(days);
  countdownHoursEl.textContent = String(hours);
  countdownMinutesEl.textContent = String(minutes);
  countdownSecondsEl.textContent = String(seconds);
};

updateCountdown();
window.setInterval(updateCountdown, 1000);

let namesTypingTimer = 0;
let namesTypingStarted = false;

const finishTypingNames = () => {
  window.clearTimeout(namesTypingTimer);
  namesTypingTimer = 0;
  typedNames.classList.remove('is-typing');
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
  typedNames.classList.add('is-typing');

  const typeNextCharacter = () => {
    typedNames.textContent = nameCharacters.slice(0, index + 1).join('');
    index += 1;

    if (index < nameCharacters.length) {
      namesTypingTimer = window.setTimeout(typeNextCharacter, 50);
    } else {
      namesTypingTimer = 0;
      typedNames.classList.remove('is-typing');
    }
  };

  namesTypingTimer = window.setTimeout(typeNextCharacter, 450);
};

const revealDetails = () => {
  detailSection.classList.remove('details--pending');
  detailSection.classList.add('details--visible');
  startTypingNames();
};

const resetDetails = () => {
  detailSection.classList.remove('details--visible');
  detailSection.classList.add('details--pending');

  window.clearTimeout(namesTypingTimer);
  namesTypingTimer = 0;
  typedNames.classList.remove('is-typing');

  if (reducedMotion.matches) {
    namesTypingStarted = true;
    typedNames.textContent = fullNames;
  } else {
    namesTypingStarted = false;
    typedNames.textContent = '';
  }
};

let introductionObserver;

const revealIntroduction = () => {
  introductionFadeTargets.forEach((target) => {
    target.classList.add('is-visible');
  });
  introductionObserver?.disconnect();
};

const completeTypingForReducedMotion = (event) => {
  if (event.matches) {
    namesTypingStarted = true;
    finishTypingNames();
    revealIntroduction();
  }
};

if (typeof reducedMotion.addEventListener === 'function') {
  reducedMotion.addEventListener('change', completeTypingForReducedMotion);
} else {
  reducedMotion.addListener(completeTypingForReducedMotion);
}

if (reducedMotion.matches || !('IntersectionObserver' in window)) {
  revealDetails();
} else {
  detailSection.classList.add('details--pending');

  const detailsObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (
          detailSection.classList.contains('details--visible') &&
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
  arrumSection.classList.remove('arrum-page--pending');
  arrumSection.classList.add('arrum-page--visible');
};

if (reducedMotion.matches || !('IntersectionObserver' in window)) {
  revealArrumPage();
} else {
  arrumSection.classList.add('arrum-page--pending');

  const arrumObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (
          arrumSection.classList.contains('arrum-page--visible') &&
          entry.intersectionRatio < 0.3
        ) {
          arrumSection.classList.remove('arrum-page--visible');
          arrumSection.classList.add('arrum-page--pending');
        } else if (entry.isIntersecting && entry.intersectionRatio >= 0.2) {
          revealArrumPage();
        }
      });
    },
    { threshold: [0.2, 0.3] },
  );

  arrumObserver.observe(arrumSection);
}

if (reducedMotion.matches || !('IntersectionObserver' in window)) {
  revealIntroduction();
} else {
  introductionFadeTargets.forEach((target) => {
    target.classList.add('introduction-page__fade');
  });

  introductionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
        } else {
          entry.target.classList.remove('is-visible');
        }
      });
    },
    {
      root: desktopLayout.matches ? invitationPanel : null,
      rootMargin: '0px 0px -12% 0px',
      threshold: 0.15,
    },
  );

  introductionFadeTargets.forEach((target) => {
    introductionObserver.observe(target);
  });
}

const scrollToDetails = () => {
  const scrollContainer = desktopLayout.matches
    ? invitationPanel
    : (document.scrollingElement ?? document.documentElement);
  scrollContainer.classList.add('manual-scroll');
  const startPosition = scrollContainer.scrollTop;
  const targetPosition = desktopLayout.matches
    ? detailSection.getBoundingClientRect().top -
      invitationPanel.getBoundingClientRect().top +
      startPosition
    : detailSection.getBoundingClientRect().top + startPosition;

  if (reducedMotion.matches) {
    scrollContainer.scrollTop = targetPosition;
    scrollContainer.classList.remove('manual-scroll');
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
      scrollContainer.classList.remove('manual-scroll');
    }
  };

  window.requestAnimationFrame(animateScroll);
};

openInvitationLink.addEventListener('click', (event) => {
  event.preventDefault();
  document.documentElement.classList.remove('invitation-locked');

  backgroundMusic.play().catch((error) => {
    console.error('Musik latar tidak dapat diputar.', error);
  });

  scrollToDetails();
});
