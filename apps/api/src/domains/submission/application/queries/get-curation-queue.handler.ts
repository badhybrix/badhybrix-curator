// apps/api/src/domains/submission/application/queries/get-curation-queue.handler.ts
// @file: Handler Soberano para la query GetCurationQueue.
// @description: Orquesta la obtención de la cola de curación desde la capa de infraestructura,
//               implementando logging y manejo de errores resiliente.
// @version: 2.0.0 (Elite Implementation)
// @author: L.I.A Legacy

import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { Inject } from '@nestjs/common';
import { SubmissionRepositoryPort } from '../../infrastructure/submission.repository.port';
import { GetCurationQueueQuery } from './get-curation-queue.query';
import { createLogger, Logger } from '@/heimdall';
import { SubmissionWithPriority } from '@/schemas/submission.schema';

/**
 * @class GetCurationQueueHandler
 * @implements {IQueryHandler<GetCurationQueueQuery, SubmissionWithPriority[]>}
 * @description Maneja la lógica para ejecutar el caso de uso de "obtener cola de curación".
 */
@QueryHandler(GetCurationQueueQuery)
export class GetCurationQueueHandler implements IQueryHandler<GetCurationQueueQuery, SubmissionWithPriority[]> {

  private readonly logger: Logger;

  /**
   * @param {SubmissionRepositoryPort} submissionRepository - El puerto del repositorio inyectado.
   */
  constructor(
    @Inject(SubmissionRepositoryPort)
    private readonly submissionRepository: SubmissionRepositoryPort
  ) {
    this.logger = createLogger(GetCurationQueueHandler.name);
  }

  /**
   * @method execute
   * @description El punto de entrada para el caso de uso. Delega la obtención de datos
   *              al repositorio y envuelve la operación en telemetría Heimdall.
   * @param {GetCurationQueueQuery} query - El objeto de la query (actualmente vacío).
   * @returns {Promise<SubmissionWithPriority[]>} La lista de submissions pendientes.
   * @throws {Error} Propaga cualquier error de la capa de infraestructura para ser manejado
   *         por la capa de presentación.
   */
  async execute(query: GetCurationQueueQuery): Promise<SubmissionWithPriority[]> {
    const task = this.logger.startTask({
      domain: 'SUBMISSION',
      entity: 'CURATION_QUEUE',
      action: 'APPLICATION_FETCH'
    }, 'Ejecutando caso de uso para obtener cola de curación');

    try {
      this.logger.taskStep(task, 'Delegando a la capa de repositorio', 'IN_PROGRESS');
      const queue = await this.submissionRepository.getCurationQueue();

      this.logger.endTask(task, 'SUCCESS', { count: queue.length });
      return queue;
    } catch (error) {
      this.logger.error('Fallo crítico al ejecutar el caso de uso GetCurationQueue', error as Error);
      this.logger.endTask(task, 'FAILURE', { error: (error as Error).message });
      // Adherencia al Pilar de Resiliencia: Propagamos el error. No lo ocultamos.
      // La capa de presentación decidirá qué respuesta HTTP enviar.
      throw error;
    }
  }
}
