// apps/web/src/app/(dashboard)/artist/layout.tsx
// @file: Layout del Dashboard del Artista.
// @description: Estructura visual principal (sidebar, header) para todas las rutas de artista.
// @version: 1.0.0
// @author: L.I.A Legacy

import { ReactNode } from 'react';
import { getServerSession } from 'next-auth';
import { authOptions } from '~/web/app/api/auth/[...nextauth]/route'; // Importamos las opciones de auth

// Este layout es un Server Component. Podemos obtener la sesión directamente.
export default async function ArtistDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const session = await getServerSession(authOptions);

  return (
    <div style={{ display: 'flex', height: '100vh' }}>
      <aside style={{ width: '250px', background: '#111', color: 'white', padding: '20px' }}>
        <h2>badhybrix</h2>
        <nav>
          <ul>
            <li>Dashboard</li>
            <li>Submit Song</li>
            <li>History</li>
          </ul>
        </nav>
      </aside>
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <header style={{ padding: '20px', borderBottom: '1px solid #333' }}>
          Welcome, {session?.user?.name || 'Artist'}
        </header>
        <div style={{ padding: '20px', flex: 1, overflowY: 'auto' }}>
          {children}
        </div>
      </main>
    </div>
  );
}
