// apps/web/src/app/[locale]/login/page.tsx
// @file: Aparato de la Página de Login.
// @description: Punto de entrada para la autenticación de usuarios. Construido con
//               principios de resiliencia, UX memorable e internacionalización nativa.
// @version: 2.0.0 (Elite Refactor)
// @author: L.I.A Legacy & RaZ Podestá

'use client';

import { useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { signIn, useSession } from 'next-auth/react';
import { useTranslations } from 'next-intl';
import { createLogger, Logger } from '@/heimdall';

// Componentes Atómicos (Aún no los hemos creado, pero así se usarían)
// import { Button } from '@/ui/button';
// import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/ui/card';
// import { Spinner } from '@/ui/spinner';
// import { Alert, AlertDescription, AlertTitle } from '@/ui/alert';

// Creamos un logger contextual para este aparato.
const logger: Logger = createLogger('LoginPage');

/**
 * @component LoginPage
 * @description Orquesta el flujo de inicio de sesión del usuario, manejando
 *              estados de carga, éxito y error de forma resiliente.
 */
export default function LoginPage(): JSX.Element {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session, status } = useSession();
  const t = useTranslations('LoginPage'); // Hook para obtener las traducciones

  const authError = searchParams.get('error');

  useEffect(() => {
    const task = logger.startTask({
      domain: 'AUTH',
      entity: 'USER_SESSION',
      action: 'VALIDATE_ON_MOUNT'
    }, 'Validando sesión en página de login');

    if (status === 'authenticated') {
      logger.taskStep(task, 'Sesión autenticada encontrada', 'SUCCESS');
      router.push('/artist'); // Redirección soberana
    } else {
      logger.taskStep(task, 'Sin sesión activa', 'SUCCESS');
    }
    logger.endTask(task, 'SUCCESS');
  }, [status, router]);

  /**
   * @function handleLogin
   * @description Inicia el flujo de autenticación con Spotify a través de NextAuth.
   */
  const handleLogin = (): void => {
    const task = logger.startTask({
      domain: 'AUTH',
      entity: 'USER_SESSION',
      action: 'LOGIN_INITIATED'
    }, 'Inicio de sesión con Spotify iniciado');

    signIn('spotify', { callbackUrl: '/artist' })
      .catch((error) => {
        logger.error('Fallo al iniciar signIn de NextAuth', error as Error);
        logger.endTask(task, 'FAILURE', { error: (error as Error).message });
      });
  };

  // --- Renderizado de Estados ---

  // Estado de Carga: Mientras NextAuth verifica la sesión o redirige.
  if (status === 'loading' || status === 'authenticated') {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-background">
        {/* <Spinner size="lg" /> */}
        <p className="mt-4 text-muted-foreground">{t('loading')}</p>
      </main>
    );
  }

  // Estado Principal: Listo para que el usuario inicie sesión.
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
      {/* <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">{t('title')}</CardTitle>
          <CardDescription>{t('subtitle')}</CardDescription>
        </CardHeader>
        <CardContent>
          {authError && (
            <Alert variant="destructive" className="mb-4">
              <AlertTitle>{t('errorTitle')}</AlertTitle>
              <AlertDescription>{t('errorMessage')}</AlertDescription>
            </Alert>
          )}
          <Button onClick={handleLogin} className="w-full">
            {t('loginButton')}
          </Button>
        </CardContent>
      </Card> */}
       <div style={{border: '1px solid', padding: '2rem'}}>
          <h1 style={{fontSize: '1.5rem'}}>{t('title')}</h1>
          <p>{t('subtitle')}</p>
          {authError && (
            <div style={{color: 'red', border: '1px solid red', padding: '1rem', margin: '1rem 0'}}>
              <h4>{t('errorTitle')}</h4>
              <p>{t('errorMessage')}</p>
            </div>
          )}
          <button onClick={handleLogin} style={{width: '100%', padding: '0.5rem', marginTop: '1rem'}}>
            {t('loginButton')}
          </button>
        </div>
    </main>
  );
}
