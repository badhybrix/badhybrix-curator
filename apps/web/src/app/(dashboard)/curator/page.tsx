// apps/web/src/app/(dashboard)/curator/page.tsx
// @file: Aparato de la Página del Curator's Studio.
// @description: Orquesta y presenta la funcionalidad de curación, actuando
//               como el punto de entrada al espacio de trabajo de Miguel.
// @version: 1.0.0 (Elite Implementation)
// @author: L.I.A Legacy & RaZ Podestá

import { getTranslations } from 'next-intl/server';
import { CurationQueueTable } from '~/web/features/curation-queue/ui/curation-queue-table';
import { Suspense } from 'react';

// Componentes Atómicos (Aún no creados, pero así se usarían)
// import { PageHeader, PageHeaderTitle, PageHeaderDescription } from '@/ui/page-header';

/**
 * @component CuratorStudioPage
 * @description Un Server Component que renderiza la página principal del curador.
 */
export default async function CuratorStudioPage(): Promise<JSX.Element> {
  const t = await getTranslations('CuratorStudioPage'); // (Asumimos que existe en en.json)

  return (
    <div className="container mx-auto py-8">
      {/* <PageHeader>
        <PageHeaderTitle>{t('title')}</PageHeaderTitle>
        <PageHeaderDescription>{t('description')}</PageHeaderDescription>
      </PageHeader> */}
      <div style={{marginBottom: '2rem'}}>
        <h1 style={{fontSize: '2rem', fontWeight: 'bold'}}>{/*{t('title')}*/} Curator's Studio</h1>
        <p style={{color: '#888'}}>{/*{t('description')}*/}Your dedicated space for musical discovery. The queue awaits.</p>
      </div>

      {/* Usamos Suspense para una mejor experiencia de carga. Mientras CurationQueueTable
          (un Client Component) carga sus datos, se mostrará el fallback. */}
      <Suspense fallback={<p>Loading Curation Queue...</p>}>
        <CurationQueueTable />
      </Suspense>
    </div>
  );
}
