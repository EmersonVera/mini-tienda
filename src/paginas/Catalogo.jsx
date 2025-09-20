import React, { useState, useEffect } from "react";
import BarraBusqueda from "../componentes/BarraBusqueda.jsx";
import CuadriculaProducto from "../componentes/CuadriculaProducto.jsx";
import Encabezado from "../componentes/Encabezado.jsx";

export default function Catalogo({ agregarAlCarrito }) {
  const [busqueda, setBusqueda] = useState("");
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(false);

  useEffect(() => {
    async function cargar() {
      setCargando(true);
      try {
        const res = await fetch("/api/");
        const data = await res.json();
        setProductos(data);
      } catch {
        setProductos([]);
      }
      setCargando(false);
    }
    cargar();
  }, []);

  const productosFiltrados = productos.filter((p) =>
    (p.titulo || "").toLowerCase().includes(busqueda.toLowerCase())
  );

  return (
    <div className="catalogo-contenedor">
      <Encabezado />
      <div className="catalogo-card">
        <BarraBusqueda onBuscar={setBusqueda} />
        {cargando ? (
          <p style={{ margin: '2rem 0' }}>Cargando productos...</p>
        ) : (
          <CuadriculaProducto
            productos={productosFiltrados}
            agregarAlCarrito={agregarAlCarrito}
          />
        )}
      </div>
    </div>
  );
}
