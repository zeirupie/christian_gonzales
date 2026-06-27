document.addEventListener("DOMContentLoaded", () => {
    
    // ==========================================
    // 1. CAROUSEL SLIDER ENGINE WORKFLOW (WITH INFINITE LOOPING)
    // ==========================================
    const track = document.getElementById('imageTrack');
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    const dotsContainer = document.getElementById('sliderDots');
    const images = track.querySelectorAll('img');
    const menuToggle = document.getElementById('menuToggle');
    const siteNav = document.getElementById('siteNav');
    const themeToggle = document.getElementById('themeToggle');
    let currentIndex = 0;

    const savedTheme = localStorage.getItem('theme');
    const prefersLight = window.matchMedia('(prefers-color-scheme: light)').matches;
    const initialTheme = savedTheme || (prefersLight ? 'light' : 'dark');

    function applyTheme(theme) {
        document.body.classList.toggle('light-mode', theme === 'light');
        document.body.setAttribute('data-theme', theme);
        if (themeToggle) {
            const icon = themeToggle.querySelector('i');
            themeToggle.setAttribute('aria-pressed', String(theme === 'light'));
            themeToggle.setAttribute('aria-label', theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode');
            if (icon) {
                icon.className = theme === 'light' ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
            }
        }
    }

    applyTheme(initialTheme);

    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            const nextTheme = document.body.classList.contains('light-mode') ? 'dark' : 'light';
            localStorage.setItem('theme', nextTheme);
            applyTheme(nextTheme);
        });
    }

    // Build navigation points dynamically
    images.forEach((_, index) => {
        const dot = document.createElement('div');
        dot.classList.add('dot');
        if (index === 0) dot.classList.add('active');
        dot.addEventListener('click', () => goToSlide(index));
        dotsContainer.appendChild(dot);
    });

    const dots = dotsContainer.querySelectorAll('.dot');

    function updateDots(activeIndex) {
        dots.forEach((dot, index) => dot.classList.toggle('active', index === activeIndex));
    }

    function goToSlide(index) {
        track.scrollTo({ left: track.clientWidth * index, behavior: 'smooth' });
        currentIndex = index;
        updateDots(index);
    }

    // Next Button Actions - Loops back to index 0 if clicked at the end of the line
    nextBtn.addEventListener('click', () => {
        if (currentIndex < images.length - 1) {
            prevBtn.setAttribute('style', 'display: block;'); 
            goToSlide(currentIndex + 1);
            nextBtn.setAttribute('style', 'display: none;'); 
        } else {
           
        }
    });

    // Previous Button Actions - Loops to the final index if clicked at the beginning
    prevBtn.addEventListener('click', () => {
        if (currentIndex > 0) {
            nextBtn.setAttribute('style', 'display: block;');
            goToSlide(currentIndex - 1);
            prevBtn.setAttribute('style', 'display: none;'); // Hide the previous button when at the first image
        } else {
            prevBtn.setAttribute('style', 'display: none;'); // Hide the previous button when at the first image
        }
    });

    // Mobile navigation toggle
    if (menuToggle && siteNav) {
        menuToggle.addEventListener('click', () => {
            const isOpen = siteNav.classList.toggle('open');
            menuToggle.classList.toggle('is-active', isOpen);
            menuToggle.setAttribute('aria-expanded', String(isOpen));
        });

        siteNav.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                if (window.innerWidth <= 900) {
                    siteNav.classList.remove('open');
                    menuToggle.classList.remove('is-active');
                    menuToggle.setAttribute('aria-expanded', 'false');
                }
            });
        });
    }

    // Adaptive layout structural recalculations during manual window resizing
    window.addEventListener('resize', () => {
        track.scrollTo({ left: track.clientWidth * currentIndex, behavior: 'instant' });

        if (window.innerWidth > 900 && siteNav) {
            siteNav.classList.remove('open');
            menuToggle?.classList.remove('is-active');
            menuToggle?.setAttribute('aria-expanded', 'false');
        }
    });


    // ==========================================
    // 2. PORTFOLIO SHOWCASE VISIBILITY CONTROLLER
    // ==========================================
    let currentFilter = 'all';
    let isExpanded = false;
    const itemsLimit = 2; // Default visible card container count ceiling

    const filterButtons = document.querySelectorAll('.filter-btn');
    const toggleProjectsBtn = document.getElementById('toggleProjectsBtn');

    filterButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            currentFilter = e.currentTarget.getAttribute('data-filter');
            isExpanded = false; // Reset pagination block expansion status instantly on tag swaps

            filterButtons.forEach(btn => btn.classList.remove('active-filter'));
            e.currentTarget.classList.add('active-filter');

            applyVisibilityRules();
        });
    });

    function applyVisibilityRules() {
        const cards = document.querySelectorAll('.project-card');
        let matchingCount = 0;

        cards.forEach(card => {
            const itemCat = card.getAttribute('data-category');
            
            if (currentFilter === 'all' || itemCat === currentFilter) {
                card.classList.remove('hidden-by-filter');
                matchingCount++;
                
                if (!isExpanded && matchingCount > itemsLimit) {
                    card.classList.add('hidden-by-limit');
                } else {
                    card.classList.remove('hidden-by-limit');
                }
            } else {
                card.classList.add('hidden-by-filter');
                card.classList.remove('hidden-by-limit');
            }
        });

        if (matchingCount > itemsLimit) {
            toggleProjectsBtn.style.display = 'inline-block';
            toggleProjectsBtn.innerText = isExpanded ? 'Show Less' : 'View More Items';
        } else {
            toggleProjectsBtn.style.display = 'none';
        }
    }

    toggleProjectsBtn.addEventListener('click', () => {
        isExpanded = !isExpanded;
        applyVisibilityRules();

        if (!isExpanded) {
            document.getElementById('projects').scrollIntoView({ behavior: 'smooth' });
        }
    });

    applyVisibilityRules();


    // ==========================================
    // 3. SEAMLESS PREVIEW MODAL DATA POPULATION
    // ==========================================
    const modal = document.getElementById('projectModal');
    const modalImage = document.getElementById('modalImage');
    const modalTitle = document.getElementById('modalTitle');
    const modalDescription = document.getElementById('modalDescription');
    const modalCloseBtn = document.getElementById('modalCloseBtn');
    const cardsGrid = document.querySelectorAll('.project-card');

    cardsGrid.forEach(card => {
        card.addEventListener('click', () => {
            const imageSrc = card.querySelector('.project-img-container img').src;
            
            if (card.classList.contains('no-caption')) {
                const embeddedMetadata = card.querySelector('.hidden-modal-data');
                modalTitle.innerText = embeddedMetadata.getAttribute('data-title');
                modalDescription.innerText = embeddedMetadata.getAttribute('data-desc');
            } else {
                modalTitle.innerText = card.querySelector('.project-info h3').innerText;
                modalDescription.innerText = card.querySelector('.project-info p').innerText;
            }

            modalImage.src = imageSrc;
            modal.style.display = 'flex';
            document.body.style.overflow = 'hidden'; 
        });
    });

    function closeGlobalModal() {
        modal.style.display = 'none';
        document.body.style.overflow = ''; 
    }

    modalCloseBtn.addEventListener('click', closeGlobalModal);
    
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeGlobalModal();
        }
    });
});