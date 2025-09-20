import React from "react";
import TarjetaProducto from "./TarjetaProducto.jsx";

export default function CuadriculaProducto({ productos, agregarAlCarrito }) {
  return (
    <div className="cuadricula-producto">
      {productos.map((producto) => (
        <div key={producto.id}>
          <TarjetaProducto
            producto={producto}
            agregarAlCarrito={agregarAlCarrito}
          />
        </div>
      ))}
    </div>
  );
}
