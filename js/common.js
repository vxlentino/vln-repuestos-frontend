const API_URL = 'http://localhost:3000/api';

// --- Manejo de Tema (Claro / Oscuro) ---
function initTheme() {
    // Cambiá 'dark' por 'light' en initTheme():
    const savedTheme = localStorage.getItem('vln_theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
    updateThemeButton(savedTheme);

    const btnTheme = document.getElementById('btn-theme');
    if (btnTheme) {
        btnTheme.addEventListener('click', () => {
            const current = document.documentElement.getAttribute('data-theme');
            const next = current === 'dark' ? 'light' : 'dark';
            document.documentElement.setAttribute('data-theme', next);
            localStorage.setItem('vln_theme', next);
            updateThemeButton(next);
        });
    }
}

// Y en updateThemeButton(theme):
function updateThemeButton(theme) {
    const btnTheme = document.getElementById('btn-theme');
    if (btnTheme) {
        btnTheme.textContent = theme === 'dark' ? 'Modo Claro' : 'Modo Oscuro';
    }
}

// --- Manejo de Cliente y Carrito en localStorage ---
function getCliente() {
    return localStorage.getItem('vln_cliente') || '';
}

function getCarrito() {
    return JSON.parse(localStorage.getItem('vln_carrito')) || [];
}

function saveCarrito(carrito) {
    localStorage.setItem('vln_carrito', JSON.stringify(carrito));
    updateCartBadge();
}

function updateCartBadge() {
    const badge = document.getElementById('cart-count');
    if (!badge) return;
    const totalItems = getCarrito().reduce((acc, item) => acc + item.cantidad, 0);
    badge.textContent = totalItems;
}

// Protege pantallas internas: si el cliente no ingresó su nombre, vuelve a bienvenida
function requireCliente() {
    if (!getCliente()) {
        window.location.href = 'index.html';
    }
}

document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    updateCartBadge();
});