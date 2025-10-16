// apps/web/src/app/api/auth/[...nextauth]/route.ts
// @file: Handler Soberano de NextAuth.js (v2.0 - Flujo Híbrido)
// @description: Orquesta el flujo de autenticación con Spotify y sincroniza con nuestro backend.
// @version: 2.0.0
// @author: L.I.A Legacy

import NextAuth, { NextAuthOptions } from 'next-auth';
import SpotifyProvider from 'next-auth/providers/spotify';
import { createLogger } from '@/heimdall';

const logger = createLogger('NextAuthHandler');

export const authOptions: NextAuthOptions = {
  providers: [
    SpotifyProvider({
      clientId: process.env.SPOTIFY_CLIENT_ID!,
      clientSecret: process.env.SPOTIFY_CLIENT_SECRET!,
    }),
  ],
  callbacks: {
    // El callback 'jwt' es el lugar perfecto para esta lógica.
    // Se ejecuta después de un inicio de sesión exitoso.
    async jwt({ token, user, account }) {
      // Si 'user' y 'account' existen, es un inicio de sesión inicial.
      if (user && account) {
        const task = logger.startTask({
          domain: 'AUTH',
          entity: 'USER_SESSION',
          action: 'SYNCHRONIZE_WITH_BACKEND'
        }, 'Sincronizando sesión con API backend');

        try {
          // 1. Preparamos los datos para enviar a nuestro backend.
          const profilePayload = {
            spotifyId: user.id,
            displayName: user.name,
            email: user.email,
            avatarUrl: user.image,
          };

          // 2. Hacemos la llamada segura de servidor a servidor.
          const response = await fetch(`${process.env.API_URL}/v1/auth/sync`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'X-Internal-API-Key': process.env.INTERNAL_API_KEY!, // Clave secreta compartida
            },
            body: JSON.stringify(profilePayload),
          });

          if (!response.ok) {
            throw new Error(`API Sync failed with status ${response.status}`);
          }

          // 3. Recibimos los datos de nuestro backend (incluyendo nuestro ID y rol).
          const backendUser = await response.json();

          logger.taskStep(task, 'Backend sync successful', 'SUCCESS', { userId: backendUser.id });

          // 4. Enriquecemos el token de NextAuth con los datos de NUESTRA base de datos.
          token.id = backendUser.id;
          token.role = backendUser.role;

        } catch (error) {
          logger.error('Error sincronizando con el backend', error as Error);
          logger.endTask(task, 'FAILURE', { error: (error as Error).message });
          // Devolvemos el token sin nuestros datos para indicar que la sincronización falló.
          return { ...token, error: "BackendSyncFailed" };
        }

        logger.endTask(task, 'SUCCESS');
      }
      return token;
    },

    // El callback de session no cambia, sigue pasando los datos del token a la sesión.
    async session({ session, token }) {
      session.user.id = token.id as string;
      session.user.role = token.role as string;
      if (token.error) {
        session.error = token.error as string;
      }
      return session;
    },
  },
  pages: {
    signIn: '/login',
    error: '/login', // Si algo falla, redirigimos al login
  },
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };
