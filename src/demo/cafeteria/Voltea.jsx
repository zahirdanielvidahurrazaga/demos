import LarryP from './LarryP';

// Celular acostado: el librito y la app son para verse parados. Larry se duerme hasta que lo volteas.
export default function Voltea() {
  return (
    <div className="bc-voltea" role="status">
      <LarryP id="voltea" pose="duerme" />
      <div><p>Voltea tu celular</p><span>Acostado me da sueño.</span></div>
    </div>
  );
}
