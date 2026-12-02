use super::{ganador, Mano, PiedraPapelTijera, PiedraPapelTijeraClient, Resultado};
use soroban_sdk::{testutils::Address as _, Address, Env};

#[test]
fn piedra_gana_a_tijera() {
    assert_eq!(ganador(Mano::Piedra, Mano::Tijera), Resultado::Victoria);
}

#[test]
fn papel_gana_a_piedra() {
    assert_eq!(ganador(Mano::Papel, Mano::Piedra), Resultado::Victoria);
}

#[test]
fn tijera_gana_a_papel() {
    assert_eq!(ganador(Mano::Tijera, Mano::Papel), Resultado::Victoria);
}

#[test]
fn la_misma_mano_empata() {
    assert_eq!(ganador(Mano::Piedra, Mano::Piedra), Resultado::Empate);
    assert_eq!(ganador(Mano::Papel, Mano::Papel), Resultado::Empate);
    assert_eq!(ganador(Mano::Tijera, Mano::Tijera), Resultado::Empate);
}

#[test]
fn la_mano_perdedora_es_derrota() {
    assert_eq!(ganador(Mano::Tijera, Mano::Piedra), Resultado::Derrota);
    assert_eq!(ganador(Mano::Piedra, Mano::Papel), Resultado::Derrota);
    assert_eq!(ganador(Mano::Papel, Mano::Tijera), Resultado::Derrota);
}

#[test]
fn jugar_devuelve_la_regla() {
    let env = Env::default();
    env.mock_all_auths();
    let id = env.register(PiedraPapelTijera, ());
    let cliente = PiedraPapelTijeraClient::new(&env, &id);
    let jugador = Address::generate(&env);
    let jugada = cliente.jugar(&jugador, &Mano::Piedra);
    assert_eq!(jugada.jugador, Mano::Piedra);
    assert_eq!(jugada.resultado, ganador(Mano::Piedra, jugada.contrato));
}

#[test]
fn la_ultima_jugada_queda_guardada() {
    let env = Env::default();
    env.mock_all_auths();
    let id = env.register(PiedraPapelTijera, ());
    let cliente = PiedraPapelTijeraClient::new(&env, &id);
    let jugador = Address::generate(&env);
    let jugada = cliente.jugar(&jugador, &Mano::Tijera);
    assert_eq!(cliente.ultima(&jugador), Some(jugada));
}

#[test]
fn cada_partida_suma_al_contador() {
    let env = Env::default();
    env.mock_all_auths();
    let id = env.register(PiedraPapelTijera, ());
    let cliente = PiedraPapelTijeraClient::new(&env, &id);
    let jugador = Address::generate(&env);
    assert_eq!(cliente.partidas(), 0);
    cliente.jugar(&jugador, &Mano::Piedra);
    cliente.jugar(&jugador, &Mano::Tijera);
    assert_eq!(cliente.partidas(), 2);
}

#[test]
fn el_historial_suma_las_partidas() {
    let env = Env::default();
    env.mock_all_auths();
    let id = env.register(PiedraPapelTijera, ());
    let cliente = PiedraPapelTijeraClient::new(&env, &id);
    let jugador = Address::generate(&env);
    cliente.jugar(&jugador, &Mano::Piedra);
    cliente.jugar(&jugador, &Mano::Papel);
    let historial = cliente.historial(&jugador);
    assert_eq!(
        historial.victorias + historial.derrotas + historial.empates,
        2
    );
}

#[test]
fn sin_firma_no_se_juega() {
    let env = Env::default();
    let id = env.register(PiedraPapelTijera, ());
    let cliente = PiedraPapelTijeraClient::new(&env, &id);
    let jugador = Address::generate(&env);
    assert!(cliente.try_jugar(&jugador, &Mano::Papel).is_err());
}
