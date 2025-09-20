import { useState, useEffect } from "react";

const API = "/api/";

function App() {
  const [productos, setProductos] = useState([]);
  const [form, setForm] = useState({ id: null, titulo: "", precio: "" });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    cargar();
  }, []);

  async function cargar() {
    setLoading(true);
    const res = await fetch(API);
    const data = await res.json();
    setProductos(data);
    setLoading(false);
  }

  async function manejarSubmit(e) {
    e.preventDefault();
    const body = { titulo: form.titulo.trim(), precio: Number(form.precio) };
    if (!body.titulo || Number.isNaN(body.precio)) {
      return alert("Datos invalidos");
    }
    if (form.id == null) {
      const res = await fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (res.ok) {
        setForm({ id: null, titulo: "", precio: "" });
        cargar();
      }
    } else {
      const res = await fetch(`${API}/${form.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (res.ok) {
        setForm({ id: null, titulo: "", precio: "" });
        cargar();
      }
    }
  }

  function editar(p) {
    setForm({ id: p.id, titulo: p.titulo, precio: p.precio });
  }

  async function eliminar(id) {
    if (!confirm("Seguro que desea eliminar?")) return;
    const res = await fetch(`${API}/${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      cargar();
    }
  }

  return (
    <div
      style={{ maxWidth: 720, margin: "2rem auto", fontFamily: "system-auto" }}
    >
      <h1>CRUD de productos (Flask + React)</h1>
      <form className="crud-form" onSubmit={manejarSubmit}>
        <div className="crud-form-row-horizontal">
          <div className="crud-form-col">
            <label htmlFor="titulo" className="crud-label">Título</label>
            <input
              id="titulo"
              className="crud-input"
              type="text"
              placeholder="Ej: Camiseta"
              value={form.titulo}
              onChange={(e) => setForm({ ...form, titulo: e.target.value })}
              autoComplete="off"
            />
          </div>
          <div className="crud-form-col">
            <label htmlFor="precio" className="crud-label">Precio</label>
            <input
              id="precio"
              className="crud-input"
              type="number"
              placeholder="Ej: 25000"
              value={form.precio}
              onChange={(e) => setForm({ ...form, precio: e.target.value })}
              min="0"
              step="any"
            />
          </div>
        </div>
        <div className="crud-form-actions">
          <button className="btn" type="submit">
            {form.id == null ? "Crear" : "Actualizar"}
          </button>
          {form.id != null && (
            <button
              className="btn"
              type="button"
              onClick={() => setForm({ id: null, titulo: "", precio: "" })}
            >
              Cancelar
            </button>
          )}
        </div>
      </form>

      {loading ? (
        <p>Cargando...</p>
      ) : productos.length === 0 ? (
        <p>No hay productos</p>
      ) : (
        <table
          width="100%"
          border="1"
          cellPadding="8"
          style={{ borderCollapse: "collapse" }}
        >
          <thead>
            <tr style={{ textAlign: "left", borderBottom: "1px solid #ddd" }}>
              <th>ID</th>
              <th>Titulo</th>
              <th>Precio</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {productos.map((p) => (
              <tr
                key={p.id}
                style={{ textAlign: "left", borderBottom: "1px solid #ddd" }}
              >
                <td>{p.id}</td>
                <td>{p.titulo}</td>
                <td>{p.precio}</td>
                <td>
                  <button onClick={() => editar(p)}>Editar</button>
                  <button onClick={() => eliminar(p.id)}>Eliminar</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default App;