import React from "react";

export default function BarraBusqueda({ onBuscar }) {
  return (
    <div className="barra-busqueda">
      <span className="icono-lupa" aria-label="Buscar">🔍</span>
      <input
        type="text"
        placeholder="Buscar productos..."
        onChange={(e) => onBuscar(e.target.value)}
      />
    </div>
  );
}
