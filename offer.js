// Vikaa Store – Hero Offer (shared by storefront + admin preview)
export const DEFAULT_OFFER = {
  enabled: true,
  badge: 'YEAR-END SALE',
  title: 'Free Original Data Cable',
  gift: '1 Original Data Cable FREE with every Charger',
  note: 'Buy any charger and get a data cable free. Year-end offer — while stocks last.',
  cta: 'Shop chargers & claim your gift',
  keyword: 'charger',
  endAt: '2026-12-31T23:59',
  showTimer: true,
  showBadge: true,
  badgeTop: 'FREE',
  badgeBottom: 'DATA CABLE'
};

export function giftApplies(o, p) {
  if (p && p.giftMode === 'no') return false;
  if (p && p.giftMode === 'yes') return true;
  const ks = String((o && o.keyword) || '').toLowerCase().split(',').map(x => x.trim()).filter(Boolean);
  if (!ks.length) return true;
  const hay = ((p && p.name) || '') .toLowerCase() + ' ' + ((p && p.category) || '').toLowerCase();
  return ks.some(k => hay.includes(k));
}

export function giftOffer(o, p) {
  return p && p.giftText ? Object.assign({}, o, { gift: p.giftText }) : o;
}

export function getOffer(settings) {
  return Object.assign({}, DEFAULT_OFFER, (settings && settings.offer) || {});
}

function endMs(o) {
  if (!o.endAt) return null;
  const t = new Date(String(o.endAt).length === 16 ? o.endAt + ':00+05:30' : o.endAt).getTime();
  return isNaN(t) ? null : t;
}

export function offerLive(o) {
  if (!o || !o.enabled) return false;
  const t = endMs(o);
  return t === null || t > Date.now();
}

const el = (tag, cls, text) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
};

let timerId = null;

export function buildOffer(o, onExpire) {
  const card = el('div', 'offer-card');
  const top = el('div', 'offer-top');
  top.append(el('span', 'offer-pill', o.badge || 'SPECIAL OFFER'), el('span', 'offer-limited', '⚡ Limited time'));
  const body = el('div', 'offer-body');
  const txt = el('div');
  txt.append(el('h3', 'offer-title', o.title || ''), el('p', 'offer-gift', '✓ ' + (o.gift || '')));
  body.append(el('div', 'offer-ico', '🎁'), txt);
  card.append(top, body);
  if (o.note) card.append(el('p', 'offer-note', o.note));

  const end = endMs(o);
  if (o.showTimer !== false && end !== null) {
    const row = el('div', 'offer-timer');
    row.append(el('span', 'lbl', 'Ends in'));
    const nums = {};
    [['d', 'DAYS'], ['h', 'HRS'], ['m', 'MIN'], ['s', 'SEC']].forEach(([k, l]) => {
      const box = el('div');
      nums[k] = el('b', '', '00');
      box.append(nums[k], el('small', '', l));
      row.append(box);
    });
    card.append(row);
    const tick = () => {
      const left = end - Date.now();
      if (left <= 0) {
        clearInterval(timerId);
        if (onExpire) onExpire();
        return;
      }
      const p = n => String(n).padStart(2, '0');
      nums.d.textContent = p(Math.floor(left / 864e5));
      nums.h.textContent = p(Math.floor(left / 36e5) % 24);
      nums.m.textContent = p(Math.floor(left / 6e4) % 60);
      nums.s.textContent = p(Math.floor(left / 1e3) % 60);
    };
    clearInterval(timerId);
    tick();
    timerId = setInterval(tick, 1000);
  } else {
    clearInterval(timerId);
  }

  const cta = el('a', 'offer-cta', (o.cta || 'Shop now') + ' ↗');
  cta.href = o.keyword ? 'shop.html?q=' + encodeURIComponent(String(o.keyword).split(',')[0].trim()) : 'shop.html';
  card.append(cta);
  return card;
}

export function buildBadge(o) {
  const b = el('div', 'offer-badge');
  b.append(el('b', '', o.badgeTop || 'FREE'), el('span', '', o.badgeBottom || ''));
  return b;
}

export function buildStrip(o) {
  return el('div', 'offer-strip', '🎁 ' + (o.gift || ''));
}
