// apps/web/src/app/(dashboard)/artist/submit/page.tsx
// @file: Aparato de la Página de Envío de Canción.
// @description: Orquesta y presenta la funcionalidad de envío de canciones
//               dentro del layout del dashboard del artista.
// @version: 1.0.0
// @author: L.I.A Legacy

import { getTranslations } from 'next-intl/server';
import { SubmitSongForm } from '~/web/features/submit-song/ui/submit-song-form';

// --- Componentes Atómicos (Aún no creados, pero así se usarían) ---
// import { PageHeader, PageHeaderTitle, PageHeaderDescription } from '@/ui/page-header';
// import { Card, CardContent, CardHeader, CardTitle } from '@/ui/card';

/**
 * @component SubmitSongPage
 * @description Un Server Component que renderiza la página de envío de canciones.
 *              Obtiene los textos del diccionario de i18n y estructura el contenido
 *              semánticamente.
 * @returns {Promise<JSX.Element>} El elemento JSX de la página.
 */
export default async function SubmitSongPage(): Promise<JSX.Element> {
  // Obtenemos las traducciones de forma asíncrona en el servidor.
  const t = await getTranslations('SubmitSongPage'); // (Asumimos que existe en en.json)

  return (
    <div className="container mx-auto py-8">
      {/* <PageHeader>
        <PageHeaderTitle>{t('title')}</PageHeaderTitle>
        <PageHeaderDescription>{t('description')}</PageHeaderDescription>
      </PageHeader> */}
      <div style={{marginBottom: '2rem'}}>
        <h1 style={{fontSize: '2rem', fontWeight: 'bold'}}>{/*{t('title')}*/} Submit Your Song</h1>
        <p style={{color: '#888'}}>{/*{t('description')}*/} Paste your Spotify track link below to enter the curation queue.</p>
      </div>

      <div className="max-w-2xl">
        {/* <Card>
          <CardHeader>
            <CardTitle>{t('formTitle')}</CardTitle>
          </CardHeader>
          <CardContent>
            <SubmitSongForm />
          </CardContent>
        </Card> */}
        <div style={{border: '1px solid', borderRadius: '8px'}}>
          <div style={{padding: '1rem', borderBottom: '1px solid'}}>
            <h2 style={{fontSize: '1.25rem', fontWeight: 'bold'}}>{/*{t('formTitle')}*/} Track Details</h2>
          </div>
          <div style={{padding: '1rem'}}>
            <SubmitSongForm />
          </div>
        </div>
      </div>
    </div>
  );
}
