/* ===== CANVAS BACKGROUND ===== */
(function () {
  const canvas = document.getElementById('bgCanvas');
  const ctx = canvas.getContext('2d');
  let W, H, particles = [];

  function resize() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = Math.max(document.body.scrollHeight, window.innerHeight);
  }

  function Particle() {
    this.x = Math.random() * W;
    this.y = Math.random() * H;
    this.vx = (Math.random() - 0.5) * 0.25;
    this.vy = (Math.random() - 0.5) * 0.25;
    this.r = Math.random() * 1.2 + 0.4;
    this.alpha = Math.random() * 0.35 + 0.08;
  }

  Particle.prototype.update = function () {
    this.x += this.vx;
    this.y += this.vy;
    if (this.x < 0 || this.x > W) this.vx *= -1;
    if (this.y < 0 || this.y > H) this.vy *= -1;
  };

  function init() {
    resize();
    particles = Array.from({ length: 90 }, () => new Particle());
  }

  function draw() {
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#0a0e1a');
    bg.addColorStop(1, '#060910');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d < 140) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(0,200,255,${0.04 * (1 - d / 140)})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }

    particles.forEach(p => {
      p.update();
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(0,200,255,${p.alpha})`;
      ctx.fill();
    });

    requestAnimationFrame(draw);
  }

  init();
  draw();

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(init, 200);
  });
})();

/* ===== NAVBAR ===== */
(function () {
  const navbar = document.getElementById('navbar');
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 10);
  });

  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('navLinks');
  hamburger.addEventListener('click', () => {
    navLinks.classList.toggle('open');
  });
  document.addEventListener('click', e => {
    if (!navbar.contains(e.target)) navLinks.classList.remove('open');
  });
})();

/* ===== SCROLL REVEAL ===== */
(function () {
  const els = document.querySelectorAll('[data-reveal]');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const delay = parseInt(entry.target.dataset.delay || 0);
        setTimeout(() => entry.target.classList.add('revealed'), delay);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });
  els.forEach(el => observer.observe(el));
})();

/* ===== STICKY FILTER ===== */
(function () {
  const filterWrap = document.getElementById('filterWrap');
  const navbar = document.getElementById('navbar');
  const navH = navbar.offsetHeight;

  window.addEventListener('scroll', () => {
    filterWrap.classList.toggle('filter-stuck', window.scrollY > navH);
  });
})();

/* ===== CATEGORY FILTER ===== */
(function () {
  const btns = document.querySelectorAll('.filter-btn');
  const groups = document.querySelectorAll('.product-group');

  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      btns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.dataset.filter;
      groups.forEach(g => {
        if (filter === 'all' || g.dataset.category === filter) {
          g.removeAttribute('hidden');
          g.style.opacity = '0';
          g.style.transform = 'translateY(16px)';
          requestAnimationFrame(() => {
            g.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
            g.style.opacity = '1';
            g.style.transform = 'none';
          });
        } else {
          g.setAttribute('hidden', '');
          g.style.opacity = '';
          g.style.transform = '';
          g.style.transition = '';
        }
      });

      const navbar = document.getElementById('navbar');
      const filterWrap = document.getElementById('filterWrap');
      const offset = navbar.offsetHeight + filterWrap.offsetHeight + 24;
      const main = document.querySelector('.products-main');
      const top = main.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
})();

/* ===== VARIANT SWITCHING ===== */
(function () {

  const ankaVariants = [
    { name: 'Anka 4G Pro',   badge: '4G Pro',   img: 'anka-4g-pro.png',   specs: ['Ethernet Bağlantı', 'Wi-Fi Bağlantı', 'Güçlendirilmiş 4G GSM Bağlantı'] },
    { name: 'Anka 4G',       badge: '4G GSM',   img: 'anka-4g.png',       specs: ['Ethernet Bağlantı', 'Wi-Fi Bağlantı', '4G GSM Bağlantı'] },
    { name: 'Anka 2G',       badge: '2G GSM',   img: 'anka-2g.png',       specs: ['Ethernet Bağlantı', 'Wi-Fi Bağlantı', '2G GSM Bağlantı'] },
    { name: 'Anka Ethernet', badge: 'Ethernet', img: 'anka-ethernet.png', specs: ['Ethernet Bağlantı',  'Wi-Fi Bağlantı'] },
    { name: 'Anka Wi-Fi',   badge: 'Wi-Fi',    img: 'anka-wifi.png',    specs: ['Wi-Fi Bağlantı'], }
  ];

  const tulparVariants = [
    { name: 'Tulpar Gateway', badge: 'Gateway', img: 'tulpar-gateway.png',
      specs: ['Tulpar ile entegre izleme yazılımı (Ücretsiz)'] },
    { name: 'Tulpar Extend',  badge: 'Extend',  img: 'tulpar-extend.png',
      specs: ['Anka Gateway uyumlu', 'Üçüncü parti otomasyon sistemleriyle entegrasyon',
              'Kat ve mesafe sınırı olmadan kolay kurulum', 'Mevcut Ethernet altyapısıyla uyumlu'] }
  ];

  const acdcVariants = [
    { name: 'AC/DC 12', badge: '12V DC Çıkış', img: 'acdc-12.png', specs: ['12V DC Çıkış', '8A Nominal Akım', '11A Maksimum Akım'] },
    { name: 'AC/DC 24', badge: '24V DC Çıkış', img: 'acdc-24.png', specs: ['24V DC Çıkış', '4A Nominal Akım', '6A Maksimum Akım'] }
  ];

  function setupVariantGroup(tabsId, imgId, nameId, badgeId, badgeTextId, varSpecsId, varColId, variants) {
    const tabs = document.getElementById(tabsId);
    const img = document.getElementById(imgId);
    const nameEl = document.getElementById(nameId);
    const badgeTextEl = document.getElementById(badgeTextId);
    const varSpecsEl = document.getElementById(varSpecsId);
    const varColEl = document.getElementById(varColId);

    if (!tabs) return;

    tabs.querySelectorAll('.vtab').forEach(tab => {
      tab.addEventListener('click', () => {
        const vi = parseInt(tab.dataset.vi);
        const v = variants[vi];

        tabs.querySelectorAll('.vtab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');

        img.classList.add('fading');
        if (varSpecsEl) varSpecsEl.classList.add('fading');

        setTimeout(() => {
          img.src = v.img;
          img.alt = v.name;
          nameEl.textContent = v.name;
          badgeTextEl.textContent = v.badge;

          if (varColEl) {
            varColEl.style.display = v.hideVariant ? 'none' : '';
          }
          if (varSpecsEl) {
            varSpecsEl.innerHTML = v.specs.map(s => `<li>${s}</li>`).join('');
          }

          img.classList.remove('fading');
          if (varSpecsEl) varSpecsEl.classList.remove('fading');
        }, 220);
      });
    });
  }

  setupVariantGroup('ankaTabs',   'ankaImg',   'ankaName',   'ankaBadge',   'ankaBadgeText',   'ankaVarSpecs',   'ankaVarCol',   ankaVariants);
  setupVariantGroup('tulparTabs', 'tulparImg', 'tulparName', 'tulparBadge', 'tulparBadgeText', 'tulparVarSpecs', 'tulparVarCol', tulparVariants);
  setupVariantGroup('acdcTabs',   'acdcImg',   'acdcName',   'acdcBadge',   'acdcBadgeText',   'acdcVarSpecs',   'acdcVarCol',   acdcVariants);

})();
