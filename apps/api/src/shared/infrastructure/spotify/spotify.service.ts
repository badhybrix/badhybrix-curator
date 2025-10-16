// apps/api/src/shared/infrastructure/spotify/spotify.service.ts
// @file: Adaptador Soberano para la API de Spotify.
// @description: Encapsula toda la comunicación con la API de Spotify, manejando
//               la autenticación del cliente (Client Credentials) y los errores.
//               Actúa como una barrera anti-corrupción para el resto de la aplicación.
// @version: 1.0.0 (Elite Implementation)
// @author: L.I.A Legacy & RaZ Podestá

import { Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosInstance } from 'axios';
import { createLogger, Logger } from '@/heimdall';
import { Result, Ok, Err } from 'oxide.ts';

/**
 * @class SpotifyService
 * @description Un servicio que proporciona métodos de alto nivel para interactuar
 *              con la API de Spotify en nombre de la aplicación (no de un usuario).
 */
@Injectable()
export class SpotifyService implements OnModuleInit {
  private readonly logger: Logger;
  private apiClient: AxiosInstance;
  private accessToken: string | null = null;
  private tokenExpiresAt: number = 0;

  private readonly clientId: string;
  private readonly clientSecret: string;

  constructor(private readonly configService: ConfigService) {
    this.logger = createLogger(SpotifyService.name);
    this.clientId = this.configService.get<string>('SPOTIFY_CLIENT_ID');
    this.clientSecret = this.configService.get<string>('SPOTIFY_CLIENT_SECRET');

    this.apiClient = axios.create({
      baseURL: 'https://api.spotify.com/v1',
    });
  }

  /**
   * @method onModuleInit
   * @description Hook de NestJS que se ejecuta al iniciar el módulo.
   *              Asegura que el servicio obtenga un token de acceso inicial.
   */
  async onModuleInit(): Promise<void> {
    await this.refreshAccessToken();
  }

  /**
   * @method refreshAccessToken
   * @description Obtiene o renueva un token de acceso usando el flujo de Client Credentials.
   *              Este token permite a nuestra aplicación actuar en su propio nombre.
   * @private
   */
  private async refreshAccessToken(): Promise<Result<void, Error>> {
    const task = this.logger.startTask({
      domain: 'INTEGRATION',
      entity: 'SPOTIFY_AUTH',
      action: 'REFRESH_CLIENT_TOKEN'
    }, 'Renovando token de acceso de cliente de Spotify');

    try {
      const response = await axios.post('https://accounts.spotify.com/api/token', new URLSearchParams({
        grant_type: 'client_credentials',
      }), {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'Authorization': `Basic ${Buffer.from(`${this.clientId}:${this.clientSecret}`).toString('base64')}`,
        },
      });

      this.accessToken = response.data.access_token;
      // Guardamos el tiempo de expiración con un pequeño margen de seguridad.
      this.tokenExpiresAt = Date.now() + (response.data.expires_in - 60) * 1000;

      this.logger.endTask(task, 'SUCCESS');
      return Ok(undefined);

    } catch (error) {
      this.logger.error('Fallo crítico al renovar el token de Spotify', error as Error);
      this.logger.endTask(task, 'FAILURE', { error: (error as Error).message });
      return Err(error as Error);
    }
  }

  /**
   * @method getAuthenticatedApiClient
   * @description Un guardián interno que asegura que tenemos un token válido antes de cada petición.
   * @private
   */
  private async getAuthenticatedApiClient(): Promise<AxiosInstance> {
    if (Date.now() >= this.tokenExpiresAt) {
      await this.refreshAccessToken();
    }
    this.apiClient.defaults.headers.common['Authorization'] = `Bearer ${this.accessToken}`;
    return this.apiClient;
  }

  /**
   * @method addTrackToPlaylist
   * @description Método de alto nivel para añadir un URI de canción a una playlist.
   * @param {string} playlistId - El ID de la playlist de destino.
   * @param {string} trackUri - El URI de la canción a añadir.
   * @returns {Promise<Result<void, Error>>}
   */
  public async addTrackToPlaylist(playlistId: string, trackUri: string): Promise<Result<void, Error>> {
    const task = this.logger.startTask({
      domain: 'INTEGRATION',
      entity: 'SPOTIFY_PLAYLIST',
      action: 'ADD_TRACK'
    }, `Añadiendo track a playlist`);

    try {
      const client = await this.getAuthenticatedApiClient();
      await client.post(`/playlists/${playlistId}/tracks`, {
        uris: [trackUri],
      });

      this.logger.endTask(task, 'SUCCESS', { playlistId, trackUri });
      return Ok(undefined);
    } catch (error) {
      this.logger.error('Fallo al añadir track a la playlist de Spotify', error as Error, { playlistId, trackUri });
      this.logger.endTask(task, 'FAILURE', { error: (error as Error).message });
      return Err(error as Error);
    }
  }
}
