/* ==========================================================
   MEHRANDITTOR V2.4 ALPHA R10.3
   INTERACTIVE CREDENTIALS ENGINE
   ========================================================== */

(() => {

    "use strict";

    const VERSION = "2.4-alpha-r10.3";

    function initializeCredentials() {

        if (!document.body.classList.contains("certificates-page")) {
            return;
        }

        const section = document.querySelector(".md-credentials-section");

        const index = document.getElementById("md-credential-index");

        const detail = document.getElementById("certificates-list");

        if (!section || !index || !detail) {
            console.warn("Credentials archive structure not found.");
            return;
        }

        if (section.classList.contains("md-credentials-ready")) {
            return;
        }

        const cards = [...detail.querySelectorAll(".certificate-card")];

        if (!cards.length) {
            console.warn("No certificates found.");
            return;
        }

        const buttons = [];

        const reducedMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        );

        let selectedIndex = 0;

        /* ==========================================
           CERTIFICATE SELECTION
           ========================================== */

        function selectCertificate(position, scrollToDetail = false) {

            if (position < 0 || position >= cards.length) {
                return;
            }

            selectedIndex = position;

            cards.forEach((card, i) => {

                const selected = i === position;

                card.hidden = !selected;

                card.classList.toggle(
                    "md-lab-selected",
                    selected
                );

                buttons[i].setAttribute(
                    "aria-pressed",
                    String(selected)
                );

            });

            /* MOBILE DETAIL NAVIGATION */

            if (
                scrollToDetail &&
                window.matchMedia("(max-width: 760px)").matches
            ) {

                detail.scrollIntoView({

                    behavior: reducedMotion.matches
                        ? "instant"
                        : "smooth",

                    block: "nearest"

                });

            }

        }

        /* ==========================================
           GENERATE THE CREDENTIALS INDEX
           ========================================== */

        const fragment = document.createDocumentFragment();

        cards.forEach((card, i) => {

            const title = card.querySelector(".certificate-title")
                ?.textContent.trim() || "Certificate";

            const issuer = card.querySelector(".certificate-org")
                ?.textContent.trim() || "Institution";

            if (!card.id) {
                card.id = `md-credential-${i + 1}`;
            }

            const button = document.createElement("button");

            button.type = "button";

            button.className = "md-index-item";

            button.setAttribute("aria-pressed", "false");

            button.setAttribute("aria-controls", card.id);

            const issuerElement = document.createElement("span");

            issuerElement.className = "md-index-issuer";

            issuerElement.textContent = issuer;

            const titleElement = document.createElement("span");

            titleElement.className = "md-index-title";

            titleElement.textContent = title;

            button.append(issuerElement, titleElement);

            button.addEventListener("click", event => {

                selectCertificate(i, event.detail > 0);

            });

            /* KEYBOARD NAVIGATION */

            button.addEventListener("keydown", event => {

                let nextIndex = i;

                if (event.key === "ArrowDown") {

                    nextIndex = (i + 1) % cards.length;

                } else if (event.key === "ArrowUp") {

                    nextIndex = (i - 1 + cards.length) % cards.length;

                } else if (event.key === "Home") {

                    nextIndex = 0;

                } else if (event.key === "End") {

                    nextIndex = cards.length - 1;

                } else {

                    return;

                }

                event.preventDefault();

                buttons[nextIndex].focus();

                selectCertificate(nextIndex);

            });

            buttons.push(button);

            fragment.appendChild(button);

        });

        /* ==========================================
           ACTIVATE INTERACTIVE LAYOUT
           ========================================== */

        index.replaceChildren(fragment);

        index.hidden = false;

        section.classList.add("md-credentials-ready");

        selectCertificate(0);

        /* ==========================================
           SCROLL REVEAL
           ========================================== */

        if (
            "IntersectionObserver" in window &&
            !reducedMotion.matches
        ) {

            section.classList.add("md-credentials-reveal");

            const observer = new IntersectionObserver(

                entries => {

                    entries.forEach(entry => {

                        if (entry.isIntersecting) {

                            entry.target.classList.add("md-visible");

                            observer.unobserve(entry.target);

                        }

                    });

                },

                {
                    threshold: 0.05
                }

            );

            observer.observe(section);

        }

        /* ==========================================
           PUBLIC DIAGNOSTIC API
           ========================================== */

        window.MD_CREDENTIALS = {

            version: VERSION,

            select(position) {

                if (
                    !Number.isInteger(position) ||
                    position < 1 ||
                    position > cards.length
                ) {

                    console.warn(
                        `Select a certificate from 1 to ${cards.length}.`
                    );

                    return;
                }

                selectCertificate(position - 1);

            },

            report() {

                console.table({

                    Version: VERSION,

                    Certificates: cards.length,

                    IndexItems: buttons.length,

                    CredentialLinks:
                        detail.querySelectorAll(
                            ".certificate-link[href]"
                        ).length,

                    SelectedCertificate: selectedIndex + 1,

                    SelectedTitle:
                        cards[selectedIndex]
                            .querySelector(".certificate-title")
                            ?.textContent.trim(),

                    VisibleCertificates:
                        cards.filter(card => !card.hidden).length,

                    InteractiveLayout:
                        section.classList.contains(
                            "md-credentials-ready"
                        ),

                    H1Count:
                        document.querySelectorAll("h1").length,

                    HorizontalOverflow:
                        document.documentElement.scrollWidth -
                        document.documentElement.clientWidth,

                    PermanentImplementation: true

                });

            }

        };

        console.info(
            "MEHRANDITTOR | Interactive Credentials | " + VERSION
        );

    }

    if (document.readyState === "loading") {

        document.addEventListener(
            "DOMContentLoaded",
            initializeCredentials
        );

    } else {

        initializeCredentials();

    }

})();
