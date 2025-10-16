// apps/web/middleware.ts
// @file: Middleware Soberano de la Aplicación.
// @description: Orquesta la protección de rutas y la internacionalización.
// @version: 2.0.0 (i18n Integration)
// @author: L.I.A Legacy

import { NextRequest, NextResponse } from 'next/server';
import { withAuth } from 'next-auth/middleware';
import createIntlMiddleware from 'next-intl/middleware';

// 1. Creamos el middleware de i18n
const intlMiddleware = createIntlMiddleware({
  locales: ['en', 'es'],
  defaultLocale: 'en',
});

// 2. Creamos el middleware de autenticación
const authMiddleware = withAuth(
  // La función principal se ejecuta solo si el usuario está autenticado.
  function middleware(req) {
    return intlMiddleware(req);
  },
  {
    // Opciones de configuración para `withAuth`
    callbacks: {
      authorized: ({ token }) => token != null,
    },
    pages: {
      signIn: '/login',
    },
  }
);

// 3. Orquestador de Middlewares
export default function middleware(req: NextRequest) {
  const publicRoutes = ['/login', '/']; // Rutas que no requieren autenticación
  const pathname = req.nextUrl.pathname;

  const isPublicRoute = publicRoutes.some(path => pathname.startsWith(path));

  if (isPublicRoute) {
    // Si la ruta es pública, solo aplicamos el middleware de i18n
    return intlMiddleware(req);
  } else {
    // Si la ruta es privada, aplicamos el middleware de autenticación (que a su vez llama al de i18n)
    return (authMiddleware as any)(req);
  }
}

export const config = {
  // Omitimos las rutas internas de Next.js y los assets estáticos
  matcher: ['/((?!api|_next|.*\\..*).*)'],
};
