import React, { useState } from "react";
import { crearPedido } from "../servicios/api.js";

function FormularioCompra({ onComprar, carrito, setCarrito }) {
  const [nombre, setNombre] = useState("");
  const [direccion, setDireccion] = useState("");
  const [email, setEmail] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!nombre || !direccion || !email) {
      setMensaje("Completa todos los campos");
      return;
    }
    if (carrito.length === 0) {
      setMensaje("El carrito está vacío");
      return;
    }

    setLoading(true);
    try {
      // Preparar items para el pedido
      const items = carrito.map(item => ({
        id: item.id,
        titulo: item.titulo,
        precio: item.precio,
        qty: item.cantidad
      }));

      const result = await crearPedido(nombre, email, items);
      setMensaje("¡Compra realizada con éxito!");
      setNombre("");
      setDireccion("");
      setEmail("");
      // Limpiar carrito después de compra exitosa
      setCarrito([]);
      onComprar({ nombre, direccion, email });
    } catch (error) {
      setMensaje("Error al procesar la compra: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="formulario-compra" onSubmit={handleSubmit}>
      <h3>Formulario de compra</h3>
      <input
        type="text"
        placeholder="Nombre completo"
        value={nombre}
        onChange={(e) => setNombre(e.target.value)}
      />
      <input
        type="text"
        placeholder="Dirección"
        value={direccion}
        onChange={(e) => setDireccion(e.target.value)}
      />
      <input
        type="email"
        placeholder="Correo electrónico"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <button type="submit" disabled={loading}>
        {loading ? "Procesando..." : "Comprar"}
      </button>
      {mensaje && <div className="mensaje-exito">{mensaje}</div>}
    </form>
  );
}

export default FormularioCompra;