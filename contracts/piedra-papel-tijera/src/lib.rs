#![no_std]

use soroban_sdk::{contract, contractimpl, contracttype, Address, Env};

#[contracttype]
#[derive(Clone, Copy, Debug, Eq, PartialEq)]
pub enum Mano {
    Piedra = 0,
    Papel = 1,
    Tijera = 2,
}

#[contracttype]
#[derive(Clone, Copy, Debug, Eq, PartialEq)]
pub enum Resultado {
    Victoria = 0,
    Derrota = 1,
    Empate = 2,
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct Jugada {
    pub jugador: Mano,
    pub contrato: Mano,
    pub resultado: Resultado,
    pub cuando: u64,
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct Historial {
    pub victorias: u32,
    pub derrotas: u32,
    pub empates: u32,
}

#[contracttype]
#[derive(Clone)]
enum Clave {
    Partidas,
    Historial(Address),
    Ultima(Address),
}

#[contract]
pub struct PiedraPapelTijera;

#[contractimpl]
impl PiedraPapelTijera {
    pub fn partidas(env: Env) -> u32 {
        env.storage().instance().get(&Clave::Partidas).unwrap_or(0)
    }

    pub fn historial(env: Env, jugador: Address) -> Historial {
        env.storage()
            .persistent()
            .get(&Clave::Historial(jugador))
            .unwrap_or(Historial {
                victorias: 0,
                derrotas: 0,
                empates: 0,
            })
    }

    pub fn ultima(env: Env, jugador: Address) -> Option<Jugada> {
        env.storage().temporary().get(&Clave::Ultima(jugador))
    }

    /// El jugador elige. El contrato sortea su mano en esta misma llamada.
    pub fn jugar(env: Env, jugador: Address, mano: Mano) -> Jugada {
        jugador.require_auth();
        let del_contrato = mano_del_contrato(&env);
        let resultado = ganador(mano, del_contrato);
        let jugada = Jugada {
            jugador: mano,
            contrato: del_contrato,
            resultado,
            cuando: env.ledger().timestamp(),
        };
        guardar_ultima(&env, &jugador, &jugada);
        guardar_historial(&env, &jugador, resultado);
        contar_partida(&env);
        jugada
    }
}

fn contar_partida(env: &Env) {
    let total: u32 = env.storage().instance().get(&Clave::Partidas).unwrap_or(0);
    env.storage().instance().set(&Clave::Partidas, &(total + 1));
}

fn guardar_historial(env: &Env, jugador: &Address, resultado: Resultado) {
    let mut historial = env
        .storage()
        .persistent()
        .get(&Clave::Historial(jugador.clone()))
        .unwrap_or(Historial {
            victorias: 0,
            derrotas: 0,
            empates: 0,
        });
    match resultado {
        Resultado::Victoria => historial.victorias += 1,
        Resultado::Derrota => historial.derrotas += 1,
        Resultado::Empate => historial.empates += 1,
    }
    env.storage()
        .persistent()
        .set(&Clave::Historial(jugador.clone()), &historial);
}

fn guardar_ultima(env: &Env, jugador: &Address, jugada: &Jugada) {
    env.storage()
        .temporary()
        .set(&Clave::Ultima(jugador.clone()), jugada);
}

fn mano_del_contrato(env: &Env) -> Mano {
    let indice: u64 = env.prng().gen_range(0..3);
    match indice {
        0 => Mano::Piedra,
        1 => Mano::Papel,
        _ => Mano::Tijera,
    }
}

fn ganador(jugador: Mano, contrato: Mano) -> Resultado {
    if jugador == contrato {
        return Resultado::Empate;
    }
    let gana = matches!(
        (jugador, contrato),
        (Mano::Piedra, Mano::Tijera) | (Mano::Papel, Mano::Piedra) | (Mano::Tijera, Mano::Papel)
    );
    if gana {
        Resultado::Victoria
    } else {
        Resultado::Derrota
    }
}

#[cfg(test)]
mod test;
