import React, { useState } from "react";
import FormularioCompra from "../componentes/Formulario.jsx";
import CuponDescuento from "../componentes/CuponDescuento.jsx";

export default function Pago({ carrito, onConfirmarPago }) {
  const [descuento, setDescuento] = useState(0);
  const [mensajeCupon, setMensajeCupon] = useState("");

  const total = carrito.reduce(
    (acc, item) => acc + item.precio * item.cantidad,
    0
  );
  const totalConDescuento = total - descuento;

  const aplicarCupon = (cupon) => {
    if (cupon === "DESCUENTO10") {
      setDescuento(total * 0.1);
      setMensajeCupon("Cupón aplicado: 10% de descuento");
    } else {
      setDescuento(0);
      setMensajeCupon("Cupón inválido");
    }
  };

  return (
    <div className="pago">
      <h2>Pantalla de Pago</h2>
      <div className="carrito-lista">
        {carrito.map((item, index) => (
          <div className="carrito-item" key={index}>
            <h3>{item.nombre}</h3>
            <p>Precio unitario: ${item.precio}</p>
            <p>Cantidad: {item.cantidad}</p>
            <p>Subtotal: ${item.precio * item.cantidad}</p>
          </div>
        ))}
      </div>
      <CuponDescuento aplicarCupon={aplicarCupon} />
      {mensajeCupon && <div className="mensaje-cupon">{mensajeCupon}</div>}
      <h3>Total: ${totalConDescuento}</h3>
      <FormularioCompra onComprar={onConfirmarPago} />
    </div>
  );
}
