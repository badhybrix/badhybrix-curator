// apps/api/src/domains/submission/domain/entities/submission.entity.ts
// @file: Entidad Soberana del Dominio Submission.
// @description: Representa un envío de canción y encapsula todas las reglas de negocio
//               y transiciones de estado relacionadas con su ciclo de vida. Actúa como
//               la Raíz del Agregado de Submission, siendo capaz de registrar y publicar
//               eventos de dominio significativos.
// @version: 3.0.0 (Feedback Integration & Elite Refactor)
// @author: L.I.A Legacy & RaZ Podestá

import { AggregateRoot } from '@nestjs/cqrs';
import { randomUUID } from 'crypto';
import { Result, Ok, Err } from 'oxide.ts';
import { Submission, SubmissionSchema, SubmissionStatus } from '@/schemas/submission.schema';
import { FeedbackEntity } from '~/domains/feedback/domain/entities/feedback.entity';
import { SubmissionAcceptedEvent } from '../events/submission-accepted.event';
import { SubmissionRejectedEvent } from '../events/submission-rejected.event';

/**
 * @const InvalidStateTransitionError
 * @description Error de dominio personalizado que se lanza cuando se intenta
 *              una transición de estado inválida (ej. aceptar una canción ya rechazada).
 *              Esto garantiza que el ciclo de vida de la entidad sea predecible y robusto.
 */
export class InvalidStateTransitionError extends Error {
  constructor(from: SubmissionStatus, to: SubmissionStatus) {
    super(`No se puede transicionar del estado '${from}' al estado '${to}'.`);
    this.name = 'InvalidStateTransitionError';
  }
}

/**
 * @const MismatchedFeedbackError
 * @description Error de dominio que se lanza si se intenta asociar un feedback
 *              a una submission incorrecta.
 */
export class MismatchedFeedbackError extends Error {
    constructor() {
        super('El feedback proporcionado no corresponde a esta submission.');
        this.name = 'MismatchedFeedbackError';
    }
}

/**
 * @interface CreateSubmissionProperties
 * @description Define las propiedades necesarias para CREAR una nueva entidad de Submission.
 *              Se omiten los campos que son generados automáticamente por el sistema
 *              (como `id`, `status`, `createdAt`, etc.), siguiendo el patrón de diseño
 *              de factory methods.
 */
type CreateSubmissionProperties = Omit<Submission, 'id' | 'status' | 'curatedAt' | 'createdAt' | 'updatedAt'>;

/**
 * @class SubmissionEntity
 * @extends {AggregateRoot}
 * @description La entidad de dominio que representa un envío de canción. Como Raíz de Agregado,
 *              es la única responsable de modificar su estado interno y de anunciar
 *              dichos cambios a través de eventos de dominio, garantizando la consistencia
 *              y la cohesión del modelo de negocio.
 */
export class SubmissionEntity extends AggregateRoot {
  /**
   * @param {Submission} props - El estado interno de la entidad. Es `readonly` para
   *                             promover la inmutabilidad fuera de los métodos de la clase.
   * @private
   */
  private constructor(private readonly props: Submission) {
    super();
  }

  /**
   * @method create
   * @description Factory method para la creación de una nueva instancia de `SubmissionEntity`.
   * @param {CreateSubmissionProperties} props - Las propiedades iniciales para el nuevo envío.
   * @returns {Result<SubmissionEntity, Error>} Un `Result` conteniendo la nueva entidad o un error de validación.
   */
  public static create(props: CreateSubmissionProperties): Result<SubmissionEntity, Error> {
    const newSubmissionProps: Submission = {
      id: randomUUID(),
      ...props,
      status: 'PENDING',
      curatedAt: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const validationResult = SubmissionSchema.safeParse(newSubmissionProps);
    if (!validationResult.success) {
      return Err(new Error(`Validación de la entidad Submission fallida: ${validationResult.error.message}`));
    }

    const entity = new SubmissionEntity(validationResult.data);
    return Ok(entity);
  }

  /**
   * @method fromPersistence
   * @description Factory method para reconstituir una entidad desde la capa de persistencia.
   * @param {Submission} props - Las propiedades completas obtenidas de la base de datos.
   * @returns {SubmissionEntity} La instancia de la entidad reconstituida.
   */
  public static fromPersistence(props: Submission): SubmissionEntity {
    return new SubmissionEntity(props);
  }

  /**
   * @method accept
   * @description Ejecuta la lógica de negocio para aceptar un envío.
   * @returns {Result<void, InvalidStateTransitionError>}
   */
  public accept(): Result<void, InvalidStateTransitionError> {
    if (this.props.status !== 'PENDING') {
      return Err(new InvalidStateTransitionError(this.props.status, 'ACCEPTED'));
    }

    this.props.status = 'ACCEPTED';
    this.props.curatedAt = new Date();
    this.props.updatedAt = new Date();

    this.apply(new SubmissionAcceptedEvent(this.toObject()));

    return Ok(undefined);
  }

  /**
   * @method rejectWithFeedback
   * @description Ejecuta la lógica de negocio para rechazar un envío, garantizando
   *              la asociación de un feedback estructurado.
   * @param {FeedbackEntity} feedback - La entidad de feedback estructurado.
   * @returns {Result<void, InvalidStateTransitionError | MismatchedFeedbackError>}
   */
  public rejectWithFeedback(feedback: FeedbackEntity): Result<void, InvalidStateTransitionError | MismatchedFeedbackError> {
    if (this.props.status !== 'PENDING') {
      return Err(new InvalidStateTransitionError(this.props.status, 'REJECTED'));
    }

    if (feedback.toObject().submissionId !== this.props.id) {
        return Err(new MismatchedFeedbackError());
    }

    this.props.status = 'REJECTED';
    this.props.curatedAt = new Date();
    this.props.updatedAt = new Date();

    this.apply(new SubmissionRejectedEvent(this.toObject(), feedback.toObject()));

    return Ok(undefined);
  }

  /**
   * @getter id
   * @description Devuelve el ID único de la entidad.
   */
  get id(): string { return this.props.id; }

  /**
   * @method toObject
   * @description Exporta el estado interno e inmutable de la entidad a un objeto de datos plano (POJO).
   * @returns {Submission} Una copia de las propiedades de la entidad.
   */
  public toObject(): Submission {
    return { ...this.props };
  }
}
