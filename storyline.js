/* ==========================================================
   MEHRANDITTOR V3.0 ALPHA R1
   STORYLINE — INTERACTIVE NAVIGATION
   ========================================================== */

(() => {
    "use strict";

    const header = document.querySelector(".sl-header");
    const progress = document.querySelector(".sl-progress span");

    const chapters = [
        ...document.querySelectorAll(".sl-chapter")
    ];

    const links = [
        ...document.querySelectorAll(".sl-chapter-nav a")
    ];

    const year = document.querySelector("#sl-year");

    if (year) {
        year.textContent = new Date().getFullYear();
    }

    let queued = false;

    function update() {

        queued = false;

        // Reading progress

        const root = document.documentElement;

        const top = Math.max(0, window.scrollY);

        const range = Math.max(
            1,
            root.scrollHeight - root.clientHeight
        );

        if (progress) {
            progress.style.transform =
                `scaleX(${Math.min(1, top / range)})`;
        }

        // Active chapter detection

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

        // Ensure final chapter is active at page bottom

        if (
            top > 0 &&
            top >= range - 2 &&
            chapters.length
        ) {
            active = chapters[chapters.length - 1].id;
        }

        // Update chapter navigation

        links.forEach(link => {

            if (link.hash === "#" + active) {
                link.setAttribute("aria-current", "location");
            } else {
                link.removeAttribute("aria-current");
            }

        });

    }

    function requestUpdate() {

        if (!queued) {

            queued = true;

            requestAnimationFrame(update);

        }

    }

    // Responsive navigation height

    function resize() {

        if (header) {

            document.documentElement.style.setProperty(
                "--sl-nav-height",
                header.querySelector(".sl-header-inner").offsetHeight + "px"
            );

        }

        requestUpdate();

    }

    // Event listeners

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

        new ResizeObserver(resize).observe(header);

    }

    // Initialization

    resize();

    console.log(
        "%c MEHRANDITTOR V3.0 ALPHA R1 — STORYLINE ACTIVE",
        "color:#b9b9b9;font-size:16px;font-weight:bold"
    );

})();

/* END — MEHRANDITTOR V3.0 ALPHA R1 */
