// apps/web/src/features/curation-queue/model/use-curation-queue.ts
// @file: Hook Soberano para la Lógica de la Cola de Curación.
// @description: Orquesta la obtención y gestión del estado de la cola de envíos
//               pendientes, actuando como el motor lógico para la UI del curador.
// @version: 1.0.0 (Elite Implementation)
// @author: L.I.A Legacy & RaZ Podestá

'use client'; // Este hook se ejecuta en el cliente.

import { useState, useEffect, useCallback } from 'react';
import { useSession } from 'next-auth/react';
import { createLogger, Logger } from '@/heimdall';
import { SubmissionWithPriority } from '@/schemas/submission.schema';
import { Result, Ok, Err } from 'oxide.ts';

const logger: Logger = createLogger('useCurationQueue');

/**
 * @interface CurationQueueState
 * @description Define la forma del estado gestionado por el hook.
 */
interface CurationQueueState {
  submissions: SubmissionWithPriority[];
  isLoading: boolean;
  error: string | null;
}

/**
 * @interface UseCurationQueueOutput
 * @description Define el contrato de salida del hook.
 */
interface UseCurationQueueOutput {
  state: CurationQueueState;
  refetch: () => Promise<void>;
}

/**
 * @hook useCurationQueue
 * @description Proporciona la lógica completa para obtener y gestionar la cola de curación.
 * @returns {UseCurationQueueOutput} El estado y las funciones para el componente de UI.
 */
export function useCurationQueue(): UseCurationQueueOutput {
  const { data: session } = useSession();
  const [state, setState] = useState<CurationQueueState>({
    submissions: [],
    isLoading: true, // Inicia en estado de carga por defecto.
    error: null,
  });

  /**
   * @function fetchQueue
   * @description Función useCallback para obtener los datos de la API.
   *              Está envuelta en useCallback para la estabilidad referencial.
   */
  const fetchQueue = useCallback(async (): Promise<Result<SubmissionWithPriority[], Error>> => {
    const task = logger.startTask({
      domain: 'SUBMISSION',
      entity: 'CURATION_QUEUE',
      action: 'FETCH_FROM_CLIENT'
    }, 'Obteniendo cola de curación desde el cliente');

    // Guardia de Contrato: Verificamos que haya una sesión.
    if (!session) {
      const authError = new Error('No session available for authenticated request.');
      logger.endTask(task, 'FAILURE', { reason: 'No session' });
      return Err(authError);
    }

    try {
      // Nota: El token de sesión se adjunta automáticamente por el navegador.
      const response = await fetch('/api/v1/submissions/queue');

      if (!response.ok) {
        const errorData = await response.json();
        const apiError = new Error(errorData.message || `API Error: ${response.status}`);
        throw apiError;
      }

      const data: SubmissionWithPriority[] = await response.json();
      logger.endTask(task, 'SUCCESS', { count: data.length });
      return Ok(data);

    } catch (error) {
      logger.error('Fallo al obtener la cola de curación', error as Error);
      logger.endTask(task, 'FAILURE', { error: (error as Error).message });
      return Err(error as Error);
    }
  }, [session]); // La dependencia es la sesión.

  /**
   * @effect
   * @description Efecto que se ejecuta al montar el componente para cargar los datos iniciales.
   */
  useEffect(() => {
    setState(prevState => ({ ...prevState, isLoading: true, error: null }));

    fetchQueue().then(result => {
      if (result.isOk()) {
        setState({ submissions: result.unwrap(), isLoading: false, error: null });
      } else {
        setState({ submissions: [], isLoading: false, error: result.unwrapErr().message });
      }
    });
  }, [fetchQueue]); // Se ejecuta cada vez que la función fetchQueue cambia (cuando cambia la sesión).

  /**
   * @function refetch
   * @description Función expuesta para permitir al componente de UI recargar los datos manualmente.
   */
  const refetch = async (): Promise<void> => {
     setState(prevState => ({ ...prevState, isLoading: true, error: null }));
     const result = await fetchQueue();
     if (result.isOk()) {
        setState({ submissions: result.unwrap(), isLoading: false, error: null });
      } else {
        setState({ submissions: [], isLoading: false, error: result.unwrapErr().message });
      }
  };

  return { state, refetch };
}
