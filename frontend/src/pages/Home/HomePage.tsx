import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import "./HomePage.css";

interface GsapContext {
  revert: () => void;
}

interface GsapLike {
  registerPlugin: (...plugins: unknown[]) => void;
  context: (func: () => void, scope?: Element | null) => GsapContext;
  timeline: (vars?: Record<string, unknown>) => {
    from: (targets: unknown, vars: Record<string, unknown>, position?: string) => ReturnType<GsapLike["timeline"]>;
  };
  from: (targets: unknown, vars: Record<string, unknown>) => unknown;
  to: (targets: unknown, vars: Record<string, unknown>) => unknown;
  utils: {
    toArray: <T = Element>(selector: string, scope?: Element | null) => T[];
  };
}

declare global {
  interface Window {
    gsap?: GsapLike;
    ScrollTrigger?: unknown;
  }
}

const EXPOSURE_BARS = [
  "25%", "42%", "34%", "62%", "48%", "78%", "55%", "91%",
  "65%", "44%", "72%", "53%", "82%", "39%", "61%", "32%",
];

const GSAP_CDN = "https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js";
const SCROLL_TRIGGER_CDN = "https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js";

function loadScriptOnce(src: string): Promise<void> {
  return new Promise((resolve) => {
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${src}"]`);
    if (existing) {
      if (existing.dataset.loaded === "true") {
        resolve();
      } else {
        existing.addEventListener("load", () => resolve(), { once: true });
        existing.addEventListener("error", () => resolve(), { once: true });
      }
      return;
    }

    const script = document.createElement("script");
    script.src = src;
    script.defer = true;
    script.addEventListener(
      "load",
      () => {
        script.dataset.loaded = "true";
        resolve();
      },
      { once: true }
    );
    script.addEventListener("error", () => resolve(), { once: true });
    document.head.appendChild(script);
  });
}

export function HomePage() {
  const containerRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // Set smooth scroll behavior on mount and restore on unmount
  useEffect(() => {
    const html = document.documentElement;
    const prevScrollBehavior = html.style.scrollBehavior;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!prefersReduced) {
      html.style.scrollBehavior = "smooth";
    }
    return () => {
      html.style.scrollBehavior = prevScrollBehavior;
    };
  }, []);

  // Ambient cursor glow for pointer:fine devices
  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const glow = glowRef.current;
    if (!glow || prefersReduced || !window.matchMedia("(pointer:fine)").matches) {
      return;
    }

    const handlePointerMove = (event: PointerEvent) => {
      glow.style.left = `${event.clientX}px`;
      glow.style.top = `${event.clientY}px`;
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", handlePointerMove);
  }, []);

  // GSAP + ScrollTrigger initialization with StrictMode-safe cleanup
  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    let cancelled = false;
    let ctx: GsapContext | null = null;
    const cleanupMagnetic: Array<() => void> = [];

    const setupMotion = () => {
      if (cancelled || !window.gsap || !containerRef.current) return;
      const gsap = window.gsap;

      if (window.ScrollTrigger) {
        gsap.registerPlugin(window.ScrollTrigger);
      }

      ctx = gsap.context(() => {
        const intro = gsap.timeline({ defaults: { ease: "power3.out" } });
        intro
          .from(".nav", { y: -24, opacity: 0, duration: 0.8 })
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

        gsap.utils
          .toArray<Element>(".manifesto-title, .manifesto-text, .gallery-heading, .signal-content > *", root)
          .forEach((el) => {
            gsap.from(el, {
              y: 35,
              opacity: 0,
              duration: 0.9,
              ease: "power3.out",
              scrollTrigger: { trigger: el, start: "top 86%", once: true },
            });
          });

        gsap.utils.toArray<Element>(".visual-card", root).forEach((card, index) => {
          gsap.from(card, {
            y: 55,
            opacity: 0,
            rotate: index % 2 ? 1.2 : -1.2,
            duration: 0.85,
            delay: (index % 3) * 0.08,
            ease: "power3.out",
            scrollTrigger: { trigger: card, start: "top 88%", once: true },
          });
        });

        root.querySelectorAll<HTMLElement>(".magnetic").forEach((button) => {
          const onMove = (event: PointerEvent) => {
            const rect = button.getBoundingClientRect();
            const x = event.clientX - rect.left - rect.width / 2;
            const y = event.clientY - rect.top - rect.height / 2;
            gsap.to(button, { x: x * 0.09, y: y * 0.13, duration: 0.35, ease: "power2.out" });
          };
          const onLeave = () => {
            gsap.to(button, { x: 0, y: 0, duration: 0.55, ease: "elastic.out(1, .45)" });
          };

          button.addEventListener("pointermove", onMove);
          button.addEventListener("pointerleave", onLeave);
          cleanupMagnetic.push(() => {
            button.removeEventListener("pointermove", onMove);
            button.removeEventListener("pointerleave", onLeave);
          });
        });
      }, root);
    };

    const ensureGsapAndInit = async () => {
      if (!window.gsap) {
        await loadScriptOnce(GSAP_CDN);
      }
      if (!window.ScrollTrigger) {
        await loadScriptOnce(SCROLL_TRIGGER_CDN);
      }
      setupMotion();
    };

    ensureGsapAndInit();

    return () => {
      cancelled = true;
      cleanupMagnetic.forEach((fn) => fn());
      ctx?.revert();
    };
  }, []);

  const closeMenu = () => setIsMenuOpen(false);

  return (
    <div className="astra-home" ref={containerRef}>
      <div className="noise" aria-hidden="true" />
      <div className="cursor-glow" ref={glowRef} aria-hidden="true" />

      <header className="nav">
        <a className="brand" href="#top" aria-label="Astra AI home">
          <span className="brand-mark">
            <i />
            <i />
            <i />
          </span>
          <span>
            ASTRA<span className="brand-dot">.</span>AI
          </span>
        </a>

        <nav className={`nav-links${isMenuOpen ? " open" : ""}`} aria-label="Main navigation">
          <a href="#intelligence" onClick={closeMenu}>
            Intelligence
          </a>
          <a href="#capabilities" onClick={closeMenu}>
            Capabilities
          </a>
          <a href="#signal" onClick={closeMenu}>
            Our approach
          </a>
        </nav>

        <Link className="nav-cta" to="/login">
          Launch console <span>↗</span>
        </Link>

        <button
          type="button"
          className="menu-toggle"
          aria-label="Toggle menu"
          aria-expanded={isMenuOpen}
          onClick={() => setIsMenuOpen((prev) => !prev)}
        >
          <span />
          <span />
        </button>
      </header>

      <main id="top">
        <section className="hero">
          <div className="hero-grid" aria-hidden="true" />
          <div className="hero-orbit orbit-one" aria-hidden="true" />
          <div className="hero-orbit orbit-two" aria-hidden="true" />
          <div className="hero-orbit orbit-three" aria-hidden="true" />
          <div className="hero-core" aria-hidden="true">
            <div className="core-ring" />
            <div className="core-ring ring-two" />
            <div className="core-star">✳</div>
            <span className="core-label">SIGNAL / 001</span>
          </div>

          <div className="hero-content">
            <div className="eyebrow">
              <span className="pulse" /> AUTONOMOUS SECURITY INTELLIGENCE{" "}
              <span className="eyebrow-line" /> 2026
            </div>
            <h1 className="hero-title">
              See the threat.
              <br />
              <span>Before it sees you.</span>
            </h1>
            <p className="hero-copy">
              A clearer view of your attack surface. A sharper sense of what matters. Meet a new
              orbit of security intelligence.
            </p>
            <div className="hero-action-wrap">
              <Link className="primary-cta magnetic" to="/login">
                <span className="cta-icon">↗</span>
                <span>Open the dashboard</span>
                <span className="cta-arrow">↗</span>
              </Link>
              <span className="cta-note">YOUR COMMAND CENTER AWAITS</span>
            </div>
            <div className="hero-foot">
              <span>
                <b className="live-dot" /> SYSTEMS ONLINE
              </span>
              <span>BUILT FOR THE UNEXPECTED</span>
            </div>
          </div>

          <div className="hero-side-note">
            ASTRA INTELLIGENCE PLATFORM <span>—</span> EST. 2026
          </div>
          <div className="scroll-cue">
            <span /> SCROLL TO EXPLORE
          </div>
        </section>

        <section className="manifesto section-pad" id="intelligence">
          <div className="section-kicker">
            <span>01 / THE BIG PICTURE</span>
            <span>INTELLIGENCE, IN MOTION</span>
          </div>
          <div className="manifesto-grid">
            <h2 className="manifesto-title">
              The future doesn&apos;t
              <br />
              wait for <em>alerts.</em>
            </h2>
            <div className="manifesto-text">
              <p>
                Security isn&apos;t about collecting more noise. It&apos;s about finding the signal,
                connecting the dots, and moving with confidence.
              </p>
              <p>
                ASTRA brings your security picture into focus — so your team can spend less time
                chasing events and more time shaping outcomes.
              </p>
              <a className="text-link" href="#capabilities">
                Explore the platform <span>↘</span>
              </a>
            </div>
          </div>
        </section>

        <section className="gallery section-pad" id="capabilities">
          <div className="section-kicker">
            <span>02 / A WIDER VIEW</span>
            <span>ONE PLATFORM. MANY ANGLES.</span>
          </div>
          <div className="gallery-heading">
            <h2>
              Every layer.
              <br />
              <em>In perspective.</em>
            </h2>
            <p>
              Move from the smallest signal to the whole attack story — without losing the thread.
            </p>
          </div>

          <div className="masonry">
            <article className="visual-card card-tall">
              <div className="card-art art-radar">
                <div className="radar-circle r1" />
                <div className="radar-circle r2" />
                <div className="radar-circle r3" />
                <div className="radar-sweep" />
                <span className="radar-point p1" />
                <span className="radar-point p2" />
                <span className="radar-point p3" />
                <span className="art-coordinate">24.08 / 72.91</span>
                <div className="radar-center">✳</div>
              </div>
              <div className="card-meta">
                <span>01 — THREAT INTELLIGENCE</span>
                <span>↗</span>
              </div>
              <h3>
                Find the signal
                <br />
                in the noise.
              </h3>
              <p>Bring emerging risks into focus with a unified view of your threat landscape.</p>
            </article>

            <article className="visual-card card-short">
              <div className="card-art art-network">
                <svg viewBox="0 0 500 260" role="img" aria-label="Abstract connected network">
                  <g className="network-lines">
                    <path d="M42 190 150 82 260 150 370 48 460 126M150 82 180 220 260 150 340 220 460 126M42 190 180 220M260 150 370 48" />
                  </g>
                  <g className="network-nodes">
                    <circle cx="42" cy="190" r="7" />
                    <circle cx="150" cy="82" r="9" />
                    <circle cx="260" cy="150" r="12" />
                    <circle cx="370" cy="48" r="7" />
                    <circle cx="460" cy="126" r="9" />
                    <circle cx="180" cy="220" r="6" />
                    <circle cx="340" cy="220" r="6" />
                  </g>
                </svg>
                <span className="network-tag">LIVE ATTACK PATH</span>
              </div>
              <div className="card-meta">
                <span>02 — ATTACK GRAPH</span>
                <span>↗</span>
              </div>
              <h3>
                Connect what
                <br />
                others miss.
              </h3>
              <p>Understand relationships, paths and points of exposure.</p>
            </article>

            <article className="visual-card card-mid">
              <div className="card-art art-bars">
                <div className="bars-top">
                  <span>EXPOSURE INDEX</span>
                  <span>LIVE ↗</span>
                </div>
                <div className="bars-value">
                  08<span>.42</span>
                  <small> / LOW</small>
                </div>
                <div className="bar-chart">
                  {EXPOSURE_BARS.map((height, idx) => (
                    <i key={idx} style={{ ["--h" as string]: height }} />
                  ))}
                </div>
                <div className="bars-foot">
                  <span>00:00</span>
                  <span>12:00</span>
                  <span>NOW</span>
                </div>
              </div>
              <div className="card-meta">
                <span>03 — SECURITY POSTURE</span>
                <span>↗</span>
              </div>
              <h3>
                Know where
                <br />
                you stand.
              </h3>
              <p>A living picture of your environment, your assets and your exposure.</p>
            </article>

            <article className="visual-card card-wide">
              <div className="card-art art-orbit">
                <div className="orbit-planet" />
                <div className="planet-orbit po1" />
                <div className="planet-orbit po2" />
                <span className="planet-moon moon-one" />
                <span className="planet-moon moon-two" />
                <span className="orbit-caption">CONNECTED. CONTEXTUAL. CLEAR.</span>
              </div>
              <div className="card-meta">
                <span>04 — ASTRA COPILOT</span>
                <span>↗</span>
              </div>
              <h3>
                Think faster.
                <br />
                Act with context.
              </h3>
              <p>Bring AI-assisted investigation into the heart of your security workflow.</p>
            </article>
          </div>
        </section>

        <section className="signal-section section-pad" id="signal">
          <div className="signal-glow" />
          <div className="section-kicker">
            <span>03 / THE ASTRA PRINCIPLE</span>
            <span>CLARITY OVER CHAOS</span>
          </div>
          <div className="signal-content">
            <div className="signal-symbol">✳</div>
            <p className="signal-overline">A DIFFERENT POINT OF VIEW</p>
            <h2>
              Stay curious.
              <br />
              <em>Stay ahead.</em>
            </h2>
            <p className="signal-copy">
              Your environment changes every second. Your understanding should keep up.
            </p>
            <Link className="primary-cta magnetic" to="/login">
              <span className="cta-icon">↗</span>
              <span>Enter ASTRA</span>
              <span className="cta-arrow">↗</span>
            </Link>
          </div>
        </section>
      </main>

      <footer className="footer">
        <a className="brand" href="#top">
          <span className="brand-mark">
            <i />
            <i />
            <i />
          </span>
          <span>
            ASTRA<span className="brand-dot">.</span>AI
          </span>
        </a>
        <span>INTELLIGENCE THAT STAYS AHEAD.</span>
        <span>© 2026 ASTRA AI</span>
      </footer>
    </div>
  );
}

export default HomePage;
