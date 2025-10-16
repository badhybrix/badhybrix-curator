// apps/web/src/app/[locale]/(dashboard)/artist/layout.tsx
// @file: Aparato del Layout del Dashboard del Artista.
// @description: Define la estructura visual soberana y la navegación para el
//               espacio de trabajo del artista.
// @version: 2.0.0 (Elite Refactor)
// @author: L.I.A Legacy & RaZ Podestá

import { ReactNode, Suspense } from 'react';
import { getServerSession } from 'next-auth';
import { getTranslations } from 'next-intl/server';
import { redirect } from 'next/navigation';
import { authOptions } from '~/web/app/api/auth/[...nextauth]/route';
import { createLogger } from '@/heimdall';

// --- Componentes Internos del Aparato ---

/**
 * @component UserProfile
 * @description Componente de servidor para mostrar la información del usuario en el header.
 */
async function UserProfile() {
  const session = await getServerSession(authOptions);
  const t = await getTranslations('ArtistDashboardLayout');
  const displayName = session?.user?.name || 'Artist';

  return (
    <div>
      {t('headerWelcome', { displayName })}
    </div>
  );
}

/**
 * @component MainNavigation
 * @description Componente de servidor para la navegación principal.
 */
async function MainNavigation() {
  const t = await getTranslations('ArtistDashboardLayout');

  return (
    <nav>
      <ul>
        <li>{t('navDashboard')}</li>
        <li>{t('navSubmit')}</li>
        <li>{t('navHistory')}</li>
      </ul>
    </nav>
  );
}

/**
 * @component ArtistDashboardLayout
 * @description Orquesta el layout principal del dashboard, validando la sesión
 *              y componiendo la UI a partir de aparatos internos.
 */
export default async function ArtistDashboardLayout({
  children,
}: {
  children: ReactNode;
}): Promise<JSX.Element> {
  const logger = createLogger('ArtistDashboardLayout');
  const task = logger.startTask({
    domain: 'NAVIGATION',
    entity: 'LAYOUT',
    action: 'RENDER'
  }, 'Renderizando layout del dashboard de artista');

  const session = await getServerSession(authOptions);

  // Guardia de Contrato a nivel de renderizado
  if (!session || !session.user) {
    logger.warn('Intento de acceso al layout sin sesión válida. Redirigiendo a login.');
    logger.endTask(task, 'FAILURE', { reason: 'No session found' });
    redirect('/login');
  }

  logger.taskStep(task, 'Sesión validada', 'SUCCESS', { userId: session.user.id });

  logger.endTask(task, 'SUCCESS');

  return (
    <div className="flex h-screen bg-background text-foreground">
      {/* Sidebar */}
      <aside className="w-64 flex-shrink-0 border-r border-border bg-card">
        <div className="p-4">
          <h2 className="text-xl font-bold">{/* {t('sidebarTitle')} */}badhybrix</h2>
        </div>
        <Suspense fallback={<div>Loading Navigation...</div>}>
          <MainNavigation />
        </Suspense>
      </aside>

      {/* Contenido Principal */}
      <div className="flex flex-1 flex-col">
        {/* Header */}
        <header className="flex h-16 items-center justify-end border-b border-border px-6">
          <Suspense fallback={<div>Loading User...</div>}>
            <UserProfile />
          </Suspense>
        </header>

        {/* Página */}
        <main className="flex-1 overflow-y-auto p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
