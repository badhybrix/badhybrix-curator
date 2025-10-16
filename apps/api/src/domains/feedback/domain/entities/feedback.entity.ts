// apps/api/src/domains/feedback/domain/entities/feedback.entity.ts
// @file: Entidad Soberana del Dominio Feedback.
// @description: Representa una pieza de feedback estructurado y accionable,
//               encapsulando sus propiedades y lógica de negocio.
// @version: 1.0.0 (Elite Implementation)
// @author: L.I.A Legacy & RaZ Podestá

import { z } from 'zod';
import { randomUUID } from 'crypto';
import { Result, Ok, Err } from 'oxide.ts';

/**
 * @const FeedbackRatingSchema
 * @description Define el contrato para una única categoría de puntuación.
 */
export const FeedbackRatingSchema = z.object({
  rating: z.number().int().min(1).max(5),
  comment: z.string().optional(),
});
export type FeedbackRating = z.infer<typeof FeedbackRatingSchema>;

/**
 * @const StructuredFeedbackSchema
 * @description Define el contrato soberano para el contenido del feedback.
 *              Esta es la Única Fuente de Verdad para la estructura del feedback.
 */
export const StructuredFeedbackSchema = z.object({
  mixing: FeedbackRatingSchema,
  vocals: FeedbackRatingSchema,
  composition: FeedbackRatingSchema,
  originality: FeedbackRatingSchema,
  overallComment: z.string().optional(),
});
export type StructuredFeedback = z.infer<typeof StructuredFeedbackSchema>;

/**
 * @interface FeedbackProperties
 * @description Define las propiedades fundamentales de la entidad Feedback.
 */
export interface FeedbackProperties {
  id: string;
  content: StructuredFeedback;
  authorId: string;
  submissionId: string;
  createdAt: Date;
}

/**
 * @interface CreateFeedbackProperties
 * @description Define las propiedades necesarias para CREAR una nueva entidad de Feedback.
 */
type CreateFeedbackProperties = Omit<FeedbackProperties, 'id' | 'createdAt'>;

/**
 * @class FeedbackEntity
 * @description La entidad de dominio que representa el feedback.
 */
export class FeedbackEntity {
  private constructor(private readonly props: FeedbackProperties) {}

  /**
   * @method create
   * @description Factory method para crear una nueva instancia de `FeedbackEntity`.
   * @param {CreateFeedbackProperties} props - Las propiedades para crear el feedback.
   * @returns {Result<FeedbackEntity, Error>} Un `Result` con la entidad o un error.
   */
  public static create(
    props: CreateFeedbackProperties,
  ): Result<FeedbackEntity, Error> {

    // Guardian de Contrato (Pilar 8): Validamos el contenido estructurado.
    const validationResult = StructuredFeedbackSchema.safeParse(props.content);
    if (!validationResult.success) {
      return Err(new Error(`Validación de contenido de feedback fallida: ${validationResult.error.message}`));
    }

    const newFeedbackProps: FeedbackProperties = {
      id: randomUUID(),
      ...props,
      createdAt: new Date(),
    };

    return Ok(new FeedbackEntity(newFeedbackProps));
  }

  /**
   * @method fromPersistence
   * @description Factory method para reconstituir una entidad desde la capa de persistencia.
   * @param {FeedbackProperties} props - Las propiedades obtenidas de la base de datos.
   * @returns {FeedbackEntity} La instancia de la entidad reconstituida.
   */
  public static fromPersistence(props: FeedbackProperties): FeedbackEntity {
    return new FeedbackEntity(props);
  }

  /**
   * @getter id
   * @description Devuelve el ID de la entidad.
   */
  get id(): string { return this.props.id; }

  /**
   * @getter overallRating
   * @description Lógica de negocio encapsulada: calcula el promedio de las puntuaciones.
   * @returns {number} El promedio de las puntuaciones de 1 a 5.
   */
  get overallRating(): number {
    const ratings = [
      this.props.content.mixing.rating,
      this.props.content.vocals.rating,
      this.props.content.composition.rating,
      this.props.content.originality.rating,
    ];
    const sum = ratings.reduce((acc, rating) => acc + rating, 0);
    // Redondeamos a dos decimales para una presentación limpia.
    return Math.round((sum / ratings.length) * 100) / 100;
  }

  /**
   * @method toObject
   * @description Exporta el estado interno de la entidad a un objeto de datos plano (POJO).
   * @returns {FeedbackProperties} Las propiedades de la entidad.
   */
  public toObject(): FeedbackProperties {
    return { ...this.props };
  }
}
