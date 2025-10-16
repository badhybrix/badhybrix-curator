// apps/web/src/shared/lib/spotify-player/use-spotify-player.ts
// @file: Hook Soberano para el Spotify Web Playback SDK.
// @description: Encapsula la inicialización, el estado y los controles del reproductor de Spotify.
// @version: 1.0.0 (Elite Implementation)
// @author: L.I.A Legacy & RaZ Podestá

'use client';

import { useState, useEffect, useRef } from 'react';
import { useSession } from 'next-auth/react';
import { createLogger, Logger } from '@/heimdall';

const logger: Logger = createLogger('useSpotifyPlayer');

// --- Definiciones y Contratos ---
interface PlayerState {
  isPlaying: boolean;
  currentTrackId: string | null;
  // ... otros estados como volumen, progreso, etc.
}

interface UseSpotifyPlayerOutput {
  isReady: boolean;
  playerState: PlayerState;
  playTrack: (spotifyUri: string) => void;
  // ... otros controles como pause, resume, etc.
}

/**
 * @hook useSpotifyPlayer
 * @description Gestiona el ciclo de vida completo del Spotify Web Playback SDK.
 * @returns {UseSpotifyPlayerOutput} El estado y los controles del reproductor.
 */
export function useSpotifyPlayer(): UseSpotifyPlayerOutput {
  const { data: session } = useSession();
  const playerRef = useRef<Spotify.Player | null>(null);
  const [isReady, setIsReady] = useState<boolean>(false);
  const [deviceId, setDeviceId] = useState<string | null>(null);
  const [playerState, setPlayerState] = useState<PlayerState>({
    isPlaying: false,
    currentTrackId: null,
  });

  useEffect(() => {
    // Guardia de Contrato: Si no hay sesión, no hacemos nada.
    if (!session?.accessToken) return;

    const task = logger.startTask({
      domain: 'PLAYER',
      entity: 'SPOTIFY_SDK',
      action: 'INITIALIZE'
    }, 'Inicializando Spotify Web Playback SDK');

    // Inyectamos el script del SDK de Spotify en el documento.
    const script = document.createElement('script');
    script.src = 'https://sdk.scdn.co/spotify-player.js';
    script.async = true;
    document.body.appendChild(script);

    window.onSpotifyWebPlaybackSDKReady = () => {
      logger.taskStep(task, 'SDK listo', 'IN_PROGRESS');
      const player = new window.Spotify.Player({
        name: 'badhybrix-curator Studio',
        getOAuthToken: (callback) => {
          // Proporcionamos el token de acceso de la sesión de NextAuth.
          callback(session.accessToken as string);
        },
        volume: 0.5,
      });

      playerRef.current = player;

      // --- Listeners de Eventos Soberanos ---
      player.addListener('ready', ({ device_id }) => {
        logger.taskStep(task, 'Reproductor listo y dispositivo registrado', 'SUCCESS', { deviceId: device_id });
        setIsReady(true);
        setDeviceId(device_id);
      });

      player.addListener('not_ready', ({ device_id }) => {
        logger.warn('Dispositivo desconectado', { deviceId: device_id });
      });

      player.addListener('player_state_changed', (state) => {
        if (!state) return;
        setPlayerState({
          isPlaying: !state.paused,
          currentTrackId: state.track_window.current_track.id,
        });
      });

      player.connect().then(success => {
        if (success) {
            logger.endTask(task, 'SUCCESS');
        } else {
            logger.endTask(task, 'FAILURE', { reason: 'Failed to connect' });
        }
      });
    };

    return () => {
      // Limpieza: Desconectar el reproductor al desmontar el componente.
      playerRef.current?.disconnect();
    };
  }, [session]); // El efecto se vuelve a ejecutar si la sesión cambia.


  /**
   * @function playTrack
   * @description Inicia la reproducción de una canción específica.
   * @param {string} spotifyUri - El URI de la canción (ej. "spotify:track:123...")
   */
  const playTrack = (spotifyUri: string): void => {
    if (!isReady || !deviceId || !session?.accessToken) return;

    fetch(`https://api.spotify.com/v1/me/player/play?device_id=${deviceId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${session.accessToken}`,
      },
      body: JSON.stringify({ uris: [spotifyUri] }),
    });
  };

  return { isReady, playerState, playTrack };
}
