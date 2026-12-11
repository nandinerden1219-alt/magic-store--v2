document.documentElement.classList.add('js'); // эрт ажиллана: <head>-д defer-гүй ачаалдаг
// Форм backend-ийн Inquiry API руу илгээнэ. Backend Turnstile-ийг шалгаж, хадгалаад борлуулалтын баг руу мэйл явуулна.
// shortcut: prod API хаяг хараахан ирээгүй тул localhost-оос бусад газар илгээхгүй (dev сервер рүү prod-оос хандахгүй). Ирмэгц энд тавина.
const API_BASE = ['localhost', '127.0.0.1', ''].includes(location.hostname) ? 'https://dev-api.mtm.mn' : '';
// Токен ирэхээс өмнө (эсвэл хугацаа нь дуусахад) "Илгээх" идэвхгүй
function captchaOk(){ document.querySelector('[data-f="captcha"]').classList.remove('invalid'); document.querySelector('#orderForm .send').disabled = false; }
function captchaGone(){ document.querySelector('#orderForm .send').disabled = true; }

addEventListener('DOMContentLoaded', () => {
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
$('#yr').textContent = new Date().getFullYear();

/* ---------- Entrance: секц харагдахад нэг удаа ---------- */
const sections = $$('main section:not(.in)');
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin:'0px 0px -12% 0px' });
  sections.forEach(s => io.observe(s));
} else sections.forEach(s => s.classList.add('in'));

/* ---------- nav ---------- */
const nav = $('#nav'), burger = $('#burger'), navLinks = $$('.links a');
const fab = $('.fab-top');
const navScroll = () => { nav.classList.toggle('scrolled', scrollY > 40); fab.classList.toggle('show', scrollY > innerHeight * .8); };
navScroll(); addEventListener('scroll', navScroll, { passive:true });
burger.addEventListener('click', () => { const o = nav.classList.toggle('open'); burger.setAttribute('aria-expanded', o); burger.setAttribute('aria-label', o ? 'Цэс хаах' : 'Цэс нээх'); burger.innerHTML = o ? '<i class="ph ph-x" aria-hidden="true"></i>' : '<i class="ph ph-list" aria-hidden="true"></i>'; });
addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { burger.click(); burger.focus(); } });
navLinks.forEach(a => a.addEventListener('click', () => { if (nav.classList.contains('open')) burger.click(); }));
if ('IntersectionObserver' in window) {
  const secIO = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) navLinks.forEach(a => a.classList.toggle('on', a.dataset.sec.split(' ').includes(e.target.id))); }), { rootMargin:'-50% 0px -50% 0px' });
  $$('main section[id]').forEach(s => secIO.observe(s));
}

/* ---------- Scroll эффект: зөөлөн scroll, гарчгийн үг дээш гарах, зураг орж ирэхдээ эгцлэх ---------- */
if (!RM && window.gsap && window.ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);
  $$('main .h2[data-s]').forEach(h => {
    h.removeAttribute('data-s');
    h.innerHTML = h.textContent.trim().split(/\s+/).map(w => `<span class="w"><span>${w}</span></span>`).join(' ');
    const inner = $$('.w>span', h); gsap.set(inner, { yPercent:115 });
    ScrollTrigger.create({ trigger:h, start:'top 88%', once:true, onEnter:() => gsap.to(inner, { yPercent:0, duration:1.1, ease:'expo.out', stagger:.07 }) });
  });
  $$('.pt-place img, .mc-detail-top img').forEach(img => gsap.fromTo(img, { scale:1.08 }, { scale:1, ease:'none', scrollTrigger:{ trigger:img, start:'top 95%', end:'top 45%', scrub:true } }));
  /* toki.mn шиг zoom: хугацаагаар биш, scroll-ын байрлалаар (scrub). Орж ирэхдээ .88 → 1, гарахдаа 1 → .88.
     Зөвхөн агуулга (.wrap) — арын дэвсгэр бүтэн; Программ хангамж жижгэрэхгүй */
  if (matchMedia('(min-width:901px)').matches) {
    const zin = { scale:.88, opacity:.4 }, full = { scale:1, opacity:1 };
    $$('#partner, #products, #faq, #contact').forEach(sec => { const w = sec.querySelector(':scope > .wrap'); if (!w) return;
      gsap.fromTo(w, zin, { ...full, ease:'none', scrollTrigger:{ trigger:sec, start:'top bottom', end:'top top', scrub:true } });
      gsap.fromTo(w, full, { ...zin, ease:'none', immediateRender:false, scrollTrigger:{ trigger:sec, start:'bottom bottom', end:'bottom top', scrub:true } });
    });
    gsap.fromTo('.hero-in', full, { ...zin, ease:'none', immediateRender:false, scrollTrigger:{ trigger:'#home', start:'bottom bottom', end:'bottom top', scrub:true } });
  }
  addEventListener('load', () => ScrollTrigger.refresh());
}

/* ---------- toki.mn шиг scroll (тэдний кодноос авсан зарчим) ----------
   Touchpad: огт барихгүй — хөтчийн өөрийн CSS scroll-snap хуруу дагаж, инерцээр дараагийн хэсэгт зөөлөн суулгана.
   Хулганы дугуй: нэг товшилт = нэг хэсэг (хөтчийн smooth scroll), гүйлгэлт дуустал (≤1.5с) дараагийн товшилтыг тоохгүй. */
if (!RM && matchMedia('(min-width:901px)').matches) {
  const snapYs = () => $$('.hero, .vms-snap, #partner, #products, #faq, #contact, .footer').map(e => Math.round(e.getBoundingClientRect().top + scrollY)).sort((a, b) => a - b);
  let kind = 'touchpad', lastAt = -1e9, lockAt = null;
  addEventListener('scrollend', () => { lockAt = null; });
  addEventListener('wheel', e => {
    if (e.ctrlKey || !e.deltaY || Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.target.closest?.('.mc-list, textarea, select, .pt-pop')) return;
    const now = e.timeStamp;
    if (now - lastAt > 120) kind = e.deltaMode > 0 || Math.abs(e.deltaY) >= 50 ? 'mouse' : 'touchpad';   // шинэ хөдөлгөөний эхний event-ээр төхөөрөмжийг танина
    lastAt = now;
    if (kind !== 'mouse') return;
    if (lockAt !== null && now - lockAt < 1500) { e.preventDefault(); return; }
    const t = snapYs(), y = scrollY, vh = innerHeight, d = Math.sign(e.deltaY);
    const next = t.find(v => v > y + 2), prev = [...t].reverse().find(v => v < y - 2);
    if (d > 0 && (next === undefined || y + vh < next - 2)) return;   // дэлгэцээс өндөр агуулгыг ердийнхөөрөө гүйлгэнэ
    if (d < 0 && prev === undefined) return;
    const to = d > 0 ? next : Math.max(prev, y - vh);
    e.preventDefault(); lockAt = now; scrollTo({ top:to, behavior:'smooth' });
  }, { passive:false });
}

/* ---------- Тоон үзүүлэлт: харагдахад 0-ээс бодит утга хүртэл өсөж тоологдоно ---------- */
$$('.kpis dd').forEach(d => {
  const m = d.textContent.match(/^(\D*)([\d,.]+)(\D*)$/); if (!m || RM || !('IntersectionObserver' in window)) return;
  const [, pre, num, suf] = m, n = parseFloat(num.replace(/,/g, '')), fmt = v => num.includes(',') ? v.toLocaleString('en-US') : String(v);
  d.textContent = pre + '0' + suf;
  new IntersectionObserver(([e], io) => {
    if (!e.isIntersecting) return; io.disconnect();
    const t0 = performance.now(), tick = t => { const k = Math.min(1, (t - t0) / 1800); d.textContent = pre + fmt(Math.round(n * (1 - Math.pow(1 - k, 3)))) + suf; if (k < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  }, { threshold:.6 }).observe(d);
});

/* ---------- Хамтрах: карт дарахад формын чиглэл сонгогдоно ---------- */
document.addEventListener('click', e => { const a = e.target.closest('[data-dir]'); if (!a) return; const r = $('#' + a.dataset.dir); if (r) { r.checked = true; r.closest('.field').classList.remove('invalid'); } });

/* ---------- Хамтрах: Түрээсийн / Худалдан авах нөхцөл ---------- */
/* картыг дарахад нөхцөл нь popover (modal dialog) болж гарч ирнэ; ✕, гадна дарах, Esc-ээр хаагдана */
const pop = $('#ptPop'), popBody = $('#ptPopBody'); let popFrom = null;
const fillPop = kind => { popBody.innerHTML = $('#tpl-' + kind).innerHTML; popBody.querySelector('h3').id = 'ptPopT'; pop.scrollTop = 0; };
$$('[data-pt]').forEach(b => b.addEventListener('click', () => {
  popFrom = b; fillPop(b.dataset.pt); b.setAttribute('aria-expanded', 'true'); pop.showModal();
}));
// утас: дээд хэсгээс доош татахад (110px+) хаагдана, бага бол буцаж байрандаа орно
let sheetY = null, sheetD = 0;
pop.addEventListener('touchstart', e => { if (!matchMedia('(max-width:640px)').matches || pop.scrollTop > 0) return; sheetY = e.touches[0].clientY; sheetD = 0; pop.style.transition = 'none'; }, { passive:true });
pop.addEventListener('touchmove', e => { if (sheetY === null) return; sheetD = Math.max(0, e.touches[0].clientY - sheetY); pop.style.transform = sheetD ? `translateY(${sheetD}px)` : ''; }, { passive:true });
pop.addEventListener('touchend', () => {
  if (sheetY === null) return; sheetY = null; pop.style.transition = 'transform .25s ease';
  if (sheetD > 110) { pop.style.transform = 'translateY(100%)'; setTimeout(() => { pop.close(); pop.style.transform = pop.style.transition = ''; }, 240); }
  else pop.style.transform = '';
});
pop.addEventListener('close', () => { popFrom?.setAttribute('aria-expanded', 'false'); popFrom?.focus({ preventScroll:true }); });
pop.addEventListener('click', e => {
  const r = pop.getBoundingClientRect(), outside = e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  if (outside || e.target.closest('[data-close]')) pop.close();
});

/* ---------- FAQ (accordion): бүгд хаалттай; утсан дээр эхний 5 ---------- */
const FAQ = [...document.querySelectorAll('script[type="application/ld+json"]')].flatMap(s => { try { return JSON.parse(s.textContent).mainEntity || []; } catch(e){ return []; } }).map(q => [q.name, q.acceptedAnswer.text]);
const faqList = $('#faqList');
faqList.innerHTML = FAQ.map(([q,a],i)=>`<div class="qa"><button type="button" aria-expanded="false" aria-controls="qp${i}" id="qb${i}"><span>${q}</span><i class="ph-bold ph-plus pm" aria-hidden="true"></i></button><div class="qa-panel" id="qp${i}" role="region" aria-labelledby="qb${i}"><div><p>${a}</p></div></div></div>`).join('');
$$('.qa button').forEach(b => b.addEventListener('click', () => {
  const qa = b.parentElement, open = !qa.classList.contains('open');
  $$('.qa.open').forEach(o => { o.classList.remove('open'); o.querySelector('button').setAttribute('aria-expanded','false'); });
  if (open) { qa.classList.add('open'); b.setAttribute('aria-expanded','true'); }
}));
$('#faqMore').addEventListener('click', () => { faqList.classList.add('all'); $('#faqMore').hidden = true; });

/* ---------- форм ---------- */
const form = $('#orderForm');
const mark = (n, ok) => { form.querySelector(`[data-f="${n}"]`).classList.toggle('invalid', !ok); return ok; };
const ubOn = () => form.city.value === 'Улаанбаатар';
const distVal = () => (ubOn() ? $('#dist') : $('#sum')).value.trim(); // backend дүүрэг/сумыг заавал шаардана
form.city.addEventListener('change', () => { // УБ бол дүүрэг сонгоно, аймаг бол сум бичнэ
  const ub = ubOn(), d = $('#dist');
  $('#distSel').hidden = !ub; $('#sum').hidden = ub; $('#sum').disabled = ub; d.disabled = !ub; d.value = '';
  $('#distLbl').textContent = ub ? 'Дүүрэг' : 'Сум';
  $('#distLbl').htmlFor = ub ? 'dist' : 'sum';
});
form.addEventListener('submit', async e => {
  e.preventDefault();
  $('#formError').classList.remove('show');
  const ok = [mark('dir', !!form.direction.value), mark('name', form.fullName.value.trim().length > 1), mark('phone', /^\d{8}$/.test(form.phone.value)), mark('loc', !!form.city.value), mark('dist', !!distVal()), mark('captcha', !!form['cf-turnstile-response']?.value)].every(Boolean);
  if (!ok) { form.querySelector('.invalid input,.invalid select')?.focus(); return; }
  const btn = form.querySelector('.send'); btn.disabled = true; btn.firstChild.textContent = 'Илгээж байна ';
  const err = $('#formError'), trim = v => v.trim() || null;
  const fail = msg => { err.textContent = msg || 'Илгээхэд алдаа гарлаа. Дахин оролдоно уу.'; err.classList.add('show'); btn.firstChild.textContent = 'Илгээх '; };
  let res, data;
  try {
    if (!API_BASE) throw new Error('API_BASE is empty');
    res = await fetch(`${API_BASE}/api/v1/landing/inquiries`, { method:'POST', headers:{ 'Content-Type':'application/json', 'Accept':'application/json' }, body: JSON.stringify({
      request_type: form.direction.value, name: form.fullName.value.trim(), phone: form.phone.value, customer_type: form.elements.type.value,
      city: form.city.value, district: distVal(), address: trim(form.address.value), note: trim(form.note.value),
      turnstile_token: form['cf-turnstile-response'].value,
    }) });
    data = res.status === 429 ? null : await res.json();
  } catch (e) {
    console.error('[Magic Store] inquiry send failed', e.message); // сүлжээ / CORS / JSON биш хариу
  }
  window.turnstile?.reset(); // токен нэг удаагийнх: амжилттай ч, алдаатай ч шинэчилнэ, шинэ токен ирэхэд товч идэвхжинэ
  if (res?.ok && data) { form.style.display = 'none'; const box = $('#okBox'); box.classList.add('show'); box.focus(); return; }
  if (res?.status === 429) return fail('Хэт олон удаа илгээлээ. Түр хүлээгээд дахин оролдоно уу.');
  const F = { request_type:'dir', name:'name', phone:'phone', city:'loc', district:'dist', turnstile_token:'captcha' }; // 400: "...: phone, city"
  if (res?.status === 400) (data?.message?.split(':')[1] || '').split(',').forEach(k => F[k.trim()] && mark(F[k.trim()], false));
  fail(data?.message);
});
form.addEventListener('input', e => e.target.closest('.field')?.classList.remove('invalid'));
form.addEventListener('change', e => e.target.closest('.field')?.classList.remove('invalid'));
form.phone.addEventListener('input', e => e.target.value = e.target.value.replace(/\D/g, '').replace(/^976(?=\d{8})/, '').slice(0, 8)); // +976 / 8811-2233 paste-ийг 8 оронтой болгоно

/* ---------- Бүтээгдэхүүн: каталогийн мэдээлэл (Magic Tech Mongolia LLC, ALL Machine Catalogy) ---------- */
const MC = [
  { code:'MTM-S-110', kind:'Хүнс, ундааны автомат', img:'s110', p:[['MTM-UI110', '12,000,000 ₮']], r:[['Багтаамж','300 гаруй бүтээгдэхүүн'],['Хөргөлт','-10…+35°C'],['Дэлгэц','21,5 инч'],['Үйлдлийн систем','Android/Linux'],['Цахилгаан','220V/50Hz, 1500W'],['Холболт','WiFi / 4G / LAN'],['Хэмжээ','1000×1800×1080 мм']] },
  { code:'MTM-S-210', kind:'Хүнс, ундааны автомат', img:'s210', p:[['MTM-RI210', '17,000,000 ₮']], r:[['Багтаамж','400 гаруй бүтээгдэхүүн'],['Хөргөлт','-10…+35°C'],['Дэлгэц','21,5 инч'],['Үйлдлийн систем','Android/Linux'],['Цахилгаан','220V/50Hz, 1500W'],['Холболт','WiFi / 4G / LAN'],['Хэмжээ','1300×1800×888 мм']] },
  { code:'MTM-S-210P', kind:'Хүнс, ундааны автомат', img:'s210', p:[['MTM-RI210plus', '18,000,000 ₮']], r:[['Багтаамж','400 гаруй бүтээгдэхүүн'],['Хөргөлт','-10…+35°C'],['Дэлгэц','21,5 инч'],['Үйлдлийн систем','Android/Linux'],['Цахилгаан','220V/50Hz, 1500W'],['Холболт','WiFi / 4G / LAN'],['Хэмжээ','1300×1800×888 мм']], n:'210P загвар 2–3 бүтээгдэхүүнийг нэг дор худалдан авах боломжтой багцлах шийдэлтэй тул худалдан авалтын хугацааг хэмнэнэ.' },
  { code:'MTM-S-310', kind:'Хүнс, ундааны автомат', img:'s310-classic', p:[['MTM-RI310', '22,000,000 ₮']], r:[['Багтаамж','600 гаруй бүтээгдэхүүн'],['Хөргөлт','-10…+35°C'],['Дэлгэц','21,5 инч'],['Үйлдлийн систем','Android/Linux'],['Цахилгаан','220V/50Hz, 1500W'],['Холболт','WiFi / 4G / LAN'],['Хэмжээ','1800×1800×890 мм']] },
  { code:'MTM-S-310P', kind:'Хүнс, ундааны автомат', img:'s310p', p:[['MTM-RI310plus', '23,000,000 ₮']], r:[['Багтаамж','600 гаруй бүтээгдэхүүн'],['Хөргөлт','-10…+35°C'],['Дэлгэц','21,5 инч'],['Үйлдлийн систем','Android/Linux'],['Цахилгаан','220V/50Hz, 1500W'],['Холболт','WiFi / 4G / LAN'],['Хэмжээ','1937×1800×937 мм']], n:'310P загвар 2–3 бүтээгдэхүүнийг нэг дор худалдан авах боломжтой багцлах шийдэлтэй тул худалдан авалтын хугацааг хэмнэнэ.' },
];
const MC_ICO = [['snow', 'Хөргөлт'], ['touch', 'Мэдрэгч дэлгэц'], ['wifi', 'Үнэгүй WiFi']]; // PDF-ийн нүүр хуудсан дээрх дүрс
(() => {
  const list = $('#mcList'), detail = $('#mcDetail');
  let cur = -1;
  const items = () => [...list.children];
  const price = m => m.p ? `<dl class="mc-price">${m.p.map(([n, v]) => `<div><dt>${n}</dt><dd>${v}</dd></div>`).join('')}</dl>` : '';
  const body = m => `<div class="mc-detail-top"><img src="img/machines/${m.img}.webp" alt=""><div><h3>${m.code}</h3>${m.kind ? `<p class="mc-kind">${m.kind}</p>` : ''}<div class="mc-buy">${price(m)}<div class="mc-acts"><a class="mc-cart" href="#contact" data-model="${m.code}" aria-label="${m.code} захиалах"><i class="ph ph-shopping-cart-simple" aria-hidden="true"></i></a></div></div></div></div>
    ${m.n ? `<p class="mc-feature">${m.n}</p>` : ''}
    <div class="mc-ico">${MC_ICO.map(([f, t]) => `<img src="img/icons/${f}.webp" alt="${t}" title="${t}">`).join('')}</div>
    <dl class="mc-specs">${m.r.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
  const pick = (i, scroll) => { // машин сонгоход баруун талд үзүүлэлт нь гарна
    i = Math.max(0, Math.min(MC.length - 1, i)); cur = i;
    items().forEach((b, k) => { b.setAttribute('aria-selected', k === i); b.tabIndex = k === i ? 0 : -1; });
    [...detail.children].forEach((d, k) => { d.classList.toggle('on', k === i); d.toggleAttribute('inert', k !== i); d.setAttribute('aria-hidden', k !== i); });
    if (scroll) { const t = items()[i]; list.scrollTo({ top: t.offsetTop - 2, left: t.offsetLeft - 2, behavior: RM ? 'auto' : 'smooth' }); }
  };
  list.innerHTML = MC.map((m, i) => `<button type="button" class="mc-item" role="option" data-i="${i}" aria-selected="false" tabindex="-1"><img src="img/machines/${m.img}.webp" alt="" loading="lazy"><span><b>${m.code}</b>${m.kind ? `<small>${m.kind}</small>` : ''}${m.p ? `<small class="mc-lp">${m.p[m.p.length - 1][1]}${m.p.length > 1 ? '-аас' : ''}</small>` : ''}</span></button>`).join('');
  list.addEventListener('click', e => { const b = e.target.closest('.mc-item'); if (b) pick(+b.dataset.i, false); });
  detail.addEventListener('click', e => {
    const cart = e.target.closest('.mc-cart');
    if (cart) { const n = $('#note'), line = `Сонирхож буй машин: ${cart.dataset.model}`; if (!n.value.includes(line)) n.value = n.value ? `${line}\n${n.value}` : line; }   // href="#contact" доош гулсуулна
  });
  list.addEventListener('keydown', e => {
    const d = { ArrowDown:1, ArrowRight:1, ArrowUp:-1, ArrowLeft:-1 }[e.key];
    if (d || e.key === 'Home' || e.key === 'End') { e.preventDefault(); pick(e.key === 'Home' ? 0 : e.key === 'End' ? MC.length - 1 : cur + d, true); items()[cur].focus({ preventScroll:true }); }
  });
  detail.innerHTML = MC.map(m => `<div class="mc-pane">${body(m)}</div>`).join(''); // бүгдийг нэг дор зурж, сонгосныг л харуулна
  pick(0, false);
})();
});
