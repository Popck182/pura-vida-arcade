const MANOS = ["Piedra", "Papel", "Tijera"] as const;

export function App() {
  return (
    <main>
      <p className="red">Testnet</p>
      <h1>Pura Vida Arcade</h1>
      <p>Elige piedra, papel o tijera. El contrato elige la suya y dice quién ganó.</p>
      <div className="manos">
        {MANOS.map((mano) => (
          <button key={mano} type="button">
            {mano}
          </button>
        ))}
      </div>
    </main>
  );
}
