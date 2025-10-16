// apps/api/src/domains/submission/infrastructure/submission.repository.port.ts
// @file: Puerto Soberano del Repositorio de Submission.
// @description: Define el contrato que la capa de infraestructura debe implementar
//               para la persistencia de la entidad Submission. Actúa como una
//               barrera anti-corrupción, aislando el dominio de los detalles de la DB.
// @version: 2.0.0 (Canon Version)
// @author: L.I.A Legacy & RaZ Podestá

import { SubmissionEntity } from '../domain/entities/submission.entity';
import { SubmissionWithPriority } from '@/schemas/submission.schema';

/**
 * @abstract
 * @class SubmissionRepositoryPort
 * @description Define las operaciones de persistencia para las Submissions.
 *              Cualquier adaptador de base de datos (Prisma, TypeORM, etc.)
 *              debe implementar esta interfaz. Es la definición del "qué", no del "cómo".
 */
export abstract class SubmissionRepositoryPort {
  /**
   * @abstract
   * @method save
   * @description Persiste el estado completo de una `SubmissionEntity` en la base de datos.
   *              Esta operación debe ser idempotente (upsert).
   * @param {SubmissionEntity} submission - La entidad de dominio a guardar.
   * @returns {Promise<SubmissionEntity>} La entidad persistida y reconstituida desde la DB.
   */
  abstract save(submission: SubmissionEntity): Promise<SubmissionEntity>;

  /**
   * @abstract
   * @method getCurationQueue
   * @description Obtiene una lista de todas las submissions pendientes, enriquecidas
   *              con su información de prioridad y ordenadas por relevancia para la curación.
   * @returns {Promise<SubmissionWithPriority[]>} Un array de DTOs soberanos listos para la capa de presentación.
   */
  abstract getCurationQueue(): Promise<SubmissionWithPriority[]>;
}
