// apps/web/src/features/community-feed/model/use-community-feed.ts
// @file: Hook Soberano para la Lógica del Feed de la Comunidad.
// @description: Orquesta la obtención paginada de datos, el estado de "scroll infinito",
//               y maneja los estados de carga y error de forma resiliente.
// @version: 1.0.0 (Elite & Infinite Scroll Implementation)
// @author: L.I.A Legacy & RaZ Podestá

'use client';

import { useState, useCallback, useRef, Dispatch, SetStateAction } from 'react';
import { createLogger, Logger } from '@/heimdall';
import { CommunityFeedItem } from '@/schemas/submission.schema';

const logger: Logger = createLogger('useCommunityFeed');
const ITEMS_PER_PAGE = 15; // Constante soberana para el tamaño de la página.

/**
 * @interface CommunityFeedState
 * @description Define la forma del estado gestionado por el hook.
 */
interface CommunityFeedState {
  items: CommunityFeedItem[];
  isLoading: boolean;
  error: string | null;
  hasNextPage: boolean; // Indica si hay más páginas para cargar.
  page: number;
}

/**
 * @interface UseCommunityFeedOutput
 * @description Define el contrato de salida del hook.
 */
interface UseCommunityFeedOutput {
  state: CommunityFeedState;
  setState: Dispatch<SetStateAction<CommunityFeedState>>; // Exponemos setState para UI optimista
  loadMore: () => void;
}

/**
 * @hook useCommunityFeed
 * @description Proporciona la lógica completa para un feed de comunidad con "scroll infinito".
 * @returns {UseCommunityFeedOutput} El estado, su setter, y la función para cargar más items.
 */
export function useCommunityFeed(): UseCommunityFeedOutput {
  const [state, setState] = useState<CommunityFeedState>({
    items: [],
    isLoading: false,
    error: null,
    hasNextPage: true,
    page: 1,
  });

  const isFetching = useRef(false);

  const loadMore = useCallback(async (): Promise<void> => {
    if (isFetching.current || !state.hasNextPage) {
      return;
    }

    isFetching.current = true;
    setState(prevState => ({ ...prevState, isLoading: true }));

    const task = logger.startTask({
      domain: 'COMMUNITY',
      entity: 'FEED',
      action: 'FETCH_PAGE_FROM_CLIENT'
    }, `Obteniendo página ${state.page} del feed`);

    try {
      const response = await fetch(`/api/v1/submissions/feed?page=${state.page}&limit=${ITEMS_PER_PAGE}`);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `API Error: ${response.status}`);
      }

      const newItems: CommunityFeedItem[] = await response.json();
      logger.taskStep(task, 'Página recibida de la API', 'SUCCESS', { count: newItems.length });

      setState(prevState => ({
        ...prevState,
        items: [...prevState.items, ...newItems],
        page: prevState.page + 1,
        hasNextPage: newItems.length === ITEMS_PER_PAGE,
        isLoading: false,
      }));

      logger.endTask(task, 'SUCCESS');

    } catch (err) {
      const error = err as Error;
      logger.error('Fallo al obtener la siguiente página del feed', error);
      logger.endTask(task, 'FAILURE', { error: error.message });
      setState(prevState => ({ ...prevState, isLoading: false, error: error.message }));
    } finally {
      isFetching.current = false;
    }
  }, [state.page, state.hasNextPage]);

  return { state, setState, loadMore };
}
