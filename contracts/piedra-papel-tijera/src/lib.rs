#![no_std]

use soroban_sdk::{contract, contracttype, Address};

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
