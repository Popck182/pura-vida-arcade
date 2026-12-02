import { useState } from "react";
import { conectar, hayExtension } from "./lobstr";

const MANOS = ["Piedra", "Papel", "Tijera"] as const;

export function App() {
  const [cuenta, setCuenta] = useState("");
  const [aviso, setAviso] = useState("");
  const [ocupado, setOcupado] = useState(false);

  async function alConectar() {
    setAviso("");
    setOcupado(true);
    try {
      if (!(await hayExtension())) {
        setAviso("Instala la extensión LOBSTR y ábrela en Testnet.");
        return;
      }
      setCuenta(await conectar());
    } catch (error) {
      setAviso(error instanceof Error ? error.message : "No se pudo conectar.");
    } finally {
      setOcupado(false);
    }
  }

  return (
    <main>
      <p className="red">Testnet</p>
      <h1>Pura Vida Arcade</h1>
      <p>Elige piedra, papel o tijera. El contrato elige la suya y dice quién ganó.</p>
      <p className="cuenta">
        {cuenta ? `Wallet ${cuenta}` : "Todavía no hay una wallet conectada."}
      </p>
      <button type="button" onClick={alConectar} disabled={ocupado}>
        {cuenta ? "Cambiar wallet" : "Conectar LOBSTR"}
      </button>
      {aviso ? <p className="aviso">{aviso}</p> : null}
      <div className="manos">
        {MANOS.map((mano) => (
          <button key={mano} type="button" disabled>
            {mano}
          </button>
        ))}
      </div>
    </main>
  );
}
