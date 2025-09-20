import React, { useState } from "react";
import FormularioCompra from "./Formulario.jsx";
import CuponDescuento from "./CuponDescuento.jsx";

export default function Carrito({ carrito, setCarrito }) {
  const [descuento, setDescuento] = useState(0);
  const [cuponAplicado, setCuponAplicado] = useState("");
  const total = carrito.reduce(
    (acc, item) => acc + item.precio * item.cantidad,
    0
  );

  function aplicarCupon(cupon) {
    if (cupon === "DESCUENTO10") {
      setDescuento(0.1);
      setCuponAplicado("Cupón aplicado: 10% de descuento");
    } else {
      setDescuento(0);
      setCuponAplicado("Cupón no válido");
    }
  }

  const totalConDescuento = total - total * descuento;

  return (
    <>
      <h2>Carrito de Compras</h2>
      <div className="carrito-lista">
        {carrito.map((item, index) => (
          <div className="carrito-item" key={index}>
            <h3>{item.titulo}</h3>
            <p>Precio unitario: ${item.precio}</p>
            <p>Cantidad: {item.cantidad}</p>
            <p>Subtotal: ${item.precio * item.cantidad}</p>
          </div>
        ))}
      </div>
      <div style={{ margin: '1rem 0' }}>
        <CuponDescuento aplicarCupon={aplicarCupon} />
        {cuponAplicado && <div style={{ color: descuento ? 'green' : 'red' }}>{cuponAplicado}</div>}
      </div>
      <h3 className="carrito-total">Precio total: ${totalConDescuento.toFixed(2)}</h3>

      <hr />
      <FormularioCompra
        onComprar={(comprador) =>
          alert(
            `¡Gracias por tu compra, ${comprador.nombre}!\nTotal: $${totalConDescuento.toFixed(2)}\nTe contactaremos a ${comprador.email}`
          )
        }
        carrito={carrito}
        setCarrito={setCarrito}
      />
    </>
  );
}
