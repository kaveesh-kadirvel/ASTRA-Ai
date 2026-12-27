(() => {
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const glow = document.querySelector(".cursor-glow");
  const menuButton = document.querySelector(".menu-toggle");
  const navLinks = document.querySelector(".nav-links");

  // Small ambient pointer light, disabled for touch and reduced-motion users.
  if (glow && !prefersReduced && window.matchMedia("(pointer:fine)").matches) {
    window.addEventListener("pointermove", (event) => {
      glow.style.left = `${event.clientX}px`;
      glow.style.top = `${event.clientY}px`;
    }, { passive: true });
  }

  menuButton?.addEventListener("click", () => {
    const open = navLinks.classList.toggle("open");
    menuButton.setAttribute("aria-expanded", String(open));
  });
  navLinks?.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => {
    navLinks.classList.remove("open");
    menuButton?.setAttribute("aria-expanded", "false");
  }));

  // GSAP enhancement. The page remains fully styled and usable if CDN is unavailable.
  const initMotion = () => {
    if (prefersReduced || !window.gsap) return;
    if (window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);

    const intro = gsap.timeline({ defaults: { ease: "power3.out" } });
    intro.from(".nav", { y: -24, opacity: 0, duration: 0.8 })
      .from(".eyebrow", { y: 18, opacity: 0, duration: 0.65 }, "-=.35")
      .from(".hero-title", { y: 48, opacity: 0, duration: 1 }, "-=.35")
      .from(".hero-copy", { y: 20, opacity: 0, duration: 0.7 }, "-=.55")
      .from(".hero-action-wrap", { y: 18, opacity: 0, duration: 0.7 }, "-=.5")
      .from(".hero-foot", { opacity: 0, duration: 0.7 }, "-=.3");

    gsap.to(".hero-core", { rotation: 360, duration: 48, repeat: -1, ease: "none" });
    gsap.to(".orbit-one", { rotation: 335, duration: 38, repeat: -1, ease: "none" });
    gsap.to(".orbit-two", { rotation: 408, duration: 55, repeat: -1, ease: "none" });
    gsap.to(".orbit-three", { rotation: 298, duration: 68, repeat: -1, ease: "none" });
    gsap.to(".hero-core", { y: -13, duration: 3.4, repeat: -1, yoyo: true, ease: "sine.inOut" });

    gsap.utils.toArray(".manifesto-title, .manifesto-text, .gallery-heading, .signal-content > *").forEach((el) => {
      gsap.from(el, {
        y: 35, opacity: 0, duration: 0.9, ease: "power3.out",
        scrollTrigger: { trigger: el, start: "top 86%", once: true }
      });
    });
    gsap.utils.toArray(".visual-card").forEach((card, index) => {
      gsap.from(card, {
        y: 55, opacity: 0, rotate: index % 2 ? 1.2 : -1.2, duration: 0.85,
        delay: (index % 3) * 0.08, ease: "power3.out",
        scrollTrigger: { trigger: card, start: "top 88%", once: true }
      });
    });

    document.querySelectorAll(".magnetic").forEach((button) => {
      button.addEventListener("pointermove", (event) => {
        const rect = button.getBoundingClientRect();
        const x = event.clientX - rect.left - rect.width / 2;
        const y = event.clientY - rect.top - rect.height / 2;
        gsap.to(button, { x: x * 0.09, y: y * 0.13, duration: 0.35, ease: "power2.out" });
      });
      button.addEventListener("pointerleave", () => gsap.to(button, { x: 0, y: 0, duration: 0.55, ease: "elastic.out(1, .45)" }));
    });
  };

  if (document.readyState === "complete") initMotion();
  else window.addEventListener("load", initMotion, { once: true });
})();