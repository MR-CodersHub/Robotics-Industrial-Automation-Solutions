/* ==========================================================================
   RoboWorks — Core Application Script (Vanilla JS Only)
   Handles Theme/RTL persistence, Navigation, Form Validation, Filters & Interactive Modules
   ========================================================================== */

(() => {
  'use strict';

  const THEME_KEY = 'roboworks-theme';
  const DIR_KEY = 'roboworks-dir';
  const BOOTSTRAP_LTR = 'assets/vendor/bootstrap/bootstrap.min.css';
  const BOOTSTRAP_RTL = 'assets/vendor/bootstrap/bootstrap.rtl.min.css';

  /* ------------------------------------------------------------------------
     1. Theme & Direction (Dark/Light + LTR/RTL) State Management
     ------------------------------------------------------------------------ */
  function applyTheme(theme) {
    const resolved = theme === 'light' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', resolved);
    try {
      localStorage.setItem(THEME_KEY, resolved);
    } catch (_) {}

    document.querySelectorAll('[data-rw-theme-toggle]').forEach((btn) => {
      const label = btn.querySelector('.rw-theme-label');
      const iconMoon = btn.querySelector('.rw-icon-moon');
      const iconSun = btn.querySelector('.rw-icon-sun');
      if (label) label.textContent = resolved === 'dark' ? 'Light' : 'Dark';
      if (iconMoon) iconMoon.classList.toggle('d-none', resolved === 'dark');
      if (iconSun) iconSun.classList.toggle('d-none', resolved !== 'dark');
      btn.setAttribute('aria-pressed', resolved === 'light' ? 'true' : 'false');
      btn.setAttribute(
        'title',
        resolved === 'dark' ? 'Switch to Light Theme' : 'Switch to Dark Theme'
      );
    });
  }

  function applyDirection(dir) {
    const resolved = dir === 'rtl' ? 'rtl' : 'ltr';
    document.documentElement.setAttribute('dir', resolved);
    try {
      localStorage.setItem(DIR_KEY, resolved);
    } catch (_) {}

    const bsLink = document.getElementById('bootstrap-css');
    if (bsLink) {
      const targetHref = resolved === 'rtl' ? BOOTSTRAP_RTL : BOOTSTRAP_LTR;
      if (!bsLink.getAttribute('href').endsWith(targetHref)) {
        bsLink.setAttribute('href', targetHref);
      }
    }

    document.querySelectorAll('[data-rw-dir-toggle]').forEach((btn) => {
      const label = btn.querySelector('.rw-dir-label');
      if (label) label.textContent = resolved === 'rtl' ? 'LTR' : 'RTL';
      btn.setAttribute('aria-pressed', resolved === 'rtl' ? 'true' : 'false');
      btn.setAttribute(
        'title',
        resolved === 'rtl' ? 'Switch to Left-to-Right (LTR)' : 'Switch to Right-to-Left (RTL)'
      );
    });

    document.querySelectorAll('[data-rw-dir-indicator]').forEach((el) => {
      el.textContent = resolved.toUpperCase();
    });
  }

  function initPreferences() {
    let savedTheme = 'dark';
    let savedDir = 'ltr';
    try {
      savedTheme = localStorage.getItem(THEME_KEY) || 'dark';
      savedDir = localStorage.getItem(DIR_KEY) || 'ltr';
    } catch (_) {}

    applyTheme(savedTheme);
    applyDirection(savedDir);

    document.querySelectorAll('[data-rw-theme-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const current = document.documentElement.getAttribute('data-theme') || 'dark';
        const next = current === 'dark' ? 'light' : 'dark';
        applyTheme(next);
        showToast('Display Theme Updated', `Switched interface to ${next === 'dark' ? 'Dark Engineering' : 'Light Lab'} mode.`);
      });
    });

    document.querySelectorAll('[data-rw-dir-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const current = document.documentElement.getAttribute('dir') || 'ltr';
        const next = current === 'rtl' ? 'ltr' : 'rtl';
        applyDirection(next);
        showToast('Layout Direction Updated', `Active interface layout switched to ${next.toUpperCase()}.`);
      });
    });
  }

  /* ------------------------------------------------------------------------
     2. Sticky Navbar, Active Nav State & Scroll Reveals
     ------------------------------------------------------------------------ */
  function initNavigation() {
    const navbar = document.querySelector('.rw-navbar');
    if (navbar) {
      const onScroll = () => {
        navbar.classList.toggle('is-scrolled', window.scrollY > 16);
      };
      onScroll();
      window.addEventListener('scroll', onScroll, { passive: true });
    }

    // Highlight active nav item
    const path = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.rw-navbar a[href]').forEach((link) => {
      const href = link.getAttribute('href').split('?')[0].split('#')[0];
      if (href === path) {
        link.classList.add('active');
        const parentDropdown = link.closest('.dropdown');
        if (parentDropdown) {
          const toggle = parentDropdown.querySelector('.dropdown-toggle');
          if (toggle) toggle.classList.add('active');
        }
      }
    });
  }

  function initScrollReveal() {
    const items = document.querySelectorAll('.rw-reveal');
    if (!items.length) return;

    if (!('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -32px 0px' }
    );

    items.forEach((el) => observer.observe(el));
  }

  /* ------------------------------------------------------------------------
     3. Accessible Toast Utility
     ------------------------------------------------------------------------ */
  let toastTimer = null;
  function showToast(title, message) {
    let wrap = document.getElementById('rw-toast-wrap');
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.id = 'rw-toast-wrap';
      wrap.className = 'rw-toast-wrap';
      wrap.setAttribute('aria-live', 'polite');
      document.body.appendChild(wrap);
    }

    wrap.innerHTML = `
      <div class="rw-toast-card" role="status">
        <div class="d-flex justify-content-between align-items-start gap-2">
          <div>
            <div class="rw-mono text-uppercase rw-text-blue mb-1">${escapeHtml(title)}</div>
            <div class="small">${escapeHtml(message)}</div>
          </div>
          <button type="button" class="btn border-0 p-1 text-reset" aria-label="Close notification" data-rw-toast-close>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>
      </div>
    `;

    const closeBtn = wrap.querySelector('[data-rw-toast-close]');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        wrap.innerHTML = '';
      });
    }

    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      if (wrap) wrap.innerHTML = '';
    }, 4500);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* ------------------------------------------------------------------------
     4. Reusable Filter Grids (Home 1 Robotics, Home 2 Sectors, Services, Blog)
     ------------------------------------------------------------------------ */
  function initFilterGroups() {
    document.querySelectorAll('[data-rw-filter-scope]').forEach((scope) => {
      const buttons = scope.querySelectorAll('[data-filter-value]');
      const cards = scope.querySelectorAll('[data-filter-category]');
      const emptyMsg = scope.querySelector('[data-filter-empty]');
      const countEl = scope.querySelector('[data-filter-count]');
      const searchInput = scope.querySelector('[data-filter-search]');

      let activeCategory = 'all';
      let query = '';

      function updateFilter() {
        let visibleCount = 0;
        cards.forEach((card) => {
          const cats = (card.getAttribute('data-filter-category') || '').split(/\s+/);
          const text = (card.textContent || '').toLowerCase();
          const matchCat = activeCategory === 'all' || cats.includes(activeCategory);
          const matchQuery = !query || text.includes(query);
          const show = matchCat && matchQuery;
          card.classList.toggle('d-none', !show);
          if (show) visibleCount++;
        });

        if (emptyMsg) emptyMsg.classList.toggle('d-none', visibleCount > 0);
        if (countEl) countEl.textContent = `${visibleCount} ${visibleCount === 1 ? 'item' : 'items'} shown`;
      }

      buttons.forEach((btn) => {
        btn.addEventListener('click', () => {
          buttons.forEach((b) => b.classList.remove('active'));
          btn.classList.add('active');
          activeCategory = btn.getAttribute('data-filter-value') || 'all';
          updateFilter();
        });
      });

      if (searchInput) {
        searchInput.addEventListener('input', (e) => {
          query = (e.target.value || '').trim().toLowerCase();
          updateFilter();
        });
      }

      updateFilter();
    });
  }

  /* ------------------------------------------------------------------------
     5. Home 2 Niche Selector & Cobot Safety Mode Switcher
     ------------------------------------------------------------------------ */
  function initHome2Interactive() {
    const nichePanel = document.getElementById('rw-niche-telemetry');
    if (nichePanel) {
      const niches = {
        automotive: {
          badge: 'AUTOMOTIVE BODY-IN-WHITE & EV BATTERY',
          title: 'High-Payload Articulated Spot & Laser Welding Cells',
          payload: '250 kg',
          repeatability: '±0.03 mm',
          cycle: '42 JPH',
          standard: 'ISO 10218-2 / VASS',
          img: 'assets/img/welding-robots.jpg',
          alt: 'Six-axis industrial articulated welding robots in automated factory bay',
          summary: 'Multi-robot synchronized welding, structural adhesive dispensing, and EV battery module thermal-gap assembly with zero line stoppage.'
        },
        electronics: {
          badge: 'CLEANROOM ELECTRONICS & PCB ASSEMBLY',
          title: 'High-Speed SCARA & Delta Precision Micro-Placement',
          payload: '12 kg',
          repeatability: '±0.01 mm',
          cycle: '140 ppm',
          standard: 'ISO Class 5 / ESD Safe',
          img: 'assets/img/electronics-smt.jpg',
          alt: 'Automated SMT electronics PCB assembly robotics',
          summary: 'Ultra-low vibration wafer handling, SMT optical inspection, and automated screw-fastening engineered for sensitive consumer & aerospace electronics.'
        },
        warehousing: {
          badge: 'SMART FULFILLMENT & INTRALOGISTICS',
          title: 'SLAM Autonomous Mobile Robots (AMR) & Mixed Palletizers',
          payload: '1,500 kg',
          repeatability: '±5.0 mm Dock',
          cycle: '1,200 Pallets/Shift',
          standard: 'ANSI/RIA R15.08',
          img: 'assets/img/warehouse-amr.jpg',
          alt: 'Autonomous mobile robot fleet operating inside automated distribution bay',
          summary: 'Dynamic fleet orchestration connecting goods-to-person workstations, automated AS/RS cranes, and high-throughput vision-guided depalletizers.'
        },
        manufacturing: {
          badge: 'HEAVY CNC TENDING & FOUNDRY AUTOMATION',
          title: 'IP67 Foundry-Sealed 6-Axis Machining & Grinding Cells',
          payload: '500 kg',
          repeatability: '±0.05 mm',
          cycle: '24/7 Lights-Out',
          standard: 'PL e / Cat 3 Safety',
          img: 'assets/img/cnc-machining.jpg',
          alt: 'Precision automated CNC machining center in operation',
          summary: 'Automated multi-spindle CNC loading, force-controlled deburring, and thermal-shielded foundry material extraction.'
        }
      };

      const buttons = document.querySelectorAll('[data-rw-niche]');
      buttons.forEach((btn) => {
        btn.addEventListener('click', () => {
          buttons.forEach((b) => b.classList.remove('active'));
          btn.classList.add('active');
          const key = btn.getAttribute('data-rw-niche');
          const data = niches[key];
          if (!data) return;

          nichePanel.querySelector('[data-field="badge"]').textContent = data.badge;
          nichePanel.querySelector('[data-field="title"]').textContent = data.title;
          nichePanel.querySelector('[data-field="payload"]').textContent = data.payload;
          nichePanel.querySelector('[data-field="repeatability"]').textContent = data.repeatability;
          nichePanel.querySelector('[data-field="cycle"]').textContent = data.cycle;
          nichePanel.querySelector('[data-field="standard"]').textContent = data.standard;
          nichePanel.querySelector('[data-field="summary"]').textContent = data.summary;
          const imgEl = nichePanel.querySelector('[data-field="img"]');
          if (imgEl && data.img) {
            imgEl.src = data.img;
            imgEl.alt = data.alt;
          }
        });
      });
    }

    const cobotPanel = document.getElementById('rw-cobot-mode-panel');
    if (cobotPanel) {
      const modes = {
        force: {
          label: 'Power & Force Limiting (PFL)',
          limit: '140 N Max Transient Force',
          speed: '850 mm/s Collaborative Envelope',
          desc: 'Continuous torque monitoring across all 6 joints halts motion within 12 ms upon incidental human contact—eliminating hard perimeter caging.'
        },
        ssm: {
          label: 'Speed & Separation Monitoring (SSM)',
          limit: 'Dual LiDAR Zone Curtain (1.8m / 0.7m)',
          speed: '1,600 mm/s Unobstructed / 250 mm/s Approach',
          desc: 'Safety-rated area scanners scale robot velocity smoothly as an operator approaches, maximizing cell throughput without sacrificing ergonomics.'
        },
        hand: {
          label: 'Hand-Guided Zero-G Teaching',
          limit: 'Gravity-Compensated Free Drive',
          speed: '0.2 mm Trajectory Replay Precision',
          desc: 'Operators physically guide the cobot arm along seam paths or fixture drop points, cutting SKU changeover programming time by up to 70%.'
        }
      };

      document.querySelectorAll('[data-rw-cobot-mode]').forEach((btn) => {
        btn.addEventListener('click', () => {
          document.querySelectorAll('[data-rw-cobot-mode]').forEach((b) => b.classList.remove('active'));
          btn.classList.add('active');
          const m = modes[btn.getAttribute('data-rw-cobot-mode')];
          if (!m) return;
          cobotPanel.querySelector('[data-field="label"]').textContent = m.label;
          cobotPanel.querySelector('[data-field="limit"]').textContent = m.limit;
          cobotPanel.querySelector('[data-field="speed"]').textContent = m.speed;
          cobotPanel.querySelector('[data-field="desc"]').textContent = m.desc;
        });
      });
    }
  }

  /* ------------------------------------------------------------------------
     6. Services Matcher & Service Details Dynamic Selector
     ------------------------------------------------------------------------ */
  function initServicesModules() {
    const matcherPanel = document.getElementById('rw-industry-matcher');
    if (matcherPanel) {
      const stacks = {
        automotive: {
          title: 'Automotive & EV Powertrain Automation Stack',
          bundle: 'Turnkey 6-Axis Welding + Laser Seam Vision + AGV Chassis Conveyance',
          uplift: '+38% OEE Improvement',
          roi: '14 Months Avg. ROI',
          specs: 'Dual-channel PROFINET safety PLCs, 240 kg spot-weld manipulators, inline ultrasonic weld verification, and MES trace logging.'
        },
        electronics: {
          title: 'Semiconductor & Electronics Assembly Stack',
          bundle: 'Cleanroom SCARA Cells + Sub-Pixel AOI Vision + ESD Material Transfer',
          uplift: '99.94% Inspection Yield',
          roi: '11 Months Avg. ROI',
          specs: 'ISO Class 5 laminar enclosures, ±0.01 mm placement precision, high-speed telecentric PCB optical defect screening.'
        },
        manufacturing: {
          title: 'Discrete Industrial Manufacturing & CNC Stack',
          bundle: 'Robotic Machine Tending + Force-Controlled Finishing + Preventive Telemetry',
          uplift: '3-Shift Lights-Out Run',
          roi: '13 Months Avg. ROI',
          specs: 'Hydraulic dual-gripper EOAT, adaptive spindle load monitoring, automatic tool wear compensation, and 24/7 vibration diagnostics.'
        },
        warehousing: {
          title: 'Smart Warehousing & Logistics Fulfillment Stack',
          bundle: 'Mixed-SKU Vision Palletizing + Autonomous Mobile Robot (AMR) Fleet + WMS Link',
          uplift: '2.8x Pick Throughput',
          roi: '15 Months Avg. ROI',
          specs: '3D structured-light box dimensioning, vacuum zone-controlled grippers, and VDA 5050 fleet management over plant Wi-Fi 6E.'
        }
      };

      document.querySelectorAll('[data-rw-industry]').forEach((btn) => {
        btn.addEventListener('click', () => {
          document.querySelectorAll('[data-rw-industry]').forEach((b) => b.classList.remove('active'));
          btn.classList.add('active');
          const d = stacks[btn.getAttribute('data-rw-industry')];
          if (!d) return;
          matcherPanel.querySelector('[data-field="title"]').textContent = d.title;
          matcherPanel.querySelector('[data-field="bundle"]').textContent = d.bundle;
          matcherPanel.querySelector('[data-field="uplift"]').textContent = d.uplift;
          matcherPanel.querySelector('[data-field="roi"]').textContent = d.roi;
          matcherPanel.querySelector('[data-field="specs"]').textContent = d.specs;
        });
      });
    }

    // Service Details dynamic spec switcher
    const serviceSwitcher = document.getElementById('rw-service-detail-root');
    if (serviceSwitcher) {
      const servicesData = {
        'robotics-integration': {
          code: 'SRV-01 // TURNKEY INTEGRATION',
          title: 'Turnkey Industrial Robotics Integration',
          lead: 'Complete engineering from 3D digital twin feasibility and custom EOAT design to UL508A control panels, ISO 10218 safety caging, and on-site commissioning.',
          roi: '12–16 Months',
          cycle: 'Up to 110 ppm',
          safety: 'PL e / Cat 3',
          accuracy: '±0.02 mm Repeatability',
          image: 'assets/img/factory-intro.jpg',
          alt: 'Turnkey multi-robot industrial manufacturing workcell'
        },
        'assembly-lines': {
          code: 'SRV-02 // PRODUCTION LINES',
          title: 'Automated Assembly Line Engineering',
          lead: 'Synchronous and asynchronous multi-station production lines integrating precision servo presses, rotary indexers, vision-guided fastening, and full MES serialization.',
          roi: '14–18 Months',
          cycle: 'Up to 145 ppm',
          safety: 'ISO 13849-1 Certified',
          accuracy: '±0.015 mm Positioning',
          image: 'assets/img/assembly-line.jpg',
          alt: 'High-speed automated automotive assembly line robotics'
        },
        'vision-inspection': {
          code: 'SRV-03 // AI MACHINE VISION',
          title: 'AI Quality Inspection & 3D Metrology',
          lead: 'Telecentric 2D optical defect recognition, structured-light 3D surface profiling, and closed-loop automated reject sorting engineered for zero-defect production.',
          roi: '9–12 Months',
          cycle: '180 Frames / Sec',
          safety: 'Class 1 Laser Safe',
          accuracy: '99.94% Defect Capture',
          image: 'assets/img/vision-cnc.jpg',
          alt: 'Automated optical laser vision metrology inspection cell'
        },
        'maintenance-support': {
          code: 'SRV-04 // LIFECYCLE SLA',
          title: '24/7 Preventive Maintenance & Retrofits',
          lead: 'Continuous remote PLC/robot health telemetry, predictive harmonic-drive diagnostics, OEM spare-part warehousing, and zero-downtime legacy controller upgrades.',
          roi: '< 4 Hr Onsite SLA',
          cycle: '99.8% Uptime Target',
          safety: 'Full LOTO Compliance',
          accuracy: '24/7 NOC Monitoring',
          image: 'assets/img/maintenance-support.jpg',
          alt: 'Field robotics engineer running live diagnostics on PLC control cabinet'
        }
      };

      const applyService = (key) => {
        const d = servicesData[key] || servicesData['robotics-integration'];
        const activeKey = servicesData[key] ? key : 'robotics-integration';

        document.querySelectorAll('[data-rw-service-tab]').forEach((b) => {
          b.classList.toggle('active', b.getAttribute('data-rw-service-tab') === activeKey);
        });

        const codeEl = document.getElementById('sd-code');
        const titleEl = document.getElementById('sd-title');
        const leadEl = document.getElementById('sd-lead');
        const roiEl = document.getElementById('sd-roi');
        const cycleEl = document.getElementById('sd-cycle');
        const safetyEl = document.getElementById('sd-safety');
        const accEl = document.getElementById('sd-accuracy');
        const imgEl = document.getElementById('sd-hero-img');
        const selectEl = document.getElementById('sd-enquiry-service');

        if (codeEl) codeEl.textContent = d.code;
        if (titleEl) titleEl.textContent = d.title;
        if (leadEl) leadEl.textContent = d.lead;
        if (roiEl) roiEl.textContent = d.roi;
        if (cycleEl) cycleEl.textContent = d.cycle;
        if (safetyEl) safetyEl.textContent = d.safety;
        if (accEl) accEl.textContent = d.accuracy;
        if (imgEl) {
          imgEl.src = d.image;
          imgEl.alt = d.alt;
        }
        if (selectEl) {
          selectEl.value = activeKey;
        }
      };

      const params = new URLSearchParams(window.location.search);
      applyService(params.get('service') || 'robotics-integration');

      document.querySelectorAll('[data-rw-service-tab]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const key = btn.getAttribute('data-rw-service-tab');
          applyService(key);
        });
      });
    }
  }

  /* ------------------------------------------------------------------------
     7. Contact Offices Map Switcher & Enquiry Mode
     ------------------------------------------------------------------------ */
  function initContactModules() {
    const officePanel = document.getElementById('rw-office-panel');
    if (officePanel) {
      const offices = {
        detroit: {
          city: 'Detroit Automation HQ — North America',
          address: '4820 Precision Parkway, Auburn Hills, MI 48326, USA',
          phone: '+1 (248) 555-0194',
          email: 'americas@roboworks-automation.example',
          hours: 'Mon–Fri: 07:00 – 19:00 EST (24/7 Critical SLA)',
          lab: '42,000 sq ft Integration Bay • 18 Live FAT Test Cells',
          coords: '42.6875° N, 83.2341° W'
        },
        munich: {
          city: 'Munich Precision Robotics Hub — EMEA',
          address: 'Carl-Zeiss-Ring 14, 85737 Ismaning, Munich, Germany',
          phone: '+49 89 5550 8420',
          email: 'emea@roboworks-automation.example',
          hours: 'Mon–Fri: 08:00 – 18:30 CET (24/7 Critical SLA)',
          lab: '28,500 sq ft Cleanroom & Vision R&D Center',
          coords: '48.2274° N, 11.6738° E'
        },
        singapore: {
          city: 'Singapore APAC Systems Center',
          address: '18 Jurong Innovation Hub, CleanTech Park, Singapore 637141',
          phone: '+65 6555 0148',
          email: 'apac@roboworks-automation.example',
          hours: 'Mon–Fri: 08:30 – 19:00 SGT (24/7 Critical SLA)',
          lab: '22,000 sq ft Semiconductor & AMR Fleet Lab',
          coords: '1.3521° N, 103.6944° E'
        }
      };

      document.querySelectorAll('[data-rw-office]').forEach((btn) => {
        btn.addEventListener('click', () => {
          document.querySelectorAll('[data-rw-office]').forEach((b) => b.classList.remove('active'));
          btn.classList.add('active');
          const o = offices[btn.getAttribute('data-rw-office')];
          if (!o) return;
          officePanel.querySelector('[data-field="city"]').textContent = o.city;
          officePanel.querySelector('[data-field="address"]').textContent = o.address;
          officePanel.querySelector('[data-field="phone"]').textContent = o.phone;
          officePanel.querySelector('[data-field="email"]').textContent = o.email;
          officePanel.querySelector('[data-field="hours"]').textContent = o.hours;
          officePanel.querySelector('[data-field="lab"]').textContent = o.lab;
          const mapFrame = document.querySelector('[data-rw-office-map]');
          if (mapFrame) {
            const q = encodeURIComponent(o.city + ' ' + o.address.replace(/<br\s*\/?>/gi, ', '));
            mapFrame.src = 'https://www.google.com/maps?q=' + q + '&output=embed';
            mapFrame.title = o.city + ' Map';
          }
        });
      });
    }

    // Contact enquiry mode preset
    const contactTypeSelect = document.getElementById('contact-enquiry-type');
    document.querySelectorAll('[data-rw-enquiry-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-rw-enquiry-mode]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        if (contactTypeSelect) {
          contactTypeSelect.value = btn.getAttribute('data-rw-enquiry-mode');
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     8. Blog Details Share Copy & Dynamic Article Support
     ------------------------------------------------------------------------ */
  function initBlogDetails() {
    const copyBtn = document.getElementById('rw-copy-article-link');
    if (copyBtn) {
      copyBtn.addEventListener('click', () => {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(window.location.href).catch(() => {});
        }
        showToast('Link Copied', 'Technical article URL copied to clipboard.');
      });
    }

    const img = document.getElementById('blog-detail-image');
    const title = document.getElementById('blog-detail-title');
    const tag = document.getElementById('blog-detail-tag');
    const cat = document.getElementById('blog-detail-cat');
    const hero = document.getElementById('blog-detail-hero');
    if (!img || !title || !hero) return;

    const params = new URLSearchParams(window.location.search);
    const imgParam = params.get('img');
    const titleParam = params.get('title');
    const tagParam = params.get('tag');
    const catParam = params.get('cat');

    if (imgParam) {
      const safeImg = imgParam.replace(/[^a-zA-Z0-9._\/-]/g, '');
      if (safeImg.startsWith('assets/img/')) {
        img.src = safeImg;
        hero.style.setProperty('--rw-hero-bg-image', "url('" + safeImg + "')");
        img.alt = titleParam ? titleParam : 'Blog article image';
      }
    }
    if (titleParam) {
      title.textContent = titleParam;
      document.title = titleParam + ' | RoboWorks Blog';
    }
    if (tagParam && tag) tag.textContent = tagParam;
    if (catParam && cat) cat.textContent = catParam.toUpperCase() + ' ? 8 MIN READ';
  }

  /* ------------------------------------------------------------------------
     9. 404 Route Locator & Coming Soon Live Countdown
     ------------------------------------------------------------------------ */
  function initUtilityPages() {
    // 404 diagnostic locator
    const routeForm = document.getElementById('route-search-form');
    const routeResults = document.getElementById('route-search-results');
    if (routeForm && routeResults) {
      const directory = [
        { title: 'Home 1 — General Automation Solutions', url: 'index.html', tags: 'home automation robotics hero quotation capabilities' },
        { title: 'Home 2 — Niche-Specific Robotics', url: 'home-2.html', tags: 'industrial robots cobots smart factory digital twin warehouse' },
        { title: 'About Us — Engineering Team & Heritage', url: 'about.html', tags: 'company team certifications iso milestones' },
        { title: 'Services — Integration, Vision & Maintenance', url: 'services.html', tags: 'services assembly material handling inspection support maintenance' },
        { title: 'Service Details — Implementation & Specs', url: 'service-details.html', tags: 'specs process roi timeline implementation' },
        { title: 'Engineering Blog — Trends & Insights', url: 'blog.html', tags: 'blog articles trends ai vision opc-ua' },
        { title: 'Blog Details — EV Battery Assembly Deep Dive', url: 'blog-details.html', tags: 'ev battery case study article engineering' },
        { title: 'Contact Us — RFQ, Offices & 24/7 Desk', url: 'contact.html', tags: 'contact quote rfq support address detroit munich singapore' },
        { title: 'Portal Upgrade — Coming Soon & Maintenance', url: 'coming-soon.html', tags: 'maintenance status upgrade countdown launch' }
      ];

      routeForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const input = routeForm.querySelector('input');
        const q = (input?.value || '').trim().toLowerCase();
        const matches = q
          ? directory.filter((d) => d.title.toLowerCase().includes(q) || d.tags.includes(q))
          : directory.slice(0, 4);

        if (!matches.length) {
          routeResults.innerHTML = `<div class="alert alert-secondary mb-0">No direct route matched "<strong>${escapeHtml(q)}</strong>". Try searching <em>services</em>, <em>cobots</em>, <em>quote</em>, or return to <a href="index.html">Home 1</a>.</div>`;
          return;
        }

        routeResults.innerHTML = matches
          .map(
            (m) => `
          <a href="${m.url}" class="d-flex justify-content-between align-items-center p-3 rounded border mb-2 text-decoration-none" style="border-color: var(--rw-border) !important; background: var(--rw-surface-elevated);">
            <span class="fw-semibold">${escapeHtml(m.title)}</span>
            <span class="rw-mono rw-text-blue">${escapeHtml(m.url)} <span class="rw-dir-icon">-&gt;</span></span>
          </a>`
          )
          .join('');
      });
    }

    // Coming Soon live countdown
    const countdownEl = document.getElementById('rw-countdown');
    if (countdownEl) {
      const targetTime = Date.now() + 14 * 24 * 60 * 60 * 1000 + 6 * 3600 * 1000 + 42 * 60 * 1000;
      const daysEl = document.getElementById('cd-days');
      const hoursEl = document.getElementById('cd-hours');
      const minsEl = document.getElementById('cd-mins');
      const secsEl = document.getElementById('cd-secs');

      const tick = () => {
        const diff = Math.max(0, targetTime - Date.now());
        const d = Math.floor(diff / (1000 * 60 * 60 * 24));
        const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
        const m = Math.floor((diff / (1000 * 60)) % 60);
        const s = Math.floor((diff / 1000) % 60);

        if (daysEl) daysEl.textContent = String(d).padStart(2, '0');
        if (hoursEl) hoursEl.textContent = String(h).padStart(2, '0');
        if (minsEl) minsEl.textContent = String(m).padStart(2, '0');
        if (secsEl) secsEl.textContent = String(s).padStart(2, '0');
      };

      tick();
      setInterval(tick, 1000);
    }
  }

  /* ------------------------------------------------------------------------
     10. Universal JavaScript Form Validation & Submission Handler
     ------------------------------------------------------------------------ */
  function initForms() {
    document.querySelectorAll('form[data-rw-validate]').forEach((form) => {
      form.setAttribute('novalidate', 'true');

      form.addEventListener('submit', (e) => {
        e.preventDefault();
        let isValid = true;
        const fields = form.querySelectorAll('input, select, textarea');

        fields.forEach((field) => {
          field.classList.remove('is-invalid', 'is-valid');
          const value = (field.value || '').trim();
          let fieldOk = true;

          if (field.hasAttribute('required')) {
            if (field.type === 'checkbox') {
              fieldOk = field.checked;
            } else {
              fieldOk = value.length > 0;
            }
          }

          if (fieldOk && field.type === 'email' && value.length > 0) {
            fieldOk = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
          }

          if (fieldOk && field.getAttribute('data-minlength')) {
            const min = parseInt(field.getAttribute('data-minlength'), 10);
            if (value.length < min) fieldOk = false;
          }

          if (!fieldOk) {
            isValid = false;
            field.classList.add('is-invalid');
          } else if (value.length > 0 || (field.type === 'checkbox' && field.checked)) {
            field.classList.add('is-valid');
          }
        });

        const feedbackBox = form.querySelector('[data-rw-form-status]');
        if (!isValid) {
          if (feedbackBox) {
            feedbackBox.className = 'alert alert-danger mt-3 mb-0';
            feedbackBox.innerHTML = '<strong>Validation Required:</strong> Please complete all highlighted engineering fields with valid contact information.';
          }
          const firstInvalid = form.querySelector('.is-invalid');
          if (firstInvalid) firstInvalid.focus();
          return;
        }

        const refId = `RW-${Math.floor(100000 + Math.random() * 900000)}`;
        const successMsg = form.getAttribute('data-success-msg') || 'Your technical request has been logged by our automation engineering team.';

        if (feedbackBox) {
          feedbackBox.className = 'alert alert-success mt-3 mb-0';
          feedbackBox.innerHTML = `<strong>Confirmed (${refId}):</strong> ${escapeHtml(successMsg)}`;
        }

        showToast('Transmission Confirmed', `Reference ${refId} queued for engineering review.`);
        form.reset();
        fields.forEach((f) => f.classList.remove('is-valid', 'is-invalid'));
      });
    });
  }

  /* ------------------------------------------------------------------------
     Initialize All Modules on DOM Ready
     ------------------------------------------------------------------------ */
  document.addEventListener('DOMContentLoaded', () => {
    initPreferences();
    initNavigation();
    initScrollReveal();
    initFilterGroups();
    initHome2Interactive();
    initServicesModules();
    initContactModules();
    initBlogDetails();
    initUtilityPages();
    initForms();
  });
})();
