// =========================================================
// 1. GALAXY CANVAS & TWINKLING STARS (GPU OPTIMIZED)
// =========================================================
(function initGalaxy() {
    const canvas = document.getElementById("galaxyCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let width, height, stars = [], shootingStars = [];

    const starColors = [
        "255, 255, 255",
        "246, 227, 180",
        "186, 230, 253",
        "221, 214, 254"
    ];

    function resize() {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
        createStars();
    }

    function createStars() {
        const count = Math.min(200, Math.floor((width * height) / 7500));
        stars = [];
        for (let i = 0; i < count; i++) {
            const isBright = Math.random() > 0.88;
            stars.push({
                x: Math.random() * width,
                y: Math.random() * height,
                radius: isBright ? (Math.random() * 1.3 + 1.0) : (Math.random() * 1.0 + 0.35),
                baseAlpha: isBright ? (Math.random() * 0.35 + 0.55) : (Math.random() * 0.45 + 0.2),
                twinkleSpeed: Math.random() * 0.02 + 0.006,
                twinklePhase: Math.random() * Math.PI * 2,
                driftY: (Math.random() * 0.06 + 0.015),
                color: starColors[Math.floor(Math.random() * starColors.length)],
                flare: isBright && Math.random() > 0.5
            });
        }
    }

    function spawnShootingStar() {
        if (shootingStars.length < 2 && Math.random() < 0.005) {
            shootingStars.push({
                x: Math.random() * width * 0.85,
                y: Math.random() * height * 0.45,
                len: Math.random() * 90 + 60,
                speed: Math.random() * 6 + 5,
                alpha: 1
            });
        }
    }

    function draw() {
        ctx.clearRect(0, 0, width, height);

        for (let i = 0; i < stars.length; i++) {
            const s = stars[i];
            s.twinklePhase += s.twinkleSpeed;
            s.y -= s.driftY;
            if (s.y < -5) {
                s.y = height + 5;
                s.x = Math.random() * width;
            }

            const alpha = Math.max(0.1, Math.min(1, s.baseAlpha + Math.sin(s.twinklePhase) * 0.24));

            ctx.beginPath();
            ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${s.color}, ${alpha})`;
            ctx.fill();

            if (s.flare) {
                ctx.strokeStyle = `rgba(${s.color}, ${alpha * 0.4})`;
                ctx.lineWidth = 0.7;
                const size = s.radius * 3.2;
                ctx.beginPath();
                ctx.moveTo(s.x - size, s.y);
                ctx.lineTo(s.x + size, s.y);
                ctx.moveTo(s.x, s.y - size);
                ctx.lineTo(s.x, s.y + size);
                ctx.stroke();
            }
        }

        spawnShootingStar();
        for (let i = shootingStars.length - 1; i >= 0; i--) {
            const st = shootingStars[i];
            const endX = st.x + st.len;
            const endY = st.y + st.len * 0.45;

            const grad = ctx.createLinearGradient(st.x, st.y, endX, endY);
            grad.addColorStop(0, "rgba(255, 255, 255, 0)");
            grad.addColorStop(1, `rgba(246, 227, 180, ${st.alpha})`);

            ctx.strokeStyle = grad;
            ctx.lineWidth = 1.3;
            ctx.beginPath();
            ctx.moveTo(st.x, st.y);
            ctx.lineTo(endX, endY);
            ctx.stroke();

            st.x += st.speed;
            st.y += st.speed * 0.45;
            st.alpha -= 0.016;

            if (st.alpha <= 0) {
                shootingStars.splice(i, 1);
            }
        }

        requestAnimationFrame(draw);
    }

    window.addEventListener("resize", resize, { passive: true });
    resize();
    draw();
})();

// =========================================================
// 2. BUTTERY LENIS SMOOTH SCROLL + GSAP SYNC
// =========================================================
const mainHeader = document.getElementById("mainHeader");

const lenis = new Lenis({
    lerp: 0.085,
    wheelMultiplier: 0.95,
    touchMultiplier: 1.5,
    smoothWheel: true
});

lenis.on("scroll", ScrollTrigger.update);

gsap.ticker.add((time) => {
    lenis.raf(time * 1000);
});
gsap.ticker.lagSmoothing(0);

// Pengunci scroll-spy saat menu diklik
let lockedSection = null;
let scrollLockTimer = null;
let moveSliderFn = null;

// Buat elemen pil aktif meluncur otomatis di dalam .nav-scroll
const navScroll = document.getElementById("navLinks");
const activeSlider = document.createElement("div");
activeSlider.className = "nav-active-slider";
activeSlider.setAttribute("aria-hidden", "true");
if (navScroll) {
    navScroll.prepend(activeSlider);
}

function positionActiveSlider(targetLink, instant = false) {
    if (!navScroll || !targetLink) return;

    if (window.innerWidth <= 960) {
        activeSlider.style.opacity = "0";
        return;
    }

    const parentRect = navScroll.getBoundingClientRect();
    const itemRect = targetLink.getBoundingClientRect();
    const topPos = itemRect.top - parentRect.top + navScroll.scrollTop;

    if (moveSliderFn) {
        moveSliderFn(topPos, itemRect.height, instant);
    } else {
        activeSlider.style.transform = `translate3d(0, ${topPos}px, 0)`;
        activeSlider.style.height = `${itemRect.height}px`;
        activeSlider.style.opacity = "1";
    }
}

function setActiveNavPill(targetSection, instant = false) {
    let matchedLink = null;
    document.querySelectorAll(".nav-link").forEach((link) => {
        const secName = link.dataset.section;
        if (secName) {
            const isMatch = secName === targetSection;
            link.classList.toggle("active-pill", isMatch);
            if (isMatch) matchedLink = link;
        }
    });
    if (matchedLink) {
        positionActiveSlider(matchedLink, instant);
    }
}

// Smooth Anchor Navigation
document.querySelectorAll('a[href*="#"]').forEach((anchor) => {
    anchor.addEventListener("click", (e) => {
        const href = anchor.getAttribute("href");
        const hashIndex = href.indexOf("#");
        if (hashIndex !== -1) {
            const targetId = href.slice(hashIndex);
            const targetEl = document.querySelector(targetId);
            if (targetEl && targetId.length > 1) {
                e.preventDefault();

                const targetName = targetId.replace("#", "");
                lockedSection = targetName;
                setActiveNavPill(targetName);

                clearTimeout(scrollLockTimer);
                scrollLockTimer = setTimeout(() => {
                    lockedSection = null;
                }, 1400);

                const offsetVal = window.innerWidth > 960 ? -20 : -85;
                lenis.scrollTo(targetEl, {
                    offset: offsetVal,
                    duration: 1.25,
                    easing: (t) => 1 - Math.pow(1 - t, 4),
                    onComplete: () => {
                        lockedSection = null;
                        clearTimeout(scrollLockTimer);
                    }
                });
            }
        }
    });
});

// =========================================================
// 3. GSAP + SCROLLTRIGGER ANIMATIONS
// =========================================================
gsap.registerPlugin(ScrollTrigger);

const heroTl = gsap.timeline({ defaults: { ease: "expo.out" } });
heroTl
    .from(".hero-box", {
        opacity: 0,
        y: 28,
        scale: 0.99,
        duration: 1.0,
        clearProps: "transform"
    })
    .from(".hero-anim", {
        opacity: 0,
        y: 20,
        duration: 0.85,
        stagger: 0.09,
        clearProps: "transform"
    }, "-=0.65");

gsap.to(".orb-1", {
    y: 160,
    x: -60,
    force3D: true,
    scrollTrigger: { trigger: "body", start: "top top", end: "bottom bottom", scrub: 1.8 }
});

gsap.to(".orb-2", {
    y: -180,
    x: 80,
    force3D: true,
    scrollTrigger: { trigger: "body", start: "top top", end: "bottom bottom", scrub: 2.2 }
});

gsap.to(".orb-3", {
    y: -140,
    x: -40,
    force3D: true,
    scrollTrigger: { trigger: "body", start: "top top", end: "bottom bottom", scrub: 1.6 }
});

document.querySelectorAll(".reveal-group").forEach((group) => {
    const items = group.querySelectorAll(".reveal-item");
    gsap.from(items, {
        opacity: 0,
        y: 24,
        duration: 0.85,
        stagger: 0.08,
        ease: "expo.out",
        clearProps: "transform",
        scrollTrigger: {
            trigger: group,
            start: "top 86%",
            once: true
        }
    });
});

// =========================================================
// 4. SIDEBAR SPOTLIGHT, COMMAND PALETTE, SPRING PILL & BUBBLE
// =========================================================
(async function initSidebarAndMotion() {
    const navBubble = document.getElementById("navBubble");
    const navLinks = document.querySelectorAll(".nav-link");
    const quickInput = document.getElementById("quickJumpInput");
    const quickResults = document.getElementById("quickResults");

    // Efek cahaya spotlight pada kotak navigasi (RAF-throttled)
    if (mainHeader) {
        let navTicking = false;
        mainHeader.addEventListener("mousemove", (e) => {
            if (!navTicking) {
                requestAnimationFrame(() => {
                    const rect = mainHeader.getBoundingClientRect();
                    mainHeader.style.setProperty("--nav-mouse-x", `${e.clientX - rect.left}px`);
                    mainHeader.style.setProperty("--nav-mouse-y", `${e.clientY - rect.top}px`);
                    navTicking = false;
                });
                navTicking = true;
            }
        }, { passive: true });
    }

    // Tandai halaman aktif (untuk momentmu.html & heic2jpg-pro.html)
    const currentFile = window.location.pathname.split("/").pop() || "index.html";
    let initialActive = document.querySelector(".nav-link.active-pill");

    navLinks.forEach((link) => {
        const href = link.getAttribute("href");
        if (href === currentFile) {
            navLinks.forEach((l) => l.classList.remove("active-pill"));
            link.classList.add("active-pill");
            initialActive = link;
        }
    });

    requestAnimationFrame(() => {
        if (initialActive) positionActiveSlider(initialActive, true);
    });

    window.addEventListener("resize", () => {
        const currentActive = document.querySelector(".nav-link.active-pill");
        if (currentActive) positionActiveSlider(currentActive, true);
    }, { passive: true });

    // Scroll-Spy mengikuti urutan halaman index.html
    const sections = ["about", "products", "contact"]
        .map((id) => document.getElementById(id))
        .filter(Boolean)
        .sort((a, b) => a.offsetTop - b.offsetTop);

    function updateActiveNavOnScroll() {
        if (sections.length === 0 || lockedSection) return;

        const scrollPos = window.scrollY + 240;
        let activeId = "home";

        sections.forEach((sec) => {
            if (scrollPos >= sec.offsetTop) {
                activeId = sec.id;
            }
        });

        if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 40) {
            activeId = sections[sections.length - 1].id;
        }

        const currentActiveLink = document.querySelector(".nav-link.active-pill");
        if (!currentActiveLink || currentActiveLink.dataset.section !== activeId) {
            setActiveNavPill(activeId);
        }
    }

    if (sections.length > 0) {
        window.addEventListener("scroll", updateActiveNavOnScroll, { passive: true });
        updateActiveNavOnScroll();
    }

    // Quick Jump Command Palette + Ctrl/Cmd + K
    if (quickInput && quickResults) {
        const searchIndex = [
            { title: "Home — Studio Suite", sub: "Section • Top Overview", href: "index.html#home" },
            { title: "About BGSoft Studio", sub: "Section • Mission & Philosophy", href: "index.html#about" },
            { title: "All Products (2)", sub: "Catalog • Windows Desktop Suite", href: "products.html" },
            { title: "MomentMu v1.0", sub: "App • EXIF Photo & Video Organizer", href: "momentmu.html" },
            { title: "Download MomentMu (.exe)", sub: "Action • Windows 64-bit", href: "momentmu.html" },
            { title: "HEIC2JPG Pro v1.0", sub: "App • Batch HEIC to JPG Converter", href: "heic2jpg-pro.html" },
            { title: "Download HEIC2JPG Pro (.exe)", sub: "Action • Windows 64-bit", href: "heic2jpg-pro.html" },
            { title: "Contact & GitHub", sub: "Section • Support & Repositories", href: "index.html#contact" }
        ];

        function renderQuickResults(query) {
            const q = query.toLowerCase().trim();
            if (!q) {
                quickResults.classList.remove("open");
                quickResults.innerHTML = "";
                return;
            }

            const matches = searchIndex.filter(
                (item) => item.title.toLowerCase().includes(q) || item.sub.toLowerCase().includes(q)
            );

            if (matches.length === 0) {
                quickResults.innerHTML = `<div class="quick-empty">No matching tool or section</div>`;
            } else {
                quickResults.innerHTML = matches
                    .map(
                        (item) => `
                        <a href="${item.href}" class="quick-result-item">
                            <strong>${item.title}</strong>
                            <span>${item.sub}</span>
                        </a>`
                    )
                    .join("");
            }
            quickResults.classList.add("open");
        }

        document.addEventListener("keydown", (e) => {
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
                e.preventDefault();
                quickInput.focus();
                quickInput.select();
            } else if (e.key === "Escape") {
                quickResults.classList.remove("open");
                quickInput.blur();
            }
        });

        quickInput.addEventListener("input", () => renderQuickResults(quickInput.value));

        quickResults.addEventListener("click", (e) => {
            const link = e.target.closest("a");
            if (link) {
                const href = link.getAttribute("href");
                const hashIndex = href.indexOf("#");
                if (hashIndex !== -1) {
                    const targetId = href.slice(hashIndex);
                    const targetEl = document.querySelector(targetId);
                    if (targetEl) {
                        e.preventDefault();
                        const targetName = targetId.replace("#", "");
                        lockedSection = targetName;
                        setActiveNavPill(targetName);
                        lenis.scrollTo(targetEl, {
                            offset: window.innerWidth > 960 ? -20 : -85,
                            duration: 1.2,
                            onComplete: () => { lockedSection = null; }
                        });
                    }
                }
            }
            quickResults.classList.remove("open");
            quickInput.value = "";
        });

        document.addEventListener("click", (e) => {
            if (!e.target.closest(".sidebar-search-wrap")) {
                quickResults.classList.remove("open");
            }
        });
    }

    // Motion Spring Physics untuk Nav Slider, Nav Bubble, Tombol & Kartu
    try {
        const { animate, hover, press, spring } = await import("https://cdn.jsdelivr.net/npm/motion@12.4.7/+esm");

        // Selaraskan animasi spring & posisi instan melalui Motion agar bebas konflik transform
        moveSliderFn = (topPos, height, instant = false) => {
            animate(
                activeSlider,
                { y: topPos, height, opacity: 1 },
                instant
                    ? { duration: 0 }
                    : { type: spring, stiffness: 360, damping: 28 }
            );
        };

        // Posisikan ulang dengan Motion setelah modul siap
        const readyActive = document.querySelector(".nav-link.active-pill");
        if (readyActive) positionActiveSlider(readyActive, true);

        // Animasi spring untuk gelembung hover transparan
        if (navScroll && navBubble) {
            navLinks.forEach((link) => {
                link.addEventListener("mouseenter", () => {
                    if (window.innerWidth <= 960 || link.classList.contains("active-pill")) {
                        animate(navBubble, { opacity: 0 }, { duration: 0.15 });
                        return;
                    }
                    const parentRect = navScroll.getBoundingClientRect();
                    const itemRect = link.getBoundingClientRect();
                    animate(
                        navBubble,
                        {
                            y: itemRect.top - parentRect.top + navScroll.scrollTop,
                            height: itemRect.height,
                            opacity: 1
                        },
                        { type: spring, stiffness: 380, damping: 26 }
                    );
                });
            });

            navScroll.addEventListener("mouseleave", () => {
                animate(navBubble, { opacity: 0 }, { duration: 0.2 });
            });
        }

        hover(".motion-btn", (el) => {
            animate(el, { scale: 1.03, y: -2 }, { type: spring, stiffness: 320, damping: 24 });
            return () => animate(el, { scale: 1, y: 0 }, { type: spring, stiffness: 320, damping: 26 });
        });

        press(".motion-btn", (el) => {
            animate(el, { scale: 0.97 }, { type: spring, stiffness: 450, damping: 26 });
            return () => animate(el, { scale: 1.03 }, { type: spring, stiffness: 450, damping: 26 });
        });

        hover(".motion-card", (el) => {
            animate(el, { y: -5 }, { type: spring, stiffness: 260, damping: 24 });
            return () => animate(el, { y: 0 }, { type: spring, stiffness: 260, damping: 26 });
        });

        hover(".motion-tilt", (el) => {
            const logo = el.querySelector(".app-logo");
            if (logo) animate(logo, { scale: 1.06, rotate: -2, y: -3 }, { type: spring, stiffness: 280, damping: 22 });
            return () => {
                if (logo) animate(logo, { scale: 1, rotate: 0, y: 0 }, { type: spring, stiffness: 280, damping: 24 });
            };
        });
    } catch (err) {
        // Fallback otomatis jika offline
    }
})();

// =========================================================
// 5. RAF-THROTTLED GLASS SPOTLIGHT ON CARDS
// =========================================================
document.querySelectorAll(".glass-panel").forEach((panel) => {
    let ticking = false;
    panel.addEventListener("mousemove", (e) => {
        if (!ticking) {
            requestAnimationFrame(() => {
                const rect = panel.getBoundingClientRect();
                panel.style.setProperty("--mouse-x", `${e.clientX - rect.left}px`);
                panel.style.setProperty("--mouse-y", `${e.clientY - rect.top}px`);
                ticking = false;
            });
            ticking = true;
        }
    }, { passive: true });
});

// =========================================================
// 6. MOBILE DRAWER & COPYRIGHT YEAR
// =========================================================
const menuToggle = document.getElementById("menuToggle");
const navDrawer = document.getElementById("navDrawer");

if (menuToggle && navDrawer) {
    menuToggle.addEventListener("click", () => {
        const isOpen = navDrawer.classList.toggle("active");
        menuToggle.setAttribute("aria-expanded", isOpen);
    });

    document.querySelectorAll(".nav-link").forEach((link) => {
        link.addEventListener("click", () => {
            navDrawer.classList.remove("active");
            menuToggle.setAttribute("aria-expanded", "false");
        });
    });
}

const yearEl = document.getElementById("year");
if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
}