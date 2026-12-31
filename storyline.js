/* MEHRANDITTOR V3.0 ALPHA R1.4 — STORYLINE
   Stable layout, reading progress and flicker-free scroll reveal. */
(() => {
    "use strict";

    const root = document.documentElement;
    const header = document.querySelector(".sl-header");
    const progress = document.querySelector(".sl-progress span");
    const chapters = [...document.querySelectorAll(".sl-chapter")];
    const links = [...document.querySelectorAll(".sl-chapter-nav a")];
    const year = document.querySelector("#sl-year");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    if (year) year.textContent = new Date().getFullYear();

    let queued = false;

    // Reading progress and active chapter
    function update() {
        queued = false;
        const top = Math.max(0, window.scrollY);
        const range = Math.max(1, root.scrollHeight - root.clientHeight);

        if (progress) {
            progress.style.transform = `scaleX(${Math.min(1, top / range)})`;
        }

        const offset = (header?.getBoundingClientRect().height || 0) + 90;
        let active = null;

        for (const chapter of chapters) {
            if (chapter.getBoundingClientRect().top <= offset) {
                active = chapter.id;
            } else {
                break;
            }
        }

        if (top > 0 && top >= range - 2 && chapters.length) {
            active = chapters[chapters.length - 1].id;
        }

        links.forEach(link => {
            const isActive = link.hash === "#" + active;
            if (isActive && link.getAttribute("aria-current") !== "location") {
                link.setAttribute("aria-current", "location");
            } else if (!isActive && link.hasAttribute("aria-current")) {
                link.removeAttribute("aria-current");
            }
        });
    }

    function requestUpdate() {
        if (queued) return;
        queued = true;
        requestAnimationFrame(update);
    }

    // Measure the header without changing its own minimum height.
    function resize() {
        if (header) {
            const height = header.offsetHeight + "px";
            if (root.style.getPropertyValue("--sl-header-offset") !== height) {
                root.style.setProperty("--sl-header-offset", height);
            }
        }
        requestUpdate();
    }

    // Reveal chapters that are approaching from below, never hide
    // already visible content. Play only once.
    const revealElements = [
        ...document.querySelectorAll(".sl-hero-inner, .sl-chapter")
    ];
    let revealObserver = null;

    if ("IntersectionObserver" in window && !reducedMotion.matches) {
        revealObserver = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;
                const element = entry.target;
                const rect = element.getBoundingClientRect();

                if (!reducedMotion.matches && rect.top >= window.innerHeight) {
                    element.classList.add("sl-reveal-active");
                } else {
                    element.classList.add("sl-reveal-complete");
                }

                revealObserver.unobserve(element);
            });
        }, {
            threshold: 0,
            rootMargin: "0px 0px 160px 0px"
        });

        revealElements.forEach(element => revealObserver.observe(element));
    } else {
        revealElements.forEach(element => element.classList.add("sl-reveal-complete"));
    }

    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", resize, { passive: true });
    if (header && "ResizeObserver" in window) {
        new ResizeObserver(resize).observe(header);
    }

    // Diagnostics
    function inspect() {
        return {
            HeaderHeight: header?.offsetHeight,
            HeroHeight: document.querySelector(".sl-hero")?.offsetHeight,
            DocumentHeight: root.scrollHeight,
            ScrollPosition: window.scrollY
        };
    }

    window.MD_STORYLINE = {
        report() {
            console.table({
                Version: "3.0-alpha-r1.4",
                Chapters: chapters.length,
                ChapterLinks: links.length,
                ...inspect(),
                RevealElements: revealElements.length,
                AnimatedElements: document.querySelectorAll(".sl-reveal-active").length,
                VisibleWithoutAnimation: document.querySelectorAll(".sl-reveal-complete").length,
                ReducedMotion: reducedMotion.matches,
                HorizontalOverflow: Math.max(0, root.scrollWidth - root.clientWidth)
            });
        },
        async stability() {
            const before = inspect();
            await new Promise(resolve => setTimeout(resolve, 3000));
            const after = inspect();
            console.table([
                { State: "Before", ...before },
                { State: "After", ...after }
            ]);
            const stable = Object.keys(before).every(key => before[key] === after[key]);
            console.log(stable ? "PASS — Layout is stable" : "FAIL — Layout is changing");
            return stable;
        }
    };

    resize();
    console.log("%c MEHRANDITTOR V3.0 ALPHA R1.4 — STORYLINE ACTIVE",
        "color:#b9b9b9;font-size:16px;font-weight:bold");
})();
/* END — MEHRANDITTOR V3.0 ALPHA R1.4 */
