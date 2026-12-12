document.addEventListener('DOMContentLoaded', () => {
    // Preloader
    const dismissPreloader = () => {
        const preloader = document.getElementById('preloader');
        if (preloader && !preloader.classList.contains('loaded')) {
            preloader.classList.add('loaded');
            document.body.classList.add('loaded');
        }
    };

    window.addEventListener('load', () => {
        setTimeout(dismissPreloader, 1100);
    });
    // Fallback in case load event already fired or takes too long
    setTimeout(dismissPreloader, 2500);

    // Navbar scroll state & Scroll progress bar
    const navbar = document.querySelector('.navbar');
    const scrollProgress = document.getElementById('scroll-progress');
    const navAnchors = document.querySelectorAll('.nav-links a');
    const trackedSections = document.querySelectorAll('header[id], section[id]');

    const updateOnScroll = () => {
        const scrollY = window.scrollY;

        if (navbar) {
            navbar.classList.toggle('scrolled', scrollY > 40);
        }

        if (scrollProgress) {
            const docHeight = document.documentElement.scrollHeight - window.innerHeight;
            const progress = docHeight > 0 ? (scrollY / docHeight) * 100 : 0;
            scrollProgress.style.width = `${Math.min(progress, 100)}%`;
        }

        // Highlight active nav link
        let currentSection = 'home';
        trackedSections.forEach(section => {
            const sectionTop = section.offsetTop - 140;
            if (scrollY >= sectionTop) {
                currentSection = section.getAttribute('id');
            }
        });

        navAnchors.forEach(a => {
            a.classList.toggle('active', a.getAttribute('href') === `#${currentSection}`);
        });
    };

    window.addEventListener('scroll', updateOnScroll, { passive: true });
    updateOnScroll();

    // Mobile Menu Toggle
    const hamburger = document.querySelector('.hamburger');
    const navLinks = document.querySelector('.nav-links');
    const links = document.querySelectorAll('.nav-links li');

    if (hamburger && navLinks) {
        hamburger.addEventListener('click', () => {
            navLinks.classList.toggle('active');
            hamburger.classList.toggle('toggle');
        });

        links.forEach(link => {
            link.addEventListener('click', () => {
                navLinks.classList.remove('active');
                hamburger.classList.remove('toggle');
            });
        });
    }

    // Smooth Scrolling for Anchor Links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const targetId = this.getAttribute('href');
            if (!targetId || targetId === '#') return;

            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                e.preventDefault();
                targetElement.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });

    // Scroll Animations (Intersection Observer)
    const sectionObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate');
                sectionObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.08 });

    document.querySelectorAll('.section').forEach(section => {
        section.classList.add('fade-in-section');
        sectionObserver.observe(section);
    });

    // Staggered Card Reveal
    const cardObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const card = entry.target;
                const delay = card.dataset.delay || '0';
                setTimeout(() => {
                    card.classList.add('animate');
                }, Number(delay));
                cardObserver.unobserve(card);
            }
        });
    }, { threshold: 0.08 });

    document.querySelectorAll('.projects-grid, .about-highlights, .contact-info').forEach(group => {
        const cards = group.querySelectorAll('.project-card, .highlight-item, .contact-item');
        cards.forEach((card, index) => {
            card.classList.add('reveal-card');
            card.dataset.delay = String((index % 3) * 90);
            cardObserver.observe(card);
        });
    });

    // Interactive Card Spotlight Effect
    document.querySelectorAll('.project-card, .highlight-item').forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            card.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
            card.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
        });
    });

    // Cursor Glow Effect
    const cursorGlow = document.querySelector('.cursor-glow');
    if (cursorGlow) {
        document.addEventListener('mousemove', (e) => {
            requestAnimationFrame(() => {
                cursorGlow.style.transform = `translate(${e.clientX}px, ${e.clientY}px) translate(-50%, -50%)`;
            });
        });
    }

    // Falling Stars / Comets Background Animation
    const canvas = document.getElementById('bg-canvas');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;

        let stars = [];
        const numberOfStars = 55;

        class Star {
            constructor() {
                this.reset(true);
            }

            reset(initial = false) {
                if (initial) {
                    this.x = Math.random() * canvas.width * 1.5 - canvas.width * 0.2;
                    this.y = Math.random() * canvas.height * 1.5 - canvas.height * 0.5;
                } else {
                    if (Math.random() > 0.5) {
                        this.x = Math.random() * canvas.width * 1.5;
                        this.y = -100;
                    } else {
                        this.x = canvas.width + 100;
                        this.y = Math.random() * canvas.height;
                    }
                }

                this.size = Math.random() * 2 + 0.5;
                this.speed = Math.random() * 1.5 + 0.5;
                this.length = Math.random() * 80 + 15;
                this.color = Math.random() > 0.5 ? '#00d4ff' : '#7a28ff';
            }

            draw() {
                const tailX = this.x + this.length;
                const tailY = this.y - this.length;

                const gradient = ctx.createLinearGradient(this.x, this.y, tailX, tailY);
                gradient.addColorStop(0, this.color);
                gradient.addColorStop(1, 'transparent');

                ctx.beginPath();
                ctx.strokeStyle = gradient;
                ctx.lineWidth = this.size;
                ctx.lineCap = 'round';
                ctx.moveTo(this.x, this.y);
                ctx.lineTo(tailX, tailY);
                ctx.stroke();
            }

            update() {
                this.x -= this.speed;
                this.y += this.speed;

                if (this.x < -this.length * 2 || this.y > canvas.height + this.length * 2) {
                    this.reset();
                }

                this.draw();
            }
        }

        function init() {
            stars = [];
            for (let i = 0; i < numberOfStars; i++) {
                stars.push(new Star());
            }
        }

        function animate() {
            requestAnimationFrame(animate);
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            stars.forEach(star => star.update());
        }

        window.addEventListener('resize', () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
            init();
        });

        init();
        animate();
    }

    // Phone Number Copy Functionality
    const phoneContact = document.getElementById('phone-contact');
    if (phoneContact) {
        phoneContact.addEventListener('click', () => {
            const phoneNumber = phoneContact.getAttribute('data-number');
            const numberEl = phoneContact.querySelector('p');
            if (!phoneNumber || !numberEl) return;

            navigator.clipboard.writeText(phoneNumber).then(() => {
                const originalText = phoneNumber;
                numberEl.innerText = 'Copied to clipboard!';
                numberEl.style.color = 'var(--primary-color)';
                setTimeout(() => {
                    numberEl.innerText = originalText;
                    numberEl.style.color = '';
                }, 2000);
            }).catch(err => {
                console.error('Failed to copy text: ', err);
            });
        });
    }
});
