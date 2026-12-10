(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Nav: scrolled state + mobile toggle
  const nav = document.getElementById('nav');
  const toggle = document.getElementById('navToggle');
  const links = document.getElementById('navLinks');
  const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 30);
  onScroll();
  toggle.addEventListener('click', () => {
    const open = links.classList.toggle('open');
    toggle.setAttribute('aria-expanded', open);
  });
  links.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    links.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false');
  }));

  // Count-up numbers
  const fmt = n => n.toLocaleString('en-IN');
  const countUp = el => {
    if (el.dataset.done) return;
    el.dataset.done = 1;
    const target = +el.dataset.count;
    if (reduce) { el.textContent = fmt(target); return; }
    const dur = 1600, start = performance.now();
    const tick = now => {
      const p = Math.min((now - start) / dur, 1);
      el.textContent = fmt(Math.round(target * (1 - Math.pow(1 - p, 4))));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  // Reveal on scroll
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      e.target.querySelectorAll('[data-count]').forEach(countUp);
      if (e.target.matches('[data-count]')) countUp(e.target);
      io.unobserve(e.target);
    });
  }, { threshold: 0.18, rootMargin: '0px 0px -40px 0px' });
  document.querySelectorAll('.reveal').forEach((el, i) => {
    if (!el.closest('.hero-title')) el.style.transitionDelay ||= `${(i % 4) * 0.08}s`;
    io.observe(el);
  });

  // Budget chart
  const budget = [
    ['Coaches and trainers', 3.0, 24],
    ['Equipment and ground setup', 1.8, 18],
    ['Kits, shoes and uniforms', 1.2, 12],
    ['Nutrition and health support', 0.6, 10],
    ['Fixtures and competition', 0.5, 8],
    ['Field staff and project management', 1.1, 10],
    ['Transport and safeguarding', 0.7, 6],
    ['Women coaches and leadership training', 0.3, 4],
    ['Monitoring and evaluation', 0.4, 3],
    ['Documentation and audit', 0.2, 2],
    ['Contingency', 0.2, 3],
  ];
  const bars = document.getElementById('budgetBars');
  bars.innerHTML = budget.map(([l]) =>
    `<div class="brow"><span class="bl">${l}</span><div class="bt"><div class="bf"></div></div><span class="bv">0</span></div>`
  ).join('') + `<div class="brow total"><span class="bl">Total (₹ lakh)</span><span></span><span class="bv" id="bTotal">10.0</span></div>`;

  let view = 'pilot';
  const render = () => {
    const idx = view === 'pilot' ? 1 : 2;
    const max = Math.max(...budget.map(r => r[idx]));
    bars.querySelectorAll('.brow:not(.total)').forEach((row, i) => {
      const v = budget[i][idx];
      row.querySelector('.bf').style.width = `${(v / max) * 100}%`;
      row.querySelector('.bv').textContent = view === 'pilot' ? v.toFixed(1) : v;
    });
    document.getElementById('bTotal').textContent = view === 'pilot' ? '10.0' : '100';
  };

  const pill = document.querySelector('.toggle-pill');
  const btns = document.querySelectorAll('.toggle button');
  const movePill = () => {
    const active = document.querySelector('.toggle button.active');
    pill.style.width = active.offsetWidth + 'px';
    pill.style.transform = `translateX(${active.offsetLeft - 6}px)`;
  };
  btns.forEach(b => b.addEventListener('click', () => {
    btns.forEach(x => { x.classList.toggle('active', x === b); x.setAttribute('aria-selected', x === b); });
    view = b.dataset.view; movePill(); render();
  }));
  movePill();
  window.addEventListener('resize', movePill);
  new IntersectionObserver((es, o) => {
    if (es[0].isIntersecting) { render(); o.disconnect(); }
  }, { threshold: 0.2 }).observe(bars);

  // Timeline progress + parallax
  const tl = document.querySelector('.timeline');
  const tlp = document.getElementById('tlProgress');
  const par = document.querySelector('.parallax');
  const frame = document.querySelector('.tilt');
  let ticking = false;
  const onFrame = () => {
    ticking = false;
    onScroll();
    const vh = window.innerHeight;
    const r = tl.getBoundingClientRect();
    const p = Math.min(Math.max((vh * 0.6 - r.top) / r.height, 0), 1);
    tlp.style.height = `${p * 100}%`;
    if (!reduce && par) {
      const pr = par.parentElement.getBoundingClientRect();
      if (pr.bottom > 0 && pr.top < vh) par.style.transform = `translateY(${(pr.top + pr.height / 2 - vh / 2) * -0.15}px)`;
    }
  };
  window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onFrame); } }, { passive: true });
  onFrame();

  // Hero photo tilt
  if (!reduce && frame && matchMedia('(hover:hover)').matches) {
    const hero = document.querySelector('.hero');
    hero.addEventListener('mousemove', e => {
      const x = e.clientX / window.innerWidth - 0.5;
      const y = e.clientY / window.innerHeight - 0.5;
      frame.style.transform = `perspective(900px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg)`;
    });
    hero.addEventListener('mouseleave', () => { frame.style.transform = ''; });
  }
})();
