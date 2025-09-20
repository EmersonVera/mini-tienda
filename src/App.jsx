
import React, { useState } from "react";
import "./App.css";
import Catalogo from "./paginas/Catalogo.jsx";
import Carrito from "./componentes/Carrito.jsx";
import Admin from "./paginas/Admin.jsx";
import ClaroaOscuro from "./componentes/ClaroaOscuro.jsx";
import LiveDashboard from "./componentes/LiveDashboard.jsx";
import InicioSesion from "./componentes/InicioSesion.jsx";

function App() {
  const [carrito, setCarrito] = useState([]);
  const [pestana, setPestana] = useState("catalogo");
  const [rolUsuario, setRolUsuario] = useState(null); // null, "usuario", "admin"

  const handleSeleccionarRol = (rol) => {
    setRolUsuario(rol);
    // Establecer pestaña inicial según el rol
    if (rol === "usuario") {
      setPestana("catalogo");
    } else if (rol === "admin") {
      setPestana("admin");
    }
  };

  const handleVolverInicio = () => {
    setRolUsuario(null);
    setPestana("catalogo");
    setCarrito([]);
  };

  const agregarAlCarrito = (producto, cantidad = 1) => {
    setCarrito((prev) => {
      const idx = prev.findIndex(
        (item) => item.id === producto.id
      );
      if (idx !== -1) {
        // Ya existe, sumar cantidad
        const nuevo = [...prev];
        nuevo[idx] = {
          ...nuevo[idx],
          cantidad: nuevo[idx].cantidad + cantidad,
        };
        return nuevo;
      } else {
        // Nuevo producto
        return [...prev, { ...producto, cantidad }];
      }
    });
  };

  // Si no hay rol seleccionado, mostrar pantalla de inicio
  if (!rolUsuario) {
    return (
      <>
        <nav style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "1rem 2rem",
          backgroundColor: "var(--nav-bg, #f8f9fa)",
          borderBottom: "1px solid var(--border-color, #ddd)"
        }}>
          <h2 style={{ margin: 0, color: "var(--text-color, #000)" }}>Mini Tienda</h2>
          <ClaroaOscuro />
        </nav>
        <InicioSesion onSeleccionarRol={handleSeleccionarRol} />
      </>
    );
  }

  // Navegación condicional según el rol
  const renderNavegacion = () => {
    if (rolUsuario === "usuario") {
      return (
        <>
          <button
            onClick={() => setPestana("catalogo")}
            style={{
              backgroundColor: pestana === "catalogo" ? "#4CAF50" : "transparent",
              color: pestana === "catalogo" ? "#fff" : "var(--text-color, #000)",
              border: "none",
              padding: "8px 16px",
              borderRadius: "6px",
              cursor: "pointer"
            }}
          >
            Catálogo
          </button>
          <button
            onClick={() => setPestana("carrito")}
            style={{
              backgroundColor: pestana === "carrito" ? "#4CAF50" : "transparent",
              color: pestana === "carrito" ? "#fff" : "var(--text-color, #000)",
              border: "none",
              padding: "8px 16px",
              borderRadius: "6px",
              cursor: "pointer"
            }}
          >
            Carrito ({carrito.length})
          </button>
        </>
      );
    } else if (rolUsuario === "admin") {
      return (
        <>
          <button
            onClick={() => setPestana("admin")}
            style={{
              backgroundColor: pestana === "admin" ? "#2196F3" : "transparent",
              color: pestana === "admin" ? "#fff" : "var(--text-color, #000)",
              border: "none",
              padding: "8px 16px",
              borderRadius: "6px",
              cursor: "pointer"
            }}
          >
            Admin
          </button>
          <button
            onClick={() => setPestana("datos")}
            style={{
              backgroundColor: pestana === "datos" ? "#2196F3" : "transparent",
              color: pestana === "datos" ? "#fff" : "var(--text-color, #000)",
              border: "none",
              padding: "8px 16px",
              borderRadius: "6px",
              cursor: "pointer"
            }}
          >
            Datos
          </button>
        </>
      );
    }
  };

  return (
    <>
      <nav style={{
        display: "flex",
        gap: 16,
        marginBottom: 24,
        alignItems: 'center',
        padding: "1rem",
        backgroundColor: "var(--nav-bg, #f8f9fa)",
        borderBottom: "1px solid var(--border-color, #ddd)"
      }}>
        <div style={{ display: "flex", gap: 16 }}>
          {renderNavegacion()}
        </div>
        <div style={{ marginLeft: 'auto', display: "flex", gap: 16, alignItems: "center" }}>
          <span style={{
            color: "var(--text-color, #000)",
            fontSize: "0.9rem",
            fontWeight: "bold"
          }}>
            {rolUsuario === "usuario" ? "👤 Usuario" : "⚙️ Administrador"}
          </span>
          <button
            onClick={handleVolverInicio}
            style={{
              backgroundColor: "#ff6b6b",
              color: "#fff",
              border: "none",
              padding: "6px 12px",
              borderRadius: "6px",
              cursor: "pointer",
              fontSize: "0.9rem"
            }}
          >
            Volver al Inicio
          </button>
          <ClaroaOscuro />
        </div>
      </nav>
      {/* Renderizado condicional según rol y pestaña */}
      {rolUsuario === "usuario" && (
        <>
          {pestana === "catalogo" && (
            <Catalogo agregarAlCarrito={agregarAlCarrito} />
          )}
          {pestana === "carrito" && (
            <Carrito carrito={carrito} setCarrito={setCarrito} />
          )}
        </>
      )}

      {rolUsuario === "admin" && (
        <>
          {pestana === "admin" && <Admin />}
          {pestana === "datos" && <LiveDashboard />}
        </>
      )}
    </>
  );
}

export default App;