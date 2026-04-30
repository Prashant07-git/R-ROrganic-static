const navToggle = document.querySelector(".nav-toggle");
const nav = document.querySelector(".site-nav");
const modal = document.querySelector("#videoModal");
const modalVideo = document.querySelector("#modalVideo");
const miniVideo = document.querySelector("#miniVideo");
const expandVideo = document.querySelector("#expandVideo");
const contactForm = document.querySelector("#contactForm");
const formStatus = document.querySelector("#formStatus");

navToggle?.addEventListener("click", () => {
  const isOpen = nav.classList.toggle("is-open");
  navToggle.setAttribute("aria-expanded", String(isOpen));
});

nav?.addEventListener("click", (event) => {
  if (event.target.matches("a")) {
    nav.classList.remove("is-open");
    navToggle?.setAttribute("aria-expanded", "false");
  }
});

function openVideo(src) {
  modalVideo.src = src;
  modal.classList.add("is-open");
  modal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function closeVideo() {
  modal.classList.remove("is-open");
  modal.setAttribute("aria-hidden", "true");
  modalVideo.src = "";
  document.body.style.overflow = "";
}

document.querySelectorAll("[data-video]").forEach((button) => {
  button.addEventListener("click", () => openVideo(button.dataset.video));
});

expandVideo?.addEventListener("click", () => {
  const expandedSrc = miniVideo.src.replace("mute=1&", "");
  openVideo(expandedSrc);
});

document.querySelectorAll("[data-close-video]").forEach((button) => {
  button.addEventListener("click", closeVideo);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && modal.classList.contains("is-open")) {
    closeVideo();
  }
});

contactForm?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(contactForm).entries());
  const endpoint = window.RR_CONTACT_ENDPOINT || "";

  if (!endpoint) {
    const message = encodeURIComponent(
      `New R-R Organic inquiry\nName: ${data.name}\nPhone: ${data.phone}\nMessage: ${data.message}`
    );
    formStatus.textContent =
      "Contact endpoint is not configured yet. Opening email so the inquiry is not lost.";
    window.location.href = `mailto:contact@rrorganic.online?subject=R-R%20Organic%20Inquiry&body=${message}`;
    return;
  }

  formStatus.textContent = "Sending inquiry...";

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error("Request failed");
    }

    contactForm.reset();
    formStatus.textContent = "Inquiry sent. We will contact you soon.";
  } catch (error) {
    formStatus.textContent = "Could not send right now. Please use phone, WhatsApp, or email.";
  }
});
