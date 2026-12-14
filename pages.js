/* Page-specific controllers for Complex Dubai */
(() => {
  'use strict';

  const S = window.DubaiSite;
  if (!S) return;

  const $ = sel => document.querySelector(sel);
  const $$ = sel => Array.from(document.querySelectorAll(sel));
  const page = document.body.dataset.page || 'home';

  /* ── PAGE 2: HOUSES (Catalog, Filters, Calendar & Calculator) ─── */
  if (page === 'houses') {
    let data = S.loadData();
    const urlHouse = new URLSearchParams(window.location.search).get('house');
    const st = {
      minGuests: 0,
      onlyBanya: false,
      onlyBilliard: false,
      activeId: (urlHouse && data.houses.some(h => h.id === urlHouse)) ? urlHouse : '2',
      photoIdx: 0,
      calYear: 2026,
      calMonth: 11,
      checkIn: null,
      checkOut: null,
      addBanya: false
    };

    const getH = id => data.houses.find(h => h.id === id) || data.houses[0];

    function matches(h) {
      const cap = h.bedsMain + h.bedsExtra;
      if (st.minGuests > 0 && cap < st.minGuests) return false;
      if (st.onlyBanya && !h.banyaIncluded) return false;
      if (st.onlyBilliard && !h.hasBilliard) return false;
      return true;
    }

    function hasBookedInRange(h, startIso, endIso) {
      const cur = S.parseIso(startIso);
      const end = S.parseIso(endIso);
      while (cur < end) {
        const k = S.isoDate(cur.getFullYear(), cur.getMonth(), cur.getDate());
        if (h.booked.includes(k)) return true;
        cur.setDate(cur.getDate() + 1);
      }
      return false;
    }

    function render() {
      const valid = data.houses.filter(matches);
      if (valid.length && !valid.some(h => h.id === st.activeId)) {
        st.activeId = valid[0].id;
        st.photoIdx = 0;
        st.checkIn = null;
        st.checkOut = null;
      }

      $('#house-index').innerHTML = data.houses.map(h => `
        <button type="button" class="house-index-btn${matches(h) ? '' : ' is-dimmed'}" role="tab" aria-selected="${h.id === st.activeId}" data-select-house="${h.id}">
          <small>${h.num}</small>${h.name}
        </button>
      `).join('');

      const h = getH(st.activeId);
      if (st.photoIdx >= h.photos.length) st.photoIdx = 0;
      const pk = h.photos[st.photoIdx];
      const img = $('#spread-img');
      img.src = `assets/${pk}.webp`;
      img.alt = S.MEDIA[pk] || h.name;
      $('#spread-lightbox-btn').textContent = `Фото ${st.photoIdx + 1} из ${h.photos.length}`;

      $('#thumb-strip').innerHTML = h.photos.map((key, idx) => `
        <button type="button" class="thumb-btn" data-thumb-idx="${idx}" aria-current="${idx === st.photoIdx}" aria-label="${S.MEDIA[key] || h.name}">
          <img src="assets/${key}.webp" alt="">
        </button>
      `).join('');

      const cap = h.bedsMain + h.bedsExtra;
      const rateStr = h.weekdayPrice === h.weekendPrice
        ? `${S.fmtRub(h.weekdayPrice)} в сутки`
        : `${S.fmtRub(h.weekdayPrice)} будни, ${S.fmtRub(h.weekendPrice)} пт и сб`;

      $('#house-desc').textContent = h.desc;
      $('#house-specs').innerHTML = `
        <li><span>Спальных мест</span><strong>до ${cap} (${h.bedsMain} осн. + ${h.bedsExtra} доп.)</strong></li>
        <li><span>За общим столом</span><strong>до ${h.tableSeats} человек</strong></li>
        <li><span>Русская баня</span><strong>${h.banyaIncluded ? 'Включена в стоимость' : `${S.fmtRub(h.banyaPrice)} за 3 часа`}</strong></li>
        <li><span>Тариф</span><strong>${rateStr}</strong></li>
      `;
      $('#house-amenities').textContent = h.amenities.join(', ') + '.';

      $('#panel-house-name').textContent = h.name;
      $('#panel-house-sub').textContent = `${h.bedsMain} основных и ${h.bedsExtra} доп. места`;
      $('#panel-rate').innerHTML = h.weekdayPrice === h.weekendPrice
        ? `<strong>${S.fmtRub(h.weekdayPrice)}</strong>в сутки`
        : `<strong>${S.fmtRub(h.weekdayPrice)} / ${S.fmtRub(h.weekendPrice)}</strong>будни / пт-сб`;

      $('#panel-guide-link').href = `guide.html?house=${h.id}`;

      renderCalendar(h);
      renderBanya(h);
      renderCalc(h);
    }

    function renderCalendar(h) {
      const { daysInMonth, startOffset } = S.buildMonthDays(st.calYear, st.calMonth);
      $('#cal-month').textContent = `${S.MONTHS_RU[st.calMonth]} ${st.calYear}`;
      const cells = [];
      for (let i = 0; i < startOffset; i++) cells.push('<span class="cal-day is-empty" aria-hidden="true"></span>');
      for (let day = 1; day <= daysInMonth; day++) {
        const iso = S.isoDate(st.calYear, st.calMonth, day);
        const dow = new Date(st.calYear, st.calMonth, day).getDay();
        const wknd = dow === 5 || dow === 6;
        const past = S.isPastIso(iso);
        const booked = h.booked.includes(iso);
        const sel = st.checkIn === iso || st.checkOut === iso;
        const rng = st.checkIn && st.checkOut && iso > st.checkIn && iso < st.checkOut;

        const cls = ['cal-day'];
        if (wknd) cls.push('is-weekend');
        if (past) cls.push('is-past');
        else if (booked) cls.push('is-booked');
        if (sel) cls.push('is-selected');
        else if (rng) cls.push('is-in-range');

        cells.push(`<button type="button" class="${cls.join(' ')}" data-cal-date="${iso}" ${(past || booked) ? 'disabled' : ''}>${day}</button>`);
      }
      $('#cal-grid').innerHTML = cells.join('');
    }

    function renderBanya(h) {
      const box = $('#banya-box');
      if (h.banyaIncluded) {
        box.innerHTML = `<span>Русская баня</span><strong>Включена в цену</strong>`;
      } else {
        box.innerHTML = `
          <label><input type="checkbox" id="calc-banya-check" ${st.addBanya ? 'checked' : ''}><span>Добавить баню на 3 часа</span></label>
          <strong class="num">+${S.fmtRub(h.banyaPrice)}</strong>
        `;
      }
    }

    function renderCalc(h) {
      const banyaCost = (!h.banyaIncluded && st.addBanya) ? h.banyaPrice : 0;
      let total = 0, breakdown = '', wa = '';
      if (!st.checkIn) {
        total = h.weekdayPrice + banyaCost;
        breakdown = banyaCost ? 'Тариф за 1 сутки в будни и баня 3 ч. Выберите даты в календаре.' : 'Тариф за 1 сутки в будни. Выберите даты заезда в календаре.';
        wa = `Здравствуйте! Интересует ${h.name} в комплексе Дубай.${banyaCost ? ' Также нужна баня на 3 часа.' : ''} Подскажите свободные даты?`;
      } else if (!st.checkOut) {
        const dow = S.parseIso(st.checkIn).getDay();
        total = ((dow === 5 || dow === 6) ? h.weekendPrice : h.weekdayPrice) + banyaCost;
        breakdown = `${S.fmtShortDate(st.checkIn)}, 1 сутки${banyaCost ? ' и баня 3 ч' : ''}. Нажмите вторую дату для нескольких суток.`;
        wa = `Здравствуйте! Хочу забронировать ${h.name} на 1 сутки с ${S.fmtShortDate(st.checkIn)}${banyaCost ? ' + баня 3 часа' : ''}. Расчёт на сайте: ${S.fmtRub(total)}.`;
      } else {
        const cur = S.parseIso(st.checkIn);
        const end = S.parseIso(st.checkOut);
        let nights = 0, stay = 0;
        while (cur < end) {
          const dow = cur.getDay();
          stay += (dow === 5 || dow === 6) ? h.weekendPrice : h.weekdayPrice;
          nights++;
          cur.setDate(cur.getDate() + 1);
        }
        total = stay + banyaCost;
        breakdown = `${S.fmtShortDate(st.checkIn)} по ${S.fmtShortDate(st.checkOut)}, ${S.pluralNights(nights)}${banyaCost ? ' и баня 3 ч' : ''}`;
        wa = `Здравствуйте! Хочу забронировать ${h.name} с ${S.fmtShortDate(st.checkIn)} по ${S.fmtShortDate(st.checkOut)} (${S.pluralNights(nights)})${banyaCost ? ' + баня 3 часа' : ''}. Расчёт на сайте: ${S.fmtRub(total)}.`;
      }
      $('#calc-breakdown').textContent = breakdown;
      $('#calc-total').textContent = S.fmtRub(total);
      $('#wa-book-btn').href = `https://wa.me/79600485466?text=${encodeURIComponent(wa)}`;
    }

    $('#filter-guests').addEventListener('change', e => { st.minGuests = Number(e.target.value); render(); });
    $('#filter-banya').addEventListener('change', e => { st.onlyBanya = e.target.value === 'included'; render(); });
    $('#filter-billiard').addEventListener('change', e => { st.onlyBilliard = e.target.value === 'yes'; render(); });
    $('#filter-reset').addEventListener('click', () => {
      st.minGuests = 0; st.onlyBanya = false; st.onlyBilliard = false;
      $('#filter-guests').value = '0'; $('#filter-banya').value = 'any'; $('#filter-billiard').value = 'any';
      render();
    });

    $('#photo-prev').addEventListener('click', () => { const h = getH(st.activeId); st.photoIdx = (st.photoIdx - 1 + h.photos.length) % h.photos.length; render(); });
    $('#photo-next').addEventListener('click', () => { const h = getH(st.activeId); st.photoIdx = (st.photoIdx + 1) % h.photos.length; render(); });
    $('#spread-lightbox-btn').addEventListener('click', () => { const h = getH(st.activeId); S.openLightbox(h.photos, st.photoIdx); });

    $('#cal-prev').addEventListener('click', () => {
      if (st.calYear === 2026 && st.calMonth === 11) return;
      if (st.calMonth === 0) { st.calMonth = 11; st.calYear--; } else st.calMonth--;
      render();
    });
    $('#cal-next').addEventListener('click', () => {
      if (st.calYear === 2027 && st.calMonth === 5) return;
      if (st.calMonth === 11) { st.calMonth = 0; st.calYear++; } else st.calMonth++;
      render();
    });

    document.addEventListener('click', e => {
      const hb = e.target.closest('[data-select-house]');
      if (hb) { st.activeId = hb.dataset.selectHouse; st.photoIdx = 0; st.checkIn = null; st.checkOut = null; render(); return; }

      const tb = e.target.closest('[data-thumb-idx]');
      if (tb) { st.photoIdx = Number(tb.dataset.thumbIdx); render(); return; }

      const cd = e.target.closest('[data-cal-date]');
      if (cd && !cd.disabled) {
        const iso = cd.dataset.calDate;
        const h = getH(st.activeId);
        if (!st.checkIn || (st.checkIn && st.checkOut) || iso <= st.checkIn) {
          st.checkIn = iso; st.checkOut = null;
        } else if (hasBookedInRange(h, st.checkIn, iso)) {
          st.checkIn = iso; st.checkOut = null;
          S.showToast('Между датами есть занятый день, выберите другой период');
        } else {
          st.checkOut = iso;
        }
        render();
      }
    });

    document.addEventListener('change', e => {
      if (e.target.id === 'calc-banya-check') { st.addBanya = e.target.checked; renderCalc(getH(st.activeId)); }
    });

    render();
  }

  /* ── PAGE 4: TERRITORY (Interactive Atlas) ──────────────────── */
  if (page === 'territory') {
    const items = $$('#atlas-list .atlas-item');
    function activate(item) {
      items.forEach(el => el.classList.toggle('is-active', el === item));
      const img = $('#atlas-img');
      img.src = `assets/${item.dataset.atlasPhoto}.webp`;
      img.alt = item.dataset.atlasCaption;
      $('#atlas-caption').textContent = item.dataset.atlasCaption;
    }
    items.forEach(item => {
      item.addEventListener('mouseenter', () => activate(item));
      item.addEventListener('click', e => { if (!e.target.closest('a')) activate(item); });
    });
  }

  /* ── PAGE 5: DEDICATED QR GUEST GUIDE (guide.html?house=2) ──── */
  if (page === 'guide') {
    const data = S.loadData();
    const qHouse = new URLSearchParams(window.location.search).get('house');
    let activeId = (qHouse && data.houses.some(h => h.id === qHouse)) ? qHouse : '2';

    function shareUrl(id) {
      try {
        const u = new URL(window.location.href);
        u.search = `?house=${id}`;
        u.hash = '';
        return u.toString();
      } catch {
        return `https://gkdubai.ru/guide.html?house=${id}`;
      }
    }

    function renderGuide() {
      $('#guide-house-tabs').innerHTML = data.houses.map(h => `
        <button type="button" class="house-index-btn" role="tab" aria-selected="${h.id === activeId}" data-guide-house="${h.id}">
          <small>${h.num}</small>${h.name}
        </button>
      `).join('');

      const h = data.houses.find(x => x.id === activeId) || data.houses[0];
      const cap = h.bedsMain + h.bedsExtra;
      const banyaMsg = encodeURIComponent(`Здравствуйте! Мы отдыхаем в ${h.name}, хотим заказать баню на 3 часа.`);

      $('#guide-welcome').textContent = `Добро пожаловать в ${h.name}`;
      $('#guide-checkin').textContent = data.checkInOut;
      $('#guide-wifi-name').textContent = h.wifiName;
      $('#guide-wifi-pass').textContent = data.wifiPass;
      $('#guide-wifi-copy').dataset.copyText = data.wifiPass;
      $('#guide-capacity').textContent = `Вместимость дома: до ${cap} спальных мест, за столом до ${h.tableSeats} человек. Возле дома есть мангальная зона и бесплатная парковка.`;
      $('#guide-banya-text').textContent = h.banyaIncluded
        ? 'Русская баня включена в проживание. Согласуйте время растопки с администратором.'
        : `Русская баня на 3 часа стоит ${S.fmtRub(h.banyaPrice)}. Предупредите администратора за 2 часа до растопки.`;
      $('#guide-wa-btn').href = `https://wa.me/79600485466?text=${banyaMsg}`;

      $('#qr-plaque-title').textContent = h.name;
      if (window.DubaiQR) {
        $('#qr-box').innerHTML = window.DubaiQR.toSVG(shareUrl(h.id), `QR-код гида для ${h.name}`);
      }
    }

    document.addEventListener('click', e => {
      const btn = e.target.closest('[data-guide-house]');
      if (!btn) return;
      activeId = btn.dataset.guideHouse;
      try { window.history.replaceState(null, '', `?house=${activeId}`); } catch {}
      renderGuide();
    });

    renderGuide();
  }
})();
