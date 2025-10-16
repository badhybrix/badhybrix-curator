// apps/web/src/app/[locale]/layout.tsx
// @file: Layout Raíz Soberano de la Aplicación.
// @description: Define la estructura HTML fundamental para todas las páginas.
//               Orquesta la inicialización de proveedores de cliente, theming,
//               internacionalización y fuentes.
// @version: 2.0.0 (Elite Refactor & Holistic Vision)
// @author: L.I.A Legacy & RaZ Podestá

import { ReactNode } from 'react';
import { NextIntlClientProvider, useMessages } from 'next-intl';
import { Providers } from '~/web/app/providers'; // Proveedor unificado de cliente.

// Asumimos que hemos configurado las fuentes con next/font
// import { fontSans } from '~/web/shared/lib/fonts';

// Asumimos que tenemos un componente para el Theming
// import { ThemeProvider } from '~/web/shared/ui/theme-provider';

/**
 * @function generateStaticParams
 * @description Informa a Next.js sobre las rutas de idioma disponibles para
 *              generación estática, mejorando el rendimiento y el SEO.
 */
export function generateStaticParams() {
  return [{ locale: 'en' }, { locale: 'es' }];
}

/**
 * @interface RootLayoutProps
 * @description Define las props para el RootLayout.
 */
interface RootLayoutProps {
  children: ReactNode;
  params: {
    locale: string;
  };
}

/**
 * @component RootLayout
 * @description El componente raíz que envuelve toda la aplicación.
 */
export default function RootLayout({
  children,
  params: { locale },
}: RootLayoutProps): JSX.Element {
  // `useMessages` proporciona los mensajes de i18n al cliente.
  const messages = useMessages();

  return (
    <html lang={locale} suppressHydrationWarning>
      <body
        // className={cn(
        //   "min-h-screen bg-background font-sans antialiased",
        //   fontSans.variable
        // )}
      >
        {/*
          ThemeProvider: Gestiona el modo light/dark (Pilar 7).
          NextIntlClientProvider: Hidrata los mensajes de i18n en el cliente (Pilar 6).
          Providers: Nuestro proveedor que envuelve SessionProvider de NextAuth.
        */}
        {/* <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        > */}
          <NextIntlClientProvider locale={locale} messages={messages}>
            <Providers>
              {children}
            </Providers>
          </NextIntlClientProvider>
        {/* </ThemeProvider> */}
      </body>
    </html>
  );
}
