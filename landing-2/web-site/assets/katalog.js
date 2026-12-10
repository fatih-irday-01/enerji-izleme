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

/* ===== SCROLL REVEAL (katalog uses .revealed, assets/script.js adds .visible) ===== */
(function () {
  const els = document.querySelectorAll('[data-reveal]:not(.visible)');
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

/* ===== CATEGORY FILTER — navigation links, no in-page filtering ===== */

/* ===== VARIANT SWITCHING ===== */
(function () {

  /* All variant data — text only (images are pre-loaded in HTML with [hidden]) */
  const ankaVariants = [
    { name: 'Anka 4G Pro',   badge: '4G Pro',   specs: ['Ethernet Bağlantı', 'Wi-Fi Bağlantı', 'Güçlendirilmiş 4G GSM Bağlantı'] },
    { name: 'Anka 4G',       badge: '4G GSM',   specs: ['Ethernet Bağlantı', 'Wi-Fi Bağlantı', '4G GSM Bağlantı'] },
    { name: 'Anka 2G',       badge: '2G GSM',   specs: ['Ethernet Bağlantı', 'Wi-Fi Bağlantı', '2G GSM Bağlantı'] },
    { name: 'Anka Ethernet', badge: 'Ethernet', specs: ['Ethernet Bağlantı', 'Wi-Fi Bağlantı'] },
    { name: 'Anka Wi-Fi',    badge: 'Wi-Fi',    specs: ['Wi-Fi Bağlantı'] }
  ];

  const tulparVariants = [
    { name: 'Tulpar Gateway', badge: 'Gateway', specs: ['Tulpar ile entegre izleme yazılımı (Ücretsiz)'] },
    { name: 'Tulpar Extend',  badge: 'Extend',  specs: ['Anka Gateway uyumlu', 'Üçüncü parti otomasyon sistemleriyle entegrasyon',
              'Kat ve mesafe sınırı olmadan kolay kurulum', 'Mevcut Ethernet altyapısıyla uyumlu'] }
  ];

  const acdcVariants = [
    { name: 'AC/DC 12', badge: '12V DC Çıkış', specs: ['12V DC Çıkış', '8A Nominal Akım', '11A Maksimum Akım'] },
    { name: 'AC/DC 24', badge: '24V DC Çıkış', specs: ['24V DC Çıkış', '4A Nominal Akım', '6A Maksimum Akım'] }
  ];

  function setupVariantGroup(tabsId, imgWrapId, nameId, badgeId, badgeTextId, varColId, variants) {
    const tabs    = document.getElementById(tabsId);
    const imgWrap = document.getElementById(imgWrapId);
    const nameEl  = document.getElementById(nameId);
    const badgeTextEl = document.getElementById(badgeTextId);
    const varColEl    = document.getElementById(varColId);

    if (!tabs || !imgWrap) return;

    /* imgs and spec lists are all in HTML with [data-vi], toggled via hidden */
    const imgs  = imgWrap.querySelectorAll('.pimg[data-vi]');
    const specs = varColEl ? varColEl.querySelectorAll('.vspec-ul[data-vi]') : [];

    tabs.querySelectorAll('.vtab').forEach(tab => {
      tab.addEventListener('click', () => {
        const vi = parseInt(tab.dataset.vi);
        const v  = variants[vi];

        tabs.querySelectorAll('.vtab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');

        imgs.forEach(i => i.classList.add('fading'));
        specs.forEach(s => s.classList.add('fading'));

        setTimeout(() => {
          /* show matching, hide others — src never changes, path issues gone */
          imgs.forEach(i  => { i.hidden  = parseInt(i.dataset.vi)  !== vi; i.classList.remove('fading'); });
          specs.forEach(s => { s.hidden  = parseInt(s.dataset.vi)  !== vi; s.classList.remove('fading'); });

          if (nameEl)      nameEl.textContent      = v.name;
          if (badgeTextEl) badgeTextEl.textContent  = v.badge;
          if (varColEl)    varColEl.style.display   = v.hideVariant ? 'none' : '';
        }, 220);
      });
    });
  }

  setupVariantGroup('ankaTabs',   'ankaImgWrap',   'ankaName',   'ankaBadge',   'ankaBadgeText',   'ankaVarCol',   ankaVariants);
  setupVariantGroup('tulparTabs', 'tulparImgWrap', 'tulparName', 'tulparBadge', 'tulparBadgeText', 'tulparVarCol', tulparVariants);
  setupVariantGroup('acdcTabs',   'acdcImgWrap',   'acdcName',   'acdcBadge',   'acdcBadgeText',   'acdcVarCol',   acdcVariants);

})();
