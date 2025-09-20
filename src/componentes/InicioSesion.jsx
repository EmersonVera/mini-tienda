import React from "react";

export default function InicioSesion({ onSeleccionarRol }) {
  return (
    <div style={{
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      minHeight: "80vh",
      padding: "2rem",
      backgroundColor: "var(--bg-color, #fff)",
      color: "var(--text-color, #000)"
    }}>
      <div style={{
        textAlign: "center",
        marginBottom: "3rem",
        maxWidth: "600px"
      }}>
        <h1 style={{
          fontSize: "3rem",
          marginBottom: "1rem",
          color: "var(--text-color, #000)",
          fontWeight: "bold"
        }}>
          Mini Tienda
        </h1>
        <p style={{
          fontSize: "1.2rem",
          color: "var(--text-muted, #666)",
          marginBottom: "2rem"
        }}>
          Selecciona cómo deseas ingresar a la aplicación
        </p>
      </div>

      <div style={{
        display: "flex",
        gap: "2rem",
        flexWrap: "wrap",
        justifyContent: "center"
      }}>
        {/* Opción Usuario */}
        <div style={{
          backgroundColor: "var(--card-bg, #f9f9f9)",
          border: "2px solid var(--border-color, #ddd)",
          borderRadius: "12px",
          padding: "2rem",
          width: "280px",
          textAlign: "center",
          cursor: "pointer",
          transition: "all 0.3s ease",
          boxShadow: "0 4px 6px rgba(0,0,0,0.1)"
        }}
        onMouseEnter={(e) => {
          e.target.style.transform = "translateY(-5px)";
          e.target.style.boxShadow = "0 8px 15px rgba(0,0,0,0.2)";
          e.target.style.borderColor = "#4CAF50";
        }}
        onMouseLeave={(e) => {
          e.target.style.transform = "translateY(0)";
          e.target.style.boxShadow = "0 4px 6px rgba(0,0,0,0.1)";
          e.target.style.borderColor = "var(--border-color, #ddd)";
        }}
        onClick={() => onSeleccionarRol("usuario")}
        >
          <div style={{
            fontSize: "4rem",
            marginBottom: "1rem",
            color: "#4CAF50"
          }}>
            👤
          </div>
          <h3 style={{
            margin: "0 0 1rem 0",
            color: "var(--text-color, #000)",
            fontSize: "1.5rem"
          }}>
            Usuario
          </h3>
          <p style={{
            margin: "0",
            color: "var(--text-muted, #666)",
            fontSize: "1rem",
            lineHeight: "1.4"
          }}>
            Accede al catálogo de productos y realiza tus compras de manera sencilla.
          </p>
          <ul style={{
            textAlign: "left",
            margin: "1rem 0 0 0",
            paddingLeft: "1.5rem",
            color: "var(--text-muted, #666)"
          }}>
            <li>Ver catálogo de productos</li>
            <li>Agregar productos al carrito</li>
            <li>Realizar pedidos</li>
          </ul>
        </div>

        {/* Opción Administrador */}
        <div style={{
          backgroundColor: "var(--card-bg, #f9f9f9)",
          border: "2px solid var(--border-color, #ddd)",
          borderRadius: "12px",
          padding: "2rem",
          width: "280px",
          textAlign: "center",
          cursor: "pointer",
          transition: "all 0.3s ease",
          boxShadow: "0 4px 6px rgba(0,0,0,0.1)"
        }}
        onMouseEnter={(e) => {
          e.target.style.transform = "translateY(-5px)";
          e.target.style.boxShadow = "0 8px 15px rgba(0,0,0,0.2)";
          e.target.style.borderColor = "#2196F3";
        }}
        onMouseLeave={(e) => {
          e.target.style.transform = "translateY(0)";
          e.target.style.boxShadow = "0 4px 6px rgba(0,0,0,0.1)";
          e.target.style.borderColor = "var(--border-color, #ddd)";
        }}
        onClick={() => onSeleccionarRol("admin")}
        >
          <div style={{
            fontSize: "4rem",
            marginBottom: "1rem",
            color: "#2196F3"
          }}>
            ⚙️
          </div>
          <h3 style={{
            margin: "0 0 1rem 0",
            color: "var(--text-color, #000)",
            fontSize: "1.5rem"
          }}>
            Administrador
          </h3>
          <p style={{
            margin: "0",
            color: "var(--text-muted, #666)",
            fontSize: "1rem",
            lineHeight: "1.4"
          }}>
            Gestiona productos y visualiza estadísticas de ventas.
          </p>
          <ul style={{
            textAlign: "left",
            margin: "1rem 0 0 0",
            paddingLeft: "1.5rem",
            color: "var(--text-muted, #666)"
          }}>
            <li>Administrar productos (CRUD)</li>
            <li>Ver dashboard de ventas</li>
            <li>Generar datos de prueba</li>
          </ul>
        </div>
      </div>

      <div style={{
        marginTop: "3rem",
        textAlign: "center",
        color: "var(--text-muted, #666)"
      }}>
        <p>Selecciona el tipo de acceso que mejor se ajuste a tus necesidades</p>
      </div>
    </div>
  );
}