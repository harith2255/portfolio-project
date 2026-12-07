import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "../styles/projectsToSkills.css";

gsap.registerPlugin(ScrollTrigger);

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const sstep = (t) => {
  const c = clamp01(t);
  return c * c * (3 - 2 * c);
};

const stripIds = (root) => {
  if (!root || root.nodeType !== 1) return;
  if (root.hasAttribute("id")) root.removeAttribute("id");
  const withIds = root.querySelectorAll("[id]");
  for (let i = 0; i < withIds.length; i += 1) {
    withIds[i].removeAttribute("id");
  }
};

const clearInlineStyles = (els, props) => {
  for (let i = 0; i < els.length; i += 1) {
    const el = els[i];
    if (!el) continue;
    for (let j = 0; j < props.length; j += 1) {
      el.style.removeProperty(props[j]);
    }
  }
};

export function useProjectsToSkillsFlow() {
  const gateRef = useRef(null);
  const stageRef = useRef(null);
  const bgRef = useRef(null);
  const frameLayerRef = useRef(null);
  const cardsLayerRef = useRef(null);
  const skillsFlowRef = useRef(null);

  useEffect(() => {
    if (typeof window === "undefined") return undefined;

    let cancelled = false;
    const mm = gsap.matchMedia();

    mm.add(
      "(min-width: 900px) and (min-height: 560px) and (prefers-reduced-motion: no-preference)",
      () => {
        const gateEl = gateRef.current;
        const stageEl = stageRef.current;
        const bgEl = bgRef.current;
        const frameLayerEl = frameLayerRef.current;
        const cardsLayerEl = cardsLayerRef.current;
        const skillsFlowEl = skillsFlowRef.current;
        const frameEl = document.querySelector('[data-flow="projects-frame"]');
        const skillsEl = document.querySelector('[data-flow="skills-root"]');

        if (
          !gateEl ||
          !stageEl ||
          !frameLayerEl ||
          !cardsLayerEl ||
          !skillsFlowEl ||
          !frameEl ||
          !skillsEl
        ) {
          return undefined;
        }

        const skillsHeadingEl = skillsEl.querySelector('[data-flow="skills-heading"]');
        const skillsCopyEl = skillsEl.querySelector('[data-flow="skills-copy"]');
        const skillsNodes = Array.from(skillsEl.querySelectorAll('[data-flow="skills-node"]'));
        const skillsAwsEl = skillsEl.querySelector('[data-flow="skills-aws"]');
        const skillsToolsEl = skillsEl.querySelector('[data-flow="skills-tools"]');
        const skillsChromeEls = Array.from(
          skillsEl.querySelectorAll(
            ".skills-progress-readout, .skills-layer-desc, .connector, .tech-marquee-wrap"
          )
        );
        const skillsContainerEl = skillsEl.querySelector(".skills-container");
        const skillsPinEl = skillsEl.querySelector(".skills-pin");
        const skillsStickEl = skillsEl.querySelector(".skills-stick");

        const nodeGroups = [
          ...skillsNodes.map((node) => ({
            el: node,
            chips: Array.from(node.querySelectorAll('[data-flow="skills-chip"]')),
          })),
          ...(skillsAwsEl
            ? [
                {
                  el: skillsAwsEl,
                  chips: Array.from(
                    skillsAwsEl.querySelectorAll('.aws-chips [data-flow="skills-chip"]')
                  ),
                },
              ]
            : []),
          ...(skillsToolsEl
            ? [
                {
                  el: skillsToolsEl,
                  chips: Array.from(
                    skillsToolsEl.querySelectorAll('[data-flow="skills-chip"]')
                  ),
                },
              ]
            : []),
        ];

        const allSkillsTargets = [
          skillsHeadingEl,
          skillsCopyEl,
          skillsAwsEl,
          skillsToolsEl,
          ...skillsNodes,
          ...skillsChromeEls,
          ...Array.from(skillsEl.querySelectorAll('[data-flow="skills-chip"]')),
        ].filter(Boolean);

        const CLEAN_PROPS = [
          "opacity",
          "transform",
          "clip-path",
          "will-change",
          "visibility",
        ];

        let pass = 1260;
        let frameHeight = 900;
        let visibleCount = 3;
        let captured = null;
        let isFlowing = false;
        let lastTab = null;
        let navSyncRaf = null;

        const queueNavSync = (targetTab) => {
          if (navSyncRaf !== null) window.cancelAnimationFrame(navSyncRaf);
          navSyncRaf = window.requestAnimationFrame(() => {
            navSyncRaf = null;
            window.dispatchEvent(
              new CustomEvent("nav:set-active", { detail: targetTab })
            );
          });
        };

        const setFlowingState = (active) => {
          if (active) {
            gateEl.dataset.p2sGate = "active";
            skillsEl.setAttribute("data-p2s-flowing", "true");
            stageEl.classList.add("is-active");
            frameEl.style.visibility = "hidden";
            frameEl.style.pointerEvents = "none";
          } else {
            delete gateEl.dataset.p2sGate;
            skillsEl.removeAttribute("data-p2s-flowing");
            stageEl.classList.remove("is-active");
            frameEl.style.visibility = "";
            frameEl.style.pointerEvents = "";
          }
        };

        const computeExpectedFinalCards = () => {
          const cardEls = Array.from(
            frameEl.querySelectorAll('[data-flow="projects-card"]')
          );
          const cards = cardEls.map((card) => {
            const rect = card.getBoundingClientRect();
            return { card, left: rect.left };
          });
          cards.sort((a, b) => a.left - b.left);
          return { visible: cards, dxCorrection: 0, totalCount: cardEls.length };
        };

        const measure = () => {
          const vh = window.innerHeight || 1;
          frameHeight = frameEl.offsetHeight || vh;
          const gateBoxHeight = Math.max(frameHeight, vh);

          const { totalCount } = computeExpectedFinalCards();
          visibleCount = Math.max(1, totalCount || 4);
          pass = Math.round(Math.max(2.1 * vh, 520 * visibleCount));

          gateEl.style.marginTop = `${-frameHeight}px`;
          gateEl.style.height = `${gateBoxHeight + pass}px`;

          const prevMargin = skillsFlowEl.style.marginTop;
          const prevTransform = skillsFlowEl.style.transform;
          skillsFlowEl.style.marginTop = "0px";
          skillsFlowEl.style.transform = "none";

          const pHeadEl = frameEl.querySelector('[data-flow="projects-heading"]');
          const frameTop = frameEl.getBoundingClientRect().top;
          const pHeadTop = pHeadEl
            ? pHeadEl.getBoundingClientRect().top - frameTop
            : 104;

          const containerPadTop =
            skillsPinEl && skillsEl
              ? skillsPinEl.getBoundingClientRect().top -
                skillsEl.getBoundingClientRect().top
              : skillsContainerEl
                ? parseFloat(window.getComputedStyle(skillsContainerEl).paddingTop) || 88
                : 88;

          const sHeadInStick =
            skillsHeadingEl && skillsStickEl
              ? skillsHeadingEl.getBoundingClientRect().top -
                skillsStickEl.getBoundingClientRect().top
              : pHeadTop;

          const headingOffsetFromSkills = containerPadTop + sHeadInStick;
          const rawDelta =
            gateBoxHeight - vh + (headingOffsetFromSkills - pHeadTop);
          // Clamp so .skills-pin sits right at sticky onset (top = 0) at P = 1 without dead gap or sticky snap
          const maxPinOffset = gateBoxHeight - vh + containerPadTop;
          const delta = Math.min(rawDelta, maxPinOffset);

          skillsFlowEl.style.marginTop = `${-(vh + delta)}px`;
          if (isFlowing) {
            skillsFlowEl.style.transform = prevTransform;
          } else {
            skillsFlowEl.style.transform = prevMargin ? prevTransform : "none";
          }
        };

        const releaseCapture = () => {
          frameLayerEl.replaceChildren();
          cardsLayerEl.replaceChildren();
          captured = null;
        };

        const capture = () => {
          releaseCapture();

          const vh = window.innerHeight || 1;
          const frameRect = frameEl.getBoundingClientRect();
          const fHeight = frameEl.offsetHeight || frameRect.height || vh;

          const scopeFrame = document.createElement("div");
          scopeFrame.className = "projects-section p2s-clone-scope";

          const frameClone = frameEl.cloneNode(true);
          stripIds(frameClone);
          frameClone.setAttribute("aria-hidden", "true");
          frameClone.setAttribute("inert", "");
          frameClone.style.position = "relative";
          frameClone.style.left = "0";
          frameClone.style.top = "0";
          frameClone.style.width = `${frameRect.width}px`;
          frameClone.style.height = `${fHeight}px`;
          frameClone.style.margin = "0";
          frameClone.style.transform = "none";
          frameClone.style.visibility = "visible";

          const { visible, dxCorrection, totalCount } = computeExpectedFinalCards();

          const cloneTrack = frameClone.querySelector(".gallery-track");
          if (cloneTrack) {
            const origTrack = frameEl.querySelector(".gallery-track");
            if (origTrack) {
              cloneTrack.style.minHeight = `${origTrack.getBoundingClientRect().height}px`;
            }
          }
          const cloneCards = frameClone.querySelectorAll('[data-flow="projects-card"]');
          for (let i = 0; i < cloneCards.length; i += 1) {
            const slotParent = cloneCards[i].parentElement;
            if (slotParent && slotParent.classList.contains("exp-card-bridge-slot")) {
              slotParent.remove();
            } else {
              cloneCards[i].remove();
            }
          }

          const cloneCounter = frameClone.querySelector(".gallery-counter");
          if (cloneCounter) cloneCounter.textContent = `1 / ${totalCount}`;

          const cloneProgress = frameClone.querySelector(".gallery-progress-fill");
          if (cloneProgress) cloneProgress.style.transform = "scaleX(0)";

          const cloneTitleInner = frameClone.querySelector(".ep-title-inner");
          if (cloneTitleInner) cloneTitleInner.style.transform = "none";

          const cloneDockedChip = frameClone.querySelector(".ep-docked-chip");
          if (cloneDockedChip) {
            cloneDockedChip.style.opacity = "1";
            cloneDockedChip.style.transform = "none";
          }

          const cloneHeaderWrap = frameClone.querySelector(".projects-header-wrap");
          if (cloneHeaderWrap) cloneHeaderWrap.style.opacity = "1";

          const cloneWire = frameClone.querySelector(".ep-wire-wrap");
          if (cloneWire) cloneWire.style.opacity = "0";
          const cloneMorph = frameClone.querySelector(".ep-morph-stage");
          if (cloneMorph) cloneMorph.style.opacity = "0";

          const cloneHeading = frameClone.querySelector('[data-flow="projects-heading"]');
          const cloneCopy = frameClone.querySelector('[data-flow="projects-copy"]');

          const wrapInMask = (el) => {
            if (!el || !el.parentElement) return null;
            const mask = document.createElement("span");
            mask.className = "p2s-swap-mask";
            el.parentElement.insertBefore(mask, el);
            mask.appendChild(el);
            return el;
          };

          const clonedHeadingEl = wrapInMask(cloneHeading);
          const clonedCopyEl = wrapInMask(cloneCopy);
          const fadeEls = Array.from(
            frameClone.querySelectorAll('[data-flow="projects-fade"]')
          );
          const backdropEls = Array.from(
            frameClone.querySelectorAll(
              ".ep-bridge-backdrop, .section-blueprint, .projects-ambient, .ambient-orb"
            )
          );

          scopeFrame.appendChild(frameClone);
          frameLayerEl.appendChild(scopeFrame);

          const cardsScope = document.createElement("div");
          cardsScope.className = "projects-section p2s-clone-scope";
          const cardsWrap = document.createElement("div");
          cardsWrap.className = "ep-bridge-wrap";
          cardsScope.appendChild(cardsWrap);

          const stageRect = stageEl.getBoundingClientRect();
          const cards = [];

          for (let i = 0; i < visible.length; i += 1) {
            const origCard = visible[i].card;
            const origSlot = origCard.parentElement;
            const slotRect = origSlot.getBoundingClientRect();
            const left = slotRect.left - stageRect.left + dxCorrection;
            const top = slotRect.top - stageRect.top;

            const mover = document.createElement("div");
            mover.className = "p2s-card-mover";
            mover.style.left = `${left}px`;
            mover.style.top = `${top}px`;
            mover.style.width = `${slotRect.width}px`;
            mover.style.height = `${slotRect.height}px`;

            const slotClone = origSlot.cloneNode(false);
            stripIds(slotClone);
            const cardClone = origCard.cloneNode(true);
            stripIds(cardClone);
            cardClone.setAttribute("aria-hidden", "true");
            cardClone.setAttribute("inert", "");
            cardClone.style.transition = "none";

            const kVal = window.getComputedStyle(origCard).getPropertyValue("--k").trim();
            if (kVal) cardClone.style.setProperty("--k", kVal);

            slotClone.appendChild(cardClone);
            mover.appendChild(slotClone);
            cardsWrap.appendChild(mover);

            cards.push({
              mover,
              left,
              top,
              width: slotRect.width,
              height: slotRect.height,
              cx: left + slotRect.width / 2,
            });
          }

          cardsLayerEl.appendChild(cardsScope);

          const slot0X = cards.length > 0 ? cards[0].cx : 0;
          const pitch =
            cards.length > 1
              ? cards[1].cx - cards[0].cx
              : cards.length === 1
                ? cards[0].width + 32
                : 400;

          captured = {
            cards,
            slot0X,
            pitch,
            totalCount,
            cloneCounter,
            cloneProgress,
            clonedHeadingEl,
            clonedCopyEl,
            fadeEls,
            backdropEls,
          };
        };

        const applySkillsPop = (P) => {
          const w = sstep((P - 0.56) / 0.12);

          if (skillsHeadingEl) {
            skillsHeadingEl.style.clipPath = `inset(${((1 - w) * 100).toFixed(2)}% 0 0 0)`;
            skillsHeadingEl.style.transform = `translate3d(0, ${((1 - w) * 30).toFixed(2)}%, 0)`;
            skillsHeadingEl.style.opacity = w > 0.001 ? "1" : "0";
          }

          if (skillsCopyEl) {
            skillsCopyEl.style.clipPath = `inset(${((1 - w) * 100).toFixed(2)}% 0 0 0)`;
            skillsCopyEl.style.transform = `translate3d(0, ${((1 - w) * 30).toFixed(2)}%, 0)`;
            skillsCopyEl.style.opacity = w > 0.001 ? "1" : "0";
          }

          const chromeAlpha = sstep((P - 0.60) / 0.14);
          for (let i = 0; i < skillsChromeEls.length; i += 1) {
            skillsChromeEls[i].style.opacity = chromeAlpha.toFixed(4);
          }

          const timing = {
            frontend: [0.60, 0.69],
            backend: [0.66, 0.75],
            database: [0.71, 0.80],
            aws: [0.66, 0.77],
            tools: [0.77, 0.86],
          };

          const getWindow = (idx) => {
            if (idx === 0) return timing.frontend;
            if (idx === 1) return timing.backend;
            if (idx === 2) return timing.database;
            if (idx === 3 && skillsAwsEl) return timing.aws;
            return timing.tools;
          };

          for (let i = 0; i < nodeGroups.length; i += 1) {
            const group = nodeGroups[i];
            const [t0, t1] = getWindow(i);
            const t = sstep((P - t0) / (t1 - t0));
            const ty = (1 - t) * 24;
            const sc = 0.94 + 0.06 * t;

            group.el.style.opacity = t.toFixed(4);
            group.el.style.transform = `translate3d(0, ${ty.toFixed(2)}px, 0) scale(${sc.toFixed(4)})`;

            const chips = group.chips;
            const count = chips.length;
            const chipWindow = t1 + 0.04;
            for (let c = 0; c < count; c += 1) {
              const frac = count > 1 ? c / (count - 1) : 0;
              const ct0 = t0 + 0.02 + frac * 0.045;
              const ct1 = Math.min(0.98, chipWindow + frac * 0.025);
              const ct = sstep((P - ct0) / Math.max(0.03, ct1 - ct0));
              const cy = (1 - ct) * 10;
              const cs = 0.86 + 0.14 * ct;
              chips[c].style.opacity = ct.toFixed(4);
              chips[c].style.transform = `translate3d(0, ${cy.toFixed(2)}px, 0) scale(${cs.toFixed(4)})`;
            }
          }

          return w;
        };

        const renderProgress = (rawP) => {
          const P = clamp01(rawP);
          const vh = window.innerHeight || 1;

          if (P < 1) {
            skillsFlowEl.style.transform = `translate3d(0, ${(-pass * (1 - P)).toFixed(2)}px, 0)`;
          } else {
            skillsFlowEl.style.transform = "translate3d(0, 0, 0)";
          }
          skillsFlowEl.style.pointerEvents = P > 0.95 ? "auto" : "none";

          if (!captured) return;

          const {
            cards,
            slot0X,
            pitch,
            totalCount,
            cloneCounter,
            cloneProgress,
            clonedHeadingEl,
            clonedCopyEl,
            fadeEls,
            backdropEls,
          } = captured;
          const n = cards.length;
          // Hold all 4 cards crisp & still for P in [0, 0.14] before waterfall begins
          const u = clamp01((P - 0.14) / 0.54);
          const c = n * u;
          const cFloor = Math.floor(c);
          const cFract = c - cFloor;
          // Slide remaining cards cleanly together by 1 pitch after the active card clears vertically
          const cs = c >= n ? n : cFloor + sstep((cFract - 0.48) / 0.52);

          if (cloneProgress) {
            cloneProgress.style.transform = `scaleX(${u.toFixed(4)})`;
          }
          if (cloneCounter) {
            const activeNum = Math.min(totalCount, Math.floor(Math.min(c, n - 0.001)) + 1);
            cloneCounter.textContent = `${activeNum} / ${totalCount}`;
          }

          for (let i = 0; i < n; i += 1) {
            const card = cards[i];
            const slotIdx = Math.max(0, i - cs);
            const x = slot0X + slotIdx * pitch;
            const dx = x - card.cx;

            const q = clamp01((c - i) / 0.68);
            const g = Math.pow(q, 1.85);
            const y = g * (vh - card.top + 80);
            const sway =
              q > 0
                ? Math.sin(q * Math.PI * 1.35 + i * 0.9) *
                  14 *
                  Math.sin(q * Math.PI)
                : 0;
            const qSmooth = sstep(q);
            const sx = 1 - 0.22 * qSmooth;
            const sy = 1 + 0.26 * g;
            const tiltX = qSmooth * 10;
            const rot =
              q > 0
                ? Math.sin(q * Math.PI + i * 0.7) * 3.5 * qSmooth
                : 0;
            const op = 1 - sstep((q - 0.72) / 0.28);
            const blurPx = q > 0.02 ? clamp01(1.85 * Math.pow(q, 0.85)) * 4.2 : 0;

            if (q <= 0.02) {
              card.mover.style.transform = `translate3d(${dx.toFixed(2)}px, 0px, 0)`;
              card.mover.style.opacity = "1";
              card.mover.style.filter = "none";
            } else {
              card.mover.style.transform = `perspective(950px) translate3d(${(dx + sway).toFixed(2)}px, ${y.toFixed(2)}px, 0) rotateX(${tiltX.toFixed(2)}deg) scale(${sx.toFixed(4)}, ${sy.toFixed(4)}) rotate(${rot.toFixed(2)}deg)`;
              card.mover.style.opacity = op.toFixed(4);
              card.mover.style.filter = blurPx > 0.05 ? `blur(${blurPx.toFixed(2)}px)` : "none";
            }
          }

          const fadeAlpha = 1 - sstep((P - 0.50) / 0.12);
          for (let i = 0; i < fadeEls.length; i += 1) {
            fadeEls[i].style.opacity = fadeAlpha.toFixed(4);
          }

          const backdropAlpha = 1 - sstep((P - 0.52) / 0.10);
          if (bgEl) bgEl.style.opacity = backdropAlpha.toFixed(4);
          for (let i = 0; i < backdropEls.length; i += 1) {
            backdropEls[i].style.opacity = backdropAlpha.toFixed(4);
          }

          const w = applySkillsPop(P);

          if (clonedHeadingEl) {
            clonedHeadingEl.style.transform = `translate3d(0, ${(-110 * w).toFixed(2)}%, 0)`;
            clonedHeadingEl.style.opacity = (1 - w).toFixed(4);
          }
          if (clonedCopyEl) {
            clonedCopyEl.style.transform = `translate3d(0, ${(-110 * w).toFixed(2)}%, 0)`;
            clonedCopyEl.style.opacity = (1 - w).toFixed(4);
          }

          const desiredTab = w > 0.5 ? "skills" : "projects";
          if (desiredTab !== lastTab) {
            lastTab = desiredTab;
            window.dispatchEvent(
              new CustomEvent("nav:set-active", { detail: desiredTab })
            );
          }
          queueNavSync(desiredTab);
        };

        const enterFlow = () => {
          if (!isFlowing) {
            isFlowing = true;
            skillsFlowEl.style.visibility = "visible";
            skillsFlowEl.style.opacity = "1";
            setFlowingState(true);
            if (!captured) capture();
          }
        };

        const exitToProjects = () => {
          if (navSyncRaf !== null) {
            window.cancelAnimationFrame(navSyncRaf);
            navSyncRaf = null;
          }
          isFlowing = false;
          setFlowingState(false);
          releaseCapture();
          skillsFlowEl.style.visibility = "hidden";
          skillsFlowEl.style.opacity = "0";
          skillsFlowEl.style.transform = `translate3d(0, ${-pass}px, 0)`;
          skillsFlowEl.style.pointerEvents = "none";
          clearInlineStyles(allSkillsTargets, CLEAN_PROPS);
          if (lastTab !== "projects") {
            lastTab = "projects";
            window.dispatchEvent(
              new CustomEvent("nav:set-active", { detail: "projects" })
            );
          }
        };

        const exitToSkills = () => {
          if (navSyncRaf !== null) {
            window.cancelAnimationFrame(navSyncRaf);
            navSyncRaf = null;
          }
          isFlowing = false;
          setFlowingState(false);
          releaseCapture();
          skillsFlowEl.style.visibility = "visible";
          skillsFlowEl.style.opacity = "1";
          skillsFlowEl.style.transform = "translate3d(0, 0, 0)";
          skillsFlowEl.style.pointerEvents = "auto";
          clearInlineStyles(allSkillsTargets, CLEAN_PROPS);
          if (lastTab !== "skills") {
            lastTab = "skills";
            window.dispatchEvent(
              new CustomEvent("nav:set-active", { detail: "skills" })
            );
          }
        };

        measure();
        ScrollTrigger.refresh();

        const st = ScrollTrigger.create({
          trigger: gateEl,
          start: "top top",
          end: () => `+=${pass}`,
          scrub: 0.8,
          invalidateOnRefresh: true,
          onRefresh: () => {
            measure();
            if (isFlowing) {
              capture();
              renderProgress(st.progress);
            }
          },
          onEnter: () => {
            enterFlow();
            renderProgress(st.progress);
          },
          onEnterBack: () => {
            enterFlow();
            renderProgress(st.progress);
          },
          onUpdate: (self) => {
            if (!isFlowing && self.progress > 0 && self.progress < 1) {
              enterFlow();
            }
            if (isFlowing) {
              renderProgress(self.progress);
            }
          },
          onLeave: () => {
            exitToSkills();
          },
          onLeaveBack: () => {
            exitToProjects();
          },
        });

        if (st.progress > 0 && st.progress < 1) {
          enterFlow();
          renderProgress(st.progress);
        } else if (st.progress >= 1) {
          exitToSkills();
        } else {
          exitToProjects();
        }

        const handleFontsAndLoad = () => {
          if (!cancelled) {
            measure();
            ScrollTrigger.refresh();
          }
        };

        let scrollSyncRaf = null;
        const handleScrollTabLock = () => {
          if (!st) return;
          const y = window.scrollY;
          if (y >= st.start - frameHeight && st.progress < 0.69) {
            if (scrollSyncRaf !== null) window.cancelAnimationFrame(scrollSyncRaf);
            scrollSyncRaf = window.requestAnimationFrame(() => {
              scrollSyncRaf = null;
              if (st.progress < 0.69 && window.scrollY >= st.start - frameHeight) {
                window.dispatchEvent(
                  new CustomEvent("nav:set-active", { detail: "projects" })
                );
              }
            });
          }
        };

        window.addEventListener("scroll", handleScrollTabLock, { passive: true });
        if (document.fonts && document.fonts.ready) {
          document.fonts.ready.then(handleFontsAndLoad);
        }
        window.addEventListener("load", handleFontsAndLoad, { once: true });

        return () => {
          if (navSyncRaf !== null) window.cancelAnimationFrame(navSyncRaf);
          if (scrollSyncRaf !== null) window.cancelAnimationFrame(scrollSyncRaf);
          window.removeEventListener("scroll", handleScrollTabLock);
          window.removeEventListener("load", handleFontsAndLoad);
          st.kill();
          isFlowing = false;
          setFlowingState(false);
          releaseCapture();
          clearInlineStyles(allSkillsTargets, CLEAN_PROPS);
          skillsFlowEl.style.removeProperty("visibility");
          skillsFlowEl.style.removeProperty("opacity");
          skillsFlowEl.style.removeProperty("margin-top");
          skillsFlowEl.style.removeProperty("transform");
          skillsFlowEl.style.removeProperty("pointer-events");
          gateEl.style.removeProperty("margin-top");
          gateEl.style.removeProperty("height");
        };
      }
    );

    return () => {
      cancelled = true;
      mm.revert();
    };
  }, []);

  return {
    gateRef,
    stageRef,
    bgRef,
    frameLayerRef,
    cardsLayerRef,
    skillsFlowRef,
  };
}
