requireCliente();

let todosLosProductos = [];
let categoriaActual = 'repuestos';

document.getElementById('saludo-cliente').textContent = `Pedido de ${getCliente()}`;

// Cambio de categoría con los botones
document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        categoriaActual = btn.dataset.cat;
        renderProductos();
    });
});

async function cargarProductos() {
    const container = document.getElementById('productos-container');
    try {
        // Pedimos solo los productos activos a nuestra API
        const res = await fetch(`${API_URL}/products?activos=true`);
        const data = await res.json();
        todosLosProductos = data.payload || [];
        renderProductos();
    } catch (error) {
        console.error('Error al cargar productos:', error);
        container.innerHTML = '<p>No se pudieron cargar los productos. Verificá que el backend esté corriendo.</p>';
    }
}

function renderProductos() {
    const container = document.getElementById('productos-container');
    const carrito = getCarrito();
    const filtrados = todosLosProductos.filter(p => p.categoria === categoriaActual);

    if (filtrados.length === 0) {
        container.innerHTML = '<p>No hay productos activos en esta categoría.</p>';
        return;
    }

    container.innerHTML = '';
    filtrados.forEach(prod => {
        const enCarrito = carrito.find(item => item.id === prod.id);
        const card = document.createElement('article');
        card.className = 'product-card';
        card.innerHTML = `
            <img src="${prod.imagen}" alt="${prod.nombre}">
            <div class="product-body">
                <h3>${prod.nombre}</h3>
                <p class="price">$${Number(prod.precio).toLocaleString('es-AR')}</p>
                ${enCarrito ? `<small style="color: var(--success);">En carrito: ${enCarrito.cantidad}</small>` : ''}
            </div>
            <div class="product-actions">
                <button class="btn btn-primary btn-add">+ Agregar</button>
                ${enCarrito ? `<button class="btn btn-danger btn-remove">Quitar</button>` : ''}
            </div>
        `;

        card.querySelector('.btn-add').addEventListener('click', () => agregarAlCarrito(prod));
        const btnRemove = card.querySelector('.btn-remove');
        if (btnRemove) {
            btnRemove.addEventListener('click', () => quitarDelCarrito(prod.id));
        }

        container.appendChild(card);
    });
}

function agregarAlCarrito(producto) {
    const carrito = getCarrito();
    const existente = carrito.find(item => item.id === producto.id);

    if (existente) {
        existente.cantidad += 1;
    } else {
        carrito.push({
            id: producto.id,
            nombre: producto.nombre,
            precio: Number(producto.precio),
            imagen: producto.imagen,
            cantidad: 1
        });
    }

    saveCarrito(carrito);
    renderProductos();
}

function quitarDelCarrito(id) {
    const carrito = getCarrito().filter(item => item.id !== id);
    saveCarrito(carrito);
    renderProductos();
}

cargarProductos();