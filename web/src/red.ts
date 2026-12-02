import {
  Address,
  BASE_FEE,
  Contract,
  Networks,
  TransactionBuilder,
  rpc,
  scValToNative,
  xdr,
} from "@stellar/stellar-sdk";
import { CONTRATO_ID, RPC } from "./contrato";
import { firmar } from "./lobstr";

const servidor = new rpc.Server(RPC);

export type Mano = "Piedra" | "Papel" | "Tijera";

export type Jugada = {
  jugador: string;
  contrato: string;
  resultado: string;
};

export type Historial = {
  victorias: number;
  derrotas: number;
  empates: number;
};

const MANOS = ["Piedra", "Papel", "Tijera"];
const RESULTADOS = ["Victoria", "Derrota", "Empate"];

export function enlaceFriendbot(cuenta: string): string {
  return `https://friendbot.stellar.org?addr=${encodeURIComponent(cuenta)}`;
}

export async function jugar(cuenta: string, mano: Mano): Promise<Jugada> {
  exigirContrato();
  const enviada = await enviar(
    cuenta,
    "jugar",
    new Address(cuenta).toScVal(),
    xdr.ScVal.scvU32(MANOS.indexOf(mano)),
  );
  return normalizarJugada(scValToNative(enviada));
}

export async function leerHistorial(cuenta: string): Promise<Historial> {
  exigirContrato();
  const valor = await simular(cuenta, "historial", new Address(cuenta).toScVal());
  const datos = scValToNative(valor) as Historial;
  return {
    victorias: Number(datos.victorias),
    derrotas: Number(datos.derrotas),
    empates: Number(datos.empates),
  };
}

export async function leerUltima(cuenta: string): Promise<Jugada | null> {
  exigirContrato();
  const valor = await simular(cuenta, "ultima", new Address(cuenta).toScVal());
  const nativo = scValToNative(valor);
  if (nativo == null) return null;
  return normalizarJugada(nativo);
}

export async function leerPartidas(cuenta: string): Promise<number> {
  exigirContrato();
  const valor = await simular(cuenta, "partidas");
  return Number(scValToNative(valor));
}

function exigirContrato() {
  if (!CONTRATO_ID) {
    throw new Error("El contrato todavía no está desplegado en Testnet.");
  }
}

async function simular(cuenta: string, metodo: string, ...argumentos: xdr.ScVal[]) {
  const origen = await cargarCuenta(cuenta);
  const transaccion = new TransactionBuilder(origen, {
    fee: BASE_FEE,
    networkPassphrase: Networks.TESTNET,
  })
    .addOperation(new Contract(CONTRATO_ID).call(metodo, ...argumentos))
    .setTimeout(30)
    .build();
  const simulacion = await servidor.simulateTransaction(transaccion);
  if (rpc.Api.isSimulationError(simulacion) || !simulacion.result?.retval) {
    throw new Error("No se pudo leer el contrato.");
  }
  return simulacion.result.retval;
}

async function enviar(cuenta: string, metodo: string, ...argumentos: xdr.ScVal[]) {
  const origen = await cargarCuenta(cuenta);
  const borrador = new TransactionBuilder(origen, {
    fee: BASE_FEE,
    networkPassphrase: Networks.TESTNET,
  })
    .addOperation(new Contract(CONTRATO_ID).call(metodo, ...argumentos))
    .setTimeout(90)
    .build();
  const simulacion = await servidor.simulateTransaction(borrador);
  if (rpc.Api.isSimulationError(simulacion)) {
    throw new Error(simulacion.error);
  }
  const lista = rpc.assembleTransaction(borrador, simulacion).build();
  const firmada = TransactionBuilder.fromXDR(await firmar(lista.toXDR()), Networks.TESTNET);
  const envio = await servidor.sendTransaction(firmada);
  if (envio.status === "ERROR") {
    throw new Error("La red rechazó la transacción.");
  }
  return esperar(envio.hash);
}

async function esperar(hash: string) {
  for (let intento = 0; intento < 30; intento += 1) {
    const transaccion = await servidor.getTransaction(hash);
    if (transaccion.status === rpc.Api.GetTransactionStatus.SUCCESS) {
      if (!transaccion.returnValue) {
        throw new Error("La partida no devolvió un resultado.");
      }
      return transaccion.returnValue;
    }
    if (transaccion.status === rpc.Api.GetTransactionStatus.FAILED) {
      throw new Error("La partida falló en la red.");
    }
    await new Promise((resolver) => setTimeout(resolver, 1000));
  }
  throw new Error("La red tardó demasiado.");
}

async function cargarCuenta(cuenta: string) {
  try {
    return await servidor.getAccount(cuenta);
  } catch {
    throw new Error("Esta cuenta no tiene Testnet. Pide XLM de prueba con Friendbot.");
  }
}

function normalizarJugada(valor: unknown): Jugada {
  const datos = valor as { jugador?: unknown; contrato?: unknown; resultado?: unknown };
  return {
    jugador: nombre(datos.jugador, MANOS),
    contrato: nombre(datos.contrato, MANOS),
    resultado: nombre(datos.resultado, RESULTADOS),
  };
}

function nombre(valor: unknown, tabla: string[]): string {
  if (typeof valor === "number") return tabla[valor] ?? String(valor);
  if (typeof valor === "string") return valor;
  if (valor && typeof valor === "object" && "tag" in valor) {
    return String((valor as { tag: unknown }).tag);
  }
  return String(valor ?? "");
}
