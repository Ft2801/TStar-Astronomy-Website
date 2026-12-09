/* ===================================
   TStar Website — Main JS
   =================================== */

(async () => {
    // --- Load Lenis ---
    await new Promise((resolve) => {
        const s = document.createElement('script');
        s.src = 'https://unpkg.com/lenis@1.1.18/dist/lenis.min.js';
        s.onload = resolve;
        document.head.appendChild(s);
    });

    // --- Lenis Smooth Scroll ---
    const lenis = new Lenis({
        duration: 1.2,
        smoothWheel: true,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t))
    });

    function raf(time) {
        lenis.raf(time);
        requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    // --- Hamburger Menu ---
    const hamburger = document.getElementById('hamburger');
    const headerNav = document.getElementById('header-nav');

    if (hamburger && headerNav) {
        hamburger.addEventListener('click', () => {
            hamburger.classList.toggle('active');
            headerNav.classList.toggle('open');
        });

        headerNav.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', () => {
                hamburger.classList.remove('active');
                headerNav.classList.remove('open');
            });
        });

        document.addEventListener('click', (e) => {
            if (!headerNav.contains(e.target) && !hamburger.contains(e.target)) {
                hamburger.classList.remove('active');
                headerNav.classList.remove('open');
            }
        });
    }

    // --- Progress Bar ---
    const progressBar = document.getElementById('progress-bar');

    function updateProgressBar() {
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const percent = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
        if (progressBar) {
            progressBar.style.width = percent + '%';
        }
    }

    // --- Header scroll effect ---
    const siteHeader = document.getElementById('site-header');

    function handleScroll() {
        const currentScroll = window.pageYOffset;
        if (siteHeader) {
            siteHeader.style.background =
                currentScroll > 100
                    ? 'rgba(10, 14, 23, 0.95)'
                    : 'rgba(10, 14, 23, 0.85)';
        }
        updateProgressBar();
        updateBackToTop(currentScroll);
    }

    window.addEventListener('scroll', handleScroll, { passive: true });

    // --- Back to Top ---
    const backToTop = document.getElementById('back-to-top');

    function updateBackToTop(scrollY) {
        if (!backToTop) return;
        if (scrollY > 500) {
            backToTop.classList.add('visible');
        } else {
            backToTop.classList.remove('visible');
        }
    }

    if (backToTop) {
        backToTop.addEventListener('click', () => {
            lenis.scrollTo(0, { duration: 1.5 });
        });
    }

    // --- Fade-in per line (disabled) ---
    function initFadeLines() {
        // Fade-in effects disabled
    }

    // --- SEARCH ---
    const searchToggle = document.getElementById('search-toggle');
    const searchOverlay = document.getElementById('search-overlay');
    const searchInput = document.getElementById('search-input');
    const searchResults = document.getElementById('search-results');
    const searchClose = document.getElementById('search-close');

    // Build search index from page content
    function buildSearchIndex() {
        const index = [];
        
        // Add global search keywords for better discovery
        const globalKeywords = [
            { title: 'TStar Software', text: 'TStar astronomy software processing' },
            { title: 'Image Processing', text: 'astrophotography image processing FITS' },
            { title: 'Plate Solving', text: 'plate solving astrometry WCS' },
            { title: 'Color Calibration', text: 'color calibration photometric spectrophotometric' },
            { title: 'Image Stacking', text: 'image stacking registration alignment' },
            { title: 'Narrowband Imaging', text: 'narrowband Ha OIII SII filters' },
            { title: 'Deep Sky Objects', text: 'DSO nebula galaxy cluster imaging' },
            { title: 'Star Processing', text: 'star removal enhancement restoration' },
            { title: 'Raw Image Converter', text: 'RAW FITS XISF TIFF PNG conversion' },
            { title: 'AI Denoising', text: 'artificial intelligence denoising cosmic clarity' },
            { title: 'Background Removal', text: 'gradient removal background extraction ABE' },
            { title: 'Channel Management', text: 'channel extraction combination debayer' },
            { title: 'Masking Tools', text: 'mask creation luminance chrominance selection' },
            { title: 'Stretching', text: 'histogram stretching GHS ArcSinh curves' },
            { title: 'Tutorials', text: 'tutorial guide documentation help' }
        ];
        
        globalKeywords.forEach(kw => {
            index.push({
                title: kw.title,
                section: 'Search',
                text: kw.text,
                id: 'overview',
                type: 'keyword'
            });
        });
        
        const sections = document.querySelectorAll('.content-section');

        sections.forEach(section => {
            const sectionId = section.id;
            const titleEl = section.querySelector('.section-title');
            const sectionTitle = titleEl ? titleEl.textContent.trim() : '';

            // Index the section title
            if (sectionTitle) {
                index.push({
                    title: sectionTitle,
                    section: sectionTitle,
                    text: sectionTitle,
                    id: sectionId,
                    type: 'section'
                });
            }

            // Index subsection titles
            const subsections = section.querySelectorAll('.subsection-title');
            subsections.forEach(sub => {
                index.push({
                    title: sub.textContent.trim(),
                    section: sectionTitle,
                    text: sub.textContent.trim(),
                    id: sectionId,
                    type: 'subsection'
                });
            });

            // Index list items
            const items = section.querySelectorAll('.feature-list li');
            items.forEach(item => {
                const strong = item.querySelector('strong');
                const itemTitle = strong ? strong.textContent.replace(':', '').trim() : '';
                const itemText = item.textContent.trim();

                index.push({
                    title: itemTitle || itemText.substring(0, 60),
                    section: sectionTitle,
                    text: itemText,
                    id: sectionId,
                    type: 'feature'
                });
            });

            // Index paragraphs
            const paragraphs = section.querySelectorAll('.container > p');
            paragraphs.forEach(p => {
                const text = p.textContent.trim();
                if (text.length > 20) {
                    index.push({
                        title: text.substring(0, 60) + '...',
                        section: sectionTitle,
                        text: text,
                        id: sectionId,
                        type: 'paragraph'
                    });
                }
            });
        });

        return index;
    }

    let searchIndex = [];

    function highlightMatch(text, query) {
        if (!query) return text;
        const regex = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
        return text.replace(regex, '<mark>$1</mark>');
    }

    function performSearch(query) {
        if (!searchResults) return;

        if (!query || query.length < 2) {
            searchResults.innerHTML = '';
            return;
        }

        const q = query.toLowerCase();
        const results = searchIndex.filter(item =>
            item.text.toLowerCase().includes(q) ||
            item.title.toLowerCase().includes(q)
        ).slice(0, 15);

        if (results.length === 0) {
            searchResults.innerHTML = '<div class="search-no-results">Nessun risultato trovato.</div>';
            return;
        }

        searchResults.innerHTML = results.map(r => {
            const snippet = r.text.length > 120
                ? r.text.substring(0, 120) + '...'
                : r.text;
            return `
                <a href="#${r.id}" class="search-result-item" data-id="${r.id}">
                    <div class="result-section">${r.section}</div>
                    <div class="result-title">${highlightMatch(r.title, query)}</div>
                    <div class="result-snippet">${highlightMatch(snippet, query)}</div>
                </a>
            `;
        }).join('');

        // Click handler for results
        searchResults.querySelectorAll('.search-result-item').forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const targetId = item.getAttribute('data-id');
                closeSearch();
                const target = document.getElementById(targetId);
                if (target) {
                    lenis.scrollTo(target, { offset: -80, duration: 1 });
                }
            });
        });
    }

    function openSearch() {
        if (!searchOverlay) return;
        searchOverlay.classList.add('active');
        if (searchInput) {
            searchInput.value = '';
            searchInput.focus();
        }
        if (searchResults) searchResults.innerHTML = '';
        document.body.style.overflow = 'hidden';
    }

    function closeSearch() {
        if (!searchOverlay) return;
        searchOverlay.classList.remove('active');
        document.body.style.overflow = '';
    }

    if (searchToggle) {
        searchToggle.addEventListener('click', openSearch);
    }

    if (searchClose) {
        searchClose.addEventListener('click', closeSearch);
    }

    if (searchOverlay) {
        searchOverlay.addEventListener('click', (e) => {
            if (e.target === searchOverlay) closeSearch();
        });
    }

    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            performSearch(e.target.value);
        });
    }

    // Keyboard shortcut: Ctrl+K or Escape
    document.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
            e.preventDefault();
            if (searchOverlay && searchOverlay.classList.contains('active')) {
                closeSearch();
            } else {
                openSearch();
            }
        }
        if (e.key === 'Escape' && searchOverlay && searchOverlay.classList.contains('active')) {
            closeSearch();
        }
    });

    // --- Init ---
    initFadeLines();
    searchIndex = buildSearchIndex();

    // --- Image Comparison Slider ---
    const comparisonSlider = document.getElementById('comparisonSlider');
    if (comparisonSlider) {
        const comparisonContainer = comparisonSlider.parentElement;
        const finalImg = document.getElementById('comparisonFinalImg');
        const originalImg = comparisonContainer.querySelector('.comparison-original img');
        
        let isActive = false;

        function getEventX(e, rect) {
            if (e.touches && e.touches.length) return e.touches[0].clientX - rect.left;
            if (typeof e.clientX === 'number') return e.clientX - rect.left;
            return 0;
        }

        function updateSlider(e, force=false) {
            if (!isActive && !force) return;
            const rect = comparisonContainer.getBoundingClientRect();
            let x = getEventX(e, rect);
            x = Math.max(0, Math.min(x, rect.width));
            const percent = (x / rect.width) * 100;

            // Clip the final image from the right using clip-path (inset top right bottom left)
            if (finalImg) finalImg.style.clipPath = `inset(0 ${100 - percent}% 0 0)`;
            comparisonSlider.style.left = percent + '%';
        }

        // Enable dragging
        comparisonSlider.addEventListener('mousedown', (e) => { isActive = true; e.preventDefault(); });
        document.addEventListener('mouseup', () => { isActive = false; });
        document.addEventListener('mousemove', updateSlider);

        // Touch
        comparisonSlider.addEventListener('touchstart', (e) => { isActive = true; e.preventDefault(); });
        document.addEventListener('touchend', () => { isActive = false; });
        document.addEventListener('touchmove', updateSlider, { passive: false });

        // Click anywhere on container to move slider (don't require drag)
        comparisonContainer.addEventListener('click', (e) => { updateSlider(e, true); });

        // Ensure container has same height as the original image to avoid layout shifts
        function syncContainerHeight() {
            if (!originalImg) return;
            const rect = originalImg.getBoundingClientRect();
            comparisonContainer.style.height = rect.height + 'px';
            if (finalImg) {
                finalImg.style.width = rect.width + 'px';
                finalImg.style.height = rect.height + 'px';
            }
        }

        // Initialize at center after images load
        function init() {
            syncContainerHeight();
            const initPercent = 50;
            if (finalImg) finalImg.style.clipPath = `inset(0 ${100 - initPercent}% 0 0)`;
            comparisonSlider.style.left = initPercent + '%';
        }

        if (originalImg && !originalImg.complete) {
            originalImg.addEventListener('load', init);
        } else {
            init();
        }

        // Re-sync on window resize
        window.addEventListener('resize', syncContainerHeight);
    }

    // Hide preloader when page loads
    window.addEventListener('load', () => {
        const preloader = document.getElementById('preloader');
        if (preloader) {
            preloader.classList.add('hidden');
        }
    });

    // bfcache
    window.addEventListener('pageshow', (event) => {
        if (event.persisted) {
            initFadeLines();
            searchIndex = buildSearchIndex();
        }
    });

})();