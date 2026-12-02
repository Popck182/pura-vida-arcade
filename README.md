# Pura Vida Arcade

Piedra, papel o tijera contra un contrato en Stellar.

Eliges una mano. El contrato elige la suya en la misma llamada y te dice si ganaste, perdiste o empataste.

## Cómo se juega

1. Abre la página del juego.
2. Conecta LOBSTR en Testnet.
3. Elige piedra, papel o tijera.
4. Firma la transacción. El resultado y el marcador aparecen en la página.
5. Si la cuenta no tiene XLM de Testnet, usa el enlace «Pedir XLM de prueba». LOBSTR tiene que estar en Testnet, no en la red pública.

Piedra gana a tijera, tijera gana a papel y papel gana a piedra. La misma mano empata.

## TTL

Cada partida guarda tres cosas, y cada una dura un tiempo distinto. Un ledger de Stellar dura unos 5 segundos. Un dato recién escrito solo recibe el mínimo de la red, así que cada partida alarga lo que acaba de guardar.

- **Última jugada.** Vive en almacenamiento temporal. Sirve para refrescar la página y volver a verla. Se alarga a 17 280 ledgers, cerca de un día. Después se borra y no se archiva: una partida suelta no tiene que vivir para siempre.
- **Marcador.** Vive en almacenamiento persistente: victorias, derrotas y empates. Eso sí tiene que sobrevivir. Si le quedan menos de 100 000 ledgers (unos 6 días), se alarga a 518 400 (unos 30 días).
- **Contador de partidas.** Vive en la instancia, junto con el contrato. Cada partida lo alarga con el mismo umbral, para que el contrato no quede archivado.

## Cómo abrir la página

Desde `web`:

```sh
npm install
npm run dev
```

La página publicada usa la base `/pura-vida-arcade/`.

## Cómo probar el contrato

Desde la raíz del repositorio, con Rust y el target del host:

```sh
cargo test
```

Eso corre las reglas, la firma, el marcador, la última jugada y el contador. No usa la red.

## Funciones del contrato

- `jugar(jugador, mano)` exige la firma del jugador, sortea la mano del contrato y devuelve la jugada.
- `ultima(jugador)` lee la última jugada, si todavía no venció su TTL.
- `historial(jugador)` lee victorias, derrotas y empates.
- `partidas()` lee cuántas partidas van en total.

## Contrato en Testnet

La dirección se agrega cuando el contrato esté desplegado.
