/* ============================================
   HireNex — Main JavaScript
   Interactions, Animations, Scroll Effects
   ============================================ */

(function () {
    'use strict';

    // ========== PRELOADER ==========
    window.addEventListener('load', () => {
        const preloader = document.getElementById('preloader');
        setTimeout(() => {
            preloader.classList.add('loaded');
            document.body.style.overflow = '';
            initAOS();
        }, 2200);
    });
    document.body.style.overflow = 'hidden';

    // ========== CURSOR GLOW ==========
    const cursorGlow = document.getElementById('cursorGlow');
    if (cursorGlow && window.innerWidth > 768) {
        document.addEventListener('mousemove', (e) => {
            cursorGlow.style.left = e.clientX + 'px';
            cursorGlow.style.top = e.clientY + 'px';
        });
    }

    // ========== THEME TOGGLE ==========
    const themeToggle = document.getElementById('themeToggle');
    const html = document.documentElement;

    // Check saved theme
    const savedTheme = localStorage.getItem('hirenex-theme') || 'dark';
    html.setAttribute('data-theme', savedTheme);

    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            const current = html.getAttribute('data-theme');
            const next = current === 'dark' ? 'light' : 'dark';
            html.setAttribute('data-theme', next);
            localStorage.setItem('hirenex-theme', next);

            // Micro interaction ripple
            themeToggle.style.transform = 'rotate(30deg) scale(0.8)';
            setTimeout(() => {
                themeToggle.style.transform = '';
            }, 200);
        });
    }

    // ========== NAVBAR ==========
    const navbar = document.getElementById('navbar');
    const navLinks = document.getElementById('navLinks');
    const navHamburger = document.getElementById('navHamburger');

    // Scroll handler
    let lastScroll = 0;
    window.addEventListener('scroll', () => {
        const current = window.scrollY;

        if (current > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }

        lastScroll = current;
    }, { passive: true });

    // Hamburger toggle
    if (navHamburger) {
        navHamburger.addEventListener('click', () => {
            navHamburger.classList.toggle('active');
            navLinks.classList.toggle('active');
        });
    }

    // Nav link click — close mobile menu & set active
    document.querySelectorAll('.nav-link').forEach((link) => {
        link.addEventListener('click', () => {
            document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
            link.classList.add('active');
            navHamburger?.classList.remove('active');
            navLinks?.classList.remove('active');
        });
    });

    // Update active nav on scroll
    const sections = document.querySelectorAll('section[id]');
    window.addEventListener('scroll', () => {
        const scrollPos = window.scrollY + 200;
        sections.forEach((section) => {
            const top = section.offsetTop;
            const height = section.offsetHeight;
            const id = section.getAttribute('id');
            if (scrollPos >= top && scrollPos < top + height) {
                document.querySelectorAll('.nav-link').forEach(l => {
                    l.classList.remove('active');
                    if (l.getAttribute('href') === '#' + id) {
                        l.classList.add('active');
                    }
                });
            }
        });
    }, { passive: true });

    // ========== ANIMATE ON SCROLL (Custom AOS) ==========
    function initAOS() {
        const elements = document.querySelectorAll('[data-aos]');
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('aos-animate');
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        });

        elements.forEach((el) => observer.observe(el));
    }

    // ========== STATS COUNTER ANIMATION ==========
    function animateCounters() {
        const counters = document.querySelectorAll('.stat-number');
        counters.forEach((counter) => {
            const target = parseInt(counter.getAttribute('data-target'));
            const duration = 2000;
            const start = 0;
            const startTime = performance.now();

            function update(currentTime) {
                const elapsed = currentTime - startTime;
                const progress = Math.min(elapsed / duration, 1);
                // Ease out quad
                const eased = 1 - (1 - progress) * (1 - progress);
                const current = Math.floor(eased * (target - start) + start);
                counter.textContent = current.toLocaleString();

                if (progress < 1) {
                    requestAnimationFrame(update);
                } else {
                    counter.textContent = target.toLocaleString();
                }
            }

            requestAnimationFrame(update);
        });

        // Animate stat bars
        document.querySelectorAll('.stat-bar-fill').forEach((bar) => {
            bar.classList.add('animated');
        });
    }

    // Observe stats section
    const statsSection = document.getElementById('stats');
    if (statsSection) {
        const statsObserver = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    animateCounters();
                    statsObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.3 });
        statsObserver.observe(statsSection);
    }

    // ========== DASHBOARD BAR ANIMATION ==========
    const dashBars = document.querySelectorAll('.dash-bar');
    if (dashBars.length) {
        const dashObserver = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    dashBars.forEach(bar => bar.classList.add('animated'));
                    dashObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.3 });

        const dashChart = document.querySelector('.dash-chart');
        if (dashChart) dashObserver.observe(dashChart);
    }

    // ========== 3D TILT CARDS ==========
    document.querySelectorAll('.tilt-card').forEach((card) => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;

            const rotateX = ((y - centerY) / centerY) * -6;
            const rotateY = ((x - centerX) / centerX) * 6;

            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-2px)`;

            // Update glow position
            const glow = card.querySelector('.feature-card-glow, .upload-card-glow');
            if (glow) {
                const percentX = (x / rect.width) * 100;
                const percentY = (y / rect.height) * 100;
                glow.style.setProperty('--mouse-x', percentX + '%');
                glow.style.setProperty('--mouse-y', percentY + '%');
            }
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = '';
        });
    });

    // ========== DRAG & DROP RESUME UPLOAD ==========
    const uploadZone = document.getElementById('uploadZone');
    const uploadZoneContent = document.getElementById('uploadZoneContent');
    const uploadSuccess = document.getElementById('uploadSuccess');
    const uploadFileName = document.getElementById('uploadFileName');
    const uploadProgress = document.getElementById('uploadProgress');
    const uploadProgressFill = document.getElementById('uploadProgressFill');
    const uploadProgressText = document.getElementById('uploadProgressText');
    const resumeInput = document.getElementById('resumeInput');

    if (uploadZone) {
        // Click to upload
        uploadZone.addEventListener('click', () => {
            resumeInput.click();
        });

        // Drag events
        ['dragenter', 'dragover'].forEach((evt) => {
            uploadZone.addEventListener(evt, (e) => {
                e.preventDefault();
                uploadZone.classList.add('drag-over');
            });
        });

        ['dragleave', 'drop'].forEach((evt) => {
            uploadZone.addEventListener(evt, (e) => {
                e.preventDefault();
                uploadZone.classList.remove('drag-over');
            });
        });

        uploadZone.addEventListener('drop', (e) => {
            const files = e.dataTransfer.files;
            if (files.length > 0) {
                handleFileUpload(files[0]);
            }
        });

        resumeInput.addEventListener('change', (e) => {
            if (e.target.files.length > 0) {
                handleFileUpload(e.target.files[0]);
            }
        });
    }

    function handleFileUpload(file) {
        const validTypes = [
            'application/pdf',
            'application/msword',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
        ];

        if (!validTypes.includes(file.type)) {
            showToast('Invalid File', 'Please upload a PDF, DOC, or DOCX file.');
            return;
        }

        if (file.size > 10 * 1024 * 1024) {
            showToast('File Too Large', 'Maximum file size is 10MB.');
            return;
        }

        // Simulate upload
        uploadZoneContent.style.display = 'none';
        uploadSuccess.style.display = 'none';
        uploadProgress.style.display = 'block';

        let progress = 0;
        const interval = setInterval(() => {
            progress += Math.random() * 15;
            if (progress >= 100) {
                progress = 100;
                clearInterval(interval);

                uploadProgressFill.style.width = '100%';
                uploadProgressText.textContent = 'Upload complete!';

                setTimeout(() => {
                    uploadProgress.style.display = 'none';
                    uploadSuccess.style.display = 'block';
                    uploadFileName.textContent = file.name;
                    showToast('Resume Uploaded!', `"${file.name}" was uploaded successfully.`);
                }, 400);
            } else {
                uploadProgressFill.style.width = progress + '%';
                uploadProgressText.textContent = `Uploading... ${Math.floor(progress)}%`;
            }
        }, 100);
    }

    // ========== JOB LISTINGS ==========
    const jobsData = [
        {
            id: 1,
            title: 'Senior Frontend Developer',
            company: 'TechFlow Inc.',
            category: 'tech',
            tags: ['React', 'TypeScript', 'Remote'],
            salary: '$90K - $130K',
            location: 'San Francisco, CA',
            type: 'Full-time',
            posted: '2 days ago',
            color: '#6C63FF',
            initial: 'TF',
            description: 'We are looking for a Senior Frontend Developer to join our growing team and help build the next generation of our SaaS platform.',
            requirements: [
                '5+ years of experience with React and TypeScript',
                'Strong understanding of modern CSS and responsive design',
                'Experience with state management (Redux, Zustand)',
                'Familiarity with CI/CD pipelines',
                'Excellent communication skills'
            ],
            benefits: [
                'Competitive salary and equity',
                'Remote-first culture',
                'Health, dental, and vision insurance',
                'Unlimited PTO',
                'Learning and development budget'
            ]
        },
        {
            id: 2,
            title: 'Logistics Operations Manager',
            company: 'LogiPrime Solutions',
            category: 'logistics',
            tags: ['Supply Chain', 'Leadership', 'On-site'],
            salary: '$70K - $95K',
            location: 'Dallas, TX',
            type: 'Full-time',
            posted: '1 day ago',
            color: '#00D9FF',
            initial: 'LP',
            description: 'Join LogiPrime as an Operations Manager to oversee our growing logistics and supply chain operations across the Southwest region.',
            requirements: [
                '7+ years in logistics or supply chain management',
                'Proven leadership of teams of 20+',
                'Experience with WMS and TMS platforms',
                'Strong analytical and problem-solving skills',
                'Bachelor\'s degree in Business or related field'
            ],
            benefits: [
                'Performance bonuses',
                'Company vehicle',
                'Comprehensive health coverage',
                'Retirement plan with match',
                'Career advancement opportunities'
            ]
        },
        {
            id: 3,
            title: 'HR Business Partner',
            company: 'HRVista Group',
            category: 'hr',
            tags: ['HR Strategy', 'Talent', 'Hybrid'],
            salary: '$65K - $85K',
            location: 'Chicago, IL',
            type: 'Full-time',
            posted: '3 days ago',
            color: '#FF6B6B',
            initial: 'HV',
            description: 'We\'re seeking an HR Business Partner to align HR strategies with business goals and drive talent management initiatives.',
            requirements: [
                '4+ years as an HRBP or similar role',
                'Strong knowledge of employment law',
                'Experience with HRIS systems',
                'Excellent interpersonal and coaching skills',
                'PHR/SPHR certification preferred'
            ],
            benefits: [
                'Flexible work schedule',
                'Professional development programs',
                'Generous PTO',
                'Wellness stipend',
                'Team retreats'
            ]
        },
        {
            id: 4,
            title: 'UI/UX Product Designer',
            company: 'CloudNex Design',
            category: 'design',
            tags: ['Figma', 'Design Systems', 'Remote'],
            salary: '$85K - $120K',
            location: 'New York, NY',
            type: 'Full-time',
            posted: '5 hours ago',
            color: '#FFA726',
            initial: 'CN',
            description: 'CloudNex is hiring a Product Designer to shape the user experience across our suite of cloud management tools.',
            requirements: [
                '3+ years of product design experience',
                'Expert proficiency in Figma',
                'Experience building and maintaining design systems',
                'Portfolio demonstrating strong UX thinking',
                'Ability to conduct user research and testing'
            ],
            benefits: [
                'Fully remote position',
                'Latest design tools provided',
                'Stock options',
                'Annual design conference budget',
                'Sabbatical after 3 years'
            ]
        },
        {
            id: 5,
            title: 'Full Stack Engineer',
            company: 'DataSync Labs',
            category: 'tech',
            tags: ['Node.js', 'Python', 'AWS'],
            salary: '$100K - $145K',
            location: 'Austin, TX',
            type: 'Full-time',
            posted: '1 day ago',
            color: '#66BB6A',
            initial: 'DS',
            description: 'DataSync Labs is looking for a Full Stack Engineer to work on our real-time data synchronization platform used by Fortune 500 companies.',
            requirements: [
                '4+ years full stack development experience',
                'Proficiency in Node.js and Python',
                'AWS experience (Lambda, DynamoDB, S3)',
                'Understanding of microservices architecture',
                'Experience with GraphQL'
            ],
            benefits: [
                'Top-tier compensation',
                'Remote-friendly with Austin HQ',
                'Annual learning budget of $5,000',
                'Comprehensive health benefits',
                'Quarterly team offsites'
            ]
        },
        {
            id: 6,
            title: 'Fleet Coordinator',
            company: 'SwiftHaul Logistics',
            category: 'logistics',
            tags: ['Fleet Mgmt', 'Dispatch', 'On-site'],
            salary: '$45K - $60K',
            location: 'Atlanta, GA',
            type: 'Full-time',
            posted: '4 days ago',
            color: '#AB47BC',
            initial: 'SH',
            description: 'SwiftHaul is hiring a Fleet Coordinator to manage vehicle assignments, driver schedules, and delivery optimization.',
            requirements: [
                '2+ years in fleet management or dispatch',
                'Experience with GPS tracking systems',
                'Strong organizational skills',
                'CDL knowledge preferred',
                'Ability to work flexible hours'
            ],
            benefits: [
                'Competitive hourly rate',
                'Overtime opportunities',
                'Health insurance',
                'Employee discount program',
                'Growth potential to management'
            ]
        }
    ];

    function renderJobs(filter = 'all') {
        const grid = document.getElementById('jobsGrid');
        if (!grid) return;

        const filtered = filter === 'all' ? jobsData : jobsData.filter(j => j.category === filter);
        grid.innerHTML = '';

        filtered.forEach((job, index) => {
            const card = document.createElement('div');
            card.className = 'job-card';
            card.style.animationDelay = (index * 0.1) + 's';
            card.innerHTML = `
                <div class="job-card-header">
                    <div class="job-logo" style="background: ${job.color}">${job.initial}</div>
                    <div class="job-card-info">
                        <h3>${job.title}</h3>
                        <span class="job-company">${job.company}</span>
                    </div>
                </div>
                <div class="job-tags">
                    ${job.tags.map(tag => `<span class="job-tag">${tag}</span>`).join('')}
                    <span class="job-tag salary">${job.salary}</span>
                </div>
                <div class="job-meta">
                    <span><i class="fas fa-location-dot"></i> ${job.location}</span>
                    <span><i class="fas fa-clock"></i> ${job.type}</span>
                    <span><i class="fas fa-calendar"></i> ${job.posted}</span>
                </div>
            `;

            card.addEventListener('click', () => openJobModal(job));
            grid.appendChild(card);
        });
    }

    // Job filters
    document.querySelectorAll('.filter-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            renderJobs(btn.getAttribute('data-filter'));
        });
    });

    // Initial render
    renderJobs();

    // ========== JOB MODAL ==========
    const jobModal = document.getElementById('jobModal');
    const modalClose = document.getElementById('modalClose');

    function openJobModal(job) {
        document.getElementById('modalTitle').textContent = job.title;
        document.getElementById('modalCompany').textContent = job.company;

        const logoEl = document.getElementById('modalLogo');
        logoEl.style.background = job.color;
        logoEl.textContent = job.initial;

        document.getElementById('modalTags').innerHTML = `
            ${job.tags.map(t => `<span class="job-tag">${t}</span>`).join('')}
            <span class="job-tag salary">${job.salary}</span>
        `;

        document.getElementById('modalBody').innerHTML = `
            <h4>About This Role</h4>
            <p>${job.description}</p>
            <h4>Requirements</h4>
            <ul>${job.requirements.map(r => `<li>${r}</li>`).join('')}</ul>
            <h4>Benefits & Perks</h4>
            <ul>${job.benefits.map(b => `<li>${b}</li>`).join('')}</ul>
        `;

        jobModal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    function closeJobModal() {
        jobModal.classList.remove('active');
        document.body.style.overflow = '';
    }

    if (modalClose) modalClose.addEventListener('click', closeJobModal);
    if (jobModal) {
        jobModal.addEventListener('click', (e) => {
            if (e.target === jobModal) closeJobModal();
        });
    }
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeJobModal();
    });

    // ========== TOAST NOTIFICATIONS ==========
    const toast = document.getElementById('toast');
    const toastClose = document.getElementById('toastClose');
    let toastTimeout;

    function showToast(title, message) {
        document.getElementById('toastTitle').textContent = title;
        document.getElementById('toastMessage').textContent = message;
        toast.classList.add('active');

        clearTimeout(toastTimeout);
        toastTimeout = setTimeout(() => {
            toast.classList.remove('active');
        }, 4000);
    }

    if (toastClose) {
        toastClose.addEventListener('click', () => {
            toast.classList.remove('active');
            clearTimeout(toastTimeout);
        });
    }

    // ========== FORM SUBMISSIONS ==========
    // Vendor form
    const vendorForm = document.getElementById('vendorForm');
    if (vendorForm) {
        vendorForm.addEventListener('submit', (e) => {
            e.preventDefault();
            showToast('Vendor Registered!', 'Welcome aboard! Our team will contact you within 24 hours.');
            vendorForm.reset();
        });
    }

    // Contact form
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            showToast('Message Sent!', 'Thank you for reaching out. We\'ll get back to you soon.');
            contactForm.reset();
        });
    }

    // ========== BUTTON MICRO INTERACTIONS ==========
    document.querySelectorAll('.btn').forEach((btn) => {
        btn.addEventListener('mousedown', function () {
            this.style.transform = this.style.transform
                ? this.style.transform + ' scale(0.96)'
                : 'scale(0.96)';
        });

        btn.addEventListener('mouseup', function () {
            this.style.transform = this.style.transform.replace(' scale(0.96)', '');
        });

        btn.addEventListener('mouseleave', function () {
            this.style.transform = this.style.transform.replace(' scale(0.96)', '');
        });

        // Ripple effect
        btn.addEventListener('click', function (e) {
            const rect = this.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            const ripple = document.createElement('span');
            ripple.style.cssText = `
                position: absolute;
                width: 0;
                height: 0;
                border-radius: 50%;
                background: rgba(255, 255, 255, 0.3);
                transform: translate(-50%, -50%);
                left: ${x}px;
                top: ${y}px;
                animation: btnRipple 0.6s ease-out forwards;
                pointer-events: none;
            `;
            this.style.position = 'relative';
            this.style.overflow = 'hidden';
            this.appendChild(ripple);

            setTimeout(() => ripple.remove(), 600);
        });
    });

    // Add ripple keyframes
    const styleSheet = document.createElement('style');
    styleSheet.textContent = `
        @keyframes btnRipple {
            to {
                width: 300px;
                height: 300px;
                opacity: 0;
            }
        }
    `;
    document.head.appendChild(styleSheet);

    // ========== SMOOTH SCROLL FOR ANCHOR LINKS ==========
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                const offsetTop = target.offsetTop - 80;
                window.scrollTo({
                    top: offsetTop,
                    behavior: 'smooth'
                });
            }
        });
    });

    // ========== PARALLAX ON SCROLL ==========
    let ticking = false;
    window.addEventListener('scroll', () => {
        if (!ticking) {
            requestAnimationFrame(() => {
                const scrolled = window.scrollY;

                // Parallax hero content
                const heroContent = document.querySelector('.hero-content');
                if (heroContent && scrolled < window.innerHeight) {
                    heroContent.style.transform = `translateY(${scrolled * 0.3}px)`;
                    heroContent.style.opacity = 1 - scrolled / (window.innerHeight * 0.8);
                }

                ticking = false;
            });
            ticking = true;
        }
    }, { passive: true });

    // ========== FORM INPUT ANIMATIONS ==========
    document.querySelectorAll('.form-input').forEach((input) => {
        input.addEventListener('focus', function () {
            this.parentElement.classList.add('focused');
        });

        input.addEventListener('blur', function () {
            this.parentElement.classList.remove('focused');
        });
    });

    // ========== CARD GLOW FOLLOW ==========
    document.querySelectorAll('.feature-card-glow').forEach((glow) => {
        const card = glow.parentElement;
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = ((e.clientX - rect.left) / rect.width) * 100;
            const y = ((e.clientY - rect.top) / rect.height) * 100;
            glow.style.background = `radial-gradient(circle at ${x}% ${y}%, rgba(108, 99, 255, 0.08) 0%, transparent 50%)`;
            glow.style.opacity = '1';
        });

        card.addEventListener('mouseleave', () => {
            glow.style.opacity = '0';
        });
    });

    // ========== PRICING CARD HOVER ==========
    document.querySelectorAll('.pricing-card').forEach(card => {
        card.addEventListener('mouseenter', function() {
            document.querySelectorAll('.pricing-card').forEach(c => {
                if (c !== this) c.style.opacity = '0.7';
            });
        });
        card.addEventListener('mouseleave', function() {
            document.querySelectorAll('.pricing-card').forEach(c => {
                c.style.opacity = '';
            });
        });
    });

})();
