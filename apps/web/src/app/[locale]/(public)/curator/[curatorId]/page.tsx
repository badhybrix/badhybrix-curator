// apps/web/src/app/[locale]/(public)/curator/[curatorId]/page.tsx
// @file: Aparato de la Página de Perfil Público del Curador.
// @description: Muestra el manifiesto del curador, sus estadísticas y su galería de playlists.
// @version: 1.0.0 (Elite Implementation)
// @author: L.I.A Legacy & RaZ Podestá

import { getTranslations } from 'next-intl/server';
import { Suspense } from 'react';
// import { PublicCuratorProfile } from '@/schemas/user.schema';

/**
 * @function fetchCuratorProfile
 * @description Función de obtención de datos soberana. Es agnóstica al framework
 *              y puede ser reutilizada. Incluye caching y revalidación.
 */
async function fetchCuratorProfile(curatorId: string): Promise<any> {
  const response = await fetch(`${process.env.API_URL}/v1/users/${curatorId}/profile`, {
    // Visión Holística (Rendimiento): Cacheamos el resultado por 1 hora.
    // La data no cambia tan frecuentemente.
    next: { revalidate: 3600 },
  });

  if (!response.ok) {
    // En una implementación real, esto debería llevar a una página de not found.
    throw new Error('Failed to fetch curator profile.');
  }
  return response.json();
}


/**
 * @interface CuratorProfilePageProps
 * @description Define las props para la página, inyectadas por Next.js.
 */
interface CuratorProfilePageProps {
  params: {
    curatorId: string;
  };
}

/**
 * @component CuratorProfilePage
 * @description El aparato principal que construye la página del perfil.
 */
export default async function CuratorProfilePage({ params }: CuratorProfilePageProps): Promise<JSX.Element> {
  const translations = await getTranslations('CuratorProfilePage');
  const curatorData = await fetchCuratorProfile(params.curatorId);

  return (
    <main className="container mx-auto py-12">
      <header className="flex flex-col items-center text-center">
        {/* <Avatar src={curatorData.avatarUrl} alt={curatorData.displayName} /> */}
        <h1 className="mt-4 text-4xl font-bold">{curatorData.displayName}</h1>
        <p className="mt-2 max-w-2xl text-lg text-muted-foreground">{curatorData.bio}</p>
      </header>

      {/* Sección de Estadísticas de Curación */}
      <section className="my-12">
        <h2 className="text-2xl font-bold text-center">{translations('statsTitle')}</h2>
        {/* Aquí iría el componente que renderiza las estadísticas (tasa de aceptación, etc.) */}
      </section>

      {/* Sección de Galería de Playlists */}
      <section className="my-12">
        <h2 className="text-2xl font-bold text-center">{translations('playlistsTitle')}</h2>
        {/* Aquí iría el componente de la galería de playlists */}
      </section>
    </main>
  );
}
