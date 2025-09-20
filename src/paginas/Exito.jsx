import React from "react";

export default function Exito({ onVolver }) {
  return (
    <div className="exito">
      <h2>¡Pedido confirmado!</h2>
      <p>Tu pago fue exitoso. Pronto recibirás tu pedido.</p>
      <button className="btn" onClick={onVolver}>
        Regresar a la tienda
      </button>
    </div>
  );
}
