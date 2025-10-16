// apps/web/src/features/curation-queue/ui/curation-queue-table.tsx
// @file: Aparato de UI Soberano para el Curation Command Center.
// @description: Orquesta una experiencia de curaduría inmersiva y de alto rendimiento,
//               integrando un "Focus Mode", actualizaciones optimistas y un flujo
//               de trabajo sin fricciones.
// @version: 5.0.0 (Innovation & Holistic UX Refactor)
// @author: L.I.A Legacy & RaZ Podestá

'use client';

import { useState, useMemo, useCallback } from 'react';
import { useTranslations } from 'next-intl';
import { useCurationQueue } from '../model/use-curation-queue';
import { useSpotifyPlayer } from '~/web/shared/lib/spotify-player/use-spotify-player';
import { useCurationActions } from '../model/use-curation-actions';
import { StructuredFeedbackForm, StructuredFeedback } from '~/web/features/structured-feedback/ui/structured-feedback-form';
import type { SubmissionWithPriority } from '@/schemas/submission.schema';
import { Result } from 'oxide.ts';

// Componentes Atómicos (Aún no creados, pero así se usarían)
// import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/ui/dialog';
// ...

/**
 * @interface CurationTableRowProps
 * @description Contrato de propiedades para el aparato `CurationTableRow`.
 */
interface CurationTableRowProps {
  submission: SubmissionWithPriority;
  isPlaying: boolean;
  isFocused: boolean;
  isProcessing: boolean; // Estado holístico de "ocupado"
  onPlay: () => void;
  onAccept: () => void;
  onReject: () => void;
  onSetFocus: () => void;
}

/**
 * @component CurationTableRow
 * @description Aparato atómico que representa una única canción.
 */
const CurationTableRow = ({
  submission,
  isPlaying,
  isFocused,
  isProcessing,
  onPlay,
  onAccept,
  onReject,
  onSetFocus,
}: CurationTableRowProps): JSX.Element => {
  return (
    <tr
      key={submission.id}
      style={{
        // Visión Holística (MEA/UX): La opacidad cambia para crear el "Focus Mode".
        opacity: isFocused ? 1 : 0.6,
        transform: isFocused ? 'scale(1.02)' : 'scale(1)',
        backgroundColor: isFocused ? '#1a1a1a' : 'transparent',
        transition: 'all 0.3s ease-in-out',
        cursor: 'pointer',
      }}
      onClick={onSetFocus}
    >
      <td style={{border: '1px solid', padding: '16px'}}>{submission.trackArtist}</td>
      <td style={{border: '1px solid', padding: '16px'}}>{submission.trackTitle}</td>
      <td style={{border: '1px solid', padding: '16px'}}>{submission.packageName}</td>
      <td style={{border: '1px solid', padding: '16px'}}>{new Date(submission.createdAt).toLocaleDateString()}</td>
      <td style={{border: '1px solid', padding: '16px', textAlign: 'right'}}>
        {/* Los controles solo son visibles en la fila enfocada para reducir el ruido visual. */}
        {isFocused && (
            <div style={{display: 'flex', gap: '8px', justifyContent: 'flex-end'}} onClick={(e) => e.stopPropagation()}>
                <button onClick={onPlay} disabled={isProcessing} title={isPlaying ? 'Pause' : 'Play'}>
                  {isPlaying ? 'PAUSE' : 'PLAY'}
                </button>
                <button onClick={onReject} disabled={isProcessing} title="Reject with Feedback" style={{color: 'red'}}>
                  Reject
                </button>
                <button onClick={onAccept} disabled={isProcessing} title="Accept Submission" style={{color: 'green'}}>
                  Accept
                </button>
            </div>
        )}
      </td>
    </tr>
  );
};

/**
 * @component CurationCommandCenter
 * @description El aparato orquestador principal.
 */
export function CurationCommandCenter(): JSX.Element {
  const translations = useTranslations('CurationQueue');
  const { state: queueState, setState: setQueueState } = useCurationQueue();
  const { isReady: isPlayerReady, playerState, playTrack } = useSpotifyPlayer();
  const { isSubmitting: isActionSubmitting, error: actionError, acceptSubmission, rejectSubmission } = useCurationActions();
  const [focusedSubmissionId, setFocusedSubmissionId] = useState<string | null>(null);
  const [submissionToReject, setSubmissionToReject] = useState<SubmissionWithPriority | null>(null);

  /**
   * @function optimisticActionHandler
   * @description Orquesta una acción con una actualización de UI optimista.
   */
  const optimisticActionHandler = useCallback(async (
    submissionId: string,
    actionPromise: Promise<Result<void, Error>>
  ) => {
    // 1. Actualización Optimista: Eliminamos la fila de la UI *antes* de la llamada a la API.
    const originalSubmissions = queueState.submissions;
    setQueueState(prevState => ({
      ...prevState,
      submissions: prevState.submissions.filter(s => s.id !== submissionId),
    }));

    const result = await actionPromise;

    if (result.isErr()) {
      // 2. Rollback en caso de error: Si la API falla, restauramos la UI a su estado original.
      setQueueState(prevState => ({ ...prevState, submissions: originalSubmissions }));
      // El error se mostrará a través del estado `actionError` del hook.
      // Aquí se podría disparar una notificación "toast" de error.
    }
    // Si tiene éxito, no hacemos nada. La UI ya está en el estado correcto.
  }, [queueState.submissions, setQueueState]);


  const handleAccept = (submissionId: string, playlistId: string): void => {
    optimisticActionHandler(submissionId, acceptSubmission(submissionId, playlistId));
  };

  const handleReject = (submissionId: string, feedback: StructuredFeedback): void => {
    optimisticActionHandler(submissionId, rejectSubmission(submissionId, feedback));
  };

  // Si la cola se está cargando por primera vez.
  if (queueState.isLoading && queueState.submissions.length === 0) {
    return <div className="flex h-64 items-center justify-center"><p>{translations('loading')}</p></div>;
  }

  // Si hay un error de carga de datos o de una acción.
  const displayError = queueState.error || actionError;
  if (displayError) {
    return (
      <div style={{color: 'red', border: '1px solid red', padding: '1rem'}}>
        <h4>{translations('errorTitle')}</h4>
        <p>{displayError}</p>
        <button onClick={() => setQueueState(s => ({...s, error: null, isLoading: true}))} style={{marginTop: '1rem'}}>{translations('retryButton')}</button>
      </div>
    );
  }

  // Si no hay canciones en la cola.
  if (!queueState.isLoading && queueState.submissions.length === 0) {
    return (
       <div className="flex h-64 flex-col items-center justify-center rounded-lg border-2 border-dashed">
        <h3 className="text-xl font-semibold">{translations('emptyTitle')}</h3>
        <p className="text-muted-foreground">{translations('emptyDescription')}</p>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-4">
        <table style={{width: '100%', borderCollapse: 'collapse'}}>
          <thead>
            <tr>
              <th style={{border: '1px solid', padding: '12px', textAlign: 'left'}}>{translations('columnArtist')}</th>
              <th style={{border: '1px solid', padding: '12px', textAlign: 'left'}}>{translations('columnTrack')}</th>
              <th style={{border: '1-px solid', padding: '12px', textAlign: 'left'}}>{translations('columnPriority')}</th>
              <th style={{border: '1px solid', padding: '12px', textAlign: 'left'}}>{translations('columnSubmittedAt')}</th>
              <th style={{border: '1px solid', padding: '12px', textAlign: 'right'}}>{translations('columnActions')}</th>
            </tr>
          </thead>
          <tbody>
            {queueState.submissions.map((submission) => (
              <CurationTableRow
                key={submission.id}
                submission={submission}
                isPlaying={playerState.currentTrackId === submission.trackId && playerState.isPlaying}
                isFocused={focusedSubmissionId === submission.id}
                isProcessing={isActionSubmitting || !isPlayerReady}
                onPlay={() => playTrack(`spotify:track:${submission.trackId}`)}
                onAccept={() => {
                  const playlistId = prompt("Enter Playlist ID:");
                  if (playlistId) handleAccept(submission.id, playlistId);
                }}
                onReject={() => setSubmissionToReject(submission)}
                onSetFocus={() => setFocusedSubmissionId(submission.id)}
              />
            ))}
          </tbody>
        </table>
      </div>

      {submissionToReject && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.7)', display: 'flex',
          alignItems: 'center', justifyContent: 'center'
        }}>
          <div style={{ backgroundColor: 'white', padding: '2rem', borderRadius: '8px', color: 'black' }}>
            <h3>Provide Feedback for "{submissionToReject.trackTitle}"</h3>
            <StructuredFeedbackForm
              onSubmit={(feedbackData) => {
                handleReject(submissionToReject.id, feedbackData);
                setSubmissionToReject(null);
              }}
              isSubmitting={isActionSubmitting}
            />
            <button onClick={() => setSubmissionToReject(null)} style={{marginTop: '1rem'}}>Cancel</button>
          </div>
        </div>
      )}
    </>
  );
}
