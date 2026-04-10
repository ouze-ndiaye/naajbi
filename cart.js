/* ============================================================
   NAAJ B BEAUTY — cart.js
   Panier, WhatsApp, Toast, Mode sombre, Retour en haut,
   Popup promo, Compteur visiteurs, Stock, Timer
   ============================================================ */

const WHATSAPP_NUMBER = '221785392222';

/* ── DONNÉES PRODUITS ── */
const PRODUCTS = {
  'the-detox':      { name: 'Thé Détox Plat Ventre',      price: 12500, emoji: '🍵', stock: 8 },
  'bruler-slim':    { name: 'Brûleur Naturel Slim',         price: 15000, emoji: '🌿', stock: 5 },
  'pack-30j':       { name: 'Pack Régime 30 Jours',         price: 35000, emoji: '🫐', stock: 3 },
  'gelules-ventre': { name: 'Gélules Ventre Plat Bio',      price: 9500,  emoji: '🌸', stock: 12 },
  'the-vert':       { name: 'Thé Vert Minceur Energie',     price: 8000,  emoji: '☕', stock: 7 },
  'pack-weekend':   { name: 'Pack Détox Weekend',           price: 18000, emoji: '🎁', stock: 4 },
};

/* ── PANIER (localStorage simulé en mémoire) ── */
let cart = {};

function addToCart(id) {
  if (!PRODUCTS[id]) return;
  const stock = PRODUCTS[id].stock;
  const qty = (cart[id] || 0) + 1;
  if (qty > stock) { showToast('⚠️ Stock insuffisant !'); return; }
  cart[id] = qty;
  updateCartUI();
  showToast('✅ ' + PRODUCTS[id].name + ' ajouté au panier !');
  animateCartBtn();
}

function removeFromCart(id) {
  delete cart[id];
  updateCartUI();
}

function changeQty(id, delta) {
  if (!cart[id]) return;
  const newQty = cart[id] + delta;
  if (newQty <= 0) { removeFromCart(id); return; }
  if (newQty > PRODUCTS[id].stock) { showToast('⚠️ Stock max atteint !'); return; }
  cart[id] = newQty;
  updateCartUI();
}

function getCartTotal() {
  return Object.entries(cart).reduce((sum, [id, qty]) => sum + PRODUCTS[id].price * qty, 0);
}

function getCartCount() {
  return Object.values(cart).reduce((a, b) => a + b, 0);
}

function updateCartUI() {
  const count = getCartCount();
  const badge = document.getElementById('cart-count');
  if (badge) {
    badge.textContent = count;
    badge.classList.toggle('visible', count > 0);
  }
  renderCartItems();
}

function renderCartItems() {
  const container = document.getElementById('cart-items-list');
  if (!container) return;

  if (Object.keys(cart).length === 0) {
    container.innerHTML = `
      <div class="cart-empty">
        <span class="cart-empty-icon">🛒</span>
        <p>Votre panier est vide</p>
        <small>Ajoutez des produits pour commencer !</small>
      </div>`;
    document.getElementById('cart-footer').style.display = 'none';
    return;
  }

  document.getElementById('cart-footer').style.display = 'block';
  container.innerHTML = Object.entries(cart).map(([id, qty]) => {
    const p = PRODUCTS[id];
    return `
    <div class="cart-item">
      <div class="cart-item-emoji">${p.emoji}</div>
      <div class="cart-item-info">
        <div class="cart-item-name">${p.name}</div>
        <div class="cart-item-price">${(p.price * qty).toLocaleString('fr-FR')} F</div>
        <div class="cart-item-controls">
          <button class="qty-btn" onclick="changeQty('${id}', -1)">−</button>
          <span class="qty-num">${qty}</span>
          <button class="qty-btn" onclick="changeQty('${id}', +1)">+</button>
        </div>
      </div>
      <button class="cart-item-remove" onclick="removeFromCart('${id}')" title="Supprimer">✕</button>
    </div>`;
  }).join('');

  const total = document.getElementById('cart-total-amount');
  if (total) total.textContent = getCartTotal().toLocaleString('fr-FR') + ' F CFA';
}

/* ── OUVRIR / FERMER LE TIROIR ── */
function openCart() {
  document.getElementById('cart-overlay').classList.add('open');
  document.getElementById('cart-drawer').classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeCart() {
  document.getElementById('cart-overlay').classList.remove('open');
  document.getElementById('cart-drawer').classList.remove('open');
  document.body.style.overflow = '';
}

/* ── COMMANDE WHATSAPP ── */
function orderWhatsApp() {
  if (Object.keys(cart).length === 0) return;
  const lines = Object.entries(cart).map(([id, qty]) => {
    const p = PRODUCTS[id];
    return `• ${qty}x ${p.name} = ${(p.price * qty).toLocaleString('fr-FR')} F`;
  });
  const total = getCartTotal().toLocaleString('fr-FR');
  const msg = `🌹 *Commande Naaj B Beauty*\n\n${lines.join('\n')}\n\n*Total : ${total} F CFA*\n\nBonjour, je souhaite commander ces produits. Merci ! 🙏`;
  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
  window.open(url, '_blank');
}

/* ── ANIMATION ICÔNE PANIER ── */
function animateCartBtn() {
  const btn = document.getElementById('nav-cart-btn');
  if (!btn) return;
  btn.style.transform = 'scale(1.4)';
  setTimeout(() => btn.style.transform = '', 300);
}

/* ── TOAST ── */
function showToast(msg) {
  let t = document.getElementById('toast');
  if (!t) {
    t = document.createElement('div');
    t.id = 'toast';
    t.className = 'toast';
    document.body.appendChild(t);
  }
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.remove('show'), 2800);
}

/* ── MODE SOMBRE ── */
function initDarkMode() {
  const saved = localStorage.getItem('naajb-dark');
  if (saved === '1') document.documentElement.classList.add('dark');
  const btn = document.getElementById('dark-toggle');
  if (btn) btn.addEventListener('click', () => {
    document.documentElement.classList.toggle('dark');
    localStorage.setItem('naajb-dark', document.documentElement.classList.contains('dark') ? '1' : '0');
    updateDarkIcon();
  });
  updateDarkIcon();
}

function updateDarkIcon() {
  const btn = document.getElementById('dark-toggle');
  if (btn) btn.textContent = document.documentElement.classList.contains('dark') ? '☀️' : '🌙';
}

/* ── RETOUR EN HAUT ── */
function initBackToTop() {
  const btn = document.getElementById('back-top');
  if (!btn) return;
  window.addEventListener('scroll', () => {
    btn.classList.toggle('visible', window.scrollY > 400);
  });
  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

/* ── LOADER ── */
function initLoader() {
  const loader = document.getElementById('page-loader');
  if (!loader) return;
  window.addEventListener('load', () => {
    setTimeout(() => {
      loader.classList.add('hidden');
      setTimeout(() => loader.remove(), 500);
    }, 600);
  });
}

/* ── POPUP PROMO ── */
function initPromoPopup() {
  const popup = document.getElementById('promo-popup');
  if (!popup) return;
  const seen = sessionStorage.getItem('naajb-popup');
  if (seen) return;
  setTimeout(() => popup.classList.add('open'), 2500);
  document.getElementById('popup-close')?.addEventListener('click', closePopup);
  document.getElementById('popup-overlay')?.addEventListener('click', closePopup);
}

function closePopup() {
  const popup = document.getElementById('promo-popup');
  if (popup) popup.classList.remove('open');
  sessionStorage.setItem('naajb-popup', '1');
}

function copyPromoCode() {
  navigator.clipboard?.writeText('NAAJ10').catch(() => {});
  showToast('✅ Code NAAJ10 copié !');
  closePopup();
}

/* ── COMPTEUR VISITEURS SIMULÉ ── */
function initViewerCounts() {
  document.querySelectorAll('[data-viewers]').forEach(el => {
    const base = parseInt(el.dataset.viewers) || 8;
    el.textContent = base + Math.floor(Math.random() * 5);
    setInterval(() => {
      const delta = Math.random() > 0.5 ? 1 : -1;
      const cur = parseInt(el.textContent);
      const next = Math.max(3, Math.min(25, cur + delta));
      el.textContent = next;
    }, 7000 + Math.random() * 5000);
  });
}

/* ── TIMER COMPTE À REBOURS ── */
function initTimers() {
  document.querySelectorAll('[data-timer]').forEach(el => {
    let secs = parseInt(el.dataset.timer);
    const tick = () => {
      if (secs <= 0) { el.textContent = 'Expirée'; return; }
      const h = Math.floor(secs / 3600);
      const m = Math.floor((secs % 3600) / 60);
      const s = secs % 60;
      el.textContent = (h > 0 ? h + 'h ' : '') + String(m).padStart(2,'0') + 'min ' + String(s).padStart(2,'0') + 's';
      secs--;
      setTimeout(tick, 1000);
    };
    tick();
  });
}

/* ── MENU HAMBURGER ── */
function initHamburger() {
  const btn = document.getElementById('hamburger');
  const menu = document.getElementById('mobile-menu');
  if (!btn || !menu) return;
  btn.addEventListener('click', () => {
    btn.classList.toggle('active');
    menu.classList.toggle('open');
  });
  menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    btn.classList.remove('active');
    menu.classList.remove('open');
  }));
}

/* ── INIT GLOBAL ── */
document.addEventListener('DOMContentLoaded', () => {
  initLoader();
  initDarkMode();
  initBackToTop();
  initPromoPopup();
  initViewerCounts();
  initTimers();
  initHamburger();
  updateCartUI();
});