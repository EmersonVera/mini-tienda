import React from "react";

export default function ItemCarrito({ item, quitarDelCarrito }) {
  return (
    <div className="item-carrito">
      <span>
        {item.nombre} x {item.cantidad}
      </span>
      <button onClick={() => quitarDelCarrito(item.id)}>Quitar</button>
    </div>
  );
}
