from flask import Flask, Blueprint, jsonify, request, Response
from flask_cors import CORS
import sqlite3, time, random
from pathlib import Path
from datetime import datetime, timedelta
from threading import Event

BD_PATH = Path("db.sqlite3")

app = Flask(__name__)
CORS(app)

# Evento para notificaciones SSE
ventas_event = Event()

# Crear blueprint para API
api = Blueprint('api', __name__)


def get_conn():
    conn = sqlite3.connect(BD_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON;")
    return conn

def init_db():
    with get_conn() as conn:
        cursor = conn.cursor()
        cursor.execute('PRAGMA journal_mode = WAL;')
        cursor.executescript('''
            CREATE TABLE IF NOT EXISTS productos (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                titulo TEXT NOT NULL,
                precio REAL NOT NULL
            );
            CREATE TABLE IF NOT EXISTS pedidos (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                nombre TEXT NOT NULL,
                correo TEXT NOT NULL,
                creado_en TEXT NOT NULL
            );
            CREATE TABLE IF NOT EXISTS pedido_items (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                pedido_id INTEGER NOT NULL,
                producto_id INTEGER NOT NULL,
                cantidad INTEGER NOT NULL,
                precio_unitario REAL NOT NULL,
                FOREIGN KEY (pedido_id) REFERENCES pedidos(id) ON DELETE CASCADE,
                FOREIGN KEY (producto_id) REFERENCES productos(id)
            );
        ''')
        conn.commit()

@api.route('/', methods=['GET'])
def listar_productos():
    with get_conn() as conn:
        cursor = conn.cursor()
        cursor.execute('SELECT id, titulo, precio FROM productos ORDER BY id DESC')
        productos = [dict(row) for row in cursor.fetchall()]
        return jsonify(productos)


@api.route('/<int:pid>', methods=['GET'])
def obtener_producto(pid):
    with get_conn() as conn:
        cursor = conn.cursor()
        cursor.execute('SELECT id, titulo, precio FROM productos WHERE id = ?', (pid,))
        row = cursor.fetchone()
        if row:
            producto = dict(row)
            return jsonify(producto)
        else:
            return jsonify({'error': 'Producto no encontrado'}), 404

@api.route('/', methods=['POST'])
def crear_producto():
    from flask import request
    nuevo_producto = request.get_json(force=True)
    titulo = nuevo_producto.get('titulo')
    precio = nuevo_producto.get('precio')
    if not titulo or precio is None:
        return jsonify({'error': 'Datos incompletos'}), 400
    with get_conn() as conn:
        cursor = conn.cursor()
        cursor.execute('INSERT INTO productos (titulo, precio) VALUES (?, ?)', (titulo, precio))
        conn.commit()
        nuevo_id = cursor.lastrowid
        return jsonify({'id': nuevo_id, 'titulo': titulo, 'precio': precio}), 201
    

@api.route('/<int:pid>', methods=['PUT'])
def actualizar_producto(pid):
    from flask import request
    datos_actualizados = request.get_json(force=True)
    titulo = datos_actualizados.get('titulo')
    precio = datos_actualizados.get('precio')
    if not titulo or precio is None:
        return jsonify({'error': 'Datos incompletos'}), 400
    with get_conn() as conn:
        cursor = conn.cursor()
        cursor.execute('UPDATE productos SET titulo = ?, precio = ? WHERE id = ?', (titulo, precio, pid))
        conn.commit()
        if cursor.rowcount == 0:
            return jsonify({'error': 'Producto no encontrado'}), 404
        return jsonify({'id': pid, 'titulo': titulo, 'precio': precio})


@api.route('/<int:pid>', methods=['DELETE'])
def eliminar_producto(pid):
    with get_conn() as conn:
        cursor = conn.cursor()
        cursor.execute('DELETE FROM productos WHERE id = ?', (pid,))
        conn.commit()
        if cursor.rowcount == 0:
            return jsonify({'error': 'Producto no encontrado'}), 404
        return jsonify({'message': 'Producto eliminado'})

# -------- Pedidos --------
@api.route('/pedidos', methods=['POST'])
def crear_pedido():
    data = request.get_json(force=True) or {}
    nombre = str(data.get("nombre") or "").strip()
    correo = str(data.get("correo") or "").strip()
    items = data.get("items") or []

    if not nombre or not correo or not isinstance(items, list) or len(items) == 0:
        return jsonify({"error": "Datos incompletos"}), 400

    with get_conn() as conn:
        cur = conn.cursor()
        ts = datetime.now().isoformat(timespec="seconds")
        cur.execute("INSERT INTO pedidos(nombre, correo, creado_en) VALUES(?,?,?)", (nombre, correo, ts))
        pedido_id = cur.lastrowid

        for it in items:
            pid = it.get("id")
            titulo = str(it.get("titulo") or "").strip()
            qty = int(it.get("qty") or 1)
            try:
                precio_unit = float(it.get("precio"))
            except Exception:
                precio_unit = 0.0

            prod_row = None
            if pid is not None:
                prod_row = cur.execute("SELECT id, precio FROM productos WHERE id=?", (int(pid),)).fetchone()
            if prod_row is None and titulo:
                prod_row = cur.execute(
                    "SELECT id, precio FROM productos WHERE lower(trim(titulo))=lower(trim(?))", (titulo,)
                ).fetchone()
            if prod_row is None:
                cur.execute("INSERT INTO productos(titulo, precio) VALUES(?,?)", (titulo, precio_unit))
                producto_id = cur.lastrowid
            else:
                producto_id = prod_row["id"]
                if not precio_unit:
                    precio_unit = float(prod_row["precio"])

            cur.execute(
                "INSERT INTO pedido_items(pedido_id, producto_id, cantidad, precio_unitario) VALUES(?,?,?,?)",
                (pedido_id, producto_id, qty, precio_unit)
            )
        conn.commit()
        ventas_event.set()  # notifica dashboards

    return jsonify({"ok": True, "pedido_id": pedido_id})

# -------- Analíticas --------
@api.route('/ventas-top')
def ventas_top():
    try:
        days = int(request.args.get("days", 30))
        metric = request.args.get("metric", "cantidad")
        limit = int(request.args.get("limit", 6))
        if metric not in ("cantidad", "ingreso"):
            metric = "cantidad"
    except Exception:
        return jsonify({"error": "params inválidos"}), 400

    with get_conn() as conn:
        rows = conn.execute(
            """
            SELECT prod.titulo AS titulo,
                   SUM(pi.cantidad) AS cantidad,
                   SUM(pi.cantidad * pi.precio_unitario) AS ingreso
            FROM pedidos ped
            JOIN pedido_items pi ON pi.pedido_id = ped.id
            JOIN productos prod ON prod.id = pi.producto_id
            WHERE ped.creado_en >= DATETIME('now', ?)
            GROUP BY prod.titulo
            ORDER BY CASE WHEN ?='cantidad' THEN SUM(pi.cantidad)
                          ELSE SUM(pi.cantidad * pi.precio_unitario) END DESC
            LIMIT ?
            """, (f"-{days} days", metric, limit)
        ).fetchall()
    return jsonify([dict(r) for r in rows])

@api.route('/ventas-serie')
def ventas_serie():
    try:
        days = int(request.args.get("days", 30))
        metric = request.args.get("metric", "cantidad")
        top_n = int(request.args.get("top", 5))
        if metric not in ("cantidad", "ingreso"):
            metric = "cantidad"
    except Exception:
        return jsonify({"error": "params inválidos"}), 400

    with get_conn() as conn:
        top_rows = conn.execute(
            """
            SELECT prod.titulo AS titulo,
                   SUM(pi.cantidad) AS cantidad,
                   SUM(pi.cantidad * pi.precio_unitario) AS ingreso
            FROM pedidos ped
            JOIN pedido_items pi ON pi.pedido_id = ped.id
            JOIN productos prod ON prod.id = pi.producto_id
            WHERE ped.creado_en >= DATETIME('now', ?)
            GROUP BY prod.titulo
            ORDER BY CASE WHEN ?='cantidad' THEN SUM(pi.cantidad)
                          ELSE SUM(pi.cantidad * pi.precio_unitario) END DESC
            LIMIT ?
            """, (f"-{days} days", metric, top_n)
        ).fetchall()
        top_titulos = [r["titulo"] for r in top_rows]
        if not top_titulos:
            return jsonify({"labels": [], "series": []})

        qmarks = ",".join(["?"] * len(top_titulos))
        detalle = conn.execute(
            f"""
            SELECT DATE(ped.creado_en) AS fecha, prod.titulo AS titulo,
                   SUM(pi.cantidad) AS cantidad,
                   SUM(pi.cantidad * pi.precio_unitario) AS ingreso
            FROM pedidos ped
            JOIN pedido_items pi ON pi.pedido_id = ped.id
            JOIN productos prod ON prod.id = pi.producto_id
            WHERE ped.creado_en >= DATETIME('now', ?) AND prod.titulo IN ({qmarks})
            GROUP BY fecha, titulo
            ORDER BY fecha ASC, titulo ASC
            """, (f"-{days} days", *top_titulos)
        ).fetchall()

    from collections import defaultdict, OrderedDict
    by_title = defaultdict(lambda: OrderedDict())
    fechas_set = set()
    for r in detalle:
        f = r["fecha"]; t = r["titulo"]; val = r[metric]
        fechas_set.add(f); by_title[t][f] = float(val or 0.0)

    labels = sorted(list(fechas_set))
    series = []
    for t in top_titulos:
        od = by_title.get(t, {})
        data = [float(od.get(f, 0.0)) for f in labels]
        series.append({"titulo": t, "data": data})
    return jsonify({"labels": labels, "series": series})

# -------- SSE --------
@api.route('/ventas-sse')
def ventas_sse():
    def generate():
        yield "retry: 3000\n\n"
        yield f"data: {int(time.time())}\n\n"
        while True:
            ventas_event.wait(timeout=60)
            ventas_event.clear()
            yield f"data: {int(time.time())}\n\n"
    headers = {"Cache-Control": "no-cache", "X-Accel-Buffering": "no"}
    return Response(generate(), mimetype="text/event-stream", headers=headers)

# -------- Seed --------
@api.route('/seed', methods=['POST'])
def seed():
    titles = ["Producto A", "Producto B", "Producto C", "Producto D", "Producto E"]
    precios = [10000, 15000, 20000, 25000, 30000]
    hoy = datetime.now()

    with get_conn() as conn:
        cur = conn.cursor()
        for t, p in zip(titles, precios):
            cur.execute("INSERT INTO productos(titulo, precio) VALUES(?,?)", (t, p))
        for _ in range(12):
            fecha = (hoy - timedelta(days=random.randint(0, 14))).replace(hour=12, minute=0, second=0)
            cur.execute("INSERT INTO pedidos(nombre, correo, creado_en) VALUES(?,?,?)",
                        (f"Cliente {_+1}", f"c{_+1}@mail.com", fecha.isoformat(timespec="seconds")))
            pedido_id = cur.lastrowid
            for __ in range(random.randint(1, 3)):
                prod = cur.execute("SELECT id, precio FROM productos ORDER BY RANDOM() LIMIT 1").fetchone()
                qty = random.randint(1, 4)
                cur.execute(
                    "INSERT INTO pedido_items(pedido_id, producto_id, cantidad, precio_unitario) VALUES(?,?,?,?)",
                    (pedido_id, prod["id"], qty, prod["precio"])
                )
        conn.commit()
    try: ventas_event.set()
    except: pass
    return {"ok": True, "msg": "Datos sembrados con éxito"}

# Registrar blueprint con prefijo /api
app.register_blueprint(api, url_prefix='/api')

if __name__ == '__main__':
    init_db()
    app.run(debug=True, port=5000)