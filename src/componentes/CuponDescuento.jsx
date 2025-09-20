import React, { useState } from "react";

export default function CuponDescuento({ aplicarCupon }) {
  const [cupon, setCupon] = useState("");
  return (
    <div className="cupon-descuento">
      <input
        type="text"
        placeholder="Ingresa tu cupón"
        value={cupon}
        onChange={(e) => setCupon(e.target.value)}
      />
      <button onClick={() => aplicarCupon(cupon)}>Aplicar cupón</button>
    </div>
  );
}
