const ticket = JSON.parse(localStorage.getItem('vln_ticket'));

if (!ticket) {
    window.location.href = 'index.html';
} else {
    document.getElementById('t-id').textContent = ticket.ventaId;
    document.getElementById('t-cliente').textContent = ticket.cliente;
    document.getElementById('t-fecha').textContent = ticket.fecha;
    document.getElementById('t-total').textContent = Number(ticket.total).toLocaleString('es-AR');

    const tbody = document.getElementById('t-items');
    ticket.productos.forEach(p => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${p.nombre}</td>
            <td>${p.cantidad}</td>
            <td>$${(p.precio * p.cantidad).toLocaleString('es-AR')}</td>
        `;
        tbody.appendChild(tr);
    });
}

// Generar y descargar PDF con jsPDF
document.getElementById('btn-pdf').addEventListener('click', () => {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    doc.setFontSize(18);
    doc.text('VLNRepuestos - Ticket de Compra', 20, 20);

    doc.setFontSize(12);
    doc.text(`Comprobante #: ${ticket.ventaId}`, 20, 32);
    doc.text(`Cliente: ${ticket.cliente}`, 20, 40);
    doc.text(`Fecha: ${ticket.fecha}`, 20, 48);

    doc.line(20, 54, 190, 54);

    let y = 64;
    ticket.productos.forEach(p => {
        const subtotal = (p.precio * p.cantidad).toLocaleString('es-AR');
        doc.text(`${p.cantidad}x ${p.nombre}`, 20, y);
        doc.text(`$${subtotal}`, 160, y);
        y += 10;
    });

    doc.line(20, y, 190, y);
    doc.setFontSize(14);
    doc.text(`TOTAL: $${Number(ticket.total).toLocaleString('es-AR')}`, 20, y + 12);

    doc.save(`ticket-vln-${ticket.ventaId}.pdf`);
});

// Reiniciar el autoservicio al salir
document.getElementById('btn-salir').addEventListener('click', () => {
    localStorage.removeItem('vln_cliente');
    localStorage.removeItem('vln_carrito');
    localStorage.removeItem('vln_ticket');
    window.location.href = 'index.html';
});