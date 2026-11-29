use super::{ganador, Mano, Resultado};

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
