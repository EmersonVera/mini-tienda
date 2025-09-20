export default function Producto({ nombre, precio, agregarAlCarrito }) {
  return (
    <>
      <h2>Producto: {nombre}</h2>
      <p>Precio: ${precio}</p>
      <button onClick={agregarAlCarrito}>Agregar al Carrito</button>
    </>
  );
}