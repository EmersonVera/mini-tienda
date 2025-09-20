import { useEffect, useMemo, useState } from "react";
import { ventasTop, ventasSerie, seed } from "../servicios/api.js";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer,
  LineChart, Line, CartesianGrid,
} from "recharts";

const API_BASE = import.meta.env?.VITE_API_URL || "http://127.0.0.1:5000/api";

export default function LiveDashboard({ days=30, initialMetric="cantidad", limit=6, top=5, fallbackMs=15000 }) {
  const [metric, setMetric] = useState(initialMetric);
  const [topData, setTopData] = useState([]);
  const [serie, setSerie] = useState({ labels: [], series: [] });
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");

  async function cargar() {
    try {
      setLoading(true);
      const [t, s] = await Promise.all([ ventasTop(days, metric, limit), ventasSerie(days, metric, top) ]);
      setTopData(Array.isArray(t) ? t : []);
      setSerie(s?.labels ? s : { labels: [], series: [] });
      setErr("");
    } catch (e) { setErr(e.message || "Error cargando datos"); }
    finally { setLoading(false); }
  }
  useEffect(() => { cargar(); }, [days, metric, limit, top]);

  useEffect(() => {
    let es; let id = setInterval(cargar, fallbackMs);
    try {
      es = new EventSource(`${API_BASE}/ventas-sse`);
      es.onmessage = () => cargar();
    } catch {}
    return () => { clearInterval(id); if (es && es.close) es.close(); };
  }, [fallbackMs, days, metric, limit, top]);

  const barData = useMemo(() => {
    const sorted = [...topData].sort((a,b)=> (b[metric]||0)-(a[metric]||0));
    return sorted.map(r => ({ titulo: r.titulo, valor: Number(r[metric] || 0) }));
  }, [topData, metric]);

  const lineData = useMemo(() => {
    const arr = [];
    for (let i = 0; i < (serie.labels?.length || 0); i++) {
      const row = { fecha: serie.labels[i] };
      for (const s of (serie.series || [])) row[s.titulo] = s.data[i] || 0;
      arr.push(row);
    }
    return arr;
  }, [serie]);

  const fmt = (n)=> new Intl.NumberFormat("es-CO").format(n);

  async function handleSeed() {
    setMsg("");
    try { const r = await seed(); setMsg(r?.msg || "Datos generados"); await cargar(); }
    catch(e) { setMsg(e.message || "Error al sembrar"); }
  }

  return (
    <section style={{
      display: "grid",
      gap: 32,
      marginTop: 16,
      padding: 16,
      backgroundColor: "var(--bg-color, #fff)",
      color: "var(--text-color, #000)",
      minHeight: "100vh"
    }}>
      <div style={{
        display: "flex",
        gap: 12,
        alignItems: "center",
        flexWrap: "wrap",
        backgroundColor: "var(--card-bg, #f9f9f9)",
        padding: 16,
        borderRadius: 8,
        border: "1px solid var(--border-color, #ddd)"
      }}>
        <h3 style={{ margin: 0, color: "var(--text-color, #000)" }}>Ventas</h3>
        <label style={{ color: "var(--text-color, #000)" }}>últimos {days} días</label>
        <label style={{ marginLeft: "auto", color: "var(--text-color, #000)" }}>
          Métrica:&nbsp;
          <select
            value={metric}
            onChange={e => setMetric(e.target.value)}
            style={{
              backgroundColor: "var(--input-bg, #fff)",
              color: "var(--text-color, #000)",
              border: "1px solid var(--border-color, #ddd)",
              borderRadius: 4,
              padding: "4px 8px"
            }}
          >
            <option value="cantidad">Cantidad</option>
            <option value="ingreso">Ingreso</option>
          </select>
        </label>
        <button
          onClick={handleSeed}
          style={{
            background: "#e11d48",
            color: "#fff",
            border: "none",
            padding: "8px 16px",
            borderRadius: 6,
            cursor: "pointer",
            fontWeight: "bold"
          }}
        >
          Sembrar datos
        </button>
        {loading && <small style={{ opacity: 0.6, color: "var(--text-color, #000)" }}>Actualizando…</small>}
        {err && <small style={{ color: "#ff6b6b" }}>{err}</small>}
        {msg && <small style={{ color: "#51cf66" }}>{msg}</small>}
      </div>

      <div style={{
        width: "100%",
        height: 400,
        backgroundColor: "var(--card-bg, #f9f9f9)",
        border: "1px solid var(--border-color, #ddd)",
        borderRadius: 8,
        padding: 16,
        boxShadow: "0 2px 4px rgba(0,0,0,0.1)"
      }}>
        <h4 style={{
          margin: 0,
          marginBottom: 16,
          color: "var(--text-color, #000)",
          fontSize: "1.2em"
        }}>
          Top {limit} por {metric}
        </h4>
        <ResponsiveContainer width="100%" height="85%">
          <BarChart data={barData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--grid-color, #e0e0e0)" />
            <XAxis
              dataKey="titulo"
              hide
              stroke="var(--text-color, #000)"
            />
            <YAxis
              tickFormatter={fmt}
              stroke="var(--text-color, #000)"
              fontSize={12}
            />
            <Tooltip
              formatter={(v) => fmt(v)}
              contentStyle={{
                backgroundColor: "var(--tooltip-bg, #fff)",
                border: "1px solid var(--border-color, #ddd)",
                borderRadius: 4,
                color: "var(--text-color, #000)"
              }}
            />
            <Legend />
            <Bar
              dataKey="valor"
              name={metric === "cantidad" ? "Unidades" : "Ingreso"}
              fill="var(--chart-color, #8884d8)"
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
        <div style={{
          marginTop: 16,
          display: "flex",
          flexWrap: "wrap",
          gap: 8,
          justifyContent: "center"
        }}>
          {barData.map(d => (
            <span
              key={d.titulo}
              style={{
                fontSize: 12,
                background: "var(--tag-bg, #e9ecef)",
                color: "var(--text-color, #000)",
                padding: "4px 8px",
                borderRadius: 6,
                border: "1px solid var(--border-color, #ddd)"
              }}
            >
              {d.titulo}
            </span>
          ))}
        </div>
      </div>

      <div style={{
        width: "100%",
        height: 450,
        backgroundColor: "var(--card-bg, #f9f9f9)",
        border: "1px solid var(--border-color, #ddd)",
        borderRadius: 8,
        padding: 16,
        boxShadow: "0 2px 4px rgba(0,0,0,0.1)"
      }}>
        <h4 style={{
          margin: 0,
          marginBottom: 16,
          color: "var(--text-color, #000)",
          fontSize: "1.2em"
        }}>
          Serie diaria (top {top}) · {metric}
        </h4>
        <ResponsiveContainer width="100%" height="85%">
          <LineChart data={lineData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--grid-color, #e0e0e0)" />
            <XAxis
              dataKey="fecha"
              stroke="var(--text-color, #000)"
              fontSize={12}
              angle={-45}
              textAnchor="end"
              height={60}
            />
            <YAxis
              tickFormatter={fmt}
              stroke="var(--text-color, #000)"
              fontSize={12}
            />
            <Tooltip
              formatter={(v) => fmt(v)}
              contentStyle={{
                backgroundColor: "var(--tooltip-bg, #fff)",
                border: "1px solid var(--border-color, #ddd)",
                borderRadius: 4,
                color: "var(--text-color, #000)"
              }}
            />
            <Legend />
            {(serie.series || []).map((s, index) => (
              <Line
                key={s.titulo}
                type="monotone"
                dataKey={s.titulo}
                stroke={`hsl(${index * 137.5 % 360}, 70%, 50%)`}
                strokeWidth={2}
                dot={{ fill: `hsl(${index * 137.5 % 360}, 70%, 50%)`, strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6, stroke: `hsl(${index * 137.5 % 360}, 70%, 50%)`, strokeWidth: 2 }}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}