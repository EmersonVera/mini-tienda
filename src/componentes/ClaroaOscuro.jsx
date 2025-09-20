import React, { useEffect, useState } from "react";

export default function ClaroaOscuro() {
  const [oscuro, setOscuro] = useState(false);

  useEffect(() => {
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    setOscuro(prefersDark);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (oscuro) root.classList.add('tema-oscuro');
    else root.classList.remove('tema-oscuro');
  }, [oscuro]);

  return (
    <button className="btn" onClick={() => setOscuro((v) => !v)}>
      {oscuro ? 'Modo claro' : 'Modo oscuro'}
    </button>
  );
}


