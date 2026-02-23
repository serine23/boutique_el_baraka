// ============================================================
//  AL-BARAKA — app.js
//  ✅ Produits avec images locales
//  ✅ Stock affiché + gestion par taille
//  ✅ Panier complet (ajouter / modifier / supprimer)
//  ✅ Commande + annulation par le client
//  ✅ Historique des commandes
//  ✅ Liens Facebook & WhatsApp corrects
// ============================================================

// ============================================================
//  DONNÉES PRODUITS — modifiez les images ici
// ============================================================
const PRODUCTS = [
    {
        id: 1,
        couleur: 'vert',
        nom: 'Kamis de Prière Vert',
        nomAr: 'قميص الصلاة الأخضر',
        prix: 2500,
       
        description: 'Kamis en coton premium couleur vert forêt. Tissu respirant, coupe authentique pour une dévotion confortable.',
        badge: 'Populaire',
        image:'img/green.jpeg',
        // Tailles : 8, 10, 12, 16 ans — stock 2 par taille
        sizes: {
            '8 ans':  { stock: 2 },
            '10 ans': { stock: 2 },
            '12 ans': { stock: 2 },
            '16 ans': { stock: 2 }
        }
    },
    {
        id: 2,
        couleur: 'blanc',
        nom: 'Kamis de Prière Blanc',
        nomAr: 'قميص الصلاة الأبيض',
        prix: 2500,
        
        description: 'Le classique intemporel. Blanc pur, tissu doux et léger, parfait pour la prière quotidienne.',
        badge: 'Nouveau',
        image: 'img/kamis-blanc.jpeg',
        // Tailles : 8, 10, 12, 14, 16 ans — stock 2 par taille
        sizes: {
            '8 ans':  { stock: 2 },
            '10 ans': { stock: 2 },
            '12 ans': { stock: 2 },
            '14 ans': { stock: 2 },
            '16 ans': { stock: 2 }
        }
    },
    {
        id: 3,
        couleur: 'bleu',
        nom: 'Kamis de Prière Bleu',
        nomAr: 'قميص الصلاة الأزرق',
        prix: 2500,
        
        description: 'Élégant bleu marine, coton premium tissé main. Une sobriété qui inspire le recueillement.',
        badge: null,
        image: 'img/blue.jpeg',
        // Tailles : 8, 10, 12, 16 ans — stock 2 par taille
        sizes: {
            '8 ans':  { stock: 2 },
            '10 ans': { stock: 2 },
            '12 ans': { stock: 2 },
            '16 ans': { stock: 2 }
        }
    },
    {
        id: 4,
        couleur: 'noir',
        nom: 'Kamis de Prière Noir',
        nomAr: 'قميص الصلاة الأسود',
        prix: 2500,
        
        description: 'Noir profond et élégant. Coton haute qualité, disponible en tailles enfant.',
        badge: null,
        image: 'img/black copie.jpg',
        // Tailles : 8, 10, 12, 16 ans — stock 2 par taille
        sizes: {
            '8 ans':  { stock: 2 },
            '10 ans': { stock: 2 },
            '12 ans': { stock: 2 },
            '16 ans': { stock: 2 }
        }
    },
    {
        id: 5,
        couleur: 'grenat',
        nom: 'Kamis de Prière Grenat',
        nomAr: 'قميص الصلاة العنابي',
        prix: 2500,
        
        description: 'Teinte grenat exclusive. Tissu haut de gamme, teinture naturelle résistante. Édition limitée.',
        badge: null,
        image: 'img/grenent.jpeg',
        // Tailles : 8, 12, 14, 16 ans — stock 2 par taille
        sizes: {
            '8 ans':  { stock: 2 },
            '12 ans': { stock: 2 },
            '14 ans': { stock: 2 },
            '16 ans': { stock: 2 }
        }
    }
];

// Couleurs visuelles
const COULEUR_HEX = {
    blanc:  '#f5f5f0',
    bleu:   '#1a4d8f',
    noir:   '#111111',
    vert:   '#1a7a3c',
    grenat: '#8b1a2b'
};

// Frais de livraison par wilaya (simplifié)
const SHIPPING = {
    default: 800,
    'Alger': 400,
    'Blida': 450,
    'Boumerdes': 450,
    'Tipaza': 450,
};

// Wilayas d'Algérie
const WILAYAS = [
    'Adrar','Chlef','Laghouat','Oum El Bouaghi','Batna','Béjaïa','Biskra','Béchar',
    'Blida','Bouira','Tamanrasset','Tébessa','Tlemcen','Tiaret','Tizi Ouzou','Alger',
    'Djelfa','Jijel','Sétif','Saïda','Skikda','Sidi Bel Abbès','Annaba','Guelma',
    'Constantine','Médéa','Mostaganem','MSila','Mascara','Ouargla','Oran','El Bayadh',
    'Illizi','Bordj Bou Arréridj','Boumerdès','El Tarf','Tindouf','Tissemsilt',
    'El Oued','Khenchela','Souk Ahras','Tipaza','Mila','Aïn Defla','Naâma',
    'Aïn Témouchent','Ghardaïa','Relizane'
];

// ============================================================
//  STATE
// ============================================================
let cart = JSON.parse(localStorage.getItem('albaraka_cart') || '[]').filter(i =>
    i && i.key && i.name && i.size !== undefined && i.size !== null && i.size !== 'undefined' &&
    Number(i.qty) > 0 && Number(i.price) >= 0
).map(i => ({
    ...i,
    size:  (i.size  !== undefined && i.size  !== 'undefined') ? i.size  : '',
    qty:   Number(i.qty)   || 1,
    price: Number(i.price) || 0
}));
let currentFilter = 'all';
let modalProduct = null;
let selectedSize = null;
let selectedQty = 1;
let stockData = {};

// Initialiser / réinitialiser le stock si les tailles ont changé
function initStock() {
    const saved = JSON.parse(localStorage.getItem('albaraka_stock') || 'null');
    stockData = {};
    PRODUCTS.forEach(p => {
        stockData[p.id] = {};
        Object.keys(p.sizes).forEach(s => {
            // Utiliser le stock sauvegardé si la taille existe, sinon valeur par défaut
            const savedQty = saved?.[p.id]?.[s];
            stockData[p.id][s] = (savedQty !== undefined) ? savedQty : p.sizes[s].stock;
        });
    });
    localStorage.setItem('albaraka_stock', JSON.stringify(stockData));
}
initStock();

// Nettoyer le panier corrompu (anciens items avec undefined)
function cleanCart() {
    cart = cart.filter(i =>
        i && i.key && i.name && i.size && i.size !== 'undefined' &&
        Number(i.qty) > 0 && Number(i.price) >= 0
    ).map(i => ({
        ...i,
        qty:   Number(i.qty)   || 1,
        price: Number(i.price) || 0
    }));
    saveCart();
}
cleanCart();

// ============================================================
//  INITIALISATION
// ============================================================
document.addEventListener('DOMContentLoaded', () => {
    populateWilayas();
    renderProducts('all');
    updateCartBadge();
    checkAdminNotifications();
    checkCurrentOrder();

    // email field toggle
    document.getElementById('notif-email')?.addEventListener('change', function() {
        const ef = document.getElementById('email-field');
        if (ef) ef.style.display = this.checked ? 'block' : 'none';
    });

    // Check admin notifications every 10s
    setInterval(checkAdminNotifications, 10000);
});

// ============================================================
//  RENDU PRODUITS
// ============================================================
function getStockTotal(productId) {
    const s = stockData[productId] || {};
    return Object.values(s).reduce((a, b) => a + b, 0);
}

function renderProducts(filter) {
    currentFilter = filter;
    const grid = document.getElementById('product-grid');
    if (!grid) return;

    const products = filter === 'all' ? PRODUCTS : PRODUCTS.filter(p => p.couleur === filter);

    grid.innerHTML = products.map(p => {
        const total = getStockTotal(p.id);
        const stockClass = total === 0 ? 'out-of-stock' : total <= 3 ? 'low-stock' : total <= 8 ? 'medium-stock' : 'in-stock';
        const stockLabel = total === 0 ? '❌ Couleur épuisée' : total <= 3 ? `⚠️ Dernières pièces` : `✅ Disponible`;
        // Tailles disponibles vs épuisées
        const sizesAvail = Object.keys(p.sizes).filter(s => (stockData[p.id]?.[s] ?? p.sizes[s].stock) > 0);
        const sizesOut   = Object.keys(p.sizes).filter(s => (stockData[p.id]?.[s] ?? p.sizes[s].stock) === 0);
        const isSoldOut  = total === 0;

        return `
        <div class="product-card ${isSoldOut ? 'sold-out' : ''}" data-couleur="${p.couleur}" onclick="openProductModal(${p.id})">
            <div class="product-image-wrapper">
                <img
                    class="product-image"
                    src="${p.image}"
                    alt="${p.nom}"
                    onerror="this.style.background='${COULEUR_HEX[p.couleur]}';this.style.objectFit='none'"
                >
                ${p.badge ? `<span class="product-badge">${p.badge}</span>` : ''}
                <span class="stock-badge ${stockClass}"><i class="fas fa-circle" style="font-size:7px"></i> ${stockLabel}</span>
                <div class="product-color-strip">
                    <span class="color-swatch-preview" style="background:${COULEUR_HEX[p.couleur]};border:1px solid rgba(255,255,255,.3)"></span>
                    ${p.couleur.charAt(0).toUpperCase() + p.couleur.slice(1)}
                </div>
            </div>
            <div class="product-info">
                <div class="product-category">Kamis de Prière — ${p.nomAr}</div>
                <div class="product-name">${p.nom}</div>
                <div class="product-price-row">
                    <span class="product-price">${p.prix.toLocaleString()} DA</span>
                    ${p.oldPrix ? `<span class="product-old-price">${p.oldPrix.toLocaleString()} DA</span>` : ''}
                </div>
                <div class="product-sizes-preview">
                    ${sizesAvail.map(s => `<span class="size-chip available">${s}</span>`).join('')}
                    ${sizesOut.map(s => `<span class="size-chip out-chip" title="Épuisé"><s>${s}</s> <i class="fas fa-times-circle" style="font-size:9px"></i></span>`).join('')}
                    ${sizesAvail.length === 0 ? '<span class="size-chip" style="color:var(--danger)">Toutes tailles épuisées</span>' : ''}
                </div>
                <button class="btn-add-cart" onclick="event.stopPropagation(); openProductModal(${p.id})"
                    ${isSoldOut ? 'disabled' : ''}>
                    <i class="fas fa-${isSoldOut ? 'times' : 'shopping-cart'}"></i>
                    ${isSoldOut ? 'Couleur Épuisée' : 'Choisir la Taille'}
                </button>
            </div>
        </div>`;
    }).join('');
}

function filterProducts(filter, btn) {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    renderProducts(filter);
}

// ============================================================
//  MODAL PRODUIT
// ============================================================
function openProductModal(id) {
    const p = PRODUCTS.find(x => x.id === id);
    if (!p) return;
    modalProduct = p;
    selectedSize = null;
    selectedQty = 1;

    document.getElementById('modal-product-title').textContent = p.nom;

    const stock = stockData[p.id] || {};
    const sizesHtml = Object.keys(p.sizes).map(s => {
        const qty = stock[s] ?? p.sizes[s].stock;
        const isOut = qty === 0;
        const cls = isOut ? 'size-disabled' : '';
        const label = isOut
            ? `<span class="size-stock-label out">Épuisé</span>`
            : qty <= 2
                ? `<span class="size-stock-label low">Dernière${qty > 1 ? 's' : ''} (${qty})</span>`
                : '';
        return `<button class="size-btn ${cls}" onclick="selectSize('${s}', ${qty})" id="size-btn-${s}" ${isOut ? 'disabled title="Cette taille est épuisée"' : ''}>${s}${label}</button>`;
    }).join('');

    const totalStock = getStockTotal(p.id);
    const outSizes = Object.keys(p.sizes).filter(s => (stock[s] ?? p.sizes[s].stock) === 0);
    const allOut = totalStock === 0;

    // Bandeau d'alerte stock
    const alertBanner = allOut
        ? `<div class="stock-alert-banner danger"><i class="fas fa-times-circle"></i> Cette couleur est <strong>totalement épuisée</strong></div>`
        : outSizes.length > 0
            ? `<div class="stock-alert-banner warning"><i class="fas fa-exclamation-triangle"></i> Tailles épuisées : <strong>${outSizes.join(', ')}</strong></div>`
            : '';

    document.getElementById('product-modal-body').innerHTML = `
        <div class="modal-product-layout">
            <div>
                <img src="${p.image}" alt="${p.nom}" class="modal-product-img"
                     onerror="this.style.background='${COULEUR_HEX[p.couleur]}';this.style.minHeight='200px'">
            </div>
            <div>
                ${alertBanner}
                <p class="modal-desc">${p.description}</p>
                <div class="price-tag">
                    ${p.prix.toLocaleString()} DA
                    ${p.oldPrix ? `<span style="font-size:16px;color:var(--text-tertiary);text-decoration:line-through;margin-left:8px">${p.oldPrix.toLocaleString()} DA</span>` : ''}
                </div>
                <div class="size-selection">
                    <label><i class="fas fa-ruler" style="color:var(--accent)"></i> Choisissez la taille :</label>
                    <div class="sizes-grid">${sizesHtml}</div>
                </div>
                <div class="qty-row" style="margin-top:12px">
                    <label>Quantité :</label>
                    <div class="qty-control">
                        <button class="qty-btn" onclick="changeQty(-1)">−</button>
                        <span class="qty-value" id="modal-qty">1</span>
                        <button class="qty-btn" onclick="changeQty(1)">+</button>
                    </div>
                </div>
                <button class="btn-modal-cart" onclick="addToCartFromModal()" ${allOut ? 'disabled' : ''}>
                    <i class="fas fa-${allOut ? 'times' : 'shopping-cart'}"></i>
                    ${allOut ? 'Couleur Épuisée' : 'Ajouter au Panier'}
                </button>
            </div>
        </div>`;

    document.getElementById('product-modal-overlay').classList.add('active');
    document.getElementById('product-modal').classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeProductModal() {
    document.getElementById('product-modal-overlay').classList.remove('active');
    document.getElementById('product-modal').classList.remove('active');
    document.body.style.overflow = '';
}

function selectSize(size, qty) {
    if (qty === 0) return;
    selectedSize = size;
    document.querySelectorAll('.size-btn').forEach(b => b.classList.remove('selected'));
    const btn = document.getElementById('size-btn-' + size);
    if (btn) btn.classList.add('selected');

    // cap qty
    if (selectedQty > qty) { selectedQty = qty; updateQtyDisplay(); }
}

function changeQty(delta) {
    if (!modalProduct) return;
    const maxStock = selectedSize
        ? (stockData[modalProduct.id]?.[selectedSize] ?? 10)
        : 10;
    selectedQty = Math.max(1, Math.min(maxStock, selectedQty + delta));
    updateQtyDisplay();
}

function updateQtyDisplay() {
    const el = document.getElementById('modal-qty');
    if (el) el.textContent = selectedQty;
}

function addToCartFromModal() {
    if (!selectedSize) {
        showToast('⚠️ Veuillez choisir une taille !');
        return;
    }
    const available = stockData[modalProduct.id]?.[selectedSize] ?? 0;
    if (available < selectedQty) {
        showToast(`❌ Stock insuffisant (${available} dispo)`);
        return;
    }
    addToCart(modalProduct, selectedSize, selectedQty);
    closeProductModal();
}

// ============================================================
//  GESTION PANIER
// ============================================================
function addToCart(product, size, qty = 1) {
    const key = `${product.id}-${size}`;
    const existing = cart.find(i => i.key === key);

    if (existing) {
        existing.qty = Math.min(existing.qty + qty, stockData[product.id]?.[size] ?? 99);
    } else {
        cart.push({
            key,
            productId: product.id,
            name: product.nom,
            couleur: product.couleur,
            size,
            qty,
            price: Number(product.prix) || 0,
            image: product.image
        });
    }

    saveCart();
    updateCartBadge();
    showToast(`✅ ${product.nom} (${size}) ajouté au panier`);
    if (document.getElementById('cart-drawer').classList.contains('active')) renderCartItems();
}

function saveCart() { localStorage.setItem('albaraka_cart', JSON.stringify(cart)); }

function updateCartBadge() {
    const total = cart.reduce((a, i) => a + (Number(i.qty) || 0), 0);
    const badge = document.getElementById('cart-count');
    if (badge) badge.textContent = total;
}

function removeFromCart(key) {
    cart = cart.filter(i => i.key !== key);
    saveCart();
    updateCartBadge();
    renderCartItems();
    calculateTotals();
}

function changeCartQty(key, delta) {
    const item = cart.find(i => i.key === key);
    if (!item) return;
    const maxStock = stockData[item.productId]?.[item.size] ?? 99;
    item.qty = Math.max(1, Math.min(maxStock, item.qty + delta));
    saveCart();
    updateCartBadge();
    renderCartItems();
    calculateTotals();
}

function renderCartItems() {
    const container = document.getElementById('cart-items');
    if (!container) return;

    if (cart.length === 0) {
        container.innerHTML = `
            <div class="cart-empty">
                <i class="fas fa-shopping-bag"></i>
                <h4>Votre panier est vide</h4>
                <p>Ajoutez des articles pour commencer</p>
            </div>`;
        return;
    }

    container.innerHTML = cart.map(item => `
        <div class="cart-item">
            <img class="cart-item-image" src="${item.image}" alt="${item.name}"
                 onerror="this.style.background='${COULEUR_HEX[item.couleur]}';this.style.objectFit='none'">
            <div class="cart-item-details">
                <div class="cart-item-name">${item.name}</div>
                <div class="cart-item-meta">
                    <span class="color-dot" style="background:${COULEUR_HEX[item.couleur]};border:1px solid #ccc;display:inline-block;width:12px;height:12px;border-radius:50%;vertical-align:middle;margin-right:4px"></span>
                    Taille : <strong>${(item.size && item.size !== 'undefined') ? item.size : '—'}</strong>
                </div>
                <div class="cart-item-footer">
                    <div class="cart-item-qty">
                        <button onclick="changeCartQty('${item.key}', -1)">−</button>
                        <span>${Number(item.qty) || 1}</span>
                        <button onclick="changeCartQty('${item.key}', 1)">+</button>
                    </div>
                    <span class="cart-item-price">${((Number(item.price) || 0) * (Number(item.qty) || 0)).toLocaleString()} DA</span>
                    <button class="cart-item-remove" onclick="removeFromCart('${item.key}')" title="Supprimer">
                        <i class="fas fa-trash-alt"></i>
                    </button>
                </div>
            </div>
        </div>`).join('');
}

// ============================================================
//  CALCUL TOTAUX
// ============================================================
function calculateTotals() {
    const subtotal = cart.reduce((a, i) => a + (Number(i.price) || 0) * (Number(i.qty) || 0), 0);
    const wilaya = document.getElementById('c-wilaya')?.value || '';
    const shipping = wilaya ? (SHIPPING[wilaya] || SHIPPING.default) : 0;
    const total = subtotal + shipping;

    const fmt = n => (Number(n) || 0).toLocaleString() + ' DA';
    const el = id => document.getElementById(id);
    if (el('subtotal-amount')) el('subtotal-amount').textContent = fmt(subtotal);
    if (el('shipping-amount')) el('shipping-amount').textContent = shipping ? fmt(shipping) : '— DA';
    if (el('total-amount')) el('total-amount').textContent = fmt(total);

    return { subtotal, shipping, total };
}

// ============================================================
//  CART DRAWER
// ============================================================
function toggleCart() {
    const drawer = document.getElementById('cart-drawer');
    const overlay = document.getElementById('cart-overlay');
    const isOpen = drawer.classList.contains('active');

    drawer.classList.toggle('active', !isOpen);
    overlay.classList.toggle('active', !isOpen);
    document.body.style.overflow = isOpen ? '' : 'hidden';

    if (!isOpen) {
        renderCartItems();
        calculateTotals();
        checkCurrentOrder();
    }
}

// ============================================================
//  WILAYAS
// ============================================================
function populateWilayas() {
    const sel = document.getElementById('c-wilaya');
    if (!sel) return;
    WILAYAS.forEach(w => {
        const opt = document.createElement('option');
        opt.value = w;
        opt.textContent = w;
        sel.appendChild(opt);
    });
}

function handleWilayaChange() { calculateTotals(); }

// ============================================================
//  SOUMETTRE COMMANDE
// ============================================================
function submitOrder() {
    if (cart.length === 0) { showToast('⚠️ Votre panier est vide !'); return; }

    const name = document.getElementById('c-name')?.value.trim();
    const phone = document.getElementById('c-phone')?.value.trim();
    const wilaya = document.getElementById('c-wilaya')?.value;
    const address = document.getElementById('c-address')?.value.trim();

    if (!name || !phone || !wilaya || !address) {
        showToast('⚠️ Veuillez remplir tous les champs obligatoires');
        return;
    }

    const { subtotal, shipping, total } = calculateTotals();
    const orderId = Date.now();
    const email = document.getElementById('c-email')?.value.trim();
    const notifWhatsapp = document.getElementById('notif-whatsapp')?.checked ?? true;
    const notifEmail = document.getElementById('notif-email')?.checked ?? false;

    const order = {
        id: orderId,
        date: new Date().toLocaleString('fr-FR'),
        status: 'En attente',
        statusHistory: [{ status: 'En attente', date: new Date().toLocaleString('fr-FR'), description: 'Commande passée par le client' }],
        client: { name, phone, wilaya, address, email: email || null },
        items: cart.map(i => ({
            name: i.name,
            couleur: i.couleur,
            size: i.size,
            quantity: i.qty,
            price: i.price
        })),
        subtotal,
        shipping,
        total,
        notifications: { whatsapp: notifWhatsapp, email: notifEmail && !!email }
    };

    // Save to DB
    const orders = JSON.parse(localStorage.getItem('albaraka_orders_db') || '[]');
    orders.push(order);
    localStorage.setItem('albaraka_orders_db', JSON.stringify(orders));

    // Store current order ID for tracking
    localStorage.setItem('albaraka_current_order_id', orderId);

    // Decrement stock
    cart.forEach(item => {
        if (stockData[item.productId]?.[item.size] !== undefined) {
            stockData[item.productId][item.size] = Math.max(0, stockData[item.productId][item.size] - item.qty);
        }
    });
    localStorage.setItem('albaraka_stock', JSON.stringify(stockData));

    // Clear cart
    cart = [];
    saveCart();
    updateCartBadge();
    renderProducts(currentFilter);

    // Reset form
    ['c-name','c-phone','c-wilaya','c-address','c-email'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.value = '';
    });

    showToast('🎉 Commande confirmée ! Nous vous contacterons bientôt.');
    toggleCart();
    checkCurrentOrder();

    // WhatsApp confirmation to client
    if (notifWhatsapp) {
        const cleanPhone = phone.replace(/\s/g,'').replace(/^0/,'213');
        const items = order.items.map(i => `• ${i.name} T.${i.size} × ${i.quantity}`).join('\n');
        const msg = encodeURIComponent(`🕌 *AL-BARAKA — Confirmation de Commande*\n\nBonjour *${name}*,\n\nVotre commande *#${orderId.toString().slice(-8)}* a bien été reçue !\n\n🛒 *Articles :*\n${items}\n\n💰 Total : *${total.toLocaleString()} DA*\n🚚 Livraison : *2-4 jours*\n\nNous vous contacterons pour confirmer. Merci ! 🤲`);
        setTimeout(() => window.open(`https://wa.me/${cleanPhone}?text=${msg}`, '_blank'), 500);
    }
}

// ============================================================
//  COMMANDE EN COURS (suivi client)
// ============================================================
function checkCurrentOrder() {
    const currentId = localStorage.getItem('albaraka_current_order_id');
    const widget = document.getElementById('current-order-status');
    if (!widget) return;

    if (!currentId) { widget.classList.remove('active'); return; }

    const orders = JSON.parse(localStorage.getItem('albaraka_orders_db') || '[]');
    const order = orders.find(o => o.id == currentId);

    if (!order || order.status === 'Livrée') {
        widget.classList.remove('active');
        if (order?.status === 'Livrée') localStorage.removeItem('albaraka_current_order_id');
        return;
    }

    widget.classList.add('active');

    // badge
    const badges = {
        'En attente':   'pending',
        'Confirmée':    'confirmed',
        'En livraison': 'shipping',
        'Livrée':       'delivered',
        'Annulée':      'cancelled',
        'Annulée par client': 'cancelled'
    };
    const statusBadge = document.getElementById('order-status-badge');
    if (statusBadge) {
        statusBadge.textContent = order.status;
        statusBadge.className = `status-badge ${badges[order.status] || 'pending'}`;
    }

    const trackId = document.getElementById('order-tracking-id');
    if (trackId) trackId.textContent = `#${order.id.toString().slice(-8)}`;

    // timeline
    const steps = ['En attente', 'Confirmée', 'En livraison', 'Livrée'];
    const currentIdx = steps.indexOf(order.status);
    const timeline = document.getElementById('status-timeline');
    if (timeline) {
        timeline.innerHTML = steps.map((s, i) => `
            <div class="timeline-step ${i <= currentIdx ? 'done' : ''}">
                <span class="dot"></span> ${s}
            </div>`).join('');
    }

    // actions
    const actions = document.getElementById('order-actions');
    if (actions) {
        const canCancel = order.status === 'En attente';
        actions.innerHTML = `
            ${canCancel ? `<button class="btn-cancel-order" onclick="cancelOrder(${order.id})">
                <i class="fas fa-times"></i> Annuler la commande
            </button>` : ''}
            <a class="btn-whatsapp-track" href="https://wa.me/213772289731?text=${encodeURIComponent(`Bonjour, je veux suivre ma commande #${order.id.toString().slice(-8)}`)}" target="_blank">
                <i class="fab fa-whatsapp"></i> Suivi WhatsApp
            </a>`;
    }
}

function cancelOrder(orderId) {
    if (!confirm('Êtes-vous sûr de vouloir annuler votre commande ?')) return;

    const orders = JSON.parse(localStorage.getItem('albaraka_orders_db') || '[]');
    const idx = orders.findIndex(o => o.id == orderId);
    if (idx === -1) return;

    if (orders[idx].status !== 'En attente') {
        showToast('❌ Impossible d\'annuler : commande déjà traitée.');
        return;
    }

    orders[idx].status = 'Annulée par client';
    orders[idx].statusHistory = orders[idx].statusHistory || [];
    orders[idx].statusHistory.push({
        status: 'Annulée par client',
        date: new Date().toLocaleString('fr-FR'),
        description: 'Annulée par le client'
    });

    // Restock
    orders[idx].items.forEach(item => {
        const product = PRODUCTS.find(p => p.nom === item.name);
        if (product && stockData[product.id]?.[item.size] !== undefined) {
            stockData[product.id][item.size] += item.quantity;
        }
    });
    localStorage.setItem('albaraka_stock', JSON.stringify(stockData));

    localStorage.setItem('albaraka_orders_db', JSON.stringify(orders));
    localStorage.removeItem('albaraka_current_order_id');

    renderProducts(currentFilter);
    checkCurrentOrder();
    showToast('✅ Commande annulée avec succès.');
}

// ============================================================
//  HISTORIQUE COMMANDES
// ============================================================
function toggleOrdersHistory() {
    const wrap = document.getElementById('orders-modal-wrap');
    if (!wrap) return;
    const isOpen = wrap.classList.contains('active');
    wrap.classList.toggle('active', !isOpen);
    document.body.style.overflow = isOpen ? '' : 'hidden';
    if (!isOpen) renderOrdersHistory();
}

function renderOrdersHistory() {
    const orders = JSON.parse(localStorage.getItem('albaraka_orders_db') || '[]');
    const container = document.getElementById('orders-history-content');
    if (!container) return;

    if (orders.length === 0) {
        container.innerHTML = `<div style="text-align:center;padding:48px;color:var(--text-secondary)">
            <i class="fas fa-inbox" style="font-size:48px;opacity:.3;display:block;margin-bottom:12px"></i>
            <h4>Aucune commande pour l'instant</h4></div>`;
        return;
    }

    const badges = { 'En attente':'pending','Confirmée':'confirmed','En livraison':'shipping','Livrée':'delivered','Annulée':'cancelled','Annulée par client':'cancelled' };

    container.innerHTML = [...orders].reverse().map(order => `
        <div class="order-history-item">
            <div class="order-history-header">
                <div>
                    <div class="order-history-id">Commande #${order.id.toString().slice(-8)}</div>
                    <div class="order-history-date"><i class="fas fa-clock"></i> ${order.date}</div>
                </div>
                <span class="status-badge ${badges[order.status] || 'pending'}">${order.status}</span>
            </div>
            <div class="order-history-items">
                ${order.items.map(i => `
                    <span class="color-dot" style="background:${COULEUR_HEX[i.couleur]||'#999'};border:1px solid #ccc;display:inline-block;width:10px;height:10px;border-radius:50%;vertical-align:middle;margin-right:3px"></span>
                    ${i.name} — T.${i.size} × ${i.quantity}
                `).join(' &nbsp;|&nbsp; ')}
            </div>
            <div class="order-history-footer">
                <div class="order-history-total">${order.total.toLocaleString()} DA</div>
                <div class="order-history-actions">
                    ${order.status === 'En attente' ? `<button class="btn-cancel-order" style="font-size:12px;padding:7px 12px" onclick="cancelOrder(${order.id});toggleOrdersHistory()"><i class="fas fa-times"></i> Annuler</button>` : ''}
                    <a class="btn-whatsapp-track" style="font-size:12px;padding:7px 12px" href="https://wa.me/213772289731?text=${encodeURIComponent(`Bonjour, commande #${order.id.toString().slice(-8)}`)}" target="_blank">
                        <i class="fab fa-whatsapp"></i> Contacter
                    </a>
                </div>
            </div>
        </div>`).join('');
}

// ============================================================
//  ADMIN NOTIFICATION BADGE
// ============================================================
function checkAdminNotifications() {
    const orders = JSON.parse(localStorage.getItem('albaraka_orders_db') || '[]');
    const pending = orders.filter(o => o.status === 'En attente').length;
    const badge = document.getElementById('admin-notif');
    const count = document.getElementById('admin-count');
    if (!badge) return;
    if (pending > 0) {
        badge.classList.add('show');
        if (count) count.textContent = pending;
    } else {
        badge.classList.remove('show');
    }
}

// ============================================================
//  TOAST
// ============================================================
let toastTimer;
function showToast(message) {
    const toast = document.getElementById('toast');
    const msg = document.getElementById('toast-message');
    if (!toast || !msg) return;
    msg.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 3500);
}