console.log('Willkommen im Lamu Momo Restaurant!'); 

// Utility function for mobile detection
function isMobile() {
    const width = window.innerWidth;
    const mobile = width <= 1023; // matches the hamburger breakpoint in navbar.css
    return mobile;
}

// Smooth scroll to anchors
function initSmoothScroll() {
    // Handle both #anchor and page.html#anchor links
    document.querySelectorAll('a[href*="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            
            // Extract the hash part (e.g., #about from index.html#about or just #about)
            const hashIndex = href.indexOf('#');
            if (hashIndex === -1) return; // No hash found
            
            const hash = href.substring(hashIndex);
            if (hash === '#' || hash.length <= 1) return; // Invalid hash
            
            // Get current page path (e.g., /index.html or /impressum.html)
            const currentPath = window.location.pathname;
            const currentPage = currentPath.split('/').pop() || 'index.html';
            
            // Extract page from href (e.g., index.html from index.html#about)
            const hrefBeforeHash = href.substring(0, hashIndex);
            const hrefPage = hrefBeforeHash || 'index.html';
            
            // Check if it's a same-page anchor
            const isSamePage = hrefPage === currentPage || (hrefPage === '' && currentPage === 'index.html');
            
            if (isSamePage) {
                // Same page - smooth scroll
                e.preventDefault();
                const target = document.querySelector(hash);
                if (target) {
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            }
            // If cross-page, let the browser handle navigation normally
        });
    });
}

// Handle logo click - smooth scroll to top on same page
function initLogoScroll() {
    const logoLink = document.querySelector('.logo a[href="index.html"]');
    if (logoLink) {
        logoLink.addEventListener('click', function (e) {
            const currentPath = window.location.pathname;
            const currentPage = currentPath.split('/').pop() || 'index.html';
            
            // If already on index.html, smooth scroll to top
            if (currentPage === 'index.html') {
                e.preventDefault();
                window.scrollTo({
                    top: 0,
                    behavior: 'smooth'
                });
            }
            // If on another page, let the browser navigate normally
        });
    }
}

document.addEventListener('DOMContentLoaded', () => {
    console.log('Script loaded on:', window.location.pathname);
    
    // Initialize components
    new CookieConsent();
    initSmoothScroll();
    initLogoScroll();
    
    // Handle smooth scroll on page load if there's a hash in the URL
    if (window.location.hash) {
        const hash = window.location.hash;
        const target = document.querySelector(hash);
        if (target) {
            // Small delay to ensure page is fully rendered
            setTimeout(() => {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }, 100);
        }
    }
    
    // Mobile menu (navbar and footer are part of each page's HTML)
    {
        const hamburger = document.querySelector('.hamburger');
        const navMenu = document.querySelector('.nav-menu');
        const navLinks = document.querySelectorAll('.nav-menu a');
        const body = document.body;

        // Create overlay element
        const overlay = document.createElement('div');
        overlay.className = 'overlay';
        body.appendChild(overlay);


        // Keep the button's screen-reader state in step with the menu
        function setMenuState(open) {
            hamburger.classList.toggle('active', open);
            navMenu.classList.toggle('active', open);
            overlay.classList.toggle('active', open);
            body.style.overflow = open ? 'hidden' : '';
            hamburger.setAttribute('aria-expanded', String(open));
            hamburger.setAttribute('aria-label', open ? 'Menü schliessen' : 'Menü öffnen');
        }

        // Toggle menu function (only works on mobile)
        function toggleMenu() {
            if (!isMobile()) return; // Don't toggle on desktop
            const open = !navMenu.classList.contains('active');
            setMenuState(open);
            if (open) {
                // Move keyboard focus into the menu once it is visible
                const firstLink = navMenu.querySelector('a');
                if (firstLink) setTimeout(() => firstLink.focus({ preventScroll: true }), 50);
            }
        }

        // Escape closes the menu and returns focus to the button
        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape' && navMenu.classList.contains('active')) {
                setMenuState(false);
                hamburger.focus();
            }
        });

        // Toggle menu on hamburger click (only on mobile)
        if (hamburger) {
            hamburger.addEventListener('click', toggleMenu);
        }

        // Close menu when clicking a link (only on mobile)
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                if (isMobile()) {
                    toggleMenu();
                }
            });
        });

        // Close menu when clicking outside (only on mobile)
        overlay.addEventListener('click', () => {
            if (isMobile()) {
                toggleMenu();
            }
        });

        // Handle window resize
        window.addEventListener('resize', () => {
            if (!isMobile() && navMenu.classList.contains('active')) {
                // Close mobile menu when switching to desktop
                setMenuState(false);
            }
        });
    }
});

// Auto-update copyright year
const yearSpan = document.getElementById("year");
if (yearSpan) {
    yearSpan.textContent = new Date().getFullYear();
}

// Cookie Consent Management
class CookieConsent {
    constructor() {
        this.cookieName = 'tibetan_momo_cookie_consent';
        this.cookieExpiryDays = 365;
        this.popup = document.getElementById('cookie-consent');
        this.acceptBtn = document.getElementById('accept-cookies');
        this.rejectBtn = document.getElementById('reject-cookies');
        
        this.init();
    }

    init() {
        // Legal pages don't include cookie popup markup; skip cookie logic there.
        if (!this.popup || !this.acceptBtn || !this.rejectBtn) {
            return;
        }

        // Check if user has already made a choice
        if (!this.hasConsent()) {
            this.showPopup();
        }
        
        // Add event listeners
        this.acceptBtn.addEventListener('click', () => this.acceptCookies());
        this.rejectBtn.addEventListener('click', () => this.rejectCookies());
    }

    hasConsent() {
        return this.getCookie(this.cookieName) !== null;
    }

    showPopup() {
        // Small delay to ensure smooth animation
        setTimeout(() => {
            this.popup.classList.add('show');
        }, 1000);
    }

    hidePopup() {
        this.popup.classList.remove('show');
    }

    acceptCookies() {
        this.setCookie(this.cookieName, 'accepted', this.cookieExpiryDays);
        this.hidePopup();
        this.loadAnalytics();
    }

    rejectCookies() {
        this.setCookie(this.cookieName, 'rejected', this.cookieExpiryDays);
        this.hidePopup();
    }

    setCookie(name, value, days) {
        const expires = new Date();
        expires.setTime(expires.getTime() + (days * 24 * 60 * 60 * 1000));
        document.cookie = `${name}=${value};expires=${expires.toUTCString()};path=/;SameSite=Lax`;
    }

    getCookie(name) {
        const nameEQ = name + "=";
        const ca = document.cookie.split(';');
        for (let i = 0; i < ca.length; i++) {
            let c = ca[i];
            while (c.charAt(0) === ' ') c = c.substring(1, c.length);
            if (c.indexOf(nameEQ) === 0) return c.substring(nameEQ.length, c.length);
        }
        return null;
    }

    loadAnalytics() {
        // Placeholder for analytics loading
        // You can add Google Analytics, Facebook Pixel, or other tracking scripts here
        console.log('Analytics would be loaded here');
    }
}

