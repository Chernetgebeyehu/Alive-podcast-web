/* ============================================================
   ALIVE PODCAST — SCRIPT.JS
   Complete: scroll, counter, share, toast, parallax, form, nav
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

    // ============================================================
    // TOAST NOTIFICATION SYSTEM
    // ============================================================
    const toast = document.getElementById('toast');
    let toastTimeout = null;

    function showToast(message, duration) {
        duration = duration || 2500;
        if (toastTimeout) clearTimeout(toastTimeout);
        toast.textContent = message;
        toast.classList.add('show');
        toastTimeout = setTimeout(function () {
            toast.classList.remove('show');
        }, duration);
    }

    // Add spin keyframe for form loading state
    var spinStyle = document.createElement('style');
    spinStyle.textContent = '@keyframes spin { to { transform: rotate(360deg); } }';
    document.head.appendChild(spinStyle);

    // ============================================================
    // NAVBAR — SCROLL EFFECT
    // ============================================================
    var navbar = document.getElementById('navbar');

    function handleNavScroll() {
        if (window.scrollY > 60) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    }

    window.addEventListener('scroll', handleNavScroll, { passive: true });
    handleNavScroll();

    // ============================================================
    // NAVBAR — MOBILE MENU TOGGLE
    // ============================================================
    var mobileToggle = document.getElementById('mobileToggle');
    var navLinks = document.getElementById('navLinks');

    mobileToggle.addEventListener('click', function () {
        mobileToggle.classList.toggle('active');
        navLinks.classList.toggle('open');
    });

    // Close mobile menu when a nav link is clicked
    var allNavLinks = navLinks.querySelectorAll('a');
    for (var i = 0; i < allNavLinks.length; i++) {
        allNavLinks[i].addEventListener('click', function () {
            mobileToggle.classList.remove('active');
            navLinks.classList.remove('open');
        });
    }

    // Close mobile menu when clicking outside navbar
    document.addEventListener('click', function (e) {
        if (!navbar.contains(e.target)) {
            mobileToggle.classList.remove('active');
            navLinks.classList.remove('open');
        }
    });

    // ============================================================
    // SMOOTH SCROLL — ALL ANCHOR LINKS
    // ============================================================
    var anchorLinks = document.querySelectorAll('a[href^="#"]');
    for (var a = 0; a < anchorLinks.length; a++) {
        anchorLinks[a].addEventListener('click', function (e) {
            var href = this.getAttribute('href');
            if (href === '#') return;
            e.preventDefault();
            var target = document.querySelector(href);
            if (target) {
                var offset = navbar.offsetHeight + 30;
                var pos = target.getBoundingClientRect().top + window.pageYOffset - offset;
                window.scrollTo({ top: pos, behavior: 'smooth' });
            }
        });
    }

    // ============================================================
    // FADE-UP ON SCROLL
    // ============================================================
    var fadeElements = document.querySelectorAll('.fade-up');

    var fadeObserver = new IntersectionObserver(function (entries) {
        for (var i = 0; i < entries.length; i++) {
            if (entries[i].isIntersecting) {
                entries[i].target.classList.add('visible');
                fadeObserver.unobserve(entries[i].target);
            }
        }
    }, {
        rootMargin: '0px 0px -60px 0px',
        threshold: 0.1
    });

    for (var f = 0; f < fadeElements.length; f++) {
        fadeObserver.observe(fadeElements[f]);
    }

    // ============================================================
    // STAGGERED CARD ANIMATIONS
    // ============================================================
    function setupStaggered(selector, opts) {
        opts = opts || {};
        var threshold = opts.threshold || 0.1;
        var step = opts.step || 0.12;
        var y = opts.y || 30;
        var cards = document.querySelectorAll(selector);

        var obs = new IntersectionObserver(function (entries) {
            for (var i = 0; i < entries.length; i++) {
                if (entries[i].isIntersecting) {
                    var card = entries[i].target;
                    var idx = Array.prototype.indexOf.call(cards, card);
                    card.style.transitionDelay = (idx * step) + 's';
                    card.style.opacity = '1';
                    card.style.transform = 'translateY(0)';
                    obs.unobserve(card);
                }
            }
        }, { threshold: threshold });

        for (var c = 0; c < cards.length; c++) {
            cards[c].style.opacity = '0';
            cards[c].style.transform = 'translateY(' + y + 'px)';
            cards[c].style.transition = 'opacity 0.7s cubic-bezier(0.16,1,0.3,1), transform 0.7s cubic-bezier(0.16,1,0.3,1), border-color 0.3s ease, box-shadow 0.3s ease';
            obs.observe(cards[c]);
        }
    }

    setupStaggered('.stat-card', { threshold: 0.2, step: 0.1, y: 20 });
    setupStaggered('.episode-card', { threshold: 0.08, step: 0.15, y: 30 });
    setupStaggered('.channel-card', { threshold: 0.08, step: 0.15, y: 30 });
    setupStaggered('.sponsor-card', { threshold: 0.1, step: 0.12, y: 24 });
    setupStaggered('.about-card', { threshold: 0.1, step: 0.12, y: 24 });

    // ============================================================
    // ANIMATED STAT COUNTERS
    // ============================================================
    var statNumbers = document.querySelectorAll('.stat-number[data-target]');

    var counterObs = new IntersectionObserver(function (entries) {
        for (var i = 0; i < entries.length; i++) {
            if (entries[i].isIntersecting) {
                var el = entries[i].target;
                var target = parseInt(el.dataset.target);
                var suffix = el.textContent.replace(/[0-9]/g, '');
                animateCount(el, target, suffix);
                counterObs.unobserve(el);
            }
        }
    }, { threshold: 0.5 });

    for (var s = 0; s < statNumbers.length; s++) {
        counterObs.observe(statNumbers[s]);
    }

    function animateCount(el, target, suffix) {
        var duration = 1500;
        var startTime = performance.now();

        function tick(now) {
            var elapsed = now - startTime;
            var progress = Math.min(elapsed / duration, 1);
            // Ease-out cubic
            var eased = 1 - Math.pow(1 - progress, 3);
            var current = Math.round(eased * target);
            el.textContent = current + suffix;
            if (progress < 1) {
                requestAnimationFrame(tick);
            }
        }

        requestAnimationFrame(tick);
    }

    // ============================================================
    // SHARE BUTTONS — Web Share API + Clipboard fallback
    // ============================================================
    var shareButtons = document.querySelectorAll('.btn-share');

    for (var sh = 0; sh < shareButtons.length; sh++) {
        shareButtons[sh].addEventListener('click', handleShare);
    }

    async function handleShare() {
        var url = this.dataset.shareUrl;
        var title = this.dataset.shareTitle || 'Alive Podcast Episode';

        // Try native Web Share API (works on mobile)
        if (navigator.share) {
            try {
                await navigator.share({ title: title, url: url });
                return;
            } catch (err) {
                if (err.name === 'AbortError') return;
                // User cancelled or not supported — fall through to clipboard
            }
        }

        // Fallback: copy link to clipboard
        try {
            await navigator.clipboard.writeText(url);
            showToast('Link copied to clipboard');
        } catch (clipboardErr) {
            // Last resort: textarea trick for older browsers
            var ta = document.createElement('textarea');
            ta.value = url;
            ta.style.position = 'fixed';
            ta.style.opacity = '0';
            ta.style.left = '-9999px';
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            document.body.removeChild(ta);
            showToast('Link copied to clipboard');
        }
    }

    // ============================================================
    // PROPOSAL FORM — CHARACTER COUNTER
    // ============================================================
    var bioTextarea = document.getElementById('prop-bio');
    var bioCount = document.getElementById('bioCount');

    if (bioTextarea && bioCount) {
        bioTextarea.addEventListener('input', function () {
            var len = bioTextarea.value.length;
            bioCount.textContent = len;
            bioCount.classList.remove('warn', 'over');
            if (len > 500) {
                bioCount.classList.add('over');
            } else if (len > 400) {
                bioCount.classList.add('warn');
            }
        });
    }

    // ============================================================
    // PROPOSAL FORM — SUBMIT HANDLER
    // ============================================================
    var proposalForm = document.getElementById('proposalForm');

    if (proposalForm) {
        proposalForm.addEventListener('submit', function (e) {
            e.preventDefault();

            var name = document.getElementById('prop-guest-name').value.trim();
            var title = document.getElementById('prop-guest-title').value.trim();
            var category = document.getElementById('prop-category').value;
            var bio = document.getElementById('prop-bio').value.trim();

            // Validate required fields
            if (!name) {
                showToast('Please enter the proposed guest name');
                document.getElementById('prop-guest-name').focus();
                return;
            }
            if (!title) {
                showToast('Please enter the guest title');
                document.getElementById('prop-guest-title').focus();
                return;
            }
            if (!category) {
                showToast('Please select a category');
                document.getElementById('prop-category').focus();
                return;
            }
            if (!bio) {
                showToast('Please write a short bio for the guest');
                document.getElementById('prop-bio').focus();
                return;
            }
            if (bio.length > 500) {
                showToast('Short bio must be 500 characters or less');
                document.getElementById('prop-bio').focus();
                return;
            }

            var btn = document.getElementById('submitBtn');
            var origHTML = btn.innerHTML;

            // Loading state
            btn.innerHTML =
                '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" style="animation:spin 1s linear infinite">' +
                '<circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2.5" stroke-dasharray="31.4 31.4" stroke-linecap="round"/>' +
                '</svg>' +
                'Submitting...';
            btn.disabled = true;
            btn.style.opacity = '0.7';
            btn.style.pointerEvents = 'none';

            // Simulate network request
            setTimeout(function () {
                // Success state
                btn.innerHTML =
                    '<svg width="16" height="16" viewBox="0 0 24 24" fill="none">' +
                    '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' +
                    '<path d="M22 4L12 14.01l-3-3" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' +
                    '</svg>' +
                    'Proposal Submitted!';
                btn.style.background = '#1a3d1a';
                btn.style.borderColor = 'rgba(34, 197, 94, 0.3)';
                btn.style.opacity = '1';
                btn.style.pointerEvents = 'none';

                showToast('Guest proposal submitted — we\'ll review within 48 hours');

                // Reset after delay
                setTimeout(function () {
                    btn.innerHTML = origHTML;
                    btn.style.background = '';
                    btn.style.borderColor = '';
                    btn.style.opacity = '';
                    btn.style.pointerEvents = '';
                    btn.disabled = false;
                    proposalForm.reset();
                    if (bioCount) {
                        bioCount.textContent = '0';
                        bioCount.classList.remove('warn', 'over');
                    }
                }, 3500);
            }, 1800);
        });

        // Clear / Reset button
        var resetBtn = document.getElementById('resetBtn');
        if (resetBtn) {
            resetBtn.addEventListener('click', function () {
                // Small delay so the form reset fires first
                setTimeout(function () {
                    if (bioCount) {
                        bioCount.textContent = '0';
                        bioCount.classList.remove('warn', 'over');
                    }
                }, 10);
            });
        }
    }

    // ============================================================
    // HERO — PARALLAX ON MOUSE MOVE
    // ============================================================
    var hero = document.querySelector('.hero');
    var heroGradient = document.querySelector('.hero-gradient');
    var heroBgImage = document.querySelector('.hero-bg-image');

    if (hero) {
        var rafA = null;
        var rafB = null;

        hero.addEventListener('mousemove', function (e) {
            var rect = hero.getBoundingClientRect();
            var x = (e.clientX - rect.left) / rect.width - 0.5;
            var y = (e.clientY - rect.top) / rect.height - 0.5;

            if (heroGradient) {
                if (rafA) cancelAnimationFrame(rafA);
                rafA = requestAnimationFrame(function () {
                    heroGradient.style.transform = 'translate(' + (x * 10) + 'px, ' + (y * 10) + 'px)';
                });
            }

            if (heroBgImage) {
                if (rafB) cancelAnimationFrame(rafB);
                rafB = requestAnimationFrame(function () {
                    heroBgImage.style.transform = 'scale(1.05) translate(' + (x * -6) + 'px, ' + (y * -6) + 'px)';
                });
            }
        });

        hero.addEventListener('mouseleave', function () {
            if (heroGradient) {
                heroGradient.style.transition = 'transform 0.6s ease-out';
                heroGradient.style.transform = 'translate(0, 0)';
                setTimeout(function () {
                    heroGradient.style.transition = 'none';
                }, 600);
            }

            if (heroBgImage) {
                heroBgImage.style.transition = 'transform 0.8s ease-out';
                heroBgImage.style.transform = 'scale(1.05) translate(0, 0)';
                setTimeout(function () {
                    heroBgImage.style.transition = 'none';
                }, 800);
            }
        });
    }

    // ============================================================
    // ACTIVE NAV LINK — HIGHLIGHT ON SCROLL
    // ============================================================
    var sections = document.querySelectorAll('section[id]');
    var navLinkItems = document.querySelectorAll('.nav-links li a');

    var activeObs = new IntersectionObserver(function (entries) {
        for (var i = 0; i < entries.length; i++) {
            if (entries[i].isIntersecting) {
                var id = entries[i].target.id;
                for (var j = 0; j < navLinkItems.length; j++) {
                    var isActive = navLinkItems[j].getAttribute('href') === '#' + id;
                    if (isActive) {
                        navLinkItems[j].style.color = 'var(--white)';
                        navLinkItems[j].style.background = 'rgba(255,255,255,0.06)';
                    } else {
                        navLinkItems[j].style.color = '';
                        navLinkItems[j].style.background = '';
                    }
                }
            }
        }
    }, {
        rootMargin: '-40% 0px -55% 0px'
    });

    for (var sec = 0; sec < sections.length; sec++) {
        activeObs.observe(sections[sec]);
    }

});