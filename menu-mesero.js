let cart = [];
let activeCategory = 'hamburguesas';
let mesaActual = '1';
let modoEdicion = false;
let pedidoIdEdicion = null;

// Variables globales para sabores
let saborSeleccionado = [];
let currentProduct = null;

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
        { id: 16, nombre: "4 ALITAS", precio: 6.00, categoria: "alitas", emoji: "🍗", img: "https://images.unsplash.com/photo-1605710379250-f332254b96de?w=200", desc: "8 piezas · Elige 1-2 sabores", piezas: 8, saboresMin: 1, saboresMax: 2 },
        { id: 17, nombre: "8 ALITAS", precio: 10.00, categoria: "alitas", emoji: "🍗", img: "https://images.unsplash.com/photo-1605710379250-f332254b96de?w=200", desc: "16 piezas · Elige 2-3 sabores", piezas: 16, saboresMin: 2, saboresMax: 3 },
        { id: 18, nombre: "12 ALITAS", precio: 14.00, categoria: "alitas", emoji: "🍗", img: "https://images.unsplash.com/photo-1605710379250-f332254b96de?w=200", desc: "24 piezas · Elige 2-4 sabores", piezas: 24, saboresMin: 2, saboresMax: 4 },
        { id: 19, nombre: "15 ALITAS", precio: 16.00, categoria: "alitas", emoji: "🍗", img: "https://images.unsplash.com/photo-1605710379250-f332254b96de?w=200", desc: "30 piezas · Elige 2-4 sabores", piezas: 30, saboresMin: 2, saboresMax: 4 },
        { id: 20, nombre: "20 ALITAS", precio: 21.00, categoria: "alitas", emoji: "🍗", img: "https://images.unsplash.com/photo-1605710379250-f332254b96de?w=200", desc: "40 piezas · Elige 3-5 sabores", piezas: 40, saboresMin: 3, saboresMax: 5 },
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

function calculateTotal() { return cart.reduce((s, i) => s + i.precio * i.cantidad, 0); }
function updateCartCount() { const el = document.getElementById('cartCount'); if (el) el.textContent = cart.reduce((s, i) => s + i.cantidad, 0); }

// =========================================================
// TOAST NOTIFICATIONS
// =========================================================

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

// =========================================================
// CATEGORÍAS Y PRODUCTOS
// =========================================================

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

// =========================================================
// AGREGAR AL CARRITO
// =========================================================

function addToCart(id) {
    const p = getMenuData().find(x => x.id === id);
    if (!p) return;
    
    if (p.categoria === 'alitas') {
        currentProduct = p;
        openSaborModal();
    } else {
        agregarAlCarrito(p, null);
    }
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
            sabor: sabor 
        }); 
    }
    updateCartFloat(); 
    updateCartCount();
    showToast(`✅ ${p.nombre} agregado al carrito`, 'success');
    if (navigator.vibrate) navigator.vibrate(10);
}

// =========================================================
// MODAL DE SABORES
// =========================================================

function openSaborModal() {
    saborSeleccionado = [];
    document.querySelectorAll('.sabor-card').forEach(card => {
        card.classList.remove('selected');
    });
    updateSelectedList();
    document.getElementById('modalSabores').style.display = 'flex';
    document.body.style.overflow = 'hidden';
}

function closeSaborModal() {
    document.getElementById('modalSabores').style.display = 'none';
    document.body.style.overflow = '';
    currentProduct = null;
}

function updateSelectedList() {
    const container = document.getElementById('selectedSaboresList');
    if (!container) return;
    
    if (saborSeleccionado.length === 0) {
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
    saborSeleccionado.splice(index, 1);
    const saboresNombres = saborSeleccionado.map(s => s.nombre);
    document.querySelectorAll('.sabor-card').forEach(card => {
        const saborNombre = card.dataset.sabor;
        if (saboresNombres.includes(saborNombre)) {
            card.classList.add('selected');
        } else {
            card.classList.remove('selected');
        }
    });
    updateSelectedList();
}

function confirmarSabores() {
    if (!currentProduct) return;
    
    if (saborSeleccionado.length === 0) {
        showToast('⚠️ Selecciona al menos un sabor para tus alitas', 'error');
        return;
    }
    
    const saboresStr = saborSeleccionado.map(s => s.nombre).join(', ');
    agregarAlCarrito(currentProduct, saboresStr);
    closeSaborModal();
}

// =========================================================
// CARRITO - CON FUNCIÓN QUE OCULTA EL BOTÓN
// =========================================================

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

// =========================================================
// IR AL CARRITO - OCULTA EL BOTÓN FLOTANTE
// =========================================================
function goToCart() { 
    // Ocultar el carrito flotante
    const floatEl = document.getElementById('cartFloat');
    if (floatEl) {
        floatEl.style.display = 'none';
        floatEl.classList.remove('active');
    }
    
    renderCartItems(); 
    document.getElementById('modalCart').style.display = 'flex'; 
    document.body.style.overflow = 'hidden';
}

// =========================================================
// CERRAR CARRITO - MUESTRA EL BOTÓN FLOTANTE SI HAY PRODUCTOS
// =========================================================
function closeCart() { 
    document.getElementById('modalCart').style.display = 'none'; 
    document.body.style.overflow = '';
    
    // Mostrar el carrito flotante nuevamente si hay productos
    const count = cart.reduce((s, i) => s + i.cantidad, 0);
    if (count > 0) {
        const floatEl = document.getElementById('cartFloat');
        if (floatEl) {
            floatEl.style.display = 'flex';
            floatEl.classList.add('active');
        }
    }
}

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
                ${i.sabor ? '<br><small style="color:var(--fire-light);">🔥 ' + i.sabor + '</small>' : ''}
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

// =========================================================
// CAMBIAR CANTIDAD
// =========================================================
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
    
    // Si el carrito queda vacío, ocultar el botón flotante
    if (cart.length === 0) {
        const floatEl = document.getElementById('cartFloat');
        if (floatEl) {
            floatEl.style.display = 'none';
            floatEl.classList.remove('active');
        }
    }
}

// =========================================================
// CONFIRMAR PEDIDO
// =========================================================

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

// =========================================================
// CARGA DE PEDIDO EXISTENTE
// =========================================================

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

// =========================================================
// INICIALIZACIÓN
// =========================================================

document.addEventListener('DOMContentLoaded', () => {
    // Renderizar categorías
    const categoriesContainer = document.getElementById('categoriesContainer');
    if (categoriesContainer) {
        categoriesContainer.innerHTML = categories.map(c => `
            <button class="cat-item ${c.key === activeCategory ? 'active' : ''}" onclick="changeCategory('${c.key}', this)">${c.label}</button>
        `).join('');
    }
    
    // Eventos del modal de sabores
    const saboresGrid = document.getElementById('saboresGrid');
    if (saboresGrid) {
        saboresGrid.addEventListener('click', (e) => {
            const saborCard = e.target.closest('.sabor-card');
            if (saborCard) {
                const sabor = saborCard.dataset.sabor;
                const id = saborCard.dataset.id;
                
                if (saborCard.classList.contains('selected')) {
                    saborCard.classList.remove('selected');
                    saborSeleccionado = saborSeleccionado.filter(s => s.nombre !== sabor);
                } else {
                    saborCard.classList.add('selected');
                    saborSeleccionado.push({ id: id, nombre: sabor });
                }
                updateSelectedList();
            }
        });
    }
    
    // Cerrar modal al hacer clic fuera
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