const guestName = new URLSearchParams(window.location.search).get("to")?.trim();

if (guestName) {
  document.querySelector("#guest-name").textContent = guestName;
}

const invitationPanel = document.querySelector(".invitation-panel");
const detailSection = document.querySelector("#detail-acara");
const openInvitationLink = document.querySelector(".cover__button");
const desktopLayout = window.matchMedia("(min-width: 1024px)");

openInvitationLink.addEventListener("click", (event) => {
  if (!desktopLayout.matches) {
    return;
  }

  event.preventDefault();

  const top =
    detailSection.getBoundingClientRect().top -
    invitationPanel.getBoundingClientRect().top +
    invitationPanel.scrollTop;
  const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ? "auto"
    : "smooth";

  invitationPanel.scrollTo({ top, behavior });
});
