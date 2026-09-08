// ============================================
// VARIABLES GLOBALES
// ============================================
let cart = [];
let activeCategory = 'hamburguesas';
let mesaActual = '1';
let modoEdicion = false;
let pedidoIdEdicion = null;

// Variables para sabores
let saborSeleccionado = [];
let currentProduct = null;

// ============================================
// CONFIGURACIÓN DE ALITAS (VALIDACIONES)
// ============================================
const saboresAlitas = {
    16: ['BBQ Clásica', 'BBQ Picante', 'BBQ Miel', 'Lemon Pepper'],
    17: ['BBQ Clásica', 'BBQ Picante', 'BBQ Miel', 'Buffalo Suave', 'Buffalo Medio', 'Buffalo Extremo'],
    18: ['BBQ Clásica', 'BBQ Picante', 'BBQ Miel', 'Buffalo Suave', 'Buffalo Medio', 'Buffalo Extremo', 'Mango Habanero'],
    19: ['BBQ Clásica', 'BBQ Picante', 'BBQ Miel', 'Buffalo Suave', 'Buffalo Medio', 'Lemon Pepper', 'Mango Habanero'],
    20: ['BBQ Clásica', 'BBQ Picante', 'BBQ Miel', 'Buffalo Suave', 'Buffalo Medio', 'Buffalo Extremo', 'Lemon Pepper', 'Mango Habanero', 'Korean BBQ']
};

// Configuración de sabores permitidos por producto
const saboresPermitidos = {
    16: { min: 1, max: 1, label: '1 sabor' },
    17: { min: 1, max: 3, label: '1 a 3 sabores' },
    18: { min: 1, max: 4, label: '1 a 4 sabores' },
    19: { min: 1, max: 4, label: '1 a 4 sabores' },
    20: { min: 1, max: 5, label: '1 a 5 sabores' }
};

// Iconos para cada sabor
const iconosSabores = {
    'BBQ': '🔥',
    'BBQ Clásica': '🔥',
    'BBQ Picante': '🌶️',
    'BBQ Miel': '🍯',
    'Buffalo Suave': '🐃',
    'Buffalo Medio': '🔥',
    'Buffalo Extremo': '🌶️',
    'Lemon Pepper': '🍋',
    'Mango Habanero': '🥭',
    'Korean BBQ': '🇰🇷'
};

// Piezas por producto
const piezasAlitas = {
    16: '8 piezas',
    17: '16 piezas',
    18: '24 piezas',
    19: '30 piezas',
    20: '40 piezas'
};

// ============================================
// OBTENER MESA DE LA URL
// ============================================
const urlParams = new URLSearchParams(window.location.search);
mesaActual = urlParams.get('mesa') || '1';
const editarParam = urlParams.get('editar');

// Actualizar información de mesa
if (document.getElementById('mesaBadge')) {
    document.getElementById('mesaBadge').textContent = '🔥 Mesa ' + mesaActual;
}
if (document.getElementById('mesaInfo')) {
    const mesaInfo = document.getElementById('mesaInfo');
    const mesaNumero = document.getElementById('mesaNumero');
    if (mesaNumero) mesaNumero.textContent = mesaActual;
}
if (document.getElementById('cartMesaTitle')) {
    document.getElementById('cartMesaTitle').textContent = mesaActual;
}

// ============================================
// CATEGORÍAS
// ============================================
const categories = [
    { key: 'hamburguesas', label: '🍔 Burgers' },
    { key: 'cortes', label: '🥩 Cortes' },
    { key: 'alitas', label: '🍗 Alitas' },
    { key: 'parrilla', label: '🔥 Parrilla' },
    { key: 'promociones', label: '⭐ Promos' },
    { key: 'extras', label: '➕ Extras' },
    { key: 'bebidas', label: '🥤 Bebidas' }
];

// ============================================
// DATOS DEL MENÚ
// ============================================
function getMenuData() {
    return [
        { id: 1, nombre: "TITO BURGER", precio: 5.00, categoria: "hamburguesas", emoji: "🍔", img: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=200", desc: "Carne, Queso cheddar, Cebolla caramelizada, Mayonesa Tito, Morrón asado, Mermelada de tocino + Papas Tito" },
        { id: 2, nombre: "HAWAI", precio: 3.75, categoria: "hamburguesas", emoji: "🍍", img: "https://images.unsplash.com/photo-1550547660-d9450f859349?w=200", desc: "Carne, Piña asada, Queso cheddar, Cebolla caramelizada, Mayonesa finas hierbas + Papas Tito" },
        { id: 3, nombre: "THE BIG BOSS", precio: 5.50, categoria: "hamburguesas", emoji: "👑", img: "https://images.unsplash.com/photo-1553979459-d2229ba7433b?w=200", desc: "Doble carne, Doble queso cheddar + Papas Tito" },
        { id: 4, nombre: "PARRILLERA", precio: 3.95, categoria: "hamburguesas", emoji: "🥓", img: "https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5?w=200", desc: "Carne, Chorizo paisa, Queso cheddar, Chimichurri + Papas Tito" },
        { id: 5, nombre: "HULK", precio: 7.00, categoria: "hamburguesas", emoji: "💪", img: "https://images.unsplash.com/photo-1586816001966-79b736744398?w=200", desc: "Triple carne, Chorizo paisa, Triple queso cheddar + Papas Tito" },
        { id: 6, nombre: "CLÁSICA", precio: 2.50, categoria: "hamburguesas", emoji: "🍔", img: "https://images.unsplash.com/photo-1561758033-7e924f619b47?w=200", desc: "Carne, Queso cheddar, Cebolla caramelizada, Mayonesa morrón" },
        { id: 7, nombre: "CLÁSICA + PAPAS", precio: 3.00, categoria: "hamburguesas", emoji: "🍟", img: "https://images.unsplash.com/photo-1571091718765-18b5b145add?w=200", desc: "Clásica + Papas Tito" },
        { id: 8, nombre: "PICAÑA", precio: 10.00, categoria: "cortes", emoji: "🥩", img: "https://images.unsplash.com/photo-1544025162-d76694265947?w=200", desc: "+ Chorizo, Ensalada, Chimichurri + Papas Tito" },
        { id: 9, nombre: "BIFE DE CHORIZO", precio: 10.00, categoria: "cortes", emoji: "🥩", img: "https://images.unsplash.com/photo-1600891964092-4316c288032e?w=200", desc: "+ Chorizo, Ensalada, Chimichurri + Papas Tito" },
        { id: 10, nombre: "RYBEYE", precio: 9.00, categoria: "cortes", emoji: "🥩", img: "https://images.unsplash.com/photo-1615937722923-67f6deaf2cc9?w=200", desc: "+ Chorizo, Ensalada, Chimichurri + Papas Tito" },
        { id: 11, nombre: "T-BONE", precio: 10.00, categoria: "cortes", emoji: "🦴", img: "https://images.unsplash.com/photo-1598103442097-8b74394b95c6?w=200", desc: "+ Chorizo, Ensalada, Chimichurri + Papas Tito" },
        { id: 12, nombre: "CORDERO", precio: 7.00, categoria: "cortes", emoji: "🐑", img: "https://images.unsplash.com/photo-1603360946369-dc9bb6258143?w=200", desc: "+ Chorizo, Ensalada, Chimichurri + Papas Tito" },
        { id: 13, nombre: "LOMITO DE RES", precio: 5.00, categoria: "cortes", emoji: "🥩", img: "https://images.unsplash.com/photo-1558030006-450675393462?w=200", desc: "Jugoso Filete + Chorizo, Ensalada + Papas Tito" },
        { id: 14, nombre: "POLLO A LA PARRILLA", precio: 4.50, categoria: "cortes", emoji: "🍗", img: "https://images.unsplash.com/photo-1598103442097-8b74394b95c6?w=200", desc: "Jugoso Filete + Chorizo, Ensalada + Papas Tito" },
        { id: 15, nombre: "CHULETA DE CERDO", precio: 5.00, categoria: "cortes", emoji: "🐷", img: "https://images.unsplash.com/photo-1432139555190-58524dae6a55?w=200", desc: "Jugoso Filete + Chorizo, Ensalada + Papas Tito" },
        { id: 16, nombre: "4 ALITAS", precio: 6.00, categoria: "alitas", emoji: "🍗", img: "https://images.unsplash.com/photo-1605710379250-f332254b96de?w=200", desc: "8 piezas · Elige 1 sabor" },
        { id: 17, nombre: "8 ALITAS", precio: 10.00, categoria: "alitas", emoji: "🍗", img: "https://images.unsplash.com/photo-1605710379250-f332254b96de?w=200", desc: "16 piezas · Elige 1-3 sabores" },
        { id: 18, nombre: "12 ALITAS", precio: 14.00, categoria: "alitas", emoji: "🍗", img: "https://images.unsplash.com/photo-1605710379250-f332254b96de?w=200", desc: "24 piezas · Elige 1-4 sabores" },
        { id: 19, nombre: "15 ALITAS", precio: 16.00, categoria: "alitas", emoji: "🍗", img: "https://images.unsplash.com/photo-1605710379250-f332254b96de?w=200", desc: "30 piezas · Elige 1-4 sabores" },
        { id: 20, nombre: "20 ALITAS", precio: 21.00, categoria: "alitas", emoji: "🍗", img: "https://images.unsplash.com/photo-1605710379250-f332254b96de?w=200", desc: "40 piezas · Elige 1-5 sabores" },
        { id: 21, nombre: "SUPER PICADITA", precio: 7.00, categoria: "parrilla", emoji: "🎯", img: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=200", desc: "Pollo, Lomo, Doble chorizo, Cuero, Chimichurri + Papas Tito" },
        { id: 22, nombre: "PARRILLADA TITO", precio: 9.00, categoria: "parrilla", emoji: "🔥", img: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=200", desc: "Pollo, Lomo, Chuleta, Triple Chorizo, Cuero, Ensalada, Chimichurri + Papas Tito" },
        { id: 23, nombre: "COSTILLAS BBQ", precio: 7.00, categoria: "parrilla", emoji: "🍖", img: "https://images.unsplash.com/photo-1544025162-d76694265947?w=200", desc: "Costilla especial bañada en salsa BBQ + Papas Tito" },
        { id: 24, nombre: "PAPA CON CHILLY", precio: 4.50, categoria: "parrilla", emoji: "🧀", img: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=200", desc: "Queso mozarella, Frijoles, Carne Molida + Papas Tito" },
        { id: 25, nombre: "CHORY PAPA", precio: 4.00, categoria: "parrilla", emoji: "🌭", img: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=200", desc: "Chorizo paisa, Chimichurri + Papas Tito" },
        { id: 26, nombre: "CHORIPÁN", precio: 3.50, categoria: "parrilla", emoji: "🌭", img: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=200", desc: "Chorizo paisa, Chimichurri, Mayonesa morrón + Papas Tito" },
        { id: 27, nombre: "KIT ESTRELLA", precio: 7.00, categoria: "promociones", emoji: "⭐", img: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=200", desc: "Tito Burguer + Limonada + Papas Tito extra" },
        { id: 28, nombre: "COMBO PAREJA", precio: 11.00, categoria: "promociones", emoji: "💑", img: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=200", desc: "2 Hamburguesas + 2 Limonadas + Papas Tito" },
        { id: 29, nombre: "COMBO COMPARTIR", precio: 14.00, categoria: "promociones", emoji: "🎉", img: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=200", desc: "Parrillada real + Jarra de limonada + Papas Tito" },
        { id: 30, nombre: "COMBO FAMILIAR", precio: 16.00, categoria: "promociones", emoji: "👨‍👩‍👧‍👦", img: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=200", desc: "3 Burguer + 3 Limonadas + Papas Tito" },
        { id: 31, nombre: "PAPAS TITO", precio: 1.50, categoria: "extras", emoji: "🍟", img: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=200", desc: "Papas fritas crujientes" },
        { id: 32, nombre: "CHORIZO NORMAL", precio: 1.00, categoria: "extras", emoji: "🌭", img: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=200", desc: "" },
        { id: 33, nombre: "CHORIZO PAISA", precio: 1.50, categoria: "extras", emoji: "🌭", img: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=200", desc: "" },
        { id: 34, nombre: "CARNE HAMBURGUESA", precio: 1.50, categoria: "extras", emoji: "🥩", img: "https://images.unsplash.com/photo-1544025162-d76694265947?w=200", desc: "" },
        { id: 35, nombre: "PIÑA", precio: 0.75, categoria: "extras", emoji: "🍍", img: "https://images.unsplash.com/photo-1550258987-190a2d41a8ba?w=200", desc: "" },
        { id: 36, nombre: "CUERO", precio: 2.00, categoria: "extras", emoji: "🥓", img: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=200", desc: "" },
        { id: 37, nombre: "ENSALADA", precio: 1.50, categoria: "extras", emoji: "🥗", img: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=200", desc: "" },
        { id: 38, nombre: "MAYONESA TITO", precio: 2.00, categoria: "extras", emoji: "🫙", img: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=200", desc: "" },
        { id: 39, nombre: "LIMONADA", precio: 2.50, categoria: "bebidas", emoji: "🍋", img: "https://images.unsplash.com/photo-1621263764928-df1444c5e859?w=200", desc: "Natural" },
        { id: 40, nombre: "JARRA LIMONADA", precio: 5.00, categoria: "bebidas", emoji: "🍋", img: "https://images.unsplash.com/photo-1621263764928-df1444c5e859?w=200", desc: "Comparte con tus amigos" },
        { id: 41, nombre: "COCA-COLA", precio: 1.50, categoria: "bebidas", emoji: "🥤", img: "https://images.unsplash.com/photo-1554866585-cd94860890b7?w=200", desc: "" },
        { id: 42, nombre: "AGUA", precio: 1.00, categoria: "bebidas", emoji: "💧", img: "https://images.unsplash.com/photo-1616118132534-381148898bb4?w=200", desc: "" }
    ];
}

// ============================================
// FUNCIONES DE UTILIDAD
// ============================================
function calculateTotal() { 
    return cart.reduce((s, i) => s + i.precio * i.cantidad, 0); 
}

function updateCartCount() { 
    const el = document.getElementById('cartCount'); 
    if (el) el.textContent = cart.reduce((s, i) => s + i.cantidad, 0); 
}

// ============================================
// TOAST NOTIFICATIONS
// ============================================
function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    container.appendChild(toast);
    
    setTimeout(() => {
        if (toast.parentNode) toast.remove();
    }, 3000);
}

// ============================================
// CATEGORÍAS Y PRODUCTOS
// ============================================
function changeCategory(cat, el) {
    activeCategory = cat;
    document.querySelectorAll('.cat-item').forEach(c => c.classList.remove('active'));
    if (el) el.classList.add('active');
    renderProducts();
}

function renderProducts() {
    const products = getMenuData().filter(p => p.categoria === activeCategory);
    const grid = document.getElementById('productsGrid');
    if (!grid) return;
    
    if (products.length === 0) {
        grid.innerHTML = '<p style="text-align:center;color:var(--text-muted);padding:40px 0;">No hay productos en esta categoría</p>';
        return;
    }
    
    grid.innerHTML = products.map(p => `
        <div class="product-card-premium" onclick="addToCart(${p.id})">
            <img src="${p.img}" alt="${p.nombre}" loading="lazy">
            <div class="product-info">
                <div class="product-name">${p.emoji} ${p.nombre}</div>
                ${p.desc ? `<div class="product-desc">${p.desc}</div>` : ''}
            </div>
            <div class="product-price">$${p.precio.toFixed(2)}</div>
            <button class="btn-add">+</button>
        </div>
    `).join('');
}

// ============================================
// AGREGAR AL CARRITO
// ============================================
function addToCart(id) {
    const p = getMenuData().find(x => x.id === id);
    if (!p) return;
    
    // Si es alita, abrir modal de sabores
    if (p.categoria === 'alitas' && saboresAlitas[id]) {
        currentProduct = p;
        openSaborModal();
        return;
    }
    
    // Producto normal (sin sabores)
    agregarAlCarrito(p, null);
}

function agregarAlCarrito(p, saboresStr) {
    const nombreConSabor = saboresStr ? p.nombre + ' (' + saboresStr + ')' : p.nombre;
    const exist = cart.find(i => i.id === p.id && i.sabor === saboresStr);
    
    if (exist) { 
        exist.cantidad++; 
    } else { 
        cart.push({ 
            id: p.id, 
            nombre: nombreConSabor, 
            precio: p.precio, 
            emoji: p.emoji, 
            cantidad: 1, 
            sabor: saboresStr 
        }); 
    }
    
    updateCartFloat(); 
    updateCartCount();
    showToast(`✅ ${p.nombre} agregado al carrito`, 'success');
    if (navigator.vibrate) navigator.vibrate(10);
}

// ============================================
// MODAL DE SABORES (CON VALIDACIONES)
// ============================================
function openSaborModal() {
    if (!currentProduct) return;
    
    const permisos = saboresPermitidos[currentProduct.id] || { min: 1, max: 1 };
    const sabores = saboresAlitas[currentProduct.id] || [];
    const piezas = piezasAlitas[currentProduct.id] || '';
    
    // Resetear selección
    saborSeleccionado = [];
    
    // Actualizar información del producto
    const info = document.getElementById('saboresInfo');
    if (info) {
        info.innerHTML = `
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
                <span style="font-weight:700;font-size:1.1rem;color:var(--text-primary);">
                    ${currentProduct.emoji} ${currentProduct.nombre}
                </span>
                <span style="background:rgba(230,126,34,0.12);padding:4px 14px;border-radius:20px;font-size:0.75rem;color:#f39c12;font-weight:600;">
                    ${piezas}
                </span>
            </div>
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;font-size:0.75rem;">
                <span style="color:var(--text-muted);">
                    ✅ Selecciona <strong style="color:#f39c12;">${permisos.label}</strong>
                </span>
                <span style="color:var(--text-muted);" id="saborCounter">
                    📋 <strong style="color:#f39c12;" id="saborCount">0</strong> de <strong style="color:#f39c12;">${permisos.max}</strong> seleccionados
                </span>
            </div>
        `;
    }
    
    // Generar grid de sabores
    const grid = document.getElementById('saboresGrid');
    if (grid) {
        grid.innerHTML = sabores.map(sabor => {
            const icono = iconosSabores[sabor] || '🍗';
            return `
                <div class="sabor-card" data-sabor="${sabor}" data-id="${sabor}" onclick="toggleSabor(this)">
                    <span class="sabor-emoji">${icono}</span>
                    <span class="sabor-nombre">${sabor}</span>
                    <span class="sabor-check">✓</span>
                </div>
            `;
        }).join('');
    }
    
    // Resetear lista de seleccionados
    const list = document.getElementById('selectedSaboresList');
    if (list) {
        list.innerHTML = '<span style="color:var(--text-muted);font-size:0.75rem;">Ningún sabor seleccionado</span>';
    }
    
    // Mostrar modal
    document.getElementById('modalSabores').style.display = 'flex';
    document.body.style.overflow = 'hidden';
}

function toggleSabor(element) {
    if (!currentProduct) return;
    
    const sabor = element.dataset.sabor;
    const permisos = saboresPermitidos[currentProduct.id] || { min: 1, max: 1 };
    
    if (element.classList.contains('selected')) {
        // Deseleccionar
        element.classList.remove('selected');
        saborSeleccionado = saborSeleccionado.filter(s => s.nombre !== sabor);
    } else {
        // Validar límite máximo
        if (saborSeleccionado.length >= permisos.max) {
            showToast(`⚠️ Máximo ${permisos.max} sabores permitidos`, 'error');
            element.style.animation = 'shake 0.4s ease';
            setTimeout(() => { element.style.animation = ''; }, 400);
            return;
        }
        element.classList.add('selected');
        saborSeleccionado.push({ nombre: sabor });
    }
    
    updateSelectedList();
}

function updateSelectedList() {
    const container = document.getElementById('selectedSaboresList');
    if (!container) return;
    
    const count = saborSeleccionado.length;
    const permisos = currentProduct ? saboresPermitidos[currentProduct.id] : { min: 1, max: 1 };
    
    // Actualizar contador
    const counter = document.getElementById('saborCount');
    if (counter) counter.textContent = count;
    
    if (count === 0) {
        container.innerHTML = '<span style="color:var(--text-muted);font-size:0.75rem;">Ningún sabor seleccionado</span>';
        return;
    }
    
    container.innerHTML = saborSeleccionado.map((sabor, idx) => `
        <span class="sabor-tag">
            ${sabor.nombre}
            <span class="remove-sabor" onclick="removeSabor(${idx})">×</span>
        </span>
    `).join('');
}

function removeSabor(index) {
    const sabor = saborSeleccionado[index];
    if (!sabor) return;
    
    saborSeleccionado.splice(index, 1);
    
    // Deseleccionar visualmente
    document.querySelectorAll('.sabor-card').forEach(card => {
        if (card.dataset.sabor === sabor.nombre) {
            card.classList.remove('selected');
        }
    });
    
    updateSelectedList();
}

function closeSaborModal() {
    document.getElementById('modalSabores').style.display = 'none';
    document.body.style.overflow = '';
    currentProduct = null;
    saborSeleccionado = [];
}

function confirmarSabores() {
    if (!currentProduct) return;
    
    const permisos = saboresPermitidos[currentProduct.id] || { min: 1, max: 1 };
    
    // === VALIDACIONES ===
    if (saborSeleccionado.length === 0) {
        showToast(`⚠️ Selecciona al menos ${permisos.min} sabor${permisos.min > 1 ? 'es' : ''}`, 'error');
        document.getElementById('saboresGrid').style.animation = 'shake 0.4s ease';
        setTimeout(() => { document.getElementById('saboresGrid').style.animation = ''; }, 400);
        return;
    }
    
    if (saborSeleccionado.length < permisos.min) {
        showToast(`⚠️ Selecciona al menos ${permisos.min} sabor${permisos.min > 1 ? 'es' : ''}`, 'error');
        return;
    }
    
    if (saborSeleccionado.length > permisos.max) {
        showToast(`⚠️ Máximo ${permisos.max} sabores permitidos`, 'error');
        return;
    }
    
    // Todo válido - agregar al carrito
    const saboresStr = saborSeleccionado.map(s => s.nombre).join(', ');
    agregarAlCarrito(currentProduct, saboresStr);
    closeSaborModal();
}

// ============================================
// CARRITO FLOTANTE
// ============================================
function updateCartFloat() {
    const count = cart.reduce((s, i) => s + i.cantidad, 0);
    const total = calculateTotal();
    const floatEl = document.getElementById('cartFloat');
    if (!floatEl) return;
    
    if (count > 0) { 
        floatEl.classList.add('active');
        floatEl.style.display = 'flex';
        document.getElementById('cartFloatCount').textContent = count; 
        document.getElementById('cartFloatTotal').textContent = '$' + total.toFixed(2); 
    } else { 
        floatEl.classList.remove('active');
        floatEl.style.display = 'none'; 
    }
}

// ============================================
// IR AL CARRITO
// ============================================
function goToCart() { 
    const floatEl = document.getElementById('cartFloat');
    if (floatEl) {
        floatEl.style.display = 'none';
        floatEl.classList.remove('active');
    }
    
    renderCartItems(); 
    document.getElementById('modalCart').style.display = 'flex'; 
    document.body.style.overflow = 'hidden';
}

// ============================================
// CERRAR CARRITO
// ============================================
function closeCart() { 
    document.getElementById('modalCart').style.display = 'none'; 
    document.body.style.overflow = '';
    
    const count = cart.reduce((s, i) => s + i.cantidad, 0);
    if (count > 0) {
        const floatEl = document.getElementById('cartFloat');
        if (floatEl) {
            floatEl.style.display = 'flex';
            floatEl.classList.add('active');
        }
    }
}

// ============================================
// RENDER CARRITO MODAL
// ============================================
function renderCartItems() {
    const total = calculateTotal();
    document.getElementById('cartTotal').textContent = '$' + total.toFixed(2);
    const itemsEl = document.getElementById('cartItems');
    if (!itemsEl) return;
    
    if (cart.length === 0) { 
        itemsEl.innerHTML = '<p style="text-align:center;color:var(--text-muted);padding:20px 0;">🛒 El carrito está vacío</p>'; 
        return; 
    }
    
    itemsEl.innerHTML = cart.map((i, idx) => `
        <div class="cart-item-premium">
            <div>
                <strong>${i.emoji} ${i.nombre}</strong>
                ${i.sabor ? '<br><small style="color:#f39c12;">🍗 ' + i.sabor + '</small>' : ''}
                <br><small style="color:var(--text-muted);">$${i.precio.toFixed(2)} c/u</small>
            </div>
            <div style="display:flex;align-items:center;gap:8px;">
                <button class="btn-qty" onclick="cambiarCantidad(${idx}, -1)">−</button>
                <span>${i.cantidad}</span>
                <button class="btn-qty" onclick="cambiarCantidad(${idx}, 1)">+</button>
            </div>
        </div>
    `).join('');
}

// ============================================
// CAMBIAR CANTIDAD
// ============================================
function cambiarCantidad(idx, delta) {
    const item = cart[idx];
    const nuevaCantidad = item.cantidad + delta;
    
    if (nuevaCantidad <= 0) {
        cart.splice(idx, 1);
    } else {
        item.cantidad = nuevaCantidad;
    }
    
    renderCartItems();
    updateCartFloat();
    updateCartCount();
    
    if (cart.length === 0) {
        const floatEl = document.getElementById('cartFloat');
        if (floatEl) {
            floatEl.style.display = 'none';
            floatEl.classList.remove('active');
        }
    }
}

// ============================================
// CONFIRMAR PEDIDO
// ============================================
async function confirmOrder() {
    if (cart.length === 0) { 
        showToast('⚠️ Agrega productos al carrito', 'error');
        return; 
    }
    
    const total = calculateTotal();
    const pedido = { 
        cliente: { nombre: 'Mesero', mesa: mesaActual, tipoPedido: 'mesa' }, 
        items: cart.map(i => ({ 
            id: i.id, 
            nombre: i.nombre, 
            precio: i.precio, 
            emoji: i.emoji, 
            cantidad: i.cantidad, 
            sabor: i.sabor || '' 
        })), 
        total 
    };

    if (modoEdicion && pedidoIdEdicion) {
        try {
            const response = await fetch('/api/pedidos/' + pedidoIdEdicion, { 
                method: 'PATCH', 
                headers: { 'Content-Type': 'application/json' }, 
                body: JSON.stringify({ items: pedido.items, total: pedido.total }) 
            });
            if (!response.ok) throw new Error('Error al actualizar');
        } catch(e) {
            console.error('Error actualizando pedido:', e);
        }

        const pedidosLocal = JSON.parse(localStorage.getItem('marketpos_pedidos_online') || '[]');
        const idx = pedidosLocal.findIndex(p => p.id == pedidoIdEdicion);
        if (idx !== -1) { 
            pedidosLocal[idx].items = pedido.items; 
            pedidosLocal[idx].total = pedido.total; 
            localStorage.setItem('marketpos_pedidos_online', JSON.stringify(pedidosLocal)); 
        }

        const mesasLocal = JSON.parse(localStorage.getItem('marketpos_mesas') || '[]');
        const mesa = mesasLocal.find(m => m.numero === parseInt(mesaActual));
        if (mesa) { 
            mesa.orden = pedido.items; 
            localStorage.setItem('marketpos_mesas', JSON.stringify(mesasLocal)); 
        }

        showToast('✅ Pedido actualizado correctamente', 'success');
    } else {
        try {
            const response = await fetch('/api/pedidos', { 
                method: 'POST', 
                headers: { 'Content-Type': 'application/json' }, 
                body: JSON.stringify(pedido) 
            });
            const nuevoPedido = await response.json();
            pedido.id = nuevoPedido.id || Date.now().toString();
        } catch(e) {
            pedido.id = Date.now().toString();
        }

        pedido.fecha = new Date().toISOString(); 
        pedido.estado = 'nuevo';
        
        const pedidosLocal = JSON.parse(localStorage.getItem('marketpos_pedidos_online') || '[]');
        pedidosLocal.unshift(pedido); 
        localStorage.setItem('marketpos_pedidos_online', JSON.stringify(pedidosLocal));
        
        const mesasLocal = JSON.parse(localStorage.getItem('marketpos_mesas') || '[]');
        const mesa = mesasLocal.find(m => m.numero === parseInt(mesaActual));
        if (mesa) { 
            mesa.estado = 'ocupada'; 
            mesa.orden = pedido.items; 
            localStorage.setItem('marketpos_mesas', JSON.stringify(mesasLocal)); 
        }
        
        showToast('✅ Pedido enviado a cocina', 'success');
    }
    
    cart = []; 
    updateCartCount(); 
    updateCartFloat(); 
    closeCart();
    window.location.href = 'mesero.html';
}

// ============================================
// CARGA DE PEDIDO EXISTENTE
// ============================================
if (editarParam === '1') {
    modoEdicion = true;
    
    fetch('/api/mesas').then(r => r.json()).then(mesas => {
        const mesa = mesas.find(m => m.numero === parseInt(mesaActual));
        if (mesa?.orden?.length > 0) { 
            cart = mesa.orden.map(i => ({ ...i, cantidad: i.cantidad || 1 })); 
            updateCartFloat(); 
            updateCartCount(); 
        }
    }).catch(() => {
        const mesasLocal = JSON.parse(localStorage.getItem('marketpos_mesas') || '[]');
        const mesa = mesasLocal.find(m => m.numero === parseInt(mesaActual));
        if (mesa?.orden?.length > 0) { 
            cart = mesa.orden.map(i => ({ ...i, cantidad: i.cantidad || 1 })); 
            updateCartFloat(); 
            updateCartCount(); 
        }
    });

    fetch('/api/pedidos').then(r => r.json()).then(pedidosAPI => {
        const pedidoOriginal = pedidosAPI.find(p => 
            p.cliente?.mesa == mesaActual && 
            p.estado !== 'entregado'
        );
        if (pedidoOriginal) {
            pedidoIdEdicion = pedidoOriginal.id;
        }
    }).catch(() => {
        const pedidosLocal = JSON.parse(localStorage.getItem('marketpos_pedidos_online') || '[]');
        const pedidoOriginal = pedidosLocal.find(p => 
            p.cliente?.mesa == mesaActual && 
            p.estado !== 'entregado'
        );
        if (pedidoOriginal) pedidoIdEdicion = pedidoOriginal.id;
    });
}

// ============================================
// INICIALIZACIÓN
// ============================================
document.addEventListener('DOMContentLoaded', () => {
    // Renderizar categorías
    const categoriesContainer = document.getElementById('categoriesContainer');
    if (categoriesContainer) {
        categoriesContainer.innerHTML = categories.map(c => `
            <button class="cat-item ${c.key === activeCategory ? 'active' : ''}" onclick="changeCategory('${c.key}', this)">${c.label}</button>
        `).join('');
    }
    
    // Eventos del modal de sabores - Cerrar al hacer clic fuera
    const modal = document.getElementById('modalSabores');
    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeSaborModal();
            }
        });
    }
    
    // Inicializar
    renderProducts();
    updateCartFloat();
    updateCartCount();
});

// ============================================
// ANIMACIÓN SHAKE PARA VALIDACIONES
// ============================================
const styleShake = document.createElement('style');
styleShake.textContent = `
    @keyframes shake {
        0%, 100% { transform: translateX(0); }
        20% { transform: translateX(-8px); }
        40% { transform: translateX(8px); }
        60% { transform: translateX(-5px); }
        80% { transform: translateX(5px); }
    }
`;
document.head.appendChild(styleShake);