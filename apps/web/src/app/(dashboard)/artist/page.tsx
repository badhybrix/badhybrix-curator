// apps/web/src/app/(dashboard)/artist/page.tsx
// @file: Página Principal del Dashboard del Artista.
// @description: Muestra un resumen de la cuenta del artista.
// @version: 1.0.0
// @author: L.I.A Legacy

export default function ArtistDashboardPage() {
  return (
    <div>
      <h1>Artist Dashboard</h1>
      <p>This is your main workspace. From here you can manage your submissions and account.</p>

      {/* Aquí irán los componentes para mostrar las monedas y el historial */}
      <section>
        <h2>Your Coins</h2>
        {/* Componente <WalletInfo /> irá aquí */}
      </section>

      <section>
        <h2>Recent Submissions</h2>
        {/* Componente <RecentSubmissions /> irá aquí */}
      </section>
    </div>
  );
}
