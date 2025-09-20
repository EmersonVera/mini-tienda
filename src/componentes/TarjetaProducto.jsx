import React, { useState } from "react";

export default function TarjetaProducto({ producto, agregarAlCarrito }) {
  const [cantidad, setCantidad] = useState(1);
  return (
    <div className="tarjeta-producto">
  <h3>{producto.titulo}</h3>
      <p>Precio: ${producto.precio}</p>
      <input
        type="number"
        min="1"
        value={cantidad}
        onChange={(e) => setCantidad(Number(e.target.value))}
      />
      <button onClick={() => agregarAlCarrito(producto, cantidad)}>
        Agregar al carrito
      </button>
    </div>
  );
}
