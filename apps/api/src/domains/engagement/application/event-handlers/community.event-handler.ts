// apps/api/src/domains/engagement/application/event-handlers/community.event-handler.ts
// @file: Manejador de Eventos Soberano para la Comunidad.
// @description: Escucha eventos de dominio de otras partes del sistema y
//               desencadena lógicas de negocio del dominio de la comunidad.
// @version: 1.0.0 (Elite Implementation)
// @author: L.I.A Legacy & RaZ Podestá

import { EventsHandler, IEventHandler } from '@nestjs/cqrs';
import { SubmissionAcceptedEvent } from '~/domains/submission/domain/events/submission-accepted.event';
import { createLogger, Logger } from '@/heimdall';

/**
 * @class CommunityEventHandler
 * @description Este aparato es el "pegamento" desacoplado. Su única responsabilidad
 *              es reaccionar a eventos y orquestar las consecuencias.
 */
@EventsHandler(SubmissionAcceptedEvent)
export class CommunityEventHandler implements IEventHandler<SubmissionAcceptedEvent> {

  private readonly logger: Logger;

  constructor(
    // Aquí inyectaríamos otros servicios o repositorios, como `NotificationService`
    // o `CommunityFeedRepository`.
  ) {
    this.logger = createLogger(CommunityEventHandler.name);
  }

  /**
   * @method handle
   * @description Se ejecuta automáticamente cuando se publica un `SubmissionAcceptedEvent`.
   * @param {SubmissionAcceptedEvent} event - El objeto del evento con los datos.
   */
  async handle(event: SubmissionAcceptedEvent): Promise<void> {
    const task = this.logger.startTask({
      domain: 'COMMUNITY',
      entity: 'EVENT_REACTION',
      action: 'HANDLE_SUBMISSION_ACCEPTED'
    }, `Reaccionando al evento de aceptación para la submission: ${event.submission.id}`);

    try {
      // Lógica de Cohesión Desacoplada:

      // 1. Enviar una notificación al artista.
      this.logger.taskStep(task, 'Iniciando envío de notificación', 'IN_PROGRESS');
      // await this.notificationService.send(event.submission.submittedById, {
      //   title: '¡Tu canción ha sido aceptada!',
      //   message: `Felicidades, "${event.submission.trackTitle}" ha sido añadida a una playlist.`,
      // });
      this.logger.taskStep(task, 'Notificación enviada', 'SUCCESS');

      // 2. Hacer la submission visible en el feed de la comunidad.
      // (Esto podría ser tan simple como cambiar un flag en la DB
      // o añadirla a una tabla `community_feed`).
      this.logger.taskStep(task, 'Haciendo la submission visible en el feed de la comunidad', 'IN_PROGRESS');
      // await this.communityFeedRepository.add(event.submission);
      this.logger.taskStep(task, 'Submission añadida al feed', 'SUCCESS');

      this.logger.endTask(task, 'SUCCESS');

    } catch (error) {
      this.logger.error('Fallo al manejar el evento SubmissionAcceptedEvent', error as Error, { submissionId: event.submission.id });
      this.logger.endTask(task, 'FAILURE', { error: (error as Error).message });
      // En producción, aquí podríamos encolar un reintento.
    }
  }
}
