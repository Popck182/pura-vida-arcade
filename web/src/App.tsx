import { useState } from "react";
import { conectar, hayExtension } from "./lobstr";
import {
  enlaceFriendbot,
  jugar,
  leerHistorial,
  leerPartidas,
  leerUltima,
  type Historial,
  type Jugada,
  type Mano,
} from "./red";

const MANOS: Mano[] = ["Piedra", "Papel", "Tijera"];

const VACIO: Historial = { victorias: 0, derrotas: 0, empates: 0 };

export function App() {
  const [cuenta, setCuenta] = useState("");
  const [aviso, setAviso] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const [jugada, setJugada] = useState<Jugada | null>(null);
  const [historial, setHistorial] = useState<Historial>(VACIO);
  const [partidas, setPartidas] = useState(0);

  async function alConectar() {
    setAviso("");
    setOcupado(true);
    try {
      if (!(await hayExtension())) {
        setAviso("Instala la extensión LOBSTR y ábrela en Testnet.");
        return;
      }
      const publica = await conectar();
      setCuenta(publica);
      await cargarMarcador(publica);
    } catch (error) {
      setAviso(mensaje(error));
    } finally {
      setOcupado(false);
    }
  }

  async function alJugar(mano: Mano) {
    if (!cuenta) {
      setAviso("Conecta LOBSTR antes de jugar.");
      return;
    }
    setAviso("");
    setOcupado(true);
    try {
      const resultado = await jugar(cuenta, mano);
      setJugada(resultado);
      await cargarMarcador(cuenta);
    } catch (error) {
      setAviso(mensaje(error));
    } finally {
      setOcupado(false);
    }
  }

  async function cargarMarcador(publica: string) {
    const [marcador, ultima, total] = await Promise.all([
      leerHistorial(publica),
      leerUltima(publica),
      leerPartidas(publica),
    ]);
    setHistorial(marcador);
    setJugada(ultima);
    setPartidas(total);
  }

  return (
    <main>
      <p className="red">Testnet</p>
      <h1>Pura Vida Arcade</h1>
      <p>Elige piedra, papel o tijera. El contrato elige la suya y dice quién ganó.</p>
      <p className="cuenta">
        {cuenta ? `Wallet ${cuenta}` : "Todavía no hay una wallet conectada."}
      </p>
      <div className="acciones">
        <button type="button" onClick={alConectar} disabled={ocupado}>
          {cuenta ? "Cambiar wallet" : "Conectar LOBSTR"}
        </button>
        {cuenta ? (
          <a href={enlaceFriendbot(cuenta)} target="_blank" rel="noreferrer">
            Pedir XLM de prueba
          </a>
        ) : null}
      </div>
      {aviso ? <p className="aviso">{aviso}</p> : null}
      <div className="manos">
        {MANOS.map((mano) => (
          <button key={mano} type="button" onClick={() => alJugar(mano)} disabled={ocupado}>
            {mano}
          </button>
        ))}
      </div>
      {jugada ? (
        <section className="resultado">
          <h2>{jugada.resultado}</h2>
          <p>
            Tú jugaste {jugada.jugador}. El contrato jugó {jugada.contrato}.
          </p>
        </section>
      ) : null}
      <section className="marcador">
        <p>
          {historial.victorias} victorias · {historial.empates} empates · {historial.derrotas}{" "}
          derrotas
        </p>
        <p>{partidas} partidas en total</p>
      </section>
    </main>
  );
}

function mensaje(error: unknown): string {
  return error instanceof Error ? error.message : "No se pudo completar la jugada.";
}
