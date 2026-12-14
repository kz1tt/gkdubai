/* Shared data store, snowfall engine, multipage header/menu/contacts/lightbox for Complex Dubai */
window.DubaiSite = (() => {
  'use strict';

  const STORAGE_KEY = 'dubai_winter_estate_v3';
  const SNOW_KEY = 'dubai_snow_enabled_v3';
  const TODAY = { year: 2026, month: 11, day: 14 };

  const MEDIA = {
    two: 'Дом № 2 в зимних елях',
    table: 'Столовая и кухня в доме № 2',
    billiard: 'Бильярдная зона',
    three: 'Дом № 3 с отдельным входом',
    green: 'Бильярдный зал в доме № 3',
    four: 'Большая гостиная в доме № 4',
    houses: 'Гостевые дома на территории комплекса',
    birches: 'Бревенчатый дом № 9 в берёзовой роще',
    kitchen: 'Столовая с камином в доме № 9',
    hunting: 'Двухэтажный Охотничий дом',
    hall: 'Панорамный банкетный зал до 120 гостей',
    cars: 'Зал ретроавтомобилей автомузея',
    family: 'Прогулка по залу автомузея',
    bridge: 'Подвесной мост в парке Чингисхан',
    lake: 'Пирс у озера в парке Чингисхан',
    tennis: 'Теннисный корт спорткомплекса',
    gate: 'Главный въезд комплекса Дубай на трассе М-7'
  };

  const DEFAULT_DATA = {
    promo: '',
    wifiPass: 'DubaiKazan2026',
    checkInOut: 'Заезд с 14:00, выезд до 12:00',
    houses: [
      {
        id: '2',
        num: '01',
        name: 'Дом № 2',
        desc: 'Одноэтажный бревенчатый дом среди елей с собственной кухней, бильярдом и тихой мангальной зоной во дворе.',
        bedsMain: 4,
        bedsExtra: 2,
        tableSeats: 8,
        weekdayPrice: 12000,
        weekendPrice: 14000,
        banyaIncluded: false,
        banyaPrice: 4000,
        hasBilliard: true,
        photos: ['two', 'table', 'billiard'],
        wifiName: 'Dubai_House_2',
        amenities: ['Бильярд', 'Стол на 8 человек', 'Кухня с газовой плитой', 'Холодильник и СВЧ', 'Музыкальный центр', 'Мангальная зона', 'Парковка у дома'],
        booked: ['2026-12-18', '2026-12-19', '2026-12-26', '2026-12-31', '2027-01-01', '2027-01-02']
      },
      {
        id: '3',
        num: '02',
        name: 'Дом № 3',
        desc: 'Просторный дом для компании друзей: стол на десять человек, отдельный бильярдный зал и мангал под берёзами.',
        bedsMain: 4,
        bedsExtra: 2,
        tableSeats: 10,
        weekdayPrice: 12000,
        weekendPrice: 14000,
        banyaIncluded: false,
        banyaPrice: 4000,
        hasBilliard: true,
        photos: ['three', 'green'],
        wifiName: 'Dubai_House_3',
        amenities: ['Бильярд', 'Стол на 10 человек', 'Кухня и столовая', 'Холодильник и СВЧ', 'Музыкальный центр', 'Мангальная зона', 'Парковка у дома'],
        booked: ['2026-12-19', '2026-12-25', '2026-12-26', '2026-12-31', '2027-01-01']
      },
      {
        id: '4',
        num: '03',
        name: 'Дом № 4',
        desc: 'Самый вместительный дом комплекса: шесть двуспальных кроватей, длинный стол для семейного торжества, беседка и включённая баня.',
        bedsMain: 12,
        bedsExtra: 2,
        tableSeats: 14,
        weekdayPrice: 20000,
        weekendPrice: 20000,
        banyaIncluded: true,
        banyaPrice: 0,
        hasBilliard: false,
        photos: ['four', 'houses'],
        wifiName: 'Dubai_House_4',
        amenities: ['Баня включена в стоимость', '6 двуспальных кроватей', 'Большой стол', 'Кухня с плитой и СВЧ', 'Летняя беседка', 'Мангальная зона', 'Парковка'],
        booked: ['2026-12-20', '2026-12-26', '2026-12-27', '2026-12-31', '2027-01-01', '2027-01-02', '2027-01-03']
      },
      {
        id: '9',
        num: '04',
        name: 'Дом № 9',
        desc: 'Бревенчатый дом в глубине берёзовой рощи с кирпичным камином в столовой, бильярдом и четырьмя двуспальными кроватями.',
        bedsMain: 6,
        bedsExtra: 2,
        tableSeats: 8,
        weekdayPrice: 13000,
        weekendPrice: 15000,
        banyaIncluded: false,
        banyaPrice: 4000,
        hasBilliard: true,
        photos: ['birches', 'kitchen', 'billiard'],
        wifiName: 'Dubai_House_9',
        amenities: ['Сруб в берёзовой роще', 'Кирпичный камин', 'Бильярд', '4 двуспальные кровати', 'Кухня с плитой и СВЧ', 'Мангальная зона', 'Парковка'],
        booked: ['2026-12-18', '2026-12-19', '2026-12-25', '2026-12-31', '2027-01-01']
      },
      {
        id: 'hunting',
        num: '05',
        name: 'Охотничий дом',
        desc: 'Двухэтажный загородный дом с балконом, столом до пятнадцати гостей, волейбольной площадкой и включённой русской баней.',
        bedsMain: 6,
        bedsExtra: 6,
        tableSeats: 15,
        weekdayPrice: 18000,
        weekendPrice: 18000,
        banyaIncluded: true,
        banyaPrice: 0,
        hasBilliard: true,
        photos: ['hunting', 'billiard'],
        wifiName: 'Dubai_Hunting',
        amenities: ['Два этажа и балкон', 'Баня включена в стоимость', 'Стол до 15 человек', 'Бильярд', 'Волейбольная площадка', 'Мангальная зона', 'Парковка'],
        booked: ['2026-12-19', '2026-12-20', '2026-12-26', '2026-12-31', '2027-01-01', '2027-01-02']
      }
    ]
  };

  const CONTACTS = [
    { title: 'Гостевые дома и бронирование', sub: 'Свободные даты, расчёт цены, заказ бани', phone: '+7 937 528-08-36', wa: '79600485466' },
    { title: 'Банкетный зал до 120 гостей', sub: 'Свадьбы, юбилеи, корпоративы и меню', phone: '+7 937 528-08-36', wa: '79600485466' },
    { title: 'Автомузей «Дубай»', sub: 'Экскурсии по коллекции и детский симулятор', phone: '+7 960 048-54-66', wa: '79600485466' },
    { title: 'Спорткомплекс, корт и крытый бассейн', sub: 'Отдельный администратор, связь в MAX', phone: '+7 996 909-77-70', maxUrl: 'https://max.ru/chat/79969097770' },
    { title: 'Открытый бассейн (летом)', sub: 'Даты открытия, режим работы и вход', phone: '+7 960 067-66-76' },
    { title: 'Ферма гномов', sub: 'Семейные прогулки с детьми на территории', phone: '+7 927 048-25-25' }
  ];

  const MONTHS_RU = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
  const MONTHS_GEN = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];

  const clone = obj => JSON.parse(JSON.stringify(obj));
  const fmtRub = n => Number(n).toLocaleString('ru-RU') + ' ₽';
  const isoDate = (y, m, d) => `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  const parseIso = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const fmtShortDate = iso => { const d = parseIso(iso); return `${d.getDate()} ${MONTHS_GEN[d.getMonth()]}`; };
  const isPastIso = iso => iso < isoDate(TODAY.year, TODAY.month, TODAY.day);

  function loadData() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return clone(DEFAULT_DATA);
      const parsed = JSON.parse(raw);
      return parsed && Array.isArray(parsed.houses) ? parsed : clone(DEFAULT_DATA);
    } catch {
      return clone(DEFAULT_DATA);
    }
  }

  function saveData(d) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(d)); } catch {}
  }

  function resetData() {
    const fresh = clone(DEFAULT_DATA);
    saveData(fresh);
    return fresh;
  }

  function pluralNights(n) {
    const m10 = n % 10, m100 = n % 100;
    return (m10 === 1 && m100 !== 11) ? `${n} сутки` : `${n} суток`;
  }

  function buildMonthDays(year, month) {
    const first = new Date(year, month, 1);
    return {
      daysInMonth: new Date(year, month + 1, 0).getDate(),
      startOffset: (first.getDay() + 6) % 7
    };
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('is-visible'), 2600);
  }

  /* ── Shared Ambient Snowfall Canvas ─────────────────────────── */
  function initSnow() {
    const canvas = document.getElementById('snow-canvas');
    if (!canvas) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const ctx = canvas.getContext('2d');
    let enabled = localStorage.getItem(SNOW_KEY) !== 'off';
    const toggleBtn = document.getElementById('snow-toggle');

    function syncSnowState() {
      canvas.classList.toggle('is-paused', !enabled);
      if (toggleBtn) {
        toggleBtn.setAttribute('aria-pressed', String(enabled));
        toggleBtn.title = enabled ? 'Выключить снег' : 'Включить снег';
      }
    }
    syncSnowState();

    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        enabled = !enabled;
        try { localStorage.setItem(SNOW_KEY, enabled ? 'on' : 'off'); } catch {}
        syncSnowState();
      });
    }

    let w = 0, h = 0, dpr = 1;
    const flakes = [];
    const COUNT = window.innerWidth < 700 ? 40 : 72;
    let windTarget = 0;
    let windCurrent = 0;

    window.addEventListener('pointermove', e => {
      if (w > 0) {
        windTarget = ((e.clientX / w) - 0.5) * 1.15;
      }
    }, { passive: true });
    window.addEventListener('pointerleave', () => { windTarget = 0; }, { passive: true });

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener('resize', resize, { passive: true });

    for (let i = 0; i < COUNT; i++) {
      const depth = Math.random();
      flakes.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 0.9 + depth * 2.1,
        vy: 0.28 + depth * 0.72,
        vx: -0.15 + Math.random() * 0.3,
        depth,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.16 + depth * 0.44
      });
    }

    let t = 0;
    function tick() {
      if (enabled && !document.hidden) {
        t += 0.008;
        windCurrent += (windTarget - windCurrent) * 0.035;
        ctx.clearRect(0, 0, w, h);
        for (const f of flakes) {
          f.y += f.vy;
          f.x += f.vx + windCurrent * (0.45 + f.depth * 0.95) + Math.sin(t + f.phase) * 0.25;
          if (f.y > h + 6) { f.y = -6; f.x = Math.random() * w; }
          if (f.x > w + 6) f.x = -6;
          if (f.x < -6) f.x = w + 6;
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(226, 238, 252, ${f.alpha})`;
          ctx.fill();
        }
      } else {
        ctx.clearRect(0, 0, w, h);
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  /* ── Shared Chrome: Header Scroll, Menu, Contacts, Lightbox ─── */
  function initChrome() {
    // Header scroll state + razor-thin amber scroll progress hairline
    const header = document.getElementById('site-header');
    const progressEl = document.getElementById('scroll-progress');
    const onScroll = () => {
      if (header && !header.classList.contains('is-solid')) {
        header.classList.toggle('scrolled', window.scrollY > 48);
      }
      if (progressEl) {
        const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        const ratio = Math.min(1, Math.max(0, window.scrollY / max));
        progressEl.style.transform = `scaleX(${ratio.toFixed(4)})`;
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    onScroll();

    // Pointer-tracking tactile spotlight + magnetic primary CTAs + 3D QR plaque tilt + scroll reveals
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = window.matchMedia('(pointer: fine)').matches;

    if (!reducedMotion) {
      document.addEventListener('pointermove', e => {
        const el = e.target.closest('.btn-outline, .mosaic-tile, .banya-box, .rating-col, .dom-service-card');
        if (el) {
          const r = el.getBoundingClientRect();
          el.style.setProperty('--mx', `${Math.round(e.clientX - r.left)}px`);
          el.style.setProperty('--my', `${Math.round(e.clientY - r.top)}px`);
        }
      }, { passive: true });

      // Subtle Hero scroll parallax
      const heroPhoto = document.querySelector('.hero-photo');
      if (heroPhoto) {
        let ticking = false;
        window.addEventListener('scroll', () => {
          if (ticking) return;
          ticking = true;
          requestAnimationFrame(() => {
            const y = Math.min(window.scrollY, window.innerHeight);
            heroPhoto.style.setProperty('--hero-y', `${Math.round(y * 0.16)}px`);
            ticking = false;
          });
        }, { passive: true });
      }

      // Magnetic hover on flagship shine buttons (desktop fine pointers only)
      if (finePointer) {
        document.querySelectorAll('.btn-shine').forEach(btn => {
          btn.addEventListener('pointermove', e => {
            const r = btn.getBoundingClientRect();
            const dx = ((e.clientX - r.left) / r.width - 0.5) * 9;
            const dy = ((e.clientY - r.top) / r.height - 0.5) * 6;
            btn.style.setProperty('--mag-x', `${dx.toFixed(1)}px`);
            btn.style.setProperty('--mag-y', `${dy.toFixed(1)}px`);
          });
          btn.addEventListener('pointerleave', () => {
            btn.style.setProperty('--mag-x', '0px');
            btn.style.setProperty('--mag-y', '0px');
          });
        });

        // 3D metallic-foil tilt for QR table plaque
        const plaque = document.getElementById('qr-plaque');
        if (plaque) {
          plaque.addEventListener('pointermove', e => {
            const r = plaque.getBoundingClientRect();
            const px = (e.clientX - r.left) / r.width;
            const py = (e.clientY - r.top) / r.height;
            const rx = (0.5 - py) * 11;
            const ry = (px - 0.5) * 13;
            plaque.style.setProperty('--tilt-x', `${rx.toFixed(2)}deg`);
            plaque.style.setProperty('--tilt-y', `${ry.toFixed(2)}deg`);
            plaque.style.setProperty('--fx', `${(px * 100).toFixed(1)}%`);
            plaque.style.setProperty('--fy', `${(py * 100).toFixed(1)}%`);
            plaque.classList.add('is-tilting');
          });
          plaque.addEventListener('pointerleave', () => {
            plaque.style.setProperty('--tilt-x', '0deg');
            plaque.style.setProperty('--tilt-y', '0deg');
            plaque.classList.remove('is-tilting');
          });
        }
      }

      // Scroll-triggered curtain reveals & rating counters
      const revealNodes = Array.from(document.querySelectorAll('.reveal, .reveal-photo'));
      if (revealNodes.length && 'IntersectionObserver' in window) {
        document.documentElement.classList.add('js-anim');
        const io = new IntersectionObserver(entries => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-in');
              io.unobserve(entry.target);
            }
          }
        }, { threshold: 0.08, rootMargin: '0px 0px -24px 0px' });
        revealNodes.forEach(n => io.observe(n));
      } else {
        revealNodes.forEach(n => n.classList.add('is-in'));
      }

      // Animated decimal rating counters (4,4 / 4,2 / 4,5)
      const ratingNodes = Array.from(document.querySelectorAll('.rating-num[data-target]'));
      if (ratingNodes.length && 'IntersectionObserver' in window) {
        const rio = new IntersectionObserver(entries => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            const el = entry.target;
            rio.unobserve(el);
            const target = parseFloat(el.dataset.target);
            if (!Number.isFinite(target)) continue;
            const start = performance.now();
            const dur = 820;
            const step = now => {
              const p = Math.min(1, (now - start) / dur);
              const eased = 1 - Math.pow(1 - p, 3);
              el.textContent = (target * eased).toFixed(1).replace('.', ',');
              if (p < 1) requestAnimationFrame(step);
            };
            requestAnimationFrame(step);
          }
        }, { threshold: 0.4 });
        ratingNodes.forEach(n => rio.observe(n));
      }
    } else {
      document.querySelectorAll('.reveal, .reveal-photo').forEach(n => n.classList.add('is-in'));
    }

    // Menu preview swap
    document.querySelectorAll('[data-menu-photo]').forEach(link => {
      const swap = () => {
        const img = document.getElementById('menu-preview-img');
        if (img) img.src = `assets/${link.dataset.menuPhoto}.webp`;
      };
      link.addEventListener('mouseenter', swap);
      link.addEventListener('focus', swap);
    });

    // Lightbox state
    let lbPhotos = [], lbIdx = 0;
    const lbDialog = document.getElementById('lightbox-dialog');
    function renderLightbox() {
      if (!lbDialog) return;
      const key = lbPhotos[lbIdx];
      document.getElementById('lightbox-stage').innerHTML = `<img src="assets/${key}.webp" alt="${MEDIA[key] || ''}">`;
      document.getElementById('lb-caption').textContent = `${MEDIA[key] || ''} (${lbIdx + 1} из ${lbPhotos.length})`;
      document.getElementById('lb-prev').hidden = lbPhotos.length < 2;
      document.getElementById('lb-next').hidden = lbPhotos.length < 2;
    }
    function openLightbox(keys, idx = 0) {
      if (!lbDialog) return;
      lbPhotos = keys;
      lbIdx = idx;
      renderLightbox();
      lbDialog.showModal();
    }
    window.DubaiSite.openLightbox = openLightbox;

    if (lbDialog) {
      document.getElementById('lb-prev').addEventListener('click', () => { lbIdx = (lbIdx - 1 + lbPhotos.length) % lbPhotos.length; renderLightbox(); });
      document.getElementById('lb-next').addEventListener('click', () => { lbIdx = (lbIdx + 1) % lbPhotos.length; renderLightbox(); });
      lbDialog.addEventListener('keydown', e => {
        if (e.key === 'ArrowLeft') document.getElementById('lb-prev').click();
        if (e.key === 'ArrowRight') document.getElementById('lb-next').click();
      });
    }

    function openContacts() {
      const dlg = document.getElementById('contacts-drawer');
      if (!dlg) return;
      document.getElementById('contact-list').innerHTML = CONTACTS.map(c => {
        const digits = c.phone.replace(/\D/g, '');
        const primary = c.maxUrl
          ? `<a class="btn btn-primary btn-sm" href="${c.maxUrl}" target="_blank" rel="noopener noreferrer">Написать в MAX</a>`
          : `<a class="btn btn-primary btn-sm" href="tel:+${digits}">${c.phone}</a>${c.wa ? `<a class="btn btn-outline btn-sm" href="https://wa.me/${c.wa}" target="_blank" rel="noopener noreferrer">WhatsApp</a>` : ''}`;
        return `
          <div class="ledger-row">
            <div>
              <div class="ledger-row-title">${c.title}</div>
              <div class="ledger-row-sub">${c.sub}</div>
            </div>
            <div class="ledger-row-actions">
              ${primary}
              <button type="button" class="cal-nav-btn" data-copy-text="+${digits}" aria-label="Скопировать ${c.phone}">
                <svg class="icon" aria-hidden="true"><use href="#i-copy"/></svg>
              </button>
            </div>
          </div>
        `;
      }).join('');
      dlg.showModal();
    }

    document.addEventListener('click', async e => {
      const closeBtn = e.target.closest('[data-close-dialog]');
      if (closeBtn) closeBtn.closest('dialog')?.close();

      if (e.target.closest('[data-open-menu]')) {
        document.getElementById('menu-dialog')?.showModal();
        return;
      }
      if (e.target.closest('[data-open-contacts]')) {
        openContacts();
        return;
      }
      const lb = e.target.closest('[data-lightbox]');
      if (lb) {
        openLightbox(lb.dataset.lightbox.split(','), 0);
        return;
      }
      const cp = e.target.closest('[data-copy-text]');
      if (cp) {
        const val = cp.dataset.copyText;
        try { await navigator.clipboard.writeText(val); showToast(`Скопировано: ${val}`); } catch { showToast(val); }
      }
    });

    document.querySelectorAll('dialog').forEach(dlg => {
      dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
    });

    initSnow();
  }

  document.addEventListener('DOMContentLoaded', initChrome);

  return {
    MEDIA, CONTACTS, MONTHS_RU, MONTHS_GEN, TODAY,
    loadData, saveData, resetData,
    fmtRub, isoDate, parseIso, fmtShortDate, isPastIso, pluralNights, buildMonthDays,
    showToast,
    openLightbox: () => {}
  };
})();
