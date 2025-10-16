// apps/api/src/domains/submission/domain/events/submission-accepted.event.ts
// @file: Evento de Dominio Soberano para la Aceptación de una Submission.
// @description: Define el contrato de datos inmutable que se publica cuando
//               una submission es aceptada por un curador.
// @version: 1.0.0 (Elite Implementation)
// @author: L.I.A Legacy & RaZ Podestá

import { Submission } from '@/schemas/submission.schema';

/**
 * @class SubmissionAcceptedEvent
 * @description Representa el hecho de que una submission ha sido aceptada.
 *              Contiene una instantánea de los datos de la submission en ese momento.
 */
export class SubmissionAcceptedEvent {
  constructor(
    /**
     * @property {Submission} submission - El objeto de datos plano de la submission aceptada.
     */
    public readonly submission: Submission
  ) {}
}
