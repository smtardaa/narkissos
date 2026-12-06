/**
 * Sitenin ortak tarayıcı davranışları:
 * reveal animasyonları · header · mobil menü · arama · favoriler (localStorage)
 * para birimi · iletişim penceresi & formları · çerez onayı & Google Analytics
 */

const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => Array.from(r.querySelectorAll<T>(s));
const store = {
  get(k: string) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k: string, v: string) { try { localStorage.setItem(k, v); } catch { /* gizli mod */ } },
};

/* ───── Reveal ───── */
export function observeReveal(root: ParentNode = document) {
  const els = $$('.reveal:not(.is-in), .reveal-mask:not(.is-in)', root);
  if (!('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('is-in')); return; }
  const io = new IntersectionObserver((entries) => {
    for (const en of entries) if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  els.forEach((e) => io.observe(e));
}
observeReveal();

/* ───── Header: kaydırınca çizgi, aşağı inerken gizle ───── */
const header = $('[data-header]');
let lastY = window.scrollY;
window.addEventListener('scroll', () => {
  const y = window.scrollY;
  header?.classList.toggle('is-scrolled', y > 8);
  header?.classList.toggle('is-hidden', y > 320 && y > lastY && !document.querySelector('[data-search-panel]:not([hidden])'));
  lastY = y;
}, { passive: true });

/* ───── Mobil menü ───── */
const menu = $<HTMLDialogElement>('[data-menu]');
const menuBtn = $('[data-menu-open]');
menuBtn?.addEventListener('click', () => { menu?.showModal(); menuBtn.setAttribute('aria-expanded', 'true'); });
$('[data-menu-close]')?.addEventListener('click', () => menu?.close());
menu?.addEventListener('close', () => menuBtn?.setAttribute('aria-expanded', 'false'));
menu?.addEventListener('click', (e) => { if (e.target === menu) menu.close(); });

/* ───── Arama paneli ───── */
const sp = $('[data-search-panel]');
const sBtn = $('[data-search-open]');
const toggleSearch = (open: boolean) => {
  if (!sp) return;
  sp.hidden = !open;
  sBtn?.setAttribute('aria-expanded', String(open));
  if (open) $<HTMLInputElement>('input', sp)?.focus(); else sBtn?.focus();
};
sBtn?.addEventListener('click', () => toggleSearch(!!sp?.hidden));
$('[data-search-close]')?.addEventListener('click', () => toggleSearch(false));
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && sp && !sp.hidden) toggleSearch(false);
  if (e.key === '/' && !(e.target as HTMLElement).closest('input,textarea,select')) { e.preventDefault(); toggleSearch(true); }
});

/* ───── Para birimi ───── */
function setCurrency(c: 'TRY' | 'USD') {
  document.documentElement.dataset.cur = c;
  store.set('nk-cur', c);
  $$('[data-currency-set]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.currencySet === c)));
  window.dispatchEvent(new CustomEvent('nk:currency', { detail: c }));
}
setCurrency((document.documentElement.dataset.cur as 'TRY' | 'USD') || 'TRY');
document.addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest<HTMLElement>('[data-currency-set]');
  if (b) setCurrency(b.dataset.currencySet as 'TRY' | 'USD');
});

/* ───── Favoriler ───── */
export const favs = {
  all(): string[] { try { return JSON.parse(store.get('nk-favs') || '[]'); } catch { return []; } },
  has(slug: string) { return this.all().includes(slug); },
  toggle(slug: string) {
    const list = this.all();
    const i = list.indexOf(slug);
    if (i >= 0) list.splice(i, 1); else list.unshift(slug);
    store.set('nk-favs', JSON.stringify(list));
    window.dispatchEvent(new CustomEvent('nk:favs', { detail: list }));
    return i < 0;
  },
};
function paintFavs() {
  const list = favs.all();
  $$('[data-fav]').forEach((b) => {
    const on = list.includes(b.dataset.fav!);
    b.setAttribute('aria-pressed', String(on));
    const label = on ? b.dataset.labelRemove! : b.dataset.labelAdd!;
    b.setAttribute('aria-label', label);
    const txt = $('[data-fav-text]', b);
    if (txt) txt.textContent = label;
  });
  $$('[data-fav-count]').forEach((c) => { c.textContent = list.length ? String(list.length) : ''; c.dataset.count = String(list.length); });
}
document.addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest<HTMLElement>('[data-fav]');
  if (b) { e.preventDefault(); favs.toggle(b.dataset.fav!); }
});
window.addEventListener('nk:favs', paintFavs);
window.addEventListener('storage', (e) => { if (e.key === 'nk-favs') paintFavs(); });
paintFavs();

/* ───── İletişim penceresi ───── */
const dlg = $<HTMLDialogElement>('[data-contact-dialog]');
document.addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest<HTMLElement>('[data-contact-open]');
  if (b && dlg) {
    const product = b.dataset.product || '';
    const label = $('[data-contact-label]', dlg);
    if (label) label.textContent = product;
    const input = $<HTMLInputElement>('[data-contact-product]', dlg);
    if (input) input.value = product;
    dlg.showModal();
  }
  if ((e.target as HTMLElement).closest('[data-dialog-close]')) (e.target as HTMLElement).closest('dialog')?.close();
});
dlg?.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });

/* ───── İletişim formları ───── */
document.addEventListener('submit', async (e) => {
  const form = (e.target as HTMLElement).closest<HTMLFormElement>('[data-contact-form]');
  if (!form) return;
  e.preventDefault();
  const status = $('.status', form)!;
  const btn = $<HTMLButtonElement>('button[type=submit]', form)!;
  if (!form.checkValidity()) { form.reportValidity(); return; }
  btn.disabled = true; btn.textContent = btn.dataset.sending!;
  status.className = 'status'; status.textContent = '';
  const fd = new FormData(form);
  try {
    if (fd.get('website')) throw new Error('spam');
    const endpoint = form.dataset.endpoint;
    if (endpoint) {
      // Formspree vb. bir form servisine gönder
      const res = await fetch(endpoint, { method: 'POST', body: fd, headers: { Accept: 'application/json' } });
      if (!res.ok) throw new Error(String(res.status));
      status.textContent = status.dataset.ok!;
      gtagEvent('generate_lead', { method: 'form' });
    } else {
      // Sunucu yok: mesajı WhatsApp'ta hazır aç
      const v = (k: string) => String(fd.get(k) || '').trim();
      const details = [v('name'), v('email'), v('phone'), v('product')].filter(Boolean).map((x) => `• ${x}`);
      const text = [form.dataset.waIntro || '', ...details, '', v('message')].join('\n');
      window.open(`https://wa.me/${form.dataset.wa}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
      status.textContent = form.dataset.waDone!;
      gtagEvent('generate_lead', { method: 'form_whatsapp' });
    }
    status.classList.add('ok');
    form.reset();
  } catch {
    status.textContent = status.dataset.err!; status.classList.add('err');
  } finally {
    btn.disabled = false; btn.textContent = btn.dataset.label!;
  }
});

/* ───── WhatsApp tıklama ölçümü ───── */
document.addEventListener('click', (e) => {
  const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href*="wa.me"]');
  if (a) gtagEvent('contact_whatsapp', { link_url: a.href.split('?')[0] });
});

/* ───── Çerez onayı + Google Analytics ───── */
declare global { interface Window { dataLayer: unknown[]; gtag?: (...a: unknown[]) => void } }
function gtagEvent(name: string, params: Record<string, unknown>) { window.gtag?.('event', name, params); }
function loadGA() {
  const id = $<HTMLMetaElement>('meta[name="nk-ga"]')?.content;
  if (!id || window.gtag) return;
  const s = document.createElement('script');
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
  document.head.appendChild(s);
  window.dataLayer = window.dataLayer || [];
  // eslint-disable-next-line prefer-rest-params
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('config', id, { anonymize_ip: true });
}
const banner = $('[data-cookie]');
const consent = store.get('nk-consent');
if (consent === 'all') loadGA();
else if (!consent && banner) setTimeout(() => (banner.hidden = false), 900);
document.addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest<HTMLElement>('[data-cookie-choice]');
  if (b) {
    store.set('nk-consent', b.dataset.cookieChoice!);
    if (banner) banner.hidden = true;
    if (b.dataset.cookieChoice === 'all') loadGA();
  }
  if ((e.target as HTMLElement).closest('[data-cookie-settings]') && banner) banner.hidden = false;
});
