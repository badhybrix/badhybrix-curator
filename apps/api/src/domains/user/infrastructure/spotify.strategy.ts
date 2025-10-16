// apps/api/src/domains/user/infrastructure/spotify.strategy.ts
// @file: Estrategia de Autenticación de Spotify.
// @description: Enseña a Passport cómo manejar el flujo OAuth2 con la API de Spotify.
// @version: 1.0.0
// @author: L.I.A Legacy

import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy, Profile } from 'passport-spotify';
import { ConfigService } from '@nestjs/config'; // Usaremos el módulo de Config de NestJS para las variables de entorno.

@Injectable()
export class SpotifyStrategy extends PassportStrategy(Strategy, 'spotify') {
  constructor(private readonly configService: ConfigService) {
    super({
      clientID: configService.get<string>('SPOTIFY_CLIENT_ID'),
      clientSecret: configService.get<string>('SPOTIFY_CLIENT_SECRET'),
      callbackURL: configService.get<string>('SPOTIFY_CALLBACK_URL'),
      scope: ['user-read-email', 'user-read-private'], // Permisos que solicitamos
    });
  }

  /**
   * Este método se ejecuta automáticamente después de una autenticación exitosa con Spotify.
   * Su propósito es validar y devolver el perfil del usuario.
   * @param accessToken El token de acceso a la API de Spotify (podríamos guardarlo si lo necesitamos).
   * @param refreshToken El token para renovar el accessToken.
   * @param profile El perfil del usuario obtenido de Spotify.
   * @param done Un callback para indicar que la validación ha terminado.
   */
  async validate(
    accessToken: string,
    refreshToken: string,
    profile: Profile,
    done: (err: any, user: any, info?: any) => void
  ): Promise<any> {
    // Por ahora, solo nos interesa el perfil del usuario.
    // Passport adjuntará este perfil al objeto `req.user` en nuestro controlador.
    done(null, profile);
  }
}
