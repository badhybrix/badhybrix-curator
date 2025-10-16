// apps/web/src/features/submit-song/model/use-submit-song.ts
// @file: Hook Soberano para la Lógica de Envío de Canción.
// @description: Encapsula el estado, la validación y la interacción con la API
//               para el proceso de envío de canciones.
// @version: 1.0.0
// @author: L.I.A Legacy

import { useState } from 'react';
import { useSession } from 'next-auth/react';
import { z } from 'zod';
import { createLogger, Logger } from '@/heimdall';
import { Result, Ok, Err } from 'oxide.ts';

// --- Definiciones y Contratos ---

const logger: Logger = createLogger('useSubmitSong');

// Contrato de entrada del formulario, solo la URL.
const FormInputSchema = z.object({
  trackUrl: z.string().url('Please enter a valid Spotify URL.'),
});
type FormInput = z.infer<typeof FormInputSchema>;

// Contrato de salida del hook.
interface UseSubmitSongOutput {
  isLoading: boolean;
  error: string | null;
  submitSong: (data: FormInput) => Promise<Result<void, Error>>;
}

/**
 * @hook useSubmitSong
 * @description Proporciona toda la lógica de negocio necesaria para el
 *              componente del formulario de envío de canciones.
 * @returns {UseSubmitSongOutput} El estado y las funciones para el componente.
 */
export function useSubmitSong(): UseSubmitSongOutput {
  const { data: session } = useSession();
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const submitSong = async (data: FormInput): Promise<Result<void, Error>> => {
    const task = logger.startTask({
      domain: 'SUBMISSION',
      entity: 'SUBMISSION',
      action: 'SUBMIT_FROM_CLIENT'
    }, 'Iniciando envío de canción desde el cliente');

    // Guardia de Contrato: Asegurarse de que hay una sesión.
    if (!session?.user?.id) {
      const authError = new Error('User is not authenticated.');
      logger.error('Intento de envío sin sesión de usuario.', authError);
      logger.endTask(task, 'FAILURE', { reason: 'Not Authenticated' });
      setError('You must be logged in to submit a song.');
      return Err(authError);
    }

    setIsLoading(true);
    setError(null);
    logger.taskStep(task, 'Estado de carga activado', 'IN_PROGRESS');

    try {
      // Guardian de Contrato: Validar la entrada del formulario.
      const validationResult = FormInputSchema.safeParse(data);
      if (!validationResult.success) {
        const validationError = new Error(validationResult.error.flatten().fieldErrors.trackUrl?.[0]);
        setError(validationError.message);
        logger.warn('Validación de formulario fallida', { errors: validationResult.error.flatten() });
        logger.endTask(task, 'FAILURE', { reason: 'Invalid Form Input' });
        return Err(validationError);
      }

      // TODO: Paso intermedio - Obtener metadatos de la canción desde la API de Spotify.
      // Por ahora, usaremos datos de placeholder.
      const songMetadata = {
        trackId: 'placeholder_track_id',
        trackTitle: 'Placeholder Title',
        trackArtist: 'Placeholder Artist',
      };
      logger.taskStep(task, 'Metadatos de canción obtenidos (simulado)', 'IN_PROGRESS');

      const response = await fetch('/api/v1/submissions', { // URL relativa al backend (usando proxy)
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          // NextAuth gestiona el envío del token de sesión por nosotros.
        },
        body: JSON.stringify({
          trackUrl: validationResult.data.trackUrl,
          ...songMetadata,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        const errorMessage = errorData.message || `API Error: ${response.status}`;
        throw new Error(errorMessage);
      }

      const responseData = await response.json();
      logger.taskStep(task, 'Respuesta exitosa de la API recibida', 'SUCCESS', { submissionId: responseData.id });
      logger.endTask(task, 'SUCCESS');
      setIsLoading(false);
      return Ok(undefined);

    } catch (err) {
      const error = err as Error;
      logger.error('Error durante el proceso de envío', error);
      logger.endTask(task, 'FAILURE', { error: error.message });
      setError(error.message);
      setIsLoading(false);
      return Err(error);
    }
  };

  return { isLoading, error, submitSong };
}
