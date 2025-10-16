// apps/web/src/features/community-feed/ui/community-feed.tsx
// @file: Aparato de UI Soberano para el Feed de la Comunidad.
// @description: Orquesta la presentación de un "scroll infinito" de alto rendimiento
//               utilizando virtualización e interacciones optimistas.
// @version: 2.0.0 (Elite, Virtualized & Optimistic Implementation)
// @author: L.I.A Legacy & RaZ Podestá

'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import { useCommunityFeed } from '../model/use-community-feed';
import { CommunityFeedItem } from '@/schemas/submission.schema';
import { createLogger, Logger } from '@/heimdall';
import { useSession } from 'next-auth/react';

const logger: Logger = createLogger('CommunityFeed');

// --- Aparato Atómico: CommunityFeedCard ---
interface CommunityFeedCardProps {
    item: CommunityFeedItem;
    onLike: (submissionId: string, hasLiked: boolean) => void;
}

const CommunityFeedCard = ({ item, onLike }: CommunityFeedCardProps) => {
    // Lógica interna para manejar el estado de "like" de esta tarjeta
    const [hasLiked, setHasLiked] = useState(false); // En una app real, esto vendría de la API
    const [likeCount, setLikeCount] = useState(item._count.likes);

    const handleLike = () => {
        const newLikedState = !hasLiked;
        setHasLiked(newLikedState);
        setLikeCount(current => newLikedState ? current + 1 : current - 1);
        onLike(item.id, newLikedState);
    };

    return (
      <div style={{ border: '1px solid', padding: '1rem', margin: '0.5rem 0' }}>
        <h3>{item.trackTitle}</h3>
        <p>by {item.submittedBy.displayName}</p>
        <div>
          <button onClick={handleLike}>{hasLiked ? 'Unlike' : 'Like'}</button>
          <span>Likes: {likeCount}</span> | <span>Comments: {item._count.comments}</span>
        </div>
      </div>
    );
};

// --- Aparato Orquestador: CommunityFeed ---
export function CommunityFeed(): JSX.Element {
  const { state, setState, loadMore } = useCommunityFeed();
  const { data: session } = useSession();
  const parentRef = useRef<HTMLDivElement>(null);

  const rowVirtualizer = useVirtualizer({
    count: state.hasNextPage ? state.items.length + 1 : state.items.length,
    getScrollElement: () => parentRef.current,
    itemSize: () => 150,
    overscan: 5,
  });

  const virtualItems = rowVirtualizer.getVirtualItems();

  useEffect(() => {
    if (virtualItems.length === 0) return;
    const lastItem = virtualItems[virtualItems.length - 1];
    if (lastItem.index >= state.items.length - 1 && state.hasNextPage && !state.isLoading) {
      loadMore();
    }
  }, [virtualItems, state.items.length, state.hasNextPage, state.isLoading, loadMore]);

  const handleLike = useCallback(async (submissionId: string, newLikedState: boolean) => {
    if (!session) return; // Guardia de autenticación

    const task = logger.startTask({ domain: 'ENGAGEMENT', entity: 'LIKE', action: newLikedState ? 'CREATE' : 'DELETE' }, `Procesando like para submission ${submissionId}`);

    try {
        const response = await fetch(`/api/v1/submissions/${submissionId}/like`, {
            method: newLikedState ? 'POST' : 'DELETE',
        });

        if (!response.ok) {
            throw new Error('API call failed');
        }
        logger.endTask(task, 'SUCCESS');

    } catch (error) {
        logger.error('Fallo al procesar la acción de like', error as Error);
        logger.endTask(task, 'FAILURE', { error: (error as Error).message });

        // Rollback Optimista: Si la API falla, revertimos el cambio en la UI.
        setState(prevState => ({
            ...prevState,
            items: prevState.items.map(item => {
                if (item.id === submissionId) {
                    return {
                        ...item,
                        _count: {
                            ...item._count,
                            likes: newLikedState ? item._count.likes - 1 : item._count.likes + 1,
                        }
                    };
                }
                return item;
            })
        }));
    }
  }, [session, setState]);

  if (state.isLoading && state.items.length === 0) return <div>Loading feed...</div>;
  if (state.error && state.items.length === 0) return <div>Error: {state.error}</div>;

  return (
    <div ref={parentRef} style={{ height: '800px', overflow: 'auto' }}>
      <div style={{ height: `${rowVirtualizer.getTotalSize()}px`, width: '100%', position: 'relative' }}>
        {virtualItems.map((virtualItem) => {
          const isLoaderRow = virtualItem.index > state.items.length - 1;
          const item = state.items[virtualItem.index];

          return (
            <div
              key={virtualItem.key}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: `${virtualItem.size}px`,
                transform: `translateY(${virtualItem.start}px)`,
              }}
            >
              {isLoaderRow
                ? (state.hasNextPage ? <div>Loading more...</div> : <div>Nothing more to load.</div>)
                : <CommunityFeedCard item={item} onLike={handleLike} />
              }
            </div>
          );
        })}
      </div>
    </div>
  );
}
