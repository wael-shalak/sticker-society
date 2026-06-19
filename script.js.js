/**
 * ==========================================================================
 * KEFRAYA STICKERS SOCIETY - CORE LOGIC CONTROLLER
 * ==========================================================================
 */

document.addEventListener("DOMContentLoaded", () => {
    initAppCore();
    renderFloatingBackgroundDecorations();
    generateStickerVaultInventory();
    initGlobalEventListeners();
    updateLiveModerationQueueUI();
});

// State Management Context
const AppState = {
    isAuthenticated: false,
    activeTheme: 'light',
    currentView: 'home',
    // STEP 3: CONFIGURE YOUR LOGIN CREDENTIALS SECURITY OBJECT BELOW IF NEEDED
    authCredentials: {
        username: "admin",
        password: "admin123"
    },
    // Array catalog for testing/rendering layout elements
    emojisFallback: ["🔥", "😎", "😂", "🎭", "🐱", "🚀", "💥", "👀", "🍕", "💡", "🧠", "🎉", "👑", "🎯", "🥑", "🦄"]
};

/**
 * Loading screen sequence and default dynamic UI setup hooks
 */
function initAppCore() {
    // Check local session persistence to ease testing workflow
    if (localStorage.getItem('kefraya_auth') === 'true') {
        AppState.isAuthenticated = true;
    }

    setTimeout(() => {
        const loader = document.getElementById("loading-screen");
        loader.classList.add("fade-out");
        
        if (AppState.isAuthenticated) {
            showMainApplication();
        } else {
            showAuthenticationGateway();
        }
    }, 1500);

    // Seed custom showcase picker component
    pickRandomShowcaseSticker();
    setInterval(pickRandomShowcaseSticker, 7000);
}

/**
 * Auth Router Guards Management
 */
function showAuthenticationGateway() {
    document.getElementById("main-app").classList.add("hidden");
    document.getElementById("login-view").classList.remove("hidden");
}

function showMainApplication() {
    document.getElementById("login-view").classList.add("hidden");
    document.getElementById("main-app").classList.remove("hidden");
    handleClientRouting(window.location.hash || '#home');
    triggerCounterAnimations();
}

/**
 * Handle central event listeners initialization
 */
function initGlobalEventListeners() {
    // Authentication submission processing
    document.getElementById("login-form").addEventListener("submit", (e) => {
        e.preventDefault();
        const userIn = document.getElementById("username").value.trim();
        const passIn = document.getElementById("password").value;
        const errBox = document.getElementById("login-error");

        if (userIn === AppState.authCredentials.username && passIn === AppState.authCredentials.password) {
            AppState.isAuthenticated = true;
            localStorage.setItem('kefraya_auth', 'true');
            errBox.classList.add("hidden");
            confetti({ particleCount: 150, spread: 80, origin: { y: 0.6 } });
            showMainApplication();
        } else {
            errBox.textContent = "❌ Invalid key tokens. Access denied to elite sticker vaults.";
            errBox.classList.remove("hidden");
            errBox.style.animation = "shake 0.3s ease-in-out alternate 2";
        }
    });

    // Logout handling routine
    document.getElementById("logout-btn").addEventListener("click", () => {
        AppState.isAuthenticated = false;
        localStorage.removeItem('kefraya_auth');
        window.location.hash = "";
        showAuthenticationGateway();
    });

    // Theme Switch Controller Pipeline Hooks
    const themeBtn = document.getElementById("theme-toggle");
    themeBtn.addEventListener("click", () => {
        const rootNode = document.documentElement;
        if (rootNode.getAttribute("data-theme") === "light") {
            rootNode.setAttribute("data-theme", "dark");
            themeBtn.innerHTML = '<i class="fa-solid fa-sun"></i>';
        } else {
            rootNode.setAttribute("data-theme", "light");
            themeBtn.innerHTML = '<i class="fa-solid fa-moon"></i>';
        }
    });

    // Client routing tracking hash changes
    window.addEventListener("hashchange", () => {
        if (AppState.isAuthenticated) {
            handleClientRouting(window.location.hash);
        }
    });

    // Mobile Hamburger Command Navigation toggler
    const burger = document.getElementById("hamburger");
    const menu = document.getElementById("nav-menu");
    burger.addEventListener("click", () => {
        menu.classList.toggle("mobile-open");
        burger.innerHTML = menu.classList.contains("mobile-open") ? '<i class="fa-solid fa-xmark"></i>' : '<i class="fa-solid fa-bars"></i>';
    });

    // Floating file input display renderer trigger pipeline logic
    const dropzone = document.getElementById("dropzone");
    const fileInput = document.getElementById("sticker-file-input");
    const previewZone = document.getElementById("file-preview-zone");
    const promptZone = dropzone.querySelector(".dropzone-prompt");
    const renderImg = document.getElementById("img-render-preview");

    fileInput.addEventListener("change", (e) => {
        const targetFile = e.target.files[0];
        if (targetFile) {
            const reader = new FileReader();
            reader.onload = (event) => {
                renderImg.src = event.target.result;
                promptZone.classList.add("hidden");
                previewZone.classList.remove("hidden");
            };
            reader.readAsDataURL(targetFile);
        }
    });

    document.getElementById("remove-img-btn").addEventListener("click", (e) => {
        e.stopPropagation();
        fileInput.value = "";
        renderImg.src = "";
        previewZone.classList.add("hidden");
        promptZone.classList.remove("hidden");
    });

    // Sticker Submission Form Broadcast pipeline connection routing
    document.getElementById("sticker-upload-form").addEventListener("submit", async (e) => {
        e.preventDefault();
        
        const payloadData = {
            name: document.getElementById("submitter-name").value.trim(),
            title: document.getElementById("sticker-title").value.trim(),
            desc: document.getElementById("sticker-desc").value.trim(),
            timestamp: Date.now(),
            mockImg: AppState.emojisFallback[Math.floor(Math.random() * AppState.emojisFallback.length)]
        };

        await FirebaseEngine.uploadStickerIdea(payloadData);
        
        // Success presentation and feedback mechanisms
        confetti({ particleCount: 100, spread: 70, colors: ['#0f2042', '#00a896', '#f72585'] });
        alert("🎉 Success! Your creative idea was processed into the live Firestore tracking validation queue.");
        
        // Reset form controls layout
        document.getElementById("sticker-upload-form").reset();
        document.getElementById("remove-img-btn").click();
        updateLiveModerationQueueUI();
    });

    // Message transmission dispatcher validation toast simulation
    document.getElementById("contact-message-form").addEventListener("submit", (e) => {
        e.preventDefault();
        alert("📨 Security Transmission Successful! Your message payload has been securely routed.");
        document.getElementById("contact-message-form").reset();
    });

    // Search input monitoring pipeline filtering sticker asset cards
    document.getElementById("gallery-search").addEventListener("input", filterStickerCatalogView);

    // Gallery Category filtering controls integration routing hooks
    const catBtns = document.querySelectorAll(".filter-btn");
    catBtns.forEach(btn => {
        btn.addEventListener("click", () => {
            catBtns.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            filterStickerCatalogView();
        });
    });

    // Scroll performance tracker logic positioning scroll up controller
    const topBtn = document.getElementById("scroll-to-top");
    window.addEventListener("scroll", () => {
        if (window.scrollY > 400) { topBtn.classList.add("show"); }
        else { topBtn.classList.remove("show"); }
    });
    topBtn.addEventListener("click", () => { window.scrollTo({ top: 0, behavior: "smooth" }); });

    // Collapsible FAQ logic control matrix layout tracking accordion operations
    document.querySelectorAll(".faq-question").forEach(item => {
        item.addEventListener("click", () => {
            const p = item.parentElement;
            p.classList.toggle("open");
        });
    });
}

/**
 * SPA Central Dynamic Routing Matrix Logic Engine
 */
function handleClientRouting(hashToken) {
    const rawTarget = hashToken.replace('#', '') || 'home';
    const targetViewId = `${rawTarget}-view`;
    
    const targetElement = document.getElementById(targetViewId);
    if (!targetElement) return;

    // Toggle structural dynamic layout classes across view sets
    document.querySelectorAll(".page-view").forEach(view => view.classList.add("hidden"));
    targetElement.classList.remove("hidden");

    // Realign navigation state links highlights
    document.querySelectorAll(".nav-link").forEach(link => {
        link.classList.remove("active");
        if (link.getAttribute("href") === hashToken) link.classList.add("active");
    });

    // Collapse mobile expansion menu systems automatically if targeted during execution path
    document.getElementById("nav-menu").classList.remove("mobile-open");

    window.scrollTo({ top: 0 });
    AppState.currentView = rawTarget;
}

/**
 * Generate 100 Dynamic Sticker Cards inside Grid Vault Component Frame
 * STEP 4: AS YOU UPLOAD YOUR FILES IN PATH DIRECTORIES WITH EXTENSION FILENAMES 
 * 'sticker001.jpg' UNTIL 'sticker100.jpg', TEMPLATES AUTOMATICALLY RESOLVE IMAGE GRAPHICS.
 */
function generateStickerVaultInventory() {
    const targetGrid = document.getElementById("main-sticker-gallery-grid");
    const trendingPreviewGrid = document.getElementById("featured-grid-container");
    targetGrid.innerHTML = "";
    
    let fragments = document.createDocumentFragment();
    let trendFragments = document.createDocumentFragment();

    const mockCategories = ["trending", "reactions", "memes"];

    for (let index = 1; index <= 100; index++) {
        // Pads string number sequentially into 3 characters tracking files: sticker001.jpg, sticker002.jpg ... etc
        const filenameIndex = String(index).padStart(3, '0');
        const calculatedFilename = `sticker${filenameIndex}.jpg`;
        const contextualCategory = mockCategories[index % mockCategories.length];
        
        const card = document.createElement("div");
        card.className = "sticker-card";
        card.setAttribute("data-id", filenameIndex);
        card.setAttribute("data-category", contextualCategory);

        // Fallback visual emoji text icon if real files haven't been copied to local server asset base paths yet
        const emojiPlaceholder = AppState.emojisFallback[index % AppState.emojisFallback.length];

        card.innerHTML = `
            <div class="sticker-img-container">
                <img src="${calculatedFilename}" alt="Sticker ${filenameIndex}" onerror="this.onerror=null; this.parentElement.innerHTML='<span style=\'font-size:4rem;\'>${emojiPlaceholder}</span><br><small style=\'position:absolute; bottom:8px; left:0; right:0; opacity:0.5; font-size:10px;\'>${calculatedFilename} missing</small>';">
            </div>
            <h4>Society Sticker #${filenameIndex}</h4>
            <span class="tag">${contextualCategory}</span>
        `;

        fragments.appendChild(card);

        // Populate top trending selection panel directly inside the homepage showcase grid section too
        if (index <= 4) {
            const previewClone = card.cloneNode(true);
            trendFragments.appendChild(previewClone);
        }
    }

    targetGrid.appendChild(fragments);
    trendingPreviewGrid.appendChild(trendFragments);
}

/**
 * Filter implementation mechanism matching search tokens or filter tab categories
 */
function filterStickerCatalogView() {
    const query = document.getElementById("gallery-search").value.toLowerCase().trim();
    const activeCategory = document.querySelector(".filter-btn.active").getAttribute("data-category");
    const cards = document.querySelectorAll("#main-sticker-gallery-grid .sticker-card");

    cards.forEach(card => {
        const id = card.getAttribute("data-id").toLowerCase();
        const category = card.getAttribute("data-category");
        
        const matchSearch = id.includes(query) || query === "";
        const matchCategory = activeCategory === "all" || category === activeCategory;

        if (matchSearch && matchCategory) {
            card.style.display = "block";
        } else {
            card.style.display = "none";
        }
    });
}

/**
 * Pull and render submission queue trackers directly from the Firestore communication hub layer
 */
async function updateLiveModerationQueueUI() {
    const queueGrid = document.getElementById("live-moderation-queue");
    if (!queueGrid) return;

    const currentRecords = await FirebaseEngine.fetchModerationQueue();
    queueGrid.innerHTML = "";

    if (currentRecords.length === 0) {
        queueGrid.innerHTML = "<p style='grid-column: 1/-1; text-align:center; color: var(--text-muted);'>Queue currently pristine empty. All clear!</p>";
        return;
    }

    currentRecords.forEach(item => {
        const node = document.createElement("div");
        node.className = "queue-card";
        node.innerHTML = `
            <div style="font-size:32px; background:var(--brand-light-bg); border-radius:8px; padding:10px; display:flex; align-items:center; justify-content:center; width:60px; height:60px;">${item.mockImg || '🖼️'}</div>
            <div style="flex:1;">
                <h4 style="margin-bottom:2px;">${item.title}</h4>
                <p style="font-size:13px; color: var(--text-muted); margin-bottom:6px;">${item.desc}</p>
                <div style="display:flex; justify-content:space-between; font-size:11px; font-weight:600; color:var(--brand-secondary);">
                    <span>By: ${item.name}</span>
                    <span>Status: Awaiting Review</span>
                </div>
            </div>
        `;
        queueGrid.appendChild(node);
    });
}

/**
 * Pick Random selection snippet to display on custom showcases blocks panels
 */
function pickRandomShowcaseSticker() {
    const box = document.getElementById("random-sticker-box");
    if (!box) return;
    const randomId = String(Math.floor(Math.random() * 100) + 1).padStart(3, '0');
    const pickEmoji = AppState.emojisFallback[Math.floor(Math.random() * AppState.emojisFallback.length)];
    box.innerHTML = `🌟 Sticker #${randomId} ${pickEmoji} — Live Active Match!`;
}

/**
 * Progressive dashboard counters incremental framework calculator routines
 */
function triggerCounterAnimations() {
    const counters = document.querySelectorAll(".counter-num");
    counters.forEach(counter => {
        counter.innerText = "0";
        const updateCounter = () => {
            const target = +counter.getAttribute("data-target");
            const baseValue = +counter.innerText;
            const incrementStep = target / 60; // Smooth transitions step size factor allocation

            if (baseValue < target) {
                counter.innerText = `${Math.ceil(baseValue + incrementStep)}`;
                setTimeout(updateCounter, 20);
            } else {
                counter.innerText = target.toLocaleString();
            }
        };
        updateCounter();
    });
}

/**
 * Generate structural decorative canvas layers to enhance community aesthetics feel
 */
function renderFloatingBackgroundDecorations() {
    const space = document.getElementById("floating-stickers");
    if (!space) return;
    
    for (let count = 0; count < 12; count++) {
        const item = document.createElement("div");
        item.className = "floating-element";
        item.innerText = AppState.emojisFallback[count % AppState.emojisFallback.length];
        item.style.left = `${Math.random() * 90}%`;
        item.style.animationDelay = `${Math.random() * 8}s`;
        item.style.animationDuration = `${10 + Math.random() * 10}s`;
        space.appendChild(item);
    }
}