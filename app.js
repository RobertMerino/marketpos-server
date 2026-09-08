let cartPOS = [];
let activeCategoryPOS = 'hamburguesas';
let tipoPedidoActual = 'mesa';
let pedidoActual = null;

// ============================================ //
// SABORES DE ALITAS - CONFIGURACIÓN            //
// ============================================ //

const saboresPorProducto = {
    16: ['BBQ Clásica', 'BBQ Picante', 'Miel y Mostaza', 'Parmesano','Maracuya'],
    17: ['BBQ Clásica', 'BBQ Picante', 'Miel y Mostaza', 'Parmesano','Maracuya'],
    18: ['BBQ Clásica', 'BBQ Picante', 'Miel y Mostaza', 'Parmesano','Maracuya'],
    19: ['BBQ Clásica', 'BBQ Picante', 'Miel y Mostaza', 'Parmesano','Maracuya'],
    20: ['BBQ Clásica', 'BBQ Picante', 'Miel y Mostaza', 'Parmesano','Maracuya']
};

const limitesSabores = {
    16: { min: 1, max: 1, piezas: '8 piezas' },
    17: { min: 1, max: 3, piezas: '16 piezas' },
    18: { min: 1, max: 4, piezas: '24 piezas' },
    19: { min: 1, max: 4, piezas: '30 piezas' },
    20: { min: 1, max: 5, piezas: '40 piezas' }
};

const iconosSabores = {
    'BBQ': '🔥',
    'BBQ Clásica': '🔥',
    'BBQ Picante': '🌶️',
    'Miel y Mostaza': '🍯',
    'Parmesano': '🧀',
    'Maracuya': '🥭',
};

// ============================================ //
// MODAL DE SABORES                            //
// ============================================ //

let saboresSeleccionados = [];
let saborMinimo = 1;
let saborMaximo = 5;
let productoActual = null;

function abrirNuevoSabor(producto) {
    productoActual = producto;
    saboresSeleccionados = [];
    
    const limites = limitesSabores[producto.id] || { min: 1, max: 5, piezas: '8 piezas' };
    saborMinimo = limites.min;
    saborMaximo = limites.max;
    const sabores = saboresPorProducto[producto.id] || [];
    
    document.getElementById('saborProductoEmoji').textContent = producto.emoji || '🍗';
    document.getElementById('saborProductoNombre').textContent = producto.nombre || 'Alitas';
    document.getElementById('saborProductoPrecio').textContent = '$' + (producto.precio || 0).toFixed(2);
    document.getElementById('saborPiezas').textContent = limites.piezas;
    document.getElementById('saborCounterTotal').textContent = '/ ' + saborMaximo;
    document.getElementById('saborCounterHint').textContent = 'Elige de ' + saborMinimo + ' a ' + saborMaximo + ' sabores';
    
    const grid = document.getElementById('saborGrid');
    if (grid) {
        grid.innerHTML = sabores.map((sabor, index) => {
            const icono = iconosSabores[sabor] || '🍗';
            const id = 'sabor_' + Date.now() + '_' + index;
            return `
                <div class="sabor-item" data-sabor="${sabor}" data-id="${id}" onclick="seleccionarNuevoSabor(this)">
                    <div class="sabor-item-icon">${icono}</div>
                    <div class="sabor-item-info">
                        <span class="sabor-item-name">${sabor}</span>
                        <span class="sabor-item-desc">Sabor premium</span>
                    </div>
                    <div class="sabor-item-check">✓</div>
                </div>
            `;
        }).join('');
    }
    
    document.querySelectorAll('.sabor-item').forEach(el => el.classList.remove('selected'));
    actualizarNuevoSaborUI();
    document.getElementById('saborModal').classList.add('open');
    document.body.style.overflow = 'hidden';
}

function cerrarNuevoSabor() {
    document.getElementById('saborModal').classList.remove('open');
    document.body.style.overflow = '';
    productoActual = null;
    saboresSeleccionados = [];
}

function seleccionarNuevoSabor(element) {
    const sabor = element.dataset.sabor;
    const id = element.dataset.id;
    
    if (element.classList.contains('selected')) {
        element.classList.remove('selected');
        saboresSeleccionados = saboresSeleccionados.filter(s => s.id !== id);
    } else {
        if (saboresSeleccionados.length >= saborMaximo) {
            mostrarNotificacion('⚠️ Máximo ' + saborMaximo + ' sabores permitidos');
            element.style.animation = 'shake 0.4s ease';
            setTimeout(() => { element.style.animation = ''; }, 400);
            return;
        }
        element.classList.add('selected');
        saboresSeleccionados.push({ id: id, nombre: sabor });
    }
    actualizarNuevoSaborUI();
}

function actualizarNuevoSaborUI() {
    const count = saboresSeleccionados.length;
    const progress = (count / saborMaximo) * 100;
    
    document.getElementById('saborCounterNum').textContent = count;
    document.getElementById('saborSelectedCount').textContent = count;
    document.getElementById('saborProgressFill').style.width = Math.min(progress, 100) + '%';
    
    const list = document.getElementById('saborSelectedList');
    if (count === 0) {
        list.innerHTML = '<span class="sabor-selected-empty">Ningún sabor seleccionado</span>';
    } else {
        list.innerHTML = saboresSeleccionados.map((s, idx) => `
            <span class="sabor-tag">
                ${s.nombre}
                <span class="sabor-tag-remove" onclick="removerSaborTag(${idx})">×</span>
            </span>
        `).join('');
    }
    
    const btnConfirm = document.querySelector('.sabor-btn-confirm');
    if (btnConfirm) {
        if (count >= saborMinimo && count <= saborMaximo) {
            btnConfirm.disabled = false;
            btnConfirm.style.opacity = '1';
            btnConfirm.style.cursor = 'pointer';
        } else {
            btnConfirm.disabled = true;
            btnConfirm.style.opacity = '0.4';
            btnConfirm.style.cursor = 'not-allowed';
        }
    }
}

function removerSaborTag(index) {
    const sabor = saboresSeleccionados[index];
    if (sabor) {
        document.querySelectorAll('.sabor-item').forEach(el => {
            if (el.dataset.id === sabor.id) {
                el.classList.remove('selected');
            }
        });
        saboresSeleccionados.splice(index, 1);
        actualizarNuevoSaborUI();
    }
}

function confirmarNuevosSabores() {
    if (saboresSeleccionados.length < saborMinimo) {
        mostrarNotificacion('⚠️ Selecciona al menos ' + saborMinimo + ' sabor' + (saborMinimo > 1 ? 'es' : ''));
        return;
    }
    
    if (saboresSeleccionados.length > saborMaximo) {
        mostrarNotificacion('⚠️ Máximo ' + saborMaximo + ' sabores permitidos');
        return;
    }
    
    const saboresStr = saboresSeleccionados.map(s => s.nombre).join(', ');
    
    if (productoActual) {
        const existente = cartPOS.find(i => i.id === productoActual.id && i.sabor === saboresStr);
        
        if (existente) {
            existente.cantidad++;
        } else {
            cartPOS.push({
                id: productoActual.id,
                nombre: productoActual.nombre,
                precio: productoActual.precio,
                emoji: productoActual.emoji,
                cantidad: 1,
                sabor: saboresStr,
                sabores: saboresSeleccionados.map(s => s.nombre)
            });
        }
        
        renderCartPOS();
        mostrarNotificacion('✅ ' + productoActual.nombre + ' - ' + saboresStr + ' agregado');
    }
    
    cerrarNuevoSabor();
}

// ============================================ //
// NOTIFICACIONES                              //
// ============================================ //

function mostrarNotificacion(mensaje) {
    const oldToast = document.querySelector('.toast-sabor');
    if (oldToast) oldToast.remove();
    
    const toast = document.createElement('div');
    toast.className = 'toast-sabor';
    toast.textContent = mensaje;
    toast.style.cssText = `
        position: fixed; bottom: 24px; right: 24px; background: #1a1a25;
        border: 1px solid #10b981; color: white; padding: 14px 24px;
        border-radius: 12px; font-weight: 600; font-size: 14px;
        z-index: 9999; transform: translateY(120px);
        transition: transform 0.3s ease; box-shadow: 0 10px 30px rgba(0,0,0,0.5);
        font-family: 'Montserrat', sans-serif;
    `;
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.style.transform = 'translateY(0)';
    }, 10);
    
    setTimeout(() => {
        toast.style.transform = 'translateY(120px)';
        setTimeout(() => toast.remove(), 300);
    }, 2500);
}

// ============================================ //
// INICIALIZACIÓN DE MESAS                      //
// ============================================ //

function inicializarMesas() {
    const mesasExistentes = localStorage.getItem('marketpos_mesas');
    if (!mesasExistentes || JSON.parse(mesasExistentes).length === 0) {
        const mesasIniciales = [
            { numero: 1, estado: 'libre', orden: [] },
            { numero: 2, estado: 'libre', orden: [] },
            { numero: 3, estado: 'libre', orden: [] },
            { numero: 4, estado: 'libre', orden: [] },
            { numero: 5, estado: 'libre', orden: [] },
            { numero: 6, estado: 'libre', orden: [] },
            { numero: 7, estado: 'libre', orden: [] },
            { numero: 8, estado: 'libre', orden: [] },
            { numero: 9, estado: 'libre', orden: [] },
            { numero: 10, estado: 'libre', orden: [] }
        ];
        localStorage.setItem('marketpos_mesas', JSON.stringify(mesasIniciales));
    }
}

inicializarMesas();

setTimeout(function() {
    const facturaDiv = document.getElementById('clienteFactura');
    if (facturaDiv) facturaDiv.style.display = 'none';
}, 300);

(function() {
    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/@emailjs/browser@3/dist/email.min.js';
    script.onload = () => emailjs.init('WopHgNwctZJCExy_g');
    document.head.appendChild(script);
})();

// ============================================ //
// FUNCIONES PRINCIPALES                       //
// ============================================ //

function switchView(view) {
    document.querySelectorAll('.sb-btn').forEach(b => b.classList.remove('active'));
    event.target.closest('.sb-btn').classList.add('active');
    document.getElementById('viewMenu').style.display = view === 'menu' ? 'flex' : 'none';
    document.getElementById('viewMesas').style.display = view === 'mesas' ? 'block' : 'none';
    if (view === 'mesas') {
        renderizarMesasPOS();
        renderizarPedidosLlevar();
    }
    if (view === 'cocina') window.open('cocina.html', '_blank');
}

function getMenuData() {
    return [
        { id: 1, nombre: "TITO BURGER", precio: 5.00, categoria: "hamburguesas", emoji: "🍔", img: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=200" },
        { id: 2, nombre: "HAWAI", precio: 3.75, categoria: "hamburguesas", emoji: "🍍", img: "https://images.unsplash.com/photo-1550547660-d9450f859349?w=200" },
        { id: 3, nombre: "THE BIG BOSS", precio: 5.50, categoria: "hamburguesas", emoji: "👑", img: "https://images.unsplash.com/photo-1553979459-d2229ba7433b?w=200" },
        { id: 4, nombre: "PARRILLERA", precio: 3.95, categoria: "hamburguesas", emoji: "🥓", img: "https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5?w=200" },
        { id: 5, nombre: "HULK", precio: 7.00, categoria: "hamburguesas", emoji: "💪", img: "https://images.unsplash.com/photo-1586816001966-79b736744398?w=200" },
        { id: 6, nombre: "CLÁSICA", precio: 2.50, categoria: "hamburguesas", emoji: "🍔", img: "https://images.unsplash.com/photo-1561758033-7e924f619b47?w=200" },
        { id: 7, nombre: "CLÁSICA + PAPAS", precio: 3.00, categoria: "hamburguesas", emoji: "🍟", img: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSgKpj4CqcL944lB5zLpNoecZ9epQUl4WEIxBZ5jA7tgmf--aYhFdFRb-4&s=10" },
        { id: 8, nombre: "PICAÑA", precio: 10.00, categoria: "cortes", emoji: "🥩", img: "https://images.unsplash.com/photo-1544025162-d76694265947?w=200" },
        { id: 9, nombre: "BIFE DE CHORIZO", precio: 10.00, categoria: "cortes", emoji: "🥩", img: "https://images.unsplash.com/photo-1600891964092-4316c288032e?w=200" },
        { id: 10, nombre: "RYBEYE", precio: 9.00, categoria: "cortes", emoji: "🥩", img: "https://images.unsplash.com/photo-1615937722923-67f6deaf2cc9?w=200" },
        { id: 11, nombre: "T-BONE", precio: 10.00, categoria: "cortes", emoji: "🦴", img: "https://images.unsplash.com/photo-1598103442097-8b74394b95c6?w=200" },
        { id: 12, nombre: "CORDERO", precio: 7.00, categoria: "cortes", emoji: "🐑", img: "https://images.unsplash.com/photo-1603360946369-dc9bb6258143?w=200" },
        { id: 13, nombre: "LOMITO DE RES", precio: 5.00, categoria: "cortes", emoji: "🥩", img: "https://images.unsplash.com/photo-1558030006-450675393462?w=200" },
        { id: 14, nombre: "POLLO A LA PARRILLA", precio: 4.50, categoria: "cortes", emoji: "🍗", img: "https://images.unsplash.com/photo-1598103442097-8b74394b95c6?w=200" },
        { id: 15, nombre: "CHULETA DE CERDO", precio: 5.00, categoria: "cortes", emoji: "🐷", img: "https://images.unsplash.com/photo-1432139555190-58524dae6a55?w=200" },
        { id: 16, nombre: "4 ALITAS (8)", precio: 6.00, categoria: "alitas", emoji: "🍗", img: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSFaNb8rC9kBlu4ffn5DiP2vsvxhf8KCwcCkk2kcPUoRvadVgJZE-3jAa_C&s=10" },
        { id: 17, nombre: "8 ALITAS (16)", precio: 10.00, categoria: "alitas", emoji: "🍗", img: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSFaNb8rC9kBlu4ffn5DiP2vsvxhf8KCwcCkk2kcPUoRvadVgJZE-3jAa_C&s=10" },
        { id: 18, nombre: "12 ALITAS (24)", precio: 14.00, categoria: "alitas", emoji: "🍗", img: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSFaNb8rC9kBlu4ffn5DiP2vsvxhf8KCwcCkk2kcPUoRvadVgJZE-3jAa_C&s=10" },
        { id: 19, nombre: "15 ALITAS (30)", precio: 16.00, categoria: "alitas", emoji: "🍗", img: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSFaNb8rC9kBlu4ffn5DiP2vsvxhf8KCwcCkk2kcPUoRvadVgJZE-3jAa_C&s=10" },
        { id: 20, nombre: "20 ALITAS (40)", precio: 21.00, categoria: "alitas", emoji: "🍗", img: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSFaNb8rC9kBlu4ffn5DiP2vsvxhf8KCwcCkk2kcPUoRvadVgJZE-3jAa_C&s=10" },
        { id: 21, nombre: "SUPER PICADITA", precio: 7.00, categoria: "parrilla", emoji: "🎯", img: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=200" },
        { id: 22, nombre: "PARRILLADA TITO", precio: 9.00, categoria: "parrilla", emoji: "🔥", img: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=200" },
        { id: 23, nombre: "COSTILLAS BBQ", precio: 7.00, categoria: "parrilla", emoji: "🍖", img: "https://images.unsplash.com/photo-1544025162-d76694265947?w=200" },
        { id: 24, nombre: "PAPA CON CHILLY", precio: 4.50, categoria: "parrilla", emoji: "🧀", img: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=200" },
        { id: 25, nombre: "CHORY PAPA", precio: 4.00, categoria: "parrilla", emoji: "🌭", img: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=200" },
        { id: 26, nombre: "CHORIPÁN", precio: 3.50, categoria: "parrilla", emoji: "🌭", img: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=200" },
        { id: 27, nombre: "KIT ESTRELLA", precio: 7.00, categoria: "promociones", emoji: "⭐", img: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=200" },
        { id: 28, nombre: "COMBO PAREJA", precio: 11.00, categoria: "promociones", emoji: "💑", img: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=200" },
        { id: 29, nombre: "COMBO COMPARTIR", precio: 14.00, categoria: "promociones", emoji: "🎉", img: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=200" },
        { id: 30, nombre: "COMBO FAMILIAR", precio: 16.00, categoria: "promociones", emoji: "👨‍👩‍👧‍👦", img: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=200" },
        { id: 31, nombre: "PAPAS TITO", precio: 1.50, categoria: "extras", emoji: "🍟", img: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=200" },
        { id: 32, nombre: "CHORIZO NORMAL", precio: 1.00, categoria: "extras", emoji: "🌭", img: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=200" },
        { id: 33, nombre: "CHORIZO PAISA", precio: 1.50, categoria: "extras", emoji: "🌭", img: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=200" },
        { id: 34, nombre: "CARNE HAMBURGUESA", precio: 1.50, categoria: "extras", emoji: "🥩", img: "https://images.unsplash.com/photo-1544025162-d76694265947?w=200" },
        { id: 35, nombre: "PIÑA", precio: 0.75, categoria: "extras", emoji: "🍍", img: "https://images.unsplash.com/photo-1550258987-190a2d41a8ba?w=200" },
        { id: 36, nombre: "CUERO", precio: 2.00, categoria: "extras", emoji: "🥓", img: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=200" },
        { id: 37, nombre: "ENSALADA", precio: 1.50, categoria: "extras", emoji: "🥗", img: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=200" },
        { id: 38, nombre: "MAYONESA TITO", precio: 2.00, categoria: "extras", emoji: "🫙", img: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=200" },
        { id: 39, nombre: "LIMONADA", precio: 2.50, categoria: "bebidas", emoji: "🍋", img: "https://images.unsplash.com/photo-1621263764928-df1444c5e859?w=200" },
        { id: 40, nombre: "JARRA LIMONADA FRESH", precio: 5.00, categoria: "bebidas", emoji: "🍋", img: "https://images.unsplash.com/photo-1621263764928-df1444c5e859?w=200" },
        { id: 41, nombre: "JARRA LIMONADA ROSADA", precio: 5.00, categoria: "bebidas", emoji: "🍋", img: "https://images.unsplash.com/photo-1621263764928-df1444c5e859?w=200" },
        { id: 42, nombre: "JARRA LIMONADA FRUTOS ROJOS", precio: 5.00, categoria: "bebidas", emoji: "🍋", img: "https://images.unsplash.com/photo-1621263764928-df1444c5e859?w=200" },
        { id: 43, nombre: "COCA-COLA", precio: 1.50, categoria: "bebidas", emoji: "🥤", img: "https://images.unsplash.com/photo-1554866585-cd94860890b7?w=200" },
        { id: 44, nombre: "AGUA", precio: 1.00, categoria: "bebidas", emoji: "💧", img: "https://images.unsplash.com/photo-1616118132534-381148898bb4?w=200" }
    ];
}

function changeCategory(cat, el) {
    activeCategoryPOS = cat;
    document.querySelectorAll('.categories-row-premium .cat-btn').forEach(c => c.classList.remove('active'));
    el.classList.add('active');
    renderProductsPOS();
}

function renderProductsPOS() {
    const menu = getMenuData();
    const products = activeCategoryPOS === 'todo' ? menu : menu.filter(p => p.categoria === activeCategoryPOS);
    document.getElementById('productsGrid').innerHTML = products.map(p => `
        <div class="product-card-pos" onclick="addToCartPOS(${p.id})">
            <div class="product-img-container">
                <img src="${p.img}" alt="${p.nombre}" class="product-img">
                <div class="product-img-overlay">
                    <span>+</span>
                </div>
            </div>
            <div class="product-info-pos">
                <span class="emoji">${p.emoji}</span>
                <div class="nombre">${p.nombre}</div>
                <div class="precio">$${p.precio}</div>
            </div>
        </div>
    `).join('');
}

function buscarProductoLive() {
    const t = document.getElementById('searchInput').value.toLowerCase();
    const products = t ? getMenuData().filter(p => p.nombre.toLowerCase().includes(t)) : getMenuData().filter(p => activeCategoryPOS === 'todo' || p.categoria === activeCategoryPOS);
    document.getElementById('productsGrid').innerHTML = products.map(p => `
        <div class="product-card-pos" onclick="addToCartPOS(${p.id})">
            <div class="product-img-container">
                <img src="${p.img}" alt="${p.nombre}" class="product-img">
                <div class="product-img-overlay">
                    <span>+</span>
                </div>
            </div>
            <div class="product-info-pos">
                <span class="emoji">${p.emoji}</span>
                <div class="nombre">${p.nombre}</div>
                <div class="precio">$${p.precio}</div>
            </div>
        </div>
    `).join('');
}

// ============================================ //
// AGREGAR AL CARRITO                          //
// ============================================ //

function addToCartPOS(id) {
    const p = getMenuData().find(x => x.id === id);
    if (!p) return;
    
    if (p.categoria === 'alitas' && saboresPorProducto[id]) {
        abrirNuevoSabor(p);
        return;
    }
    
    const exist = cartPOS.find(i => i.id === id && !i.sabor);
    if (exist) {
        exist.cantidad++;
    } else {
        cartPOS.push({
            id: p.id,
            nombre: p.nombre,
            precio: p.precio,
            emoji: p.emoji,
            cantidad: 1
        });
    }
    renderCartPOS();
    mostrarNotificacion('✅ ' + p.nombre + ' agregado');
}

// ============================================ //
// RENDER CARRITO                              //
// ============================================ //

function renderCartPOS() {
    const subtotal = cartPOS.reduce((s, i) => s + i.precio * i.cantidad, 0);
    document.getElementById('subtotalPOS').textContent = '$' + subtotal.toFixed(2);
    document.getElementById('totalPOS').textContent = '$' + subtotal.toFixed(2);
    const container = document.getElementById('cartItems');
    if (cartPOS.length === 0) { 
        container.innerHTML = '<p class="cart-empty">No hay productos</p>'; 
        return; 
    }
    container.innerHTML = cartPOS.map((i, idx) => `
        <div class="cart-item-pos">
            <div class="info">
                <strong>${i.nombre}</strong>
                ${i.sabor ? `<span class="cart-item-sabor">🍗 ${i.sabor}</span>` : ''}
                <span>${i.cantidad} pcs</span>
            </div>
            <div class="qty">
                <button class="btn-qty-pos" onclick="cartPOS[${idx}].cantidad--; if(cartPOS[${idx}].cantidad<=0)cartPOS.splice(${idx},1);renderCartPOS();">−</button>
                <span>${i.cantidad}</span>
                <button class="btn-qty-pos" onclick="cartPOS[${idx}].cantidad++;renderCartPOS();">+</button>
            </div>
            <span class="item-price">$${(i.precio*i.cantidad).toFixed(2)}</span>
        </div>
    `).join('');
}

// ============================================ //
// MESAS                                       //
// ============================================ //

function renderizarMesasPOS() {
    const grid = document.getElementById('mesasGrid');
    if (!grid) return;
    
    const mesasLocal = JSON.parse(localStorage.getItem('marketpos_mesas') || '[]');
    
    if (mesasLocal.length > 0) {
        grid.innerHTML = mesasLocal.map(m => `
            <div class="mesa-card-pos ${m.estado}" onclick="${m.estado === 'ocupada' ? `cobrarMesa(${m.numero})` : ''}">
                <span class="numero">${m.numero}</span>
                <span class="estado">${m.estado === 'libre' ? 'Libre' : 'Ocupada'}</span>
                ${m.estado === 'ocupada' ? '<span style="font-size:0.6rem;color:#c0392b;">💵 Cobrar</span>' : ''}
            </div>
        `).join('');
        return;
    }
    
    const mesasIniciales = [
        { numero: 1, estado: 'libre', orden: [] },
        { numero: 2, estado: 'libre', orden: [] },
        { numero: 3, estado: 'libre', orden: [] },
        { numero: 4, estado: 'libre', orden: [] },
        { numero: 5, estado: 'libre', orden: [] },
        { numero: 6, estado: 'libre', orden: [] },
        { numero: 7, estado: 'libre', orden: [] },
        { numero: 8, estado: 'libre', orden: [] },
        { numero: 9, estado: 'libre', orden: [] },
        { numero: 10, estado: 'libre', orden: [] }
    ];
    localStorage.setItem('marketpos_mesas', JSON.stringify(mesasIniciales));
    
    grid.innerHTML = mesasIniciales.map(m => `
        <div class="mesa-card-pos ${m.estado}" onclick="${m.estado === 'ocupada' ? `cobrarMesa(${m.numero})` : ''}">
            <span class="numero">${m.numero}</span>
            <span class="estado">${m.estado === 'libre' ? 'Libre' : 'Ocupada'}</span>
            ${m.estado === 'ocupada' ? '<span style="font-size:0.6rem;color:#c0392b;">💵 Cobrar</span>' : ''}
        </div>
    `).join('');
}

async function cobrarMesa(numero) {
    let pedido = null;
    try { 
        const res = await fetch('/api/pedidos'); 
        const pedidos = await res.json(); 
        pedido = pedidos.find(p => p.cliente?.mesa == numero && p.estado !== 'entregado'); 
    } catch(e) {}
    if (!pedido) { 
        const pedidosLocal = JSON.parse(localStorage.getItem('marketpos_pedidos_online') || '[]'); 
        pedido = pedidosLocal.find(p => p.cliente?.mesa == numero && p.estado !== 'entregado'); 
    }
    if (!pedido) { 
        const mesasLocal = JSON.parse(localStorage.getItem('marketpos_mesas') || '[]'); 
        const mesa = mesasLocal.find(m => m.numero === parseInt(numero)); 
        if (mesa && mesa.orden && mesa.orden.length > 0) { 
            pedido = { 
                items: mesa.orden, 
                total: mesa.orden.reduce((s, i) => s + (i.precio || 0) * (i.cantidad || 1), 0), 
                cliente: { mesa: numero } 
            }; 
        } 
    }
    if (!pedido) { 
        alert('No se encontró pedido para Mesa ' + numero); 
        return; 
    }
    
    cartPOS = (pedido.items || []).map(i => ({ 
        id: i.id, 
        nombre: i.nombre, 
        precio: i.precio || 0, 
        emoji: i.emoji || '🍽️', 
        cantidad: i.cantidad || 1,
        sabor: i.sabor || null
    }));
    document.getElementById('mesaInputPOS').value = numero;
    document.getElementById('tipoPedidoPOS').value = 'mesa';
    document.getElementById('viewMenu').style.display = 'flex';
    document.getElementById('viewMesas').style.display = 'none';
    document.querySelectorAll('.sb-btn').forEach(b => b.classList.remove('active'));
    document.querySelector('.sb-btn').classList.add('active');
    renderCartPOS();
    document.getElementById('clienteFactura').style.display = 'block';
    
    if (!document.getElementById('metodoPago')) {
        document.getElementById('clienteFactura').insertAdjacentHTML('afterbegin', `
            <select id="metodoPago" class="input-premium" style="margin-bottom:6px;" onchange="mostrarEfectivo()">
                <option value="">💳 Método de pago</option>
                <option value="efectivo">💵 Efectivo</option>
                <option value="tarjeta">💳 Tarjeta</option>
                <option value="transferencia">🏦 Transferencia</option>
            </select>
            <div id="efectivoSection" style="display:none;">
                <input type="number" id="montoRecibido" placeholder="💵 Monto recibido" class="input-premium" oninput="calcularCambioPOS()">
                <div id="cambioDisplay" style="text-align:center;font-size:1.2rem;font-weight:700;margin:8px 0;display:none;">
                    Cambio: <span id="cambioValor" style="color:#27ae60;">$0.00</span>
                </div>
            </div>
        `);
    }
    
    document.getElementById('facturaNombre').value = '';
    document.getElementById('facturaRUC').value = '';
    document.getElementById('facturaEmail').value = '';
    document.getElementById('facturaDireccion').value = '';
    
    let resumen = '🍽️ CONSUMO MESA ' + numero + '\n\n';
    (pedido.items || []).forEach(i => {
        const saborText = i.sabor ? ' (' + i.sabor + ')' : '';
        resumen += `${i.emoji || '🍽️'} ${i.nombre}${saborText} x${i.cantidad || 1} = $${((i.precio || 0) * (i.cantidad || 1)).toFixed(2)}\n`;
    });
    resumen += `\n💰 TOTAL: $${(pedido.total || 0).toFixed(2)}\n\n📝 Ingrese datos para factura.`;
    alert(resumen);
}

function mostrarEfectivo() {
    const metodo = document.getElementById('metodoPago')?.value;
    const efectivoSection = document.getElementById('efectivoSection');
    if (efectivoSection) efectivoSection.style.display = metodo === 'efectivo' ? 'block' : 'none';
}

function calcularCambioPOS() {
    const total = cartPOS.reduce((s, i) => s + i.precio * i.cantidad, 0);
    const recibido = parseFloat(document.getElementById('montoRecibido')?.value) || 0;
    const cambio = recibido - total;
    const display = document.getElementById('cambioDisplay');
    const valor = document.getElementById('cambioValor');
    if (recibido > 0) {
        display.style.display = 'block';
        if (cambio >= 0) { 
            valor.textContent = '$' + cambio.toFixed(2); 
            valor.style.color = '#27ae60'; 
        } else { 
            valor.textContent = 'Falta $' + Math.abs(cambio).toFixed(2); 
            valor.style.color = '#c0392b'; 
        }
    } else { 
        display.style.display = 'none'; 
    }
}

function agregarMesa() {
    const mesasLocal = JSON.parse(localStorage.getItem('marketpos_mesas') || '[]');
    const ultimoNumero = mesasLocal.length > 0 ? Math.max(...mesasLocal.map(m => m.numero)) : 0;
    const nuevaMesa = { numero: ultimoNumero + 1, estado: 'libre', orden: [] };
    mesasLocal.push(nuevaMesa);
    localStorage.setItem('marketpos_mesas', JSON.stringify(mesasLocal));
    renderizarMesasPOS();
}

// ============================================ //
// PEDIDOS PARA LLEVAR (RECOGER / DELIVERY)    //
// ============================================ //

function renderizarPedidosLlevar() {
    const grid = document.getElementById('pedidosLlevarGrid');
    if (!grid) return;
    
    const pedidosOnline = JSON.parse(localStorage.getItem('marketpos_pedidos_online') || '[]');
    const pedidosCocina = JSON.parse(localStorage.getItem('cocina_pedidos') || '[]');
    
    const todos = [...pedidosOnline, ...pedidosCocina];
    const unique = [];
    const ids = new Set();
    
    todos.forEach(p => {
        if (!ids.has(p.id) && p.cliente) {
            ids.add(p.id);
            unique.push(p);
        }
    });
    
    const llevar = unique.filter(p => 
        p.cliente?.tipoPedido === 'recoger' || 
        p.cliente?.tipoPedido === 'delivery' ||
        p.cliente?.tipoPedido === 'llevar'
    );
    
    llevar.sort((a, b) => new Date(b.fecha) - new Date(a.fecha));
    
    const count = document.getElementById('paraLLevarCount');
    if (count) count.textContent = llevar.length;
    
    if (llevar.length === 0) {
        grid.innerHTML = `
            <div style="grid-column:1/-1;text-align:center;padding:40px 20px;color:var(--text-muted);background:var(--bg-card);border-radius:var(--radius);border:1px solid var(--border);">
                <span style="font-size:3rem;display:block;margin-bottom:12px;opacity:0.4;">🛵</span>
                <h3 style="font-size:1.1rem;color:var(--text-secondary);margin-bottom:4px;">No hay pedidos para llevar</h3>
                <p style="font-size:0.85rem;">Los pedidos de recoger y delivery aparecerán aquí.</p>
            </div>
        `;
        return;
    }
    
    grid.innerHTML = llevar.map(p => {
        const tipoDisplay = p.cliente?.tipoPedido === 'delivery' ? '🚀 Delivery' : '🛵 Recoger';
        const tipoClass = p.cliente?.tipoPedido === 'delivery' ? 'delivery' : 'recoger';
        
        const estadoClass = p.estado || 'nuevo';
        const estadoDisplay = {
            'nuevo': '🆕 Nuevo',
            'preparando': '🔧 Preparando',
            'listo': '✅ Listo',
            'entregado': '📦 Entregado'
        }[estadoClass] || estadoClass;
        
        const estadoColor = estadoClass === 'nuevo' ? '#e74c3c' : estadoClass === 'preparando' ? '#e67e22' : '#27ae60';
        const estadoBg = estadoClass === 'nuevo' ? 'rgba(231,76,60,0.12)' : estadoClass === 'preparando' ? 'rgba(230,126,34,0.12)' : 'rgba(39,174,96,0.12)';
        
        const fecha = new Date(p.fecha);
        const fechaStr = fecha.toLocaleDateString('es-EC', {
            day: '2-digit',
            month: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
        });
        
        const total = p.total || (p.items || []).reduce((s, i) => s + (i.precio || 0) * (i.cantidad || 1), 0);
        
        const itemsHTML = (p.items || []).map(i => {
            const saborText = i.sabor ? ` <span style="font-size:0.55rem;color:var(--accent-400);font-weight:600;">(${i.sabor})</span>` : '';
            return `
                <div style="display:flex;justify-content:space-between;padding:2px 0;font-size:0.7rem;">
                    <span>${i.emoji || '🍽️'} ${i.nombre}${saborText}</span>
                    <span>x${i.cantidad || 1}</span>
                </div>
            `;
        }).join('');
        
        return `
            <div class="mesa-card-pos ${tipoClass}" onclick="cobrarPedidoLlevar('${p.id}')" style="border-bottom-color:${p.cliente?.tipoPedido === 'delivery' ? '#27ae60' : '#4a8fe7'};text-align:left;padding:16px;cursor:pointer;">
                <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:6px;">
                    <span style="font-size:0.7rem;font-weight:800;text-transform:uppercase;letter-spacing:1px;padding:2px 10px;border-radius:20px;background:${p.cliente?.tipoPedido === 'delivery' ? 'rgba(39,174,96,0.12)' : 'rgba(74,143,231,0.12)'};color:${p.cliente?.tipoPedido === 'delivery' ? '#27ae60' : '#4a8fe7'};">
                        ${tipoDisplay}
                    </span>
                    <span style="font-size:0.55rem;font-weight:700;text-transform:uppercase;letter-spacing:0.5px;padding:2px 10px;border-radius:20px;background:${estadoBg};color:${estadoColor};">
                        ${estadoDisplay}
                    </span>
                </div>
                <div style="font-weight:700;font-size:0.9rem;color:var(--text-primary);margin-bottom:4px;">
                    ${p.cliente?.nombre || 'Cliente'}
                    <span style="font-weight:400;font-size:0.65rem;color:var(--text-muted);margin-left:6px;">📞 ${p.cliente?.telefono || ''}</span>
                </div>
                ${p.cliente?.direccion ? `
                    <div style="font-size:0.65rem;color:var(--text-muted);margin-bottom:6px;display:flex;align-items:center;gap:4px;">
                        📍 ${p.cliente.direccion}
                    </div>
                ` : ''}
                <div style="font-size:0.7rem;color:var(--text-secondary);padding:6px 0;border-top:1px solid var(--border);margin-top:4px;">
                    ${itemsHTML}
                </div>
                <div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px;padding-top:8px;border-top:1px solid var(--border);">
                    <span style="font-weight:900;font-size:1rem;color:var(--accent-400);">$${total.toFixed(2)}</span>
                    <span style="font-size:0.5rem;color:var(--text-muted);">${fechaStr}</span>
                </div>
                <div style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap;">
                    <span style="font-size:0.5rem;color:var(--text-muted);padding:2px 8px;background:rgba(255,255,255,0.04);border-radius:4px;">💡 Click para cobrar</span>
                    ${estadoClass === 'nuevo' ? `
                        <button class="btn-accion" onclick="event.stopPropagation();cambiarEstadoLlevar('${p.id}', 'preparando')" style="padding:4px 12px;border-radius:6px;font-size:0.55rem;font-weight:700;border:none;cursor:pointer;background:var(--accent-500);color:white;text-transform:uppercase;letter-spacing:0.5px;">▶ Preparar</button>
                    ` : ''}
                    ${estadoClass === 'preparando' ? `
                        <button class="btn-accion" onclick="event.stopPropagation();cambiarEstadoLlevar('${p.id}', 'listo')" style="padding:4px 12px;border-radius:6px;font-size:0.55rem;font-weight:700;border:none;cursor:pointer;background:#27ae60;color:white;text-transform:uppercase;letter-spacing:0.5px;">✅ Listo</button>
                    ` : ''}
                    ${estadoClass === 'listo' ? `
                        <button class="btn-accion" onclick="event.stopPropagation();cambiarEstadoLlevar('${p.id}', 'entregado')" style="padding:4px 12px;border-radius:6px;font-size:0.55rem;font-weight:700;border:none;cursor:pointer;background:#4a8fe7;color:white;text-transform:uppercase;letter-spacing:0.5px;">📦 Entregar</button>
                    ` : ''}
                    <button class="btn-accion" onclick="event.stopPropagation();eliminarPedidoLlevar('${p.id}')" style="padding:4px 12px;border-radius:6px;font-size:0.55rem;font-weight:700;border:none;cursor:pointer;background:rgba(231,76,60,0.1);color:#e74c3c;text-transform:uppercase;letter-spacing:0.5px;">🗑️</button>
                </div>
            </div>
        `;
    }).join('');
}

function cambiarEstadoLlevar(id, nuevoEstado) {
    let pedidosOnline = JSON.parse(localStorage.getItem('marketpos_pedidos_online') || '[]');
    let pedidosCocina = JSON.parse(localStorage.getItem('cocina_pedidos') || '[]');
    
    let encontrado = false;
    
    const idxOnline = pedidosOnline.findIndex(p => String(p.id) === String(id));
    if (idxOnline !== -1) {
        pedidosOnline[idxOnline].estado = nuevoEstado;
        localStorage.setItem('marketpos_pedidos_online', JSON.stringify(pedidosOnline));
        encontrado = true;
    }
    
    const idxCocina = pedidosCocina.findIndex(p => String(p.id) === String(id));
    if (idxCocina !== -1) {
        pedidosCocina[idxCocina].estado = nuevoEstado;
        localStorage.setItem('cocina_pedidos', JSON.stringify(pedidosCocina));
        encontrado = true;
    }
    
    if (encontrado) {
        window.dispatchEvent(new StorageEvent('storage', {
            key: 'marketpos_pedidos_online',
            newValue: JSON.stringify(pedidosOnline)
        }));
        
        mostrarNotificacion('✅ Pedido actualizado a: ' + nuevoEstado);
        renderizarPedidosLlevar();
    } else {
        mostrarNotificacion('⚠️ No se encontró el pedido');
    }
}

function eliminarPedidoLlevar(id) {
    if (!confirm('¿Eliminar este pedido?')) return;
    
    let pedidosOnline = JSON.parse(localStorage.getItem('marketpos_pedidos_online') || '[]');
    let pedidosCocina = JSON.parse(localStorage.getItem('cocina_pedidos') || '[]');
    
    pedidosOnline = pedidosOnline.filter(p => String(p.id) !== String(id));
    pedidosCocina = pedidosCocina.filter(p => String(p.id) !== String(id));
    
    localStorage.setItem('marketpos_pedidos_online', JSON.stringify(pedidosOnline));
    localStorage.setItem('cocina_pedidos', JSON.stringify(pedidosCocina));
    
    window.dispatchEvent(new StorageEvent('storage', {
        key: 'marketpos_pedidos_online',
        newValue: JSON.stringify(pedidosOnline)
    }));
    
    mostrarNotificacion('🗑️ Pedido eliminado');
    renderizarPedidosLlevar();
}

function limpiarPedidosLlevar() {
    if (!confirm('⚠️ ¿Eliminar TODOS los pedidos para llevar?')) return;
    if (!confirm('⚠️ Confirmación final: ¿Eliminar todos?')) return;
    
    let pedidosOnline = JSON.parse(localStorage.getItem('marketpos_pedidos_online') || '[]');
    let pedidosCocina = JSON.parse(localStorage.getItem('cocina_pedidos') || '[]');
    
    pedidosOnline = pedidosOnline.filter(p => p.cliente?.tipoPedido === 'mesa' || !p.cliente?.tipoPedido);
    pedidosCocina = pedidosCocina.filter(p => p.cliente?.tipoPedido === 'mesa' || !p.cliente?.tipoPedido);
    
    localStorage.setItem('marketpos_pedidos_online', JSON.stringify(pedidosOnline));
    localStorage.setItem('cocina_pedidos', JSON.stringify(pedidosCocina));
    
    mostrarNotificacion('🗑️ Pedidos para llevar eliminados');
    renderizarPedidosLlevar();
}

// ============================================ //
// COBRAR PEDIDO PARA LLEVAR                    //
// ============================================ //

function cobrarPedidoLlevar(id) {
    const pedidosOnline = JSON.parse(localStorage.getItem('marketpos_pedidos_online') || '[]');
    const pedidosCocina = JSON.parse(localStorage.getItem('cocina_pedidos') || '[]');
    
    let pedido = pedidosOnline.find(p => String(p.id) === String(id));
    if (!pedido) {
        pedido = pedidosCocina.find(p => String(p.id) === String(id));
    }
    
    if (!pedido) {
        mostrarNotificacion('⚠️ No se encontró el pedido');
        return;
    }
    
    // Cargar los items al carrito
    cartPOS = (pedido.items || []).map(i => ({
        id: i.id,
        nombre: i.nombre,
        precio: i.precio || 0,
        emoji: i.emoji || '🍽️',
        cantidad: i.cantidad || 1,
        sabor: i.sabor || null
    }));
    
    // Cambiar a vista de menú
    document.getElementById('mesaInputPOS').value = 'Para Llevar';
    document.getElementById('tipoPedidoPOS').value = pedido.cliente?.tipoPedido === 'delivery' ? 'delivery' : 'llevar';
    document.getElementById('viewMenu').style.display = 'flex';
    document.getElementById('viewMesas').style.display = 'none';
    document.querySelectorAll('.sb-btn').forEach(b => b.classList.remove('active'));
    document.querySelector('.sb-btn').classList.add('active');
    
    renderCartPOS();
    document.getElementById('clienteFactura').style.display = 'block';
    document.getElementById('facturaNombre').value = pedido.cliente?.nombre || 'Cliente';
    document.getElementById('facturaDireccion').value = pedido.cliente?.direccion || '';
    
    if (!document.getElementById('metodoPago')) {
        document.getElementById('clienteFactura').insertAdjacentHTML('afterbegin', `
            <select id="metodoPago" class="input-premium" style="margin-bottom:6px;" onchange="mostrarEfectivo()">
                <option value="">💳 Método de pago</option>
                <option value="efectivo">💵 Efectivo</option>
                <option value="tarjeta">💳 Tarjeta</option>
                <option value="transferencia">🏦 Transferencia</option>
            </select>
            <div id="efectivoSection" style="display:none;">
                <input type="number" id="montoRecibido" placeholder="💵 Monto recibido" class="input-premium" oninput="calcularCambioPOS()">
                <div id="cambioDisplay" style="text-align:center;font-size:1.2rem;font-weight:700;margin:8px 0;display:none;">
                    Cambio: <span id="cambioValor" style="color:#27ae60;">$0.00</span>
                </div>
            </div>
        `);
    }
    
    tipoPedidoActual = pedido.cliente?.tipoPedido === 'delivery' ? 'delivery' : 'llevar';
    
    let resumen = '🛵 PEDIDO PARA LLEVAR\n\n';
    resumen += `👤 Cliente: ${pedido.cliente?.nombre || 'Cliente'}\n`;
    resumen += `📞 Teléfono: ${pedido.cliente?.telefono || 'N/A'}\n`;
    if (pedido.cliente?.direccion) {
        resumen += `📍 Dirección: ${pedido.cliente.direccion}\n`;
    }
    resumen += `📦 Estado: ${pedido.estado || 'nuevo'}\n\n`;
    resumen += `📋 PRODUCTOS:\n`;
    (pedido.items || []).forEach(i => {
        const saborText = i.sabor ? ` (${i.sabor})` : '';
        resumen += `  ${i.emoji || '🍽️'} ${i.nombre}${saborText} x${i.cantidad || 1} = $${((i.precio || 0) * (i.cantidad || 1)).toFixed(2)}\n`;
    });
    resumen += `\n💰 TOTAL: $${(pedido.total || 0).toFixed(2)}\n\n📝 Complete los datos para cobrar.`;
    alert(resumen);
    
    mostrarNotificacion('✅ Pedido cargado para cobrar');
}

// ============================================ //
// DASHBOARD                                   //
// ============================================ //

async function toggleDashboard() {
    let pedidos = [];
    try { 
        const res = await fetch('/api/pedidos'); 
        pedidos = await res.json(); 
    } catch(e) { 
        pedidos = JSON.parse(localStorage.getItem('marketpos_pedidos_online') || '[]'); 
    }
    const hoy = new Date().toDateString();
    const pedidosHoy = pedidos.filter(p => new Date(p.fecha).toDateString() === hoy);
    const totalVendido = pedidosHoy.reduce((s, p) => s + (p.total || 0), 0);
    const ticketPromedio = pedidosHoy.length > 0 ? totalVendido / pedidosHoy.length : 0;
    const conteo = {}; 
    pedidosHoy.forEach(p => { 
        (p.items || []).forEach(i => { 
            conteo[i.nombre] = (conteo[i.nombre] || 0) + (i.cantidad || 1); 
        }); 
    });
    const masVendido = Object.entries(conteo).sort((a,b) => b[1]-a[1]).slice(0, 5);
    const metodos = {}; 
    pedidosHoy.forEach(p => { 
        const m = p.cliente?.tipoPedido || 'mesa'; 
        metodos[m] = (metodos[m] || 0) + 1; 
    });
    const win = window.open('', 'Dashboard', 'width=600,height=700');
    win.document.write(`<!DOCTYPE html>
        <html>
        <head>
            <title>TITO BURGER</title>
            <link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@300;400;500;600;700;800;900&display=swap" rel="stylesheet">
            <style>
                *{margin:0;padding:0;font-family:'Montserrat',sans-serif}
                body{background:#f5ebe0;padding:20px;color:#3d2b1f}
                .header{text-align:center;margin-bottom:25px}
                .header h1{color:#c0392b;font-size:1.8rem;font-weight:900}
                .stats{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:20px}
                .stat-card{background:white;padding:18px;border-radius:10px;text-align:center}
                .stat-card .num{font-size:1.8rem;font-weight:800}
                .section-title{font-weight:700;margin:15px 0 10px}
                .top-list{background:white;border-radius:10px;padding:15px}
                .top-item{display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #f0e8dc}
                .badge{background:#c0392b;color:white;padding:4px 10px;border-radius:12px;font-size:0.7rem;font-weight:700}
                .btn{display:block;width:100%;padding:12px;background:#c0392b;color:white;border:none;border-radius:8px;font-weight:700;cursor:pointer;margin-top:15px}
            </style>
        </head>
        <body>
            <div class="header">
                <h1>🔥 TITO BURGER</h1>
                <p>${new Date().toLocaleDateString()}</p>
            </div>
            <div class="stats">
                <div class="stat-card"><div class="num">$${totalVendido.toFixed(2)}</div><div class="label">Ventas Hoy</div></div>
                <div class="stat-card"><div class="num">${pedidosHoy.length}</div><div class="label">Pedidos Hoy</div></div>
                <div class="stat-card"><div class="num">$${ticketPromedio.toFixed(2)}</div><div class="label">Ticket Promedio</div></div>
                <div class="stat-card"><div class="num">${pedidos.length}</div><div class="label">Total Pedidos</div></div>
            </div>
            <div class="section-title">🏆 Más Vendidos</div>
            <div class="top-list">
                ${masVendido.length > 0 ? masVendido.map(([n,c],i) => `<div class="top-item"><span>${i+1}. ${n}</span><span class="badge">x${c}</span></div>`).join('') : '<p>Sin datos</p>'}
            </div>
            <div class="section-title">📋 Tipos</div>
            <div class="top-list">
                ${Object.entries(metodos).map(([t,c]) => `<div class="top-item"><span>${t==='mesa'?'🪑 Mesa':t==='llevar'?'🛵 Recoger':'🚀 Delivery'}</span><span class="badge">${c}</span></div>`).join('')}
            </div>
            <button class="btn" onclick="window.print()">🖨️ Imprimir</button>
        </body>
        </html>
    `);
    win.document.close();
}

// ============================================ //
// PEDIDOS Y COBRO                             //
// ============================================ //

async function enviarACocinaPOS() {
    if (cartPOS.length === 0) { 
        alert('Agregue productos'); 
        return; 
    }
    const mesa = document.getElementById('mesaInputPOS').value || '1';
    const total = cartPOS.reduce((s, i) => s + i.precio * i.cantidad, 0);
    const pedido = { 
        cliente: { nombre: 'Mesero', mesa, tipoPedido: tipoPedidoActual }, 
        items: cartPOS.map(i => ({ 
            id: i.id, 
            nombre: i.nombre, 
            precio: i.precio, 
            emoji: i.emoji, 
            cantidad: i.cantidad, 
            sabor: i.sabor || null 
        })), 
        total 
    };
    try { 
        await fetch('/api/pedidos', { 
            method: 'POST', 
            headers: { 'Content-Type': 'application/json' }, 
            body: JSON.stringify(pedido) 
        }); 
    } catch(e) {}
    const pedidosLocal = JSON.parse(localStorage.getItem('marketpos_pedidos_online') || '[]');
    pedido.id = Date.now(); 
    pedido.fecha = new Date().toISOString(); 
    pedido.estado = 'nuevo';
    pedidosLocal.unshift(pedido);
    localStorage.setItem('marketpos_pedidos_online', JSON.stringify(pedidosLocal));
    const mesasLocal = JSON.parse(localStorage.getItem('marketpos_mesas') || '[]');
    const mesaObj = mesasLocal.find(m => m.numero === parseInt(mesa));
    if (mesaObj) { 
        mesaObj.estado = 'ocupada'; 
        mesaObj.orden = pedido.items; 
    }
    localStorage.setItem('marketpos_mesas', JSON.stringify(mesasLocal));
    try { 
        const res = await fetch('/api/mesas'); 
        const apiMesas = await res.json(); 
        const mesaAPI = apiMesas.find(m => m.numero === parseInt(mesa)); 
        if (mesaAPI) { 
            await fetch('/api/mesas/' + mesaAPI.id, { 
                method: 'PATCH', 
                headers: { 'Content-Type': 'application/json' }, 
                body: JSON.stringify({ estado: 'ocupada', orden: pedido.items }) 
            }); 
        } 
    } catch(e) {}
    alert('✅ Pedido enviado a cocina - Mesa ' + mesa + ' ocupada');
    cartPOS = []; 
    renderCartPOS();
}

async function cobrarPOS() {
    if (cartPOS.length === 0) { 
        alert('Agregue productos'); 
        return; 
    }
    const facturaDiv = document.getElementById('clienteFactura');
    if (!facturaDiv || facturaDiv.style.display === 'none') {
        if (facturaDiv) facturaDiv.style.display = 'block';
        if (!document.getElementById('metodoPago')) {
            facturaDiv.insertAdjacentHTML('afterbegin', `
                <select id="metodoPago" class="input-premium" style="margin-bottom:6px;" onchange="mostrarEfectivo()">
                    <option value="">💳 Método de pago</option>
                    <option value="efectivo">💵 Efectivo</option>
                    <option value="tarjeta">💳 Tarjeta</option>
                    <option value="transferencia">🏦 Transferencia</option>
                </select>
                <div id="efectivoSection" style="display:none;">
                    <input type="number" id="montoRecibido" placeholder="💵 Monto recibido" class="input-premium" oninput="calcularCambioPOS()">
                    <div id="cambioDisplay" style="text-align:center;font-size:1.2rem;font-weight:700;margin:8px 0;display:none;">
                        Cambio: <span id="cambioValor" style="color:#27ae60;">$0.00</span>
                    </div>
                </div>
            `);
        }
        alert('📄 Complete los datos y método de pago');
        return;
    }
    
    const mesa = document.getElementById('mesaInputPOS').value || '1';
    const total = cartPOS.reduce((s, i) => s + i.precio * i.cantidad, 0);
    const metodoPago = document.getElementById('metodoPago')?.value || 'No especificado';
    const recibido = parseFloat(document.getElementById('montoRecibido')?.value) || 0;
    const cambio = recibido - total;
    
    if (!document.getElementById('metodoPago')?.value) { 
        alert('⚠️ Seleccione método de pago'); 
        return; 
    }
    if (metodoPago === 'efectivo' && recibido < total) { 
        alert('⚠️ Monto insuficiente. Faltan $' + Math.abs(cambio).toFixed(2)); 
        return; 
    }
    
    const clienteFactura = {
        nombre: document.getElementById('facturaNombre').value || 'Consumidor Final',
        ruc: document.getElementById('facturaRUC').value || '9999999999999',
        email: document.getElementById('facturaEmail').value || '',
        direccion: document.getElementById('facturaDireccion').value || 'Av. Principal 123',
        metodoPago, recibido, cambio
    };
    
    const facturaNum = '001-001-' + String(Math.floor(Math.random()*99999999)).padStart(8,'0');
    const pedidoActual = { 
        cliente: { ...clienteFactura, mesa, tipoPedido: tipoPedidoActual }, 
        items: cartPOS.map(i => ({ 
            id: i.id, 
            nombre: i.nombre, 
            precio: i.precio, 
            emoji: i.emoji, 
            cantidad: i.cantidad, 
            sabor: i.sabor || null 
        })), 
        total, 
        factura: clienteFactura 
    };
    
    const facturaHTML = `<!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <title>Factura</title>
            <style>
                body{font-family:Arial;padding:20px;max-width:300px;margin:0 auto}
                h2{text-align:center;color:#c0392b}
                table{width:100%}
                td,th{padding:6px;border-bottom:1px solid #ddd;font-size:12px}
                .total{font-size:18px;font-weight:bold;color:#c0392b}
            </style>
        </head>
        <body>
            <h2>🔥 TITO BURGER</h2>
            <p><strong>Factura:</strong> ${facturaNum}</p>
            <p><strong>Fecha:</strong> ${new Date().toLocaleString()}</p>
            <p><strong>Cliente:</strong> ${clienteFactura.nombre}</p>
            <p><strong>RUC:</strong> ${clienteFactura.ruc}</p>
            <p><strong>Método:</strong> ${clienteFactura.metodoPago}</p>
            ${metodoPago === 'efectivo' ? `
                <p><strong>Recibido:</strong> $${recibido.toFixed(2)}</p>
                <p><strong>Cambio:</strong> $${cambio.toFixed(2)}</p>
            ` : ''}
            <table>
                <tr><th>Producto</th><th>Cant</th><th>Total</th></tr>
                ${pedidoActual.items.map(i => `
                    <tr>
                        <td>${i.emoji} ${i.nombre}${i.sabor ? ' (' + i.sabor + ')' : ''}</td>
                        <td>x${i.cantidad}</td>
                        <td>$${(i.precio*i.cantidad).toFixed(2)}</td>
                    </tr>
                `).join('')}
            </table>
            <p class="total">TOTAL: $${total.toFixed(2)}</p>
            <p style="text-align:center">Gracias por su visita</p>
        </body>
        </html>`;
    const blob = new Blob([facturaHTML], {type:'text/html'}); 
    const url = URL.createObjectURL(blob); 
    const a = document.createElement('a'); 
    a.href = url; 
    a.download = `Factura_TITO_${facturaNum}.html`; 
    a.click();
    
    if (clienteFactura.email && window.emailjs) { 
        emailjs.send('service_nj7glup', 'template_szgtsns', { 
            to_email: clienteFactura.email, 
            cliente_nombre: clienteFactura.nombre, 
            cliente_ruc: clienteFactura.ruc, 
            total: '$' + total.toFixed(2), 
            factura_numero: facturaNum, 
            items: pedidoActual.items.map(i => `${i.nombre}${i.sabor ? ' (' + i.sabor + ')' : ''} x${i.cantidad} - $${(i.precio*i.cantidad).toFixed(2)}`).join('\n'), 
            fecha: new Date().toLocaleString() 
        }).catch(()=>{}); 
    }
    
    if (tipoPedidoActual === 'mesa') {
        const mesasLocal = JSON.parse(localStorage.getItem('marketpos_mesas') || '[]');
        const mesaLocal = mesasLocal.find(x => x.numero === parseInt(mesa));
        if (mesaLocal) { 
            mesaLocal.estado = 'libre'; 
            mesaLocal.orden = []; 
            localStorage.setItem('marketpos_mesas', JSON.stringify(mesasLocal)); 
        }
        try { 
            const res = await fetch('/api/mesas'); 
            const apiMesas = await res.json(); 
            const mesaAPI = apiMesas.find(x => x.numero === parseInt(mesa)); 
            if (mesaAPI) { 
                await fetch('/api/mesas/' + mesaAPI.id, { 
                    method: 'PATCH', 
                    headers: { 'Content-Type': 'application/json' }, 
                    body: JSON.stringify({ estado: 'libre', orden: [] }) 
                }); 
            } 
        } catch(e) {}
    }
    
    // Si es pedido para llevar, eliminar de la lista después de cobrar
    if (tipoPedidoActual === 'llevar' || tipoPedidoActual === 'delivery') {
        // Buscar el pedido original para eliminarlo
        const pedidosOnline = JSON.parse(localStorage.getItem('marketpos_pedidos_online') || '[]');
        const pedidosCocina = JSON.parse(localStorage.getItem('cocina_pedidos') || '[]');
        
        // Buscar por nombre y total para identificar el pedido
        const nombreCliente = document.getElementById('facturaNombre').value || '';
        const totalCobrado = total;
        
        // Buscar en pedidos online
        let pedidoEliminar = pedidosOnline.find(p => 
            p.cliente?.nombre === nombreCliente && 
            Math.abs((p.total || 0) - totalCobrado) < 0.01
        );
        
        if (pedidoEliminar) {
            const nuevosOnline = pedidosOnline.filter(p => p.id !== pedidoEliminar.id);
            localStorage.setItem('marketpos_pedidos_online', JSON.stringify(nuevosOnline));
            
            // También eliminar de cocina
            const nuevosCocina = pedidosCocina.filter(p => p.id !== pedidoEliminar.id);
            localStorage.setItem('cocina_pedidos', JSON.stringify(nuevosCocina));
        }
    }
    
    let mensaje = '✅ Cobro realizado - Factura: ' + facturaNum + ' - Método: ' + metodoPago;
    if (metodoPago === 'efectivo') mensaje += ' - Cambio: $' + cambio.toFixed(2);
    alert(mensaje);
    
    cartPOS = []; 
    renderCartPOS();
    document.getElementById('clienteFactura').style.display = 'none';
    document.getElementById('facturaNombre').value = '';
    document.getElementById('facturaRUC').value = '';
    document.getElementById('facturaEmail').value = '';
    document.getElementById('facturaDireccion').value = '';
    document.getElementById('montoRecibido') && (document.getElementById('montoRecibido').value = '');
    document.getElementById('cambioDisplay') && (document.getElementById('cambioDisplay').style.display = 'none');
    document.getElementById('metodoPago')?.remove();
    document.getElementById('efectivoSection')?.remove();
    
    // Actualizar lista de pedidos para llevar
    renderizarPedidosLlevar();
}

function logout() { 
    localStorage.clear(); 
    location.reload(); 
}

// ============================================ //
// EVENT LISTENERS                             //
// ============================================ //

document.getElementById('tipoPedidoPOS').addEventListener('change', function() {
    tipoPedidoActual = this.value;
    const facturaDiv = document.getElementById('clienteFactura');
    const mesaInput = document.getElementById('mesaInputPOS');
    if (this.value === 'mesa') { 
        facturaDiv.style.display = 'none'; 
        mesaInput.style.display = 'block'; 
    } else { 
        facturaDiv.style.display = 'block'; 
        mesaInput.style.display = 'none'; 
    }
});

// Cerrar modal al hacer clic fuera
document.addEventListener('click', function(e) {
    const modal = document.getElementById('saborModal');
    if (e.target === modal) {
        cerrarNuevoSabor();
    }
});

// Cerrar con tecla ESC
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        cerrarNuevoSabor();
    }
});

// ============================================ //
// ANIMACIÓN SHAKE PARA VALIDACIONES           //
// ============================================ //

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

// ============================================ //
// INICIALIZACIÓN FINAL                        //
// ============================================ //

setInterval(renderizarMesasPOS, 5000);
setInterval(renderizarPedidosLlevar, 5000);
renderProductsPOS();