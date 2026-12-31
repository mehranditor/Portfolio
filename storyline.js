/* ==========================================================
   MEHRANDITTOR V3.0 ALPHA R1.2
   STORYLINE — STABLE INTERACTIVE NAVIGATION
   ========================================================== */

(() => {

    "use strict";

    const root = document.documentElement;

    const header = document.querySelector(".sl-header");

    const progress = document.querySelector(
        ".sl-progress span"
    );

    const chapters = [
        ...document.querySelectorAll(".sl-chapter")
    ];

    const links = [
        ...document.querySelectorAll(".sl-chapter-nav a")
    ];

    const year = document.querySelector("#sl-year");

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );

    if (year) {
        year.textContent = new Date().getFullYear();
    }

    let queued = false;

    /* ======================================================
       READING PROGRESS
       ====================================================== */

    function update() {

        queued = false;

        const top = Math.max(0, window.scrollY);

        const range = Math.max(
            1,
            root.scrollHeight - root.clientHeight
        );

        if (progress) {

            const percentage = Math.min(1, top / range);

            progress.style.transform =
                `scaleX(${percentage})`;

        }

        /* ACTIVE CHAPTER */

        const offset =
            (header?.getBoundingClientRect().height || 0) + 90;

        let active = null;

        for (const chapter of chapters) {

            if (chapter.getBoundingClientRect().top <= offset) {

                active = chapter.id;

            } else {

                break;

            }

        }

        /* FINAL CHAPTER */

        if (
            top > 0 &&
            top >= range - 2 &&
            chapters.length
        ) {

            active = chapters[chapters.length - 1].id;

        }

        /* UPDATE NAVIGATION */

        links.forEach(link => {

            if (link.hash === "#" + active) {

                link.setAttribute(
                    "aria-current",
                    "location"
                );

            } else {

                link.removeAttribute("aria-current");

            }

        });

    }

    function requestUpdate() {

        if (queued) return;

        queued = true;

        requestAnimationFrame(update);

    }

    /* ======================================================
       STABLE NAVIGATION HEIGHT
       ====================================================== */

    function resize() {

        if (header) {

            const height = header.offsetHeight + "px";

            if (
                root.style.getPropertyValue(
                    "--sl-header-offset"
                ) !== height
            ) {

                root.style.setProperty(
                    "--sl-header-offset",
                    height
                );

            }

        }

        requestUpdate();

    }

    /* ======================================================
       CINEMATIC SCROLL REVEAL
       ====================================================== */

    const revealElements = [
        ...document.querySelectorAll(
            ".sl-hero-inner, .sl-chapter"
        )
    ];

    let revealObserver = null;

    if (
        "IntersectionObserver" in window &&
        !reducedMotion.matches
    ) {

        revealObserver = new IntersectionObserver(
            entries => {

                entries.forEach(entry => {

                    if (!entry.isIntersecting) return;

                    entry.target.classList.add(
                        "sl-reveal-active"
                    );

                    revealObserver.unobserve(entry.target);

                });

            },
            {
                threshold: 0.03,
                rootMargin: "0px 0px -40px 0px"
            }
        );

        revealElements.forEach(element => {

            revealObserver.observe(element);

        });

    }

    /* ======================================================
       EVENT LISTENERS
       ====================================================== */

    window.addEventListener(
        "scroll",
        requestUpdate,
        { passive: true }
    );

    window.addEventListener(
        "resize",
        resize,
        { passive: true }
    );

    if (header && "ResizeObserver" in window) {

        const headerObserver = new ResizeObserver(resize);

        headerObserver.observe(header);

    }

    /* ======================================================
       DIAGNOSTIC INTERFACE
       ====================================================== */

    window.MD_STORYLINE = {

        report() {

            console.table({

                Version: "3.0-alpha-r1.2",

                Chapters: chapters.length,

                ChapterLinks: links.length,

                NavigationHeight: header?.offsetHeight,

                HeroHeight:
                    document.querySelector(".sl-hero")
                        ?.offsetHeight,

                DocumentHeight: root.scrollHeight,

                ScrollPosition: window.scrollY,

                RevealElements: revealElements.length,

                RevealedElements:
                    document.querySelectorAll(
                        ".sl-reveal-active"
                    ).length,

                ReducedMotion: reducedMotion.matches,

                HorizontalOverflow: Math.max(
                    0,
                    root.scrollWidth - root.clientWidth
                )

            });

        },

        async stability() {

            const inspect = () => ({

                HeaderHeight: header?.offsetHeight,

                HeroHeight:
                    document.querySelector(".sl-hero")
                        ?.offsetHeight,

                DocumentHeight: root.scrollHeight,

                ScrollPosition: window.scrollY

            });

            const before = inspect();

            await new Promise(resolve =>
                setTimeout(resolve, 3000)
            );

            const after = inspect();

            console.table([
                { State: "Before", ...before },
                { State: "After", ...after }
            ]);

            const stable = Object.keys(before).every(
                key => before[key] === after[key]
            );

            console.log(
                stable
                    ? "PASS — Layout is stable"
                    : "FAIL — Layout is changing"
            );

        }

    };

    /* INITIALIZATION */

    resize();

    console.log(
        "%c MEHRANDITTOR V3.0 ALPHA R1.2 — STORYLINE ACTIVE",
        "color:#b9b9b9;font-size:16px;font-weight:bold"
    );

})();

/* END — MEHRANDITTOR V3.0 ALPHA R1.2 */
