// apps/web/src/app/providers.tsx
// @file: Proveedores del lado del cliente.
// @description: Encapsula todos los providers de contexto para la aplicación.
// @version: 1.0.0
// @author: L.I.A Legacy
'use client'; // Este componente solo se ejecuta en el cliente.

import { SessionProvider } from 'next-auth/react';
import { ReactNode } from 'react';

interface ProvidersProps {
  children: ReactNode;
}

export function Providers({ children }: ProvidersProps) {
  return <SessionProvider>{children}</SessionProvider>;
}
