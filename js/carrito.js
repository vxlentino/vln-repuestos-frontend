requireCliente();

const cartList = document.getElementById('cart-list');
const cartSummary = document.getElementById('cart-summary');
const cartTotalEl = document.getElementById('cart-total');
const modal = document.getElementById('confirm-modal');
const modalText = document.getElementById('modal-summary-text');

function calcularTotal(carrito) {
    return carrito.reduce((acc, item) => acc + item.precio * item.cantidad, 0);
}

function renderCarrito() {
    const carrito = getCarrito();
    cartList.innerHTML = '';

    if (carrito.length === 0) {
        cartList.innerHTML = `
            <div class="card">
                <p>Tu carrito está vacío.</p>
                <a href="productos.html" class="btn btn-primary">Ver productos</a>
            </div>
        `;
        cartSummary.classList.add('hidden');
        return;
    }

    cartSummary.classList.remove('hidden');

    carrito.forEach(item => {
        const div = document.createElement('div');
        div.className = 'cart-item';
        div.innerHTML = `
            <div class="cart-item-info">
                <img src="${item.imagen}" alt="${item.nombre}">
                <div>
                    <h4>${item.nombre}</h4>
                    <p class="price">$${item.precio.toLocaleString('es-AR')} c/u</p>
                    <small style="color: var(--muted);">
                        Subtotal: $${(item.precio * item.cantidad).toLocaleString('es-AR')}
                    </small>
                </div>
            </div>
            <div class="qty-controls">
                <button class="btn btn-secondary btn-minus">-</button>
                <strong>${item.cantidad}</strong>
                <button class="btn btn-secondary btn-plus">+</button>
                <button class="btn btn-danger btn-delete">Quitar</button>
            </div>
        `;

        div.querySelector('.btn-minus').addEventListener('click', () => cambiarCantidad(item.id, -1));
        div.querySelector('.btn-plus').addEventListener('click', () => cambiarCantidad(item.id, 1));
        div.querySelector('.btn-delete').addEventListener('click', () => eliminarProducto(item.id));

        cartList.appendChild(div);
    });

    cartTotalEl.textContent = `$${calcularTotal(carrito).toLocaleString('es-AR')}`;
}

function cambiarCantidad(id, delta) {
    let carrito = getCarrito();
    const item = carrito.find(p => p.id === id);
    if (!item) return;

    item.cantidad += delta;
    if (item.cantidad <= 0) {
        carrito = carrito.filter(p => p.id !== id);
    }

    saveCarrito(carrito);
    renderCarrito();
}

function eliminarProducto(id) {
    const carrito = getCarrito().filter(p => p.id !== id);
    saveCarrito(carrito);
    renderCarrito();
}

// Abrir modal de confirmación
document.getElementById('btn-finalizar').addEventListener('click', () => {
    const total = calcularTotal(getCarrito());
    modalText.textContent = `¿Confirmás tu compra por un total de $${total.toLocaleString('es-AR')}?`;
    modal.classList.remove('hidden');
});

document.getElementById('modal-cancel').addEventListener('click', () => {
    modal.classList.add('hidden');
});

// Enviar venta al backend (POST /api/sales)
document.getElementById('modal-confirm').addEventListener('click', async () => {
    const carrito = getCarrito();
    const nombre_usuario = getCliente();
    const precio_total = calcularTotal(carrito);

    const payload = {
        nombre_usuario,
        precio_total,
        productos: carrito.map(item => ({
            id_producto: item.id,
            cantidad: item.cantidad
        }))
    };

    try {
        const res = await fetch(`${API_URL}/sales`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        const data = await res.json();
        if (!res.ok) {
            alert(data.message || 'No se pudo registrar la venta.');
            return;
        }

        // Guardamos los datos para mostrarlos en ticket.html
        const ticketData = {
            ventaId: data.ventaId,
            cliente: nombre_usuario,
            fecha: new Date().toLocaleString('es-AR'),
            productos: carrito,
            total: precio_total
        };
        localStorage.setItem('vln_ticket', JSON.stringify(ticketData));

        // Vaciamos el carrito porque la compra ya se concretó
        localStorage.removeItem('vln_carrito');
        window.location.href = 'ticket.html';
    } catch (error) {
        console.error('Error al confirmar compra:', error);
        alert('Error de conexión con el servidor.');
    }
});

renderCarrito();