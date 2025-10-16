// apps/api/src/domains/submission/infrastructure/submission.mapper.ts
// @file: Mapper (Shaper) Soberano para la entidad Submission.
// @description: Orquesta la conversión de datos entre el modelo de Prisma y la
//               entidad de dominio `SubmissionEntity`.
// @version: 1.0.0
// @author: L.I.A Legacy

import { Submission as SubmissionPrismaModel } from '@prisma/client';
import { SubmissionEntity } from '../domain/entities/submission.entity';
import { Submission, SubmissionStatus } from '@/schemas/submission.schema';

/**
 * @class SubmissionMapper
 * @description Proporciona métodos estáticos para mapear datos de la entidad Submission.
 */
export class SubmissionMapper {
  /**
   * @method toPersistence
   * @description Convierte una `SubmissionEntity` a un modelo de datos plano para Prisma.
   * @param {SubmissionEntity} entity - La instancia de la entidad de dominio.
   * @returns {SubmissionPrismaModel} El modelo de datos listo para la persistencia.
   */
  public static toPersistence(entity: SubmissionEntity): SubmissionPrismaModel {
    const props = entity.toObject();
    return {
      id: props.id,
      trackId: props.trackId,
      trackTitle: props.trackTitle,
      trackArtist: props.trackArtist,
      trackUrl: props.trackUrl,
      status: props.status,
      submittedById: props.submittedById,
      usedCoinId: props.usedCoinId,
      curatedAt: props.curatedAt,
      createdAt: props.createdAt,
      updatedAt: new Date(),
    };
  }

  /**
   * @method toDomain
   * @description Convierte un modelo de datos de Prisma a una `SubmissionEntity`.
   * @param {SubmissionPrismaModel} prismaModel - El modelo de datos de la base de datos.
   * @returns {SubmissionEntity} La instancia de la entidad de dominio reconstituida.
   */
  public static toDomain(prismaModel: SubmissionPrismaModel): SubmissionEntity {
    const submissionProps: Submission = {
      id: prismaModel.id,
      trackId: prismaModel.trackId,
      trackTitle: prismaModel.trackTitle,
      trackArtist: prismaModel.trackArtist,
      trackUrl: prismaModel.trackUrl,
      status: prismaModel.status as SubmissionStatus,
      submittedById: prismaModel.submittedById,
      usedCoinId: prismaModel.usedCoinId,
      curatedAt: prismaModel.curatedAt,
      createdAt: prismaModel.createdAt,
      updatedAt: prismaModel.updatedAt,
    };
    return SubmissionEntity.fromPersistence(submissionProps);
  }
}
