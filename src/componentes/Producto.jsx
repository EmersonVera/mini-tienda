import React, { useState } from "react";

export default function Producto({ nombre, precio, agregarAlCarrito }) {
  const [cantidad, setCantidad] = useState(1);

  const onAgregar = () => {
    if (cantidad > 0) {
      agregarAlCarrito(cantidad);
    }
  };

  return (
    <div className="producto-card">
      <div className="producto-header">
        <h2>Producto: {nombre}</h2>
        <span className="producto-precio">${precio}</span>
      </div>
      <div className="cantidad-row">
        <label htmlFor={`cantidad-${nombre}`}>Cantidad:</label>
        <input
          id={`cantidad-${nombre}`}
          className="cantidad-input"
          type="number"
          min={1}
          value={cantidad}
          onChange={(e) => setCantidad(Number(e.target.value))}
        />
      </div>
      <button className="btn" onClick={onAgregar}>Agregar al Carrito</button>
    </div>
  );
}
