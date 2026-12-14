/* Page-specific controllers for Complex Dubai (houses, territory, guide showcase, locked dom pocket guide) */
(() => {
  'use strict';

  const S = window.DubaiSite;
  if (!S) return;

  const $ = sel => document.querySelector(sel);
  const $$ = sel => Array.from(document.querySelectorAll(sel));
  const page = document.body.dataset.page || 'home';
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function swapImage(imgEl, nextSrc, nextAlt) {
    if (!imgEl) return;
    if (imgEl.getAttribute('src') === nextSrc) {
      if (nextAlt) imgEl.alt = nextAlt;
      return;
    }
    if (reducedMotion) {
      imgEl.src = nextSrc;
      if (nextAlt) imgEl.alt = nextAlt;
      return;
    }
    imgEl.classList.add('is-swapping');
    setTimeout(() => {
      imgEl.src = nextSrc;
      if (nextAlt) imgEl.alt = nextAlt;
      const done = () => imgEl.classList.remove('is-swapping');
      if (imgEl.complete) requestAnimationFrame(done);
      else imgEl.addEventListener('load', done, { once: true });
      setTimeout(done, 320);
    }, 130);
  }

  function animateRub(el, targetValue) {
    if (!el) return;
    const prev = Number(el.dataset.val || targetValue);
    el.dataset.val = String(targetValue);
    if (reducedMotion || prev === targetValue) {
      el.textContent = S.fmtRub(targetValue);
      return;
    }
    const start = performance.now();
    const dur = 360;
    const frame = now => {
      const p = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      const cur = Math.round(prev + (targetValue - prev) * eased);
      el.textContent = S.fmtRub(cur);
      if (p < 1) requestAnimationFrame(frame);
      else el.textContent = S.fmtRub(targetValue);
    };
    requestAnimationFrame(frame);
  }

  /* ── PAGE: HOUSES (Catalog, Filters, Calendar & Calculator) ───── */
  if (page === 'houses') {
    const data = S.loadData();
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
      swapImage($('#spread-img'), `assets/${pk}.webp`, S.MEDIA[pk] || h.name);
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

      $('#panel-guide-link').href = `dom.html?house=${h.id}`;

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
      animateRub($('#calc-total'), total);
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

  /* ── PAGE: TERRITORY (Interactive Crossfading Atlas) ──────────── */
  if (page === 'territory') {
    const items = $$('#atlas-list .atlas-item');
    function activate(item) {
      items.forEach(el => el.classList.toggle('is-active', el === item));
      swapImage($('#atlas-img'), `assets/${item.dataset.atlasPhoto}.webp`, item.dataset.atlasCaption);
      $('#atlas-caption').textContent = item.dataset.atlasCaption;
    }
    items.forEach(item => {
      item.addEventListener('mouseenter', () => activate(item));
      item.addEventListener('click', e => { if (!e.target.closest('a')) activate(item); });
    });
  }

  /* ── PAGE: QR GUIDE SHOWCASE (guide.html — previews all 5 plaques) ── */
  if (page === 'guide') {
    const data = S.loadData();
    const qHouse = new URLSearchParams(window.location.search).get('house');
    let activeId = (qHouse && data.houses.some(h => h.id === qHouse)) ? qHouse : '2';

    function domUrl(id) {
      try {
        return new URL(`dom.html?house=${id}`, window.location.href).toString();
      } catch {
        return `https://gkdubai.ru/dom.html?house=${id}`;
      }
    }

    function renderGuideShowcase() {
      $('#guide-house-tabs').innerHTML = data.houses.map(h => `
        <button type="button" class="house-index-btn" role="tab" aria-selected="${h.id === activeId}" data-guide-house="${h.id}">
          <small>${h.num}</small>${h.name}
        </button>
      `).join('');

      const h = data.houses.find(x => x.id === activeId) || data.houses[0];
      const cap = h.bedsMain + h.bedsExtra;
      const targetUrl = domUrl(h.id);

      $('#qr-plaque-title').textContent = h.name;
      if (window.DubaiQR) {
        $('#qr-box').innerHTML = window.DubaiQR.toSVG(targetUrl, `QR-код персонального гида для ${h.name}`);
      }

      $('#guide-open-dom').href = `dom.html?house=${h.id}`;
      $('#guide-open-label').textContent = `Открыть гид гостя: ${h.name}`;
      $('#guide-url-preview').textContent = `Персональная ссылка QR-кода: ${targetUrl}`;

      $('#guide-welcome').textContent = `Персональный гид: ${h.name}`;
      $('#guide-checkin').textContent = data.checkInOut;
      $('#guide-wifi-name').textContent = h.wifiName;
      $('#guide-wifi-pass').textContent = data.wifiPass;
      $('#guide-capacity').textContent = `Внутри карточки указаны параметры именно этого сруба: до ${cap} спальных мест, стол на ${h.tableSeats} человек, оснащение и парковка.`;
      $('#guide-banya-text').textContent = h.banyaIncluded
        ? 'Русская баня уже включена в проживание: гость может прямо в гиде выбрать удобное время растопки и отправить заявку администратору.'
        : `Гость может в один клик добавить русскую баню на 3 часа (${S.fmtRub(h.banyaPrice)}), дрова или экскурсию, выбрать время и отправить готовую заявку в WhatsApp.`;
    }

    document.addEventListener('click', e => {
      const btn = e.target.closest('[data-guide-house]');
      if (!btn) return;
      activeId = btn.dataset.guideHouse;
      renderGuideShowcase();
    });

    renderGuideShowcase();
  }

  /* ── PAGE: LOCKED PERSONAL HOUSE GUIDE (dom.html?house=2) ─────── */
  if (page === 'dom') {
    const data = S.loadData();
    const qHouse = new URLSearchParams(window.location.search).get('house');
    const h = data.houses.find(x => x.id === qHouse) || data.houses[0];
    const cap = h.bedsMain + h.bedsExtra;

    document.title = `${h.name}: гид гостя комплекса Дубай`;
    $('#dom-top-badge').textContent = h.name;
    $('#dom-title').textContent = h.name;
    $('#dom-hero-img').src = `assets/${h.photos[0]}.webp`;
    $('#dom-hero-img').alt = `${h.name} в комплексе Дубай`;
    $('#dom-greeting').textContent = `Добро пожаловать! Здесь собрано всё для комфортного отдыха именно в ${h.name}: Wi-Fi в одно касание, заказ бани и дров ко времени, ворота на М-7 и прямые номера служб.`;

    $('#dom-wifi-name').textContent = h.wifiName;
    $('#dom-wifi-pass').textContent = data.wifiPass;
    $('#dom-wifi-copy').dataset.copyText = data.wifiPass;
    $('#dom-checkin-line').textContent = data.checkInOut;
    $('#dom-parking-text').textContent = `Возле ${h.name} предусмотрена бесплатная парковка и отдельная мангальная зона. ${h.desc}`;
    $('#dom-host-wa').href = `https://wa.me/79600485466?text=${encodeURIComponent(`Здравствуйте! Мы отдыхаем в ${h.name} в комплексе Дубай.`)}`;
    $('#dom-capacity-text').textContent = `Спальных мест: до ${cap} (${h.bedsMain} основных и ${h.bedsExtra} дополнительных). За общим столом помещается до ${h.tableSeats} человек.`;
    $('#dom-amenities-list').innerHTML = h.amenities.map(a => `<li>${a}</li>`).join('');
    $('#dom-banya-rules').textContent = h.banyaIncluded
      ? 'Русская баня включена в стоимость проживания. Предупредите администратора за 2 часа, чтобы парная была горячей ровно к вашему времени.'
      : `Русская баня на 3 часа стоит ${S.fmtRub(h.banyaPrice)}. Лучше предупредить администратора за 2 часа до желаемого времени растопки.`;

    // House-specific upsell services (izba-v-lesu interactive basket pattern)
    const services = [
      h.banyaIncluded
        ? { id: 'banya', name: 'Растопка русской бани ко времени', desc: 'Баня включена в проживание. Укажите удобный час, подготовим парную заранее.', price: 0, priceLabel: 'Включено' }
        : { id: 'banya', name: 'Русская баня на 3 часа', desc: 'Жаркая дровяная парная для вашей компании. Подготовим к выбранному времени.', price: h.banyaPrice, priceLabel: S.fmtRub(h.banyaPrice) },
      { id: 'wood', name: 'Дрова, уголь и розжиг для мангала', desc: 'Дополнительный комплект для вечернего шашлыка у вашего дома.', price: null, priceLabel: 'По запросу' },
      { id: 'broom', name: 'Веники и травы для парной', desc: 'Берёзовые или дубовые веники к сеансу бани.', price: null, priceLabel: 'По запросу' },
      { id: 'museum', name: 'Экскурсия в Автомузей «Дубай»', desc: 'Коллекция ретроавтомобилей, болиды KazanRing и детский симулятор гонок.', price: null, priceLabel: 'По записи' },
      { id: 'late', name: 'Продление выезда после 12:00', desc: 'Дополнительные часы в доме, если после вас нет заезда.', price: null, priceLabel: 'По согласованию' }
    ];

    const selectedIds = new Set();
    let orderTime = '19:00';

    function pluralServices(n) {
      if (n === 1) return '1 позиция';
      if (n >= 2 && n <= 4) return `${n} позиции`;
      return `${n} позиций`;
    }

    function renderServices() {
      $('#dom-service-list').innerHTML = services.map(svc => {
        const added = selectedIds.has(svc.id);
        return `
          <div class="dom-service-card${added ? ' is-added' : ''}">
            <div class="dom-service-info">
              <div class="dom-service-top">
                <strong>${svc.name}</strong>
                <span class="dom-service-price">${svc.priceLabel}</span>
              </div>
              <p class="hint-line">${svc.desc}</p>
            </div>
            <button type="button" class="dom-add-btn" data-toggle-svc="${svc.id}" aria-pressed="${added}">
              <svg class="icon" aria-hidden="true"><use href="#${added ? 'i-check' : 'i-plus'}"/></svg>
              <span>${added ? 'Добавлено' : 'Выбрать'}</span>
            </button>
          </div>
        `;
      }).join('');

      const chosen = services.filter(s => selectedIds.has(s.id));
      const bar = $('#dom-order-bar');
      if (chosen.length === 0) {
        bar.hidden = true;
        document.body.classList.remove('has-order-bar');
      } else {
        bar.hidden = false;
        document.body.classList.add('has-order-bar');
        $('#dom-order-count').textContent = pluralServices(chosen.length);
        const sum = chosen.reduce((acc, s) => acc + (s.price || 0), 0);
        const hasReq = chosen.some(s => s.price === null);
        $('#dom-order-sum').textContent = sum > 0
          ? (hasReq ? `${S.fmtRub(sum)} + по запросу` : S.fmtRub(sum))
          : 'Уточнение времени и деталей';
      }
      renderOrderSheet();
    }

    function renderOrderSheet() {
      const chosen = services.filter(s => selectedIds.has(s.id));
      $('#dom-order-items').innerHTML = chosen.map(s => `
        <li>
          <div>
            <strong>${s.name}</strong>
            <span class="hint-line">${s.priceLabel}</span>
          </div>
          <button type="button" class="cal-nav-btn" data-remove-svc="${s.id}" aria-label="Убрать ${s.name}">
            <svg class="icon" aria-hidden="true"><use href="#i-close"/></svg>
          </button>
        </li>
      `).join('');

      const listText = chosen.map(s => s.name).join(', ');
      const msg = `Здравствуйте! Мы сейчас отдыхаем в ${h.name} (комплекс Дубай). Хотим заказать: ${listText}. Удобное время: ${orderTime}.`;
      $('#dom-order-send').href = `https://wa.me/79600485466?text=${encodeURIComponent(msg)}`;
    }

    document.addEventListener('click', e => {
      const tBtn = e.target.closest('[data-toggle-svc]');
      if (tBtn) {
        const id = tBtn.dataset.toggleSvc;
        if (selectedIds.has(id)) selectedIds.delete(id); else selectedIds.add(id);
        renderServices();
        return;
      }

      const rBtn = e.target.closest('[data-remove-svc]');
      if (rBtn) {
        selectedIds.delete(rBtn.dataset.removeSvc);
        renderServices();
        if (selectedIds.size === 0) $('#dom-order-sheet').close();
        return;
      }

      const pBtn = e.target.closest('[data-time-val]');
      if (pBtn) {
        orderTime = pBtn.dataset.timeVal;
        $('#dom-order-time').value = orderTime;
        $$('[data-time-val]').forEach(b => b.setAttribute('aria-pressed', String(b === pBtn)));
        renderOrderSheet();
      }
    });

    $('#dom-open-order').addEventListener('click', () => {
      renderOrderSheet();
      $('#dom-order-sheet').showModal();
    });

    $('#dom-order-time').addEventListener('change', e => {
      orderTime = e.target.value || '19:00';
      $$('[data-time-val]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.timeVal === orderTime)));
      renderOrderSheet();
    });

    renderServices();
  }
})();
