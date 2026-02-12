// Dark Mode Toggle
const themeToggle = document.getElementById('theme-toggle');
const html = document.documentElement;

// Check for saved theme preference or default to light mode
const getThemePreference = () => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) {
        return savedTheme;
    }
    // Default to light mode instead of system preference
    return 'light';
};

// Apply theme
const applyTheme = (theme) => {
    if (theme === 'dark') {
        html.classList.add('dark');
    } else {
        html.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
};

// Initialize theme
applyTheme(getThemePreference());

// Toggle theme on button click
themeToggle.addEventListener('click', () => {
    const currentTheme = html.classList.contains('dark') ? 'dark' : 'light';
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    applyTheme(newTheme);
});

// Listen for system theme changes
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
    if (!localStorage.getItem('theme')) {
        applyTheme(e.matches ? 'dark' : 'light');
    }
});

// Smooth scroll for navigation links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Add scroll animation for sections
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// Apply initial styles and observe sections
document.querySelectorAll('section').forEach(section => {
    section.style.opacity = '0';
    section.style.transform = 'translateY(20px)';
    section.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    observer.observe(section);
});

// =====================
// Skill Bar Animation
// =====================
const skillObserverOptions = {
    threshold: 0.5,
    rootMargin: '0px'
};

const skillObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const skillBars = entry.target.querySelectorAll('.skill-bar');
            skillBars.forEach((bar, index) => {
                setTimeout(() => {
                    bar.style.width = bar.dataset.width;
                }, index * 100);
            });
            skillObserver.unobserve(entry.target);
        }
    });
}, skillObserverOptions);

const skillsSection = document.getElementById('skills');
if (skillsSection) {
    skillObserver.observe(skillsSection);
}

// =====================
// Infinite Carousel (Smooth Continuous)
// =====================
const infiniteCarousel = {
    track: document.getElementById('carousel-track'),
    prevBtn: document.getElementById('carousel-prev'),
    nextBtn: document.getElementById('carousel-next'),
    dotsContainer: document.getElementById('carousel-dots'),
    slides: [],
    slideWidth: 284,
    position: 0,
    animationId: null,
    speed: 0.5, // pixels per frame (smooth slow movement)
    isPaused: false,
    touchStartX: 0,
    touchEndX: 0,
    originalCount: 0,

    init() {
        if (!this.track) return;

        // Get original slides
        const originalSlides = Array.from(this.track.querySelectorAll('.carousel-slide'));
        if (originalSlides.length === 0) return;

        this.originalCount = originalSlides.length;

        // Clone slides for infinite effect
        this.setupInfiniteSlides(originalSlides);

        // Calculate dimensions
        this.calculateDimensions();

        // Set initial position
        this.position = (this.slideWidth * this.originalCount) - 56;
        this.updatePosition();

        // Bind events
        this.bindEvents();

        // Start smooth animation
        this.startSmoothScroll();

        // Handle resize
        window.addEventListener('resize', () => {
            this.calculateDimensions();
            this.checkBounds();
        });
    },

    setupInfiniteSlides(originalSlides) {
        // Clone all slides and prepend
        const prependClones = originalSlides.map(slide => {
            const clone = slide.cloneNode(true);
            clone.classList.add('clone');
            return clone;
        });

        // Clone all slides and append
        const appendClones = originalSlides.map(slide => {
            const clone = slide.cloneNode(true);
            clone.classList.add('clone');
            return clone;
        });

        // Prepend clones
        prependClones.reverse().forEach(clone => {
            this.track.insertBefore(clone, this.track.firstChild);
        });

        // Append clones
        appendClones.forEach(clone => {
            this.track.appendChild(clone);
        });

        // Update slides array
        this.slides = Array.from(this.track.querySelectorAll('.carousel-slide'));
    },

    calculateDimensions() {
        if (this.slides.length > 0) {
            this.slideWidth = this.slides[0].offsetWidth;
        }
    },

    getSlideWidth() {
        return this.slideWidth;
    },

    bindEvents() {
        // Navigation buttons - faster scroll on click
        if (this.prevBtn) {
            this.prevBtn.addEventListener('click', () => this.scrollByAmount(-this.slideWidth));
        }
        if (this.nextBtn) {
            this.nextBtn.addEventListener('click', () => this.scrollByAmount(this.slideWidth));
        }

        // Touch events
        this.track.addEventListener('touchstart', (e) => {
            this.touchStartX = e.touches[0].clientX;
            this.isPaused = true;
        }, { passive: true });

        this.track.addEventListener('touchmove', (e) => {
            const diff = this.touchStartX - e.touches[0].clientX;
            this.touchEndX = e.touches[0].clientX;
        }, { passive: true });

        this.track.addEventListener('touchend', () => {
            this.handleSwipe();
            this.isPaused = false;
        });

        // Mouse drag events
        let isDragging = false;
        let startX = 0;
        let dragStartPos = 0;

        this.track.addEventListener('mousedown', (e) => {
            isDragging = true;
            startX = e.clientX;
            dragStartPos = this.position;
            this.track.style.cursor = 'grabbing';
            this.isPaused = true;
        });

        this.track.addEventListener('mousemove', (e) => {
            if (!isDragging) return;
            const diff = startX - e.clientX;
            this.position = dragStartPos + diff;
            this.updatePosition();
            this.touchStartX = startX;
            this.touchEndX = e.clientX;
        });

        this.track.addEventListener('mouseup', () => {
            if (isDragging) {
                isDragging = false;
                this.track.style.cursor = 'grab';
                this.checkBounds();
                this.isPaused = false;
            }
        });

        this.track.addEventListener('mouseleave', () => {
            if (isDragging) {
                isDragging = false;
                this.track.style.cursor = 'grab';
                this.checkBounds();
                this.isPaused = false;
            }
        });

        // Pause on hover
        const container = this.track.parentElement;
        if (container) {
            container.addEventListener('mouseenter', () => this.isPaused = true);
            container.addEventListener('mouseleave', () => this.isPaused = false);
        }
    },

    handleSwipe() {
        const swipeThreshold = 50;
        const diff = this.touchStartX - this.touchEndX;

        if (Math.abs(diff) > swipeThreshold) {
            this.scrollByAmount(diff > 0 ? this.slideWidth : -this.slideWidth);
        }

        this.touchStartX = 0;
        this.touchEndX = 0;
    },

    scrollByAmount(amount) {
        // Smooth scroll by amount over 300ms
        const startPos = this.position;
        const targetPos = startPos + amount;
        const startTime = performance.now();
        const duration = 300;

        const animate = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);

            // Ease out cubic
            const easeOut = 1 - Math.pow(1 - progress, 3);

            this.position = startPos + (amount * easeOut);
            this.updatePosition();

            if (progress < 1) {
                requestAnimationFrame(animate);
            } else {
                this.checkBounds();
            }
        };

        requestAnimationFrame(animate);
    },

    updatePosition() {
        if (!this.track) return;
        this.track.style.transition = 'none';
        this.track.style.transform = `translateX(${-this.position}px)`;
    },

    checkBounds() {
        const slideWidth = this.getSlideWidth();
        const offset = 56;
        const totalWidth = slideWidth * this.originalCount;

        // Seamless loop - when we go past the clones, jump back
        if (this.position >= totalWidth * 2 - offset) {
            this.position = this.position - totalWidth;
            this.updatePosition();
        } else if (this.position < -offset) {
            this.position = this.position + totalWidth;
            this.updatePosition();
        }
    },

    startSmoothScroll() {
        const animate = () => {
            if (!this.isPaused) {
                this.position += this.speed;
                this.updatePosition();
                this.checkBounds();
            }
            this.animationId = requestAnimationFrame(animate);
        };
        this.animationId = requestAnimationFrame(animate);
    },

    stopSmoothScroll() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
    }
};

// Initialize carousel when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    infiniteCarousel.init();

    // Set initial cursor style
    if (infiniteCarousel.track) {
        infiniteCarousel.track.style.cursor = 'grab';
    }

    // Hide dots container for smooth infinite carousel
    const dotsContainer = document.getElementById('carousel-dots');
    if (dotsContainer) {
        dotsContainer.style.display = 'none';
    }

    // Stop animation when page is not visible
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            infiniteCarousel.isPaused = true;
        } else {
            infiniteCarousel.isPaused = false;
        }
    });
});
