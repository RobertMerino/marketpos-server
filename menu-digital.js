let cart = [];
let activeCategory = 'hamburguesas';
let mesaActual = '1';
let modoEdicion = false;
let selectedType = 'mesa';

// Variables globales para sabores
let saborSeleccionado = [];
let currentProduct = null;
let maxSaboresPermitidos = 0;
let minSaboresPermitidos = 1;

// ============================================ //
// SABORES DE ALITAS - CONFIGURACIÓN COMPLETA   //
// ============================================ //

const saboresAlitasDigital = {
    16: ['BBQ Clásica', 'BBQ Picante', 'BBQ Miel', 'Lemon Pepper'],
    17: ['BBQ Clásica', 'BBQ Picante', 'BBQ Miel', 'Buffalo Suave', 'Buffalo Medio', 'Buffalo Extremo'],
    18: ['BBQ Clásica', 'BBQ Picante', 'BBQ Miel', 'Buffalo Suave', 'Buffalo Medio', 'Buffalo Extremo', 'Mango Habanero'],
    19: ['BBQ Clásica', 'BBQ Picante', 'BBQ Miel', 'Buffalo Suave', 'Buffalo Medio', 'Lemon Pepper', 'Mango Habanero'],
    20: ['BBQ Clásica', 'BBQ Picante', 'BBQ Miel', 'Buffalo Suave', 'Buffalo Medio', 'Buffalo Extremo', 'Lemon Pepper', 'Mango Habanero', 'Korean BBQ']
};

const iconosSaboresDigital = {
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

const descripcionesSabores = {
    'BBQ': 'Clásica barbacoa ahumada',
    'BBQ Clásica': 'Clásica barbacoa ahumada',
    'BBQ Picante': 'Barbacoa con toque picante',
    'BBQ Miel': 'Dulce y ahumado',
    'Buffalo Suave': 'Picante suave',
    'Buffalo Medio': 'Picante medio',
    'Buffalo Extremo': 'Muy picante',
    'Lemon Pepper': 'Cítrico y especiado',
    'Mango Habanero': 'Dulce con picante',
    'Korean BBQ': 'Estilo coreano'
};

const urlParams = new URLSearchParams(window.location.search);
mesaActual = urlParams.get('mesa') || '1';

const categories = [
    { key: 'hamburguesas', label: '🍔 Burgers' },
    { key: 'cortes', label: '🥩 Cortes' },
    { key: 'alitas', label: '🍗 Alitas' },
    { key: 'parrilla', label: '🔥 Parrilla' },
    { key: 'promociones', label: '⭐ Promos' },
    { key: 'extras', label: '➕ Extras' },
    { key: 'bebidas', label: '🥤 Bebidas' }
];

function getMenuData() {
    return [
        // HAMBURGUESAS
        { id: 1, nombre: "TITO BURGER", precio: 5.00, categoria: "hamburguesas", emoji: "🍔", img: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=200", desc: "Carne, Queso cheddar, Cebolla caramelizada, Mayonesa Tito, Morrón asado, Mermelada de tocino + Papas Tito" },
        { id: 2, nombre: "HAWAI", precio: 3.75, categoria: "hamburguesas", emoji: "🍍", img: "https://images.unsplash.com/photo-1550547660-d9450f859349?w=200", desc: "Carne, Piña asada, Queso cheddar, Cebolla caramelizada, Mayonesa finas hierbas + Papas Tito" },
        { id: 3, nombre: "THE BIG BOSS", precio: 5.50, categoria: "hamburguesas", emoji: "👑", img: "https://images.unsplash.com/photo-1553979459-d2229ba7433b?w=200", desc: "Doble carne, Doble queso cheddar + Papas Tito" },
        { id: 4, nombre: "PARRILLERA", precio: 3.95, categoria: "hamburguesas", emoji: "🥓", img: "https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5?w=200", desc: "Carne, Chorizo paisa, Queso cheddar, Chimichurri + Papas Tito" },
        { id: 5, nombre: "HULK", precio: 7.00, categoria: "hamburguesas", emoji: "💪", img: "https://images.unsplash.com/photo-1586816001966-79b736744398?w=200", desc: "Triple carne, Chorizo paisa, Triple queso cheddar + Papas Tito" },
        { id: 6, nombre: "CLÁSICA", precio: 2.50, categoria: "hamburguesas", emoji: "🍔", img: "https://images.unsplash.com/photo-1561758033-7e924f619b47?w=200", desc: "Carne, Queso cheddar, Cebolla caramelizada, Mayonesa morrón" },
        { id: 7, nombre: "CLÁSICA + PAPAS", precio: 3.00, categoria: "hamburguesas", emoji: "🍟", img: "https://images.unsplash.com/photo-1571091718765-18b5b145add?w=200", desc: "Clásica + Papas Tito" },

        // CORTES
        { id: 8, nombre: "PICAÑA", precio: 10.00, categoria: "cortes", emoji: "🥩", img: "https://images.unsplash.com/photo-1544025162-d76694265947?w=200", desc: "+ Chorizo, Ensalada, Chimichurri + Papas Tito" },
        { id: 9, nombre: "BIFE DE CHORIZO", precio: 10.00, categoria: "cortes", emoji: "🥩", img: "https://images.unsplash.com/photo-1600891964092-4316c288032e?w=200", desc: "+ Chorizo, Ensalada, Chimichurri + Papas Tito" },
        { id: 10, nombre: "RYBEYE", precio: 9.00, categoria: "cortes", emoji: "🥩", img: "https://images.unsplash.com/photo-1615937722923-67f6deaf2cc9?w=200", desc: "+ Chorizo, Ensalada, Chimichurri + Papas Tito" },
        { id: 11, nombre: "T-BONE", precio: 10.00, categoria: "cortes", emoji: "🦴", img: "https://images.unsplash.com/photo-1598103442097-8b74394b95c6?w=200", desc: "+ Chorizo, Ensalada, Chimichurri + Papas Tito" },
        { id: 12, nombre: "CORDERO", precio: 7.00, categoria: "cortes", emoji: "🐑", img: "https://images.unsplash.com/photo-1603360946369-dc9bb6258143?w=200", desc: "+ Chorizo, Ensalada, Chimichurri + Papas Tito" },
        { id: 13, nombre: "LOMITO DE RES", precio: 5.00, categoria: "cortes", emoji: "🥩", img: "https://images.unsplash.com/photo-1558030006-450675393462?w=200", desc: "Jugoso Filete + Chorizo, Ensalada + Papas Tito" },
        { id: 14, nombre: "POLLO A LA PARRILLA", precio: 4.50, categoria: "cortes", emoji: "🍗", img: "https://images.unsplash.com/photo-1598103442097-8b74394b95c6?w=200", desc: "Jugoso Filete + Chorizo, Ensalada + Papas Tito" },
        { id: 15, nombre: "CHULETA DE CERDO", precio: 5.00, categoria: "cortes", emoji: "🐷", img: "https://images.unsplash.com/photo-1432139555190-58524dae6a55?w=200", desc: "Jugoso Filete + Chorizo, Ensalada + Papas Tito" },

        // ALITAS CON CONFIGURACIÓN DE SABORES
        { 
            id: 16, 
            nombre: "4 ALITAS", 
            precio: 6.00, 
            categoria: "alitas", 
            emoji: "🍗", 
            img: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSFaNb8rC9kBlu4ffn5DiP2vsvxhf8KCwcCkk2kcPUoRvadVgJZE-3jAa_C&s=10", 
            desc: "8 piezas · Elige 1 sabor",
            piezas: 8,
            saboresMin: 1,
            saboresMax: 1
        },
        { 
            id: 17, 
            nombre: "8 ALITAS", 
            precio: 10.00, 
            categoria: "alitas", 
            emoji: "🍗", 
            img: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSFaNb8rC9kBlu4ffn5DiP2vsvxhf8KCwcCkk2kcPUoRvadVgJZE-3jAa_C&s=10", 
            desc: "16 piezas · Elige 1-3 sabores",
            piezas: 16,
            saboresMin: 1,
            saboresMax: 3
        },
        { 
            id: 18, 
            nombre: "12 ALITAS", 
            precio: 14.00, 
            categoria: "alitas", 
            emoji: "🍗", 
            img: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSFaNb8rC9kBlu4ffn5DiP2vsvxhf8KCwcCkk2kcPUoRvadVgJZE-3jAa_C&s=10", 
            desc: "24 piezas · Elige 1-4 sabores",
            piezas: 24,
            saboresMin: 1,
            saboresMax: 4
        },
        { 
            id: 19, 
            nombre: "15 ALITAS", 
            precio: 16.00, 
            categoria: "alitas", 
            emoji: "🍗", 
            img: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSFaNb8rC9kBlu4ffn5DiP2vsvxhf8KCwcCkk2kcPUoRvadVgJZE-3jAa_C&s=10", 
            desc: "30 piezas · Elige 1-4 sabores",
            piezas: 30,
            saboresMin: 1,
            saboresMax: 4
        },
        { 
            id: 20, 
            nombre: "20 ALITAS", 
            precio: 21.00, 
            categoria: "alitas", 
            emoji: "🍗", 
            img: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSFaNb8rC9kBlu4ffn5DiP2vsvxhf8KCwcCkk2kcPUoRvadVgJZE-3jAa_C&s=10", 
            desc: "40 piezas · Elige 1-5 sabores",
            piezas: 40,
            saboresMin: 1,
            saboresMax: 5
        },

        // PARRILLA
        { id: 21, nombre: "SUPER PICADITA", precio: 7.00, categoria: "parrilla", emoji: "🎯", img: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=200", desc: "Pollo, Lomo, Doble chorizo, Cuero, Chimichurri + Papas Tito" },
        { id: 22, nombre: "PARRILLADA TITO", precio: 9.00, categoria: "parrilla", emoji: "🔥", img: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=200", desc: "Pollo, Lomo, Chuleta, Triple Chorizo, Cuero, Ensalada, Chimichurri + Papas Tito" },
        { id: 23, nombre: "COSTILLAS BBQ", precio: 7.00, categoria: "parrilla", emoji: "🍖", img: "https://images.unsplash.com/photo-1544025162-d76694265947?w=200", desc: "Costilla especial bañada en salsa BBQ + Papas Tito" },
        { id: 24, nombre: "PAPA CON CHILLY", precio: 4.50, categoria: "parrilla", emoji: "🧀", img: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=200", desc: "Queso mozarella, Frijoles, Carne Molida + Papas Tito" },
        { id: 25, nombre: "CHORY PAPA", precio: 4.00, categoria: "parrilla", emoji: "🌭", img: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=200", desc: "Chorizo paisa, Chimichurri + Papas Tito" },
        { id: 26, nombre: "CHORIPÁN", precio: 3.50, categoria: "parrilla", emoji: "🌭", img: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=200", desc: "Chorizo paisa, Chimichurri, Mayonesa morrón + Papas Tito" },

        // PROMOCIONES
        { id: 27, nombre: "KIT ESTRELLA", precio: 7.00, categoria: "promociones", emoji: "⭐", img: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=200", desc: "Tito Burguer + Limonada + Papas Tito extra" },
        { id: 28, nombre: "COMBO PAREJA", precio: 11.00, categoria: "promociones", emoji: "💑", img: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=200", desc: "2 Hamburguesas + 2 Limonadas + Papas Tito" },
        { id: 29, nombre: "COMBO COMPARTIR", precio: 14.00, categoria: "promociones", emoji: "🎉", img: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=200", desc: "Parrillada real + Jarra de limonada + Papas Tito" },
        { id: 30, nombre: "COMBO FAMILIAR", precio: 16.00, categoria: "promociones", emoji: "👨‍👩‍👧‍👦", img: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=200", desc: "3 Burguer + 3 Limonadas + Papas Tito" },

        // EXTRAS
        { id: 31, nombre: "PAPAS TITO", precio: 1.50, categoria: "extras", emoji: "🍟", img: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=200", desc: "Papas fritas crujientes" },
        { id: 32, nombre: "CHORIZO NORMAL", precio: 1.00, categoria: "extras", emoji: "🌭", img: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=200", desc: "" },
        { id: 33, nombre: "CHORIZO PAISA", precio: 1.50, categoria: "extras", emoji: "🌭", img: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=200", desc: "" },
        { id: 34, nombre: "CARNE HAMBURGUESA", precio: 1.50, categoria: "extras", emoji: "🥩", img: "https://images.unsplash.com/photo-1544025162-d76694265947?w=200", desc: "" },
        { id: 35, nombre: "PIÑA", precio: 0.75, categoria: "extras", emoji: "🍍", img: "https://images.unsplash.com/photo-1550258987-190a2d41a8ba?w=200", desc: "" },
        { id: 36, nombre: "CUERO", precio: 2.00, categoria: "extras", emoji: "🥓", img: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=200", desc: "" },
        { id: 37, nombre: "ENSALADA", precio: 1.50, categoria: "extras", emoji: "🥗", img: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=200", desc: "" },
        { id: 38, nombre: "MAYONESA TITO", precio: 2.00, categoria: "extras", emoji: "🫙", img: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=200", desc: "" },

        // BEBIDAS
        { id: 39, nombre: "JARRA LIMONADA", precio: 2.50, categoria: "bebidas", emoji: "🍋", img: "https://images.unsplash.com/photo-1621263764928-df1444c5e859?w=200", desc: "Natural" },
        { id: 40, nombre: "JARRA LIMONADA FRESH", precio: 5.00, categoria: "bebidas", emoji: "🍋", img: "https://images.unsplash.com/photo-1621263764928-df1444c5e859?w=200", desc: "" },
        { id: 41, nombre: "JARRA LIMONADA ROSADA", precio: 5.00, categoria: "bebidas", emoji: "🍋", img: "https://images.unsplash.com/photo-1621263764928-df1444c5e859?w=200", desc: "" },
        { id: 42, nombre: "JARRA LIMONADA FRUTOS ROJOS", precio: 5.00, categoria: "bebidas", emoji: "🍋", img: "https://images.unsplash.com/photo-1621263764928-df1444c5e859?w=200", desc: "" },
        { id: 43, nombre: "COCA-COLA", precio: 1.50, categoria: "bebidas", emoji: "🥤", img: "https://images.unsplash.com/photo-1554866585-cd94860890b7?w=200", desc: "" },
        { id: 44, nombre: "AGUA", precio: 1.00, categoria: "bebidas", emoji: "💧", img: "https://images.unsplash.com/photo-1616118132534-381148898bb4?w=200", desc: "" }
    ];
}

function calculateTotal() { return cart.reduce((s, i) => s + i.precio * i.cantidad, 0); }
function updateCartCount() { const el = document.getElementById('cartCount'); if (el) el.textContent = cart.reduce((s, i) => s + i.cantidad, 0); }

function selectType(tipo, el) {
    selectedType = tipo;
    document.querySelectorAll('.type-option').forEach(o => o.classList.remove('active'));
    el.classList.add('active');
    document.getElementById('typeMesa').style.display = tipo === 'mesa' ? 'block' : 'none';
    document.getElementById('typeNombre').style.display = tipo !== 'mesa' ? 'block' : 'none';
    document.getElementById('typeTelefono').style.display = tipo !== 'mesa' ? 'block' : 'none';
    document.getElementById('typeDireccion').style.display = tipo === 'delivery' ? 'block' : 'none';
}

function changeCategory(cat, el) {
    activeCategory = cat;
    document.querySelectorAll('.cat-btn, .cat-pill, .cat-item').forEach(c => c.classList.remove('active'));
    if (el) el.classList.add('active');
    renderProducts();
}

function renderProducts() {
    const products = getMenuData().filter(p => p.categoria === activeCategory);
    const grid = document.getElementById('productsGrid');
    if (!grid) return;
    
    grid.innerHTML = products.map(p => {
        let infoSabores = '';
        if (p.categoria === 'alitas') {
            infoSabores = `<div class="product-desc" style="color:var(--fire-light);font-size:0.6rem;margin-top:2px;">
                🍗 ${p.piezas} piezas · ${p.saboresMin}-${p.saboresMax} sabores
            </div>`;
        }
        
        return `
            <div class="product-item" onclick="addToCart(${p.id})">
                <img src="${p.img}" alt="${p.nombre}" loading="lazy" style="width:60px;height:60px;border-radius:8px;object-fit:cover;margin-right:10px;">
                <div class="product-info">
                    <div class="product-name">${p.emoji} ${p.nombre}</div>
                    ${p.desc ? `<div class="product-desc">${p.desc}</div>` : ''}
                    ${infoSabores}
                </div>
                <div class="product-price">$${p.precio.toFixed(2)}</div>
                <button class="btn-add">+</button>
            </div>
        `;
    }).join('');
}

// ==================== AGREGAR AL CARRITO CON VALIDACIÓN ====================
function addToCart(id) {
    const p = getMenuData().find(x => x.id === id);
    if (!p) return;
    
    if (p.categoria === 'alitas' && saboresAlitasDigital[id]) {
        currentProduct = p;
        maxSaboresPermitidos = p.saboresMax || 5;
        minSaboresPermitidos = p.saboresMin || 1;
        saborSeleccionado = [];
        openSaborModal();
        return;
    }
    
    agregarAlCarrito(p, null);
}

function agregarAlCarrito(p, saboresStr) {
    let sabor = saboresStr;
    const nombreConSabor = sabor ? p.nombre + ' (' + sabor + ')' : p.nombre;
    const exist = cart.find(i => i.id === p.id && i.sabor === sabor);
    if (exist) { 
        exist.cantidad++; 
    } else { 
        cart.push({ 
            id: p.id, 
            nombre: nombreConSabor, 
            precio: p.precio, 
            emoji: p.emoji, 
            cantidad: 1, 
            sabor: sabor,
            piezas: p.piezas || 0,
            productoBase: p.nombre
        }); 
    }
    updateCartFloat(); 
    updateCartCount();
    showToast(`✅ ${p.nombre} agregado al carrito`);
    if (navigator.vibrate) navigator.vibrate(10);
}

// ==================== MODAL DE SABORES DINÁMICO ====================
function openSaborModal() {
    saborSeleccionado = [];
    
    // Obtener sabores del producto actual
    const sabores = currentProduct ? saboresAlitasDigital[currentProduct.id] : [];
    const piezas = currentProduct ? currentProduct.piezas : 0;
    const min = currentProduct ? currentProduct.saboresMin : 1;
    const max = currentProduct ? currentProduct.saboresMax : 5;
    
    // Generar grid de sabores dinámicamente
    const grid = document.getElementById('saboresGrid');
    if (grid) {
        grid.innerHTML = sabores.map((sabor, index) => {
            const icono = iconosSaboresDigital[sabor] || '🍗';
            const desc = descripcionesSabores[sabor] || 'Sabor premium';
            const id = 'sabor_' + Date.now() + '_' + index;
            return `
                <div class="sabor-card" data-sabor="${sabor}" data-id="${id}" onclick="toggleSaborCard(this)">
                    <div class="sabor-emoji">${icono}</div>
                    <div class="sabor-nombre">${sabor}</div>
                    <div class="sabor-desc">${desc}</div>
                    <div class="sabor-check">✓</div>
                </div>
            `;
        }).join('');
    }
    
    // Actualizar información de sabores
    actualizarInfoSabores();
    
    // Resetear lista de seleccionados
    const container = document.getElementById('selectedSaboresList');
    if (container) {
        container.innerHTML = '<span style="color:var(--text-light);font-size:13px;">Ningún sabor seleccionado</span>';
    }
    
    document.getElementById('modalSabores').style.display = 'flex';
    document.body.classList.add('no-scroll');
}

function toggleSaborCard(element) {
    const sabor = element.dataset.sabor;
    const max = maxSaboresPermitidos || 5;
    
    if (element.classList.contains('selected')) {
        element.classList.remove('selected');
        saborSeleccionado = saborSeleccionado.filter(s => s.nombre !== sabor);
    } else {
        if (saborSeleccionado.length >= max) {
            showToast(`⚠️ Máximo ${max} sabor${max > 1 ? 'es' : ''} permitido${max > 1 ? 's' : ''}`);
            element.style.animation = 'shake 0.4s ease';
            setTimeout(() => { element.style.animation = ''; }, 400);
            return;
        }
        element.classList.add('selected');
        saborSeleccionado.push({ nombre: sabor });
    }
    updateSelectedList();
}

function closeSaborModal() {
    document.getElementById('modalSabores').style.display = 'none';
    document.body.classList.remove('no-scroll');
    currentProduct = null;
    saborSeleccionado = [];
}

function actualizarInfoSabores() {
    const infoContainer = document.getElementById('saboresInfo');
    if (!infoContainer) return;
    
    if (currentProduct) {
        const piezas = currentProduct.piezas || 0;
        const min = currentProduct.saboresMin || 1;
        const max = currentProduct.saboresMax || 5;
        const seleccionados = saborSeleccionado.length;
        
        let html = `
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;width:100%;">
                <div class="producto-preview">
                    <span class="emoji">${currentProduct.emoji}</span>
                    <span class="nombre">${currentProduct.nombre}</span>
                    <span class="precio">$${currentProduct.precio.toFixed(2)}</span>
                </div>
                <div class="info-text">
                    🍗 ${piezas} piezas · 
                    ${min === max ? `Elige exactamente <span class="highlight">${min}</span> sabor${min > 1 ? 'es' : ''}` : 
                    `Elige de <span class="highlight">${min}</span> a <span class="highlight">${max}</span> sabores`}
                    · <span class="seleccionados">${seleccionados}</span> seleccionado${seleccionados !== 1 ? 's' : ''}
                </div>
            </div>
        `;
        infoContainer.innerHTML = html;
    }
}

function updateSelectedList() {
    const container = document.getElementById('selectedSaboresList');
    if (!container) return;
    
    if (saborSeleccionado.length === 0) {
        container.innerHTML = '<span style="color:var(--text-light);font-size:13px;">Ningún sabor seleccionado</span>';
        return;
    }
    
    container.innerHTML = saborSeleccionado.map((sabor, idx) => `
        <span class="sabor-tag">
            ${sabor.nombre}
            <span class="remove-sabor" onclick="removeSabor(${idx})">×</span>
        </span>
    `).join('');
    
    actualizarInfoSabores();
}

function removeSabor(index) {
    const sabor = saborSeleccionado[index];
    if (!sabor) return;
    
    saborSeleccionado.splice(index, 1);
    
    document.querySelectorAll('.sabor-card').forEach(card => {
        if (card.dataset.sabor === sabor.nombre) {
            card.classList.remove('selected');
        }
    });
    updateSelectedList();
}

function confirmarSabores() {
    if (!currentProduct) return;
    
    const min = currentProduct.saboresMin || 1;
    const max = currentProduct.saboresMax || 5;
    const seleccionados = saborSeleccionado.length;
    
    // VALIDACIÓN: Cantidad mínima
    if (seleccionados < min) {
        showToast(`⚠️ Selecciona al menos ${min} sabor${min > 1 ? 'es' : ''} para tus alitas`);
        const grid = document.getElementById('saboresGrid');
        if (grid) {
            grid.style.animation = 'shake 0.4s ease';
            setTimeout(() => { grid.style.animation = ''; }, 400);
        }
        return;
    }
    
    // VALIDACIÓN: Cantidad máxima
    if (seleccionados > max) {
        showToast(`⚠️ Máximo ${max} sabor${max > 1 ? 'es' : ''} permitido${max > 1 ? 's' : ''}`);
        return;
    }
    
    const saboresStr = saborSeleccionado.map(s => s.nombre).join(', ');
    agregarAlCarrito(currentProduct, saboresStr);
    closeSaborModal();
}

// ==================== CARRITO FLOTANTE Y MODAL ====================
function updateCartFloat() {
    const count = cart.reduce((s, i) => s + i.cantidad, 0);
    const total = calculateTotal();
    const floatEl = document.getElementById('cartFloat');
    if (!floatEl) return;
    if (count > 0) { 
        floatEl.style.display = 'flex'; 
        document.getElementById('cartFloatCount').textContent = count; 
        document.getElementById('cartFloatTotal').textContent = '$' + total.toFixed(2); 
    } else { 
        floatEl.style.display = 'none'; 
    }
}

function goToCart() { 
    renderCartItems(); 
    document.getElementById('modalCart').style.display = 'flex'; 
}

function closeCart() { 
    document.getElementById('modalCart').style.display = 'none'; 
}

function renderCartItems() {
    const total = calculateTotal();
    document.getElementById('cartTotal').textContent = '$' + total.toFixed(2);
    const itemsEl = document.getElementById('cartItems');
    if (!itemsEl) return;
    if (cart.length === 0) { 
        itemsEl.innerHTML = '<p style="text-align:center;color:var(--text-light);padding:20px 0;">🛒 El carrito está vacío</p>'; 
        return; 
    }
    itemsEl.innerHTML = cart.map((i, idx) => `
        <div class="cart-item-line">
            <div>
                <strong>${i.emoji} ${i.nombre}</strong>
                ${i.sabor ? `<br><small style="color:var(--fire);">🔥 ${i.sabor}</small>` : ''}
                ${i.piezas ? `<br><small style="color:var(--text-light);">🍗 ${i.piezas} piezas</small>` : ''}
                <br><small>$${i.precio.toFixed(2)} c/u</small>
            </div>
            <div style="display:flex;align-items:center;gap:8px;">
                <button class="btn-qty" onclick="cart[${idx}].cantidad--; if(cart[${idx}].cantidad<=0)cart.splice(${idx},1);renderCartItems();updateCartFloat();updateCartCount();">−</button>
                <span>${i.cantidad}</span>
                <button class="btn-qty" onclick="cart[${idx}].cantidad++;renderCartItems();updateCartFloat();updateCartCount();">+</button>
            </div>
        </div>
    `).join('');
}

// ==================== CONFIRMAR PEDIDO ====================
async function confirmOrder() {
    if (cart.length === 0) { 
        showToast('⚠️ Agrega productos al carrito'); 
        return; 
    }
    
    const total = calculateTotal();
    const mesaNum = selectedType === 'mesa' ? document.getElementById('typeMesa')?.value || '1' : 'Delivery';
    const nombre = selectedType === 'mesa' ? 'Cliente Mesa ' + mesaNum : document.getElementById('typeNombre')?.value || 'Cliente';
    
    const pedido = { 
        id: 'ped_' + Date.now(),
        cliente: { 
            nombre: nombre, 
            mesa: mesaNum, 
            tipoPedido: selectedType, 
            telefono: document.getElementById('typeTelefono')?.value || '', 
            direccion: document.getElementById('typeDireccion')?.value || '' 
        }, 
        items: cart.map(i => ({ 
            id: i.id, 
            nombre: i.nombre, 
            precio: i.precio, 
            emoji: i.emoji, 
            cantidad: i.cantidad, 
            sabor: i.sabor || '',
            piezas: i.piezas || 0,
            productoBase: i.productoBase || i.nombre
        })), 
        total: total,
        estado: 'nuevo',
        fecha: new Date().toISOString(),
        timestamp: Date.now(),
        fuente: 'digital'
    };
    
    // Guardar en la API
    try { 
        await fetch('/api/pedidos', { 
            method: 'POST', 
            headers: { 'Content-Type': 'application/json' }, 
            body: JSON.stringify(pedido) 
        }); 
    } catch(e) {}
    
    // Guardar en localStorage
    const pedidosLocal = JSON.parse(localStorage.getItem('marketpos_pedidos_online') || '[]');
    pedidosLocal.unshift(pedido);
    localStorage.setItem('marketpos_pedidos_online', JSON.stringify(pedidosLocal));
    
    // Guardar en cocina_pedidos también
    const pedidosCocina = JSON.parse(localStorage.getItem('cocina_pedidos') || '[]');
    pedidosCocina.unshift(pedido);
    localStorage.setItem('cocina_pedidos', JSON.stringify(pedidosCocina));
    
    // Actualizar mesas solo si es mesa
    if (selectedType === 'mesa') { 
        const mesasLocal = JSON.parse(localStorage.getItem('marketpos_mesas') || '[]'); 
        const mesa = mesasLocal.find(m => m.numero === parseInt(mesaNum)); 
        if (mesa) { 
            mesa.estado = 'ocupada'; 
            mesa.orden = pedido.items; 
        } 
        localStorage.setItem('marketpos_mesas', JSON.stringify(mesasLocal)); 
    }
    
    // Notificar a otras pestañas
    window.dispatchEvent(new StorageEvent('storage', {
        key: 'marketpos_pedidos_online',
        newValue: JSON.stringify(pedidosLocal)
    }));
    
    // Notificar evento personalizado
    window.dispatchEvent(new CustomEvent('nuevoPedido', { detail: pedido }));
    
    showToast('✅ Pedido enviado a cocina');
    cart = []; 
    updateCartCount(); 
    updateCartFloat();
    document.getElementById('modalCart').style.display = 'none';
    renderProducts();
}

// ==================== TOAST ====================
function showToast(message) {
    const toast = document.getElementById('toast');
    if (!toast) {
        const t = document.createElement('div');
        t.id = 'toast';
        t.className = 'toast';
        document.body.appendChild(t);
    }
    const t = document.getElementById('toast');
    t.textContent = message;
    t.classList.add('show');
    clearTimeout(window.toastTimer);
    window.toastTimer = setTimeout(() => {
        t.classList.remove('show');
    }, 3000);
}

// ==================== INICIALIZACIÓN ====================
document.addEventListener('DOMContentLoaded', () => {
    // Categorías
    const categoriesContainer = document.getElementById('categoriesContainer');
    if (categoriesContainer) {
        categoriesContainer.innerHTML = categories.map(c => `
            <button class="cat-btn ${c.key === activeCategory ? 'active' : ''}" onclick="changeCategory('${c.key}', this)">${c.label}</button>
        `).join('');
    }
    
    // Cerrar modal de sabores al hacer clic fuera
    const modal = document.getElementById('modalSabores');
    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeSaborModal();
            }
        });
    }
    
    renderProducts();
    updateCartFloat();
    updateCartCount();
});

// ==================== ESTILOS ADICIONALES PARA SHAKE ====================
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
if (!document.querySelector('style[data-shake]')) {
    styleShake.setAttribute('data-shake', 'true');
    document.head.appendChild(styleShake);
}