// apps/api/src/domains/submission/infrastructure/submission.prisma.repository.ts
// @file: Implementación Soberana del Repositorio de Submission con Prisma.
// @description: Adaptador que implementa el `SubmissionRepositoryPort` utilizando Prisma
//               para interactuar con la base de datos PostgreSQL.
// @version: 2.0.0 (Canon Version)
// @author: L.I.A Legacy & RaZ Podestá

import { Injectable } from '@nestjs/common';
import { PrismaService } from '~/shared/infrastructure/prisma/prisma.service';
import { SubmissionRepositoryPort } from './submission.repository.port';
import { SubmissionEntity } from '../domain/entities/submission.entity';
import { SubmissionMapper } from './submission.mapper';
import { SubmissionWithPriority, SubmissionWithPrioritySchema } from '@/schemas/submission.schema';
import { createLogger, Logger } from '@/heimdall';

/**
 * @class SubmissionPrismaRepository
 * @implements {SubmissionRepositoryPort}
 * @description Implementación concreta para la persistencia de la entidad Submission.
 */
@Injectable()
export class SubmissionPrismaRepository implements SubmissionRepositoryPort {
  private readonly logger: Logger;

  constructor(private readonly prisma: PrismaService) {
    this.logger = createLogger(SubmissionPrismaRepository.name);
  }

  async save(submission: SubmissionEntity): Promise<SubmissionEntity> {
    const task = this.logger.startTask({
      domain: 'SUBMISSION',
      entity: 'SUBMISSION',
      action: 'PERSISTENCE_SAVE'
    }, 'Guardando entidad Submission');

    const persistenceModel = SubmissionMapper.toPersistence(submission);
    this.logger.taskStep(task, 'Mapeo a modelo de persistencia completado', 'IN_PROGRESS', { id: persistenceModel.id });

    try {
      const savedSubmission = await this.prisma.submission.upsert({
        where: { id: submission.toObject().id },
        update: persistenceModel,
        create: persistenceModel,
      });
      this.logger.endTask(task, 'SUCCESS', { id: savedSubmission.id });
      return SubmissionMapper.toDomain(savedSubmission);
    } catch (error) {
      this.logger.error('Error al persistir la entidad Submission', error as Error, { id: persistenceModel.id });
      this.logger.endTask(task, 'FAILURE', { error: (error as Error).message });
      throw error;
    }
  }

  async getCurationQueue(): Promise<SubmissionWithPriority[]> {
    const task = this.logger.startTask({
      domain: 'SUBMISSION',
      entity: 'CURATION_QUEUE',
      action: 'PERSISTENCE_FETCH'
    }, 'Obteniendo cola de curación desde la base de datos');

    try {
      const submissionsWithRelations = await this.prisma.submission.findMany({
        where: { status: 'PENDING' },
        include: {
          usedCoin: { include: { coinPackage: true } },
        },
        orderBy: [
          { usedCoin: { coinPackage: { priority: 'asc' } } },
          { createdAt: 'asc' },
        ],
      });
      this.logger.taskStep(task, 'Consulta a base de datos completada', 'IN_PROGRESS', { count: submissionsWithRelations.length });

      const mappedSubmissions = submissionsWithRelations.map((sub) => {
        const dto = {
          ...sub,
          priority: sub.usedCoin.coinPackage.priority,
          packageName: sub.usedCoin.coinPackage.name,
        };

        const validationResult = SubmissionWithPrioritySchema.safeParse(dto);
        if (!validationResult.success) {
          this.logger.warn('Dato inconsistente encontrado en la cola de curación. El registro será omitido.', { submissionId: sub.id, error: validationResult.error });
          return null;
        }
        return validationResult.data;
      });

      const validSubmissions = mappedSubmissions.filter((s): s is SubmissionWithPriority => s !== null);

      if (validSubmissions.length !== submissionsWithRelations.length) {
          this.logger.warn('Se filtraron registros corruptos de la cola de curación.', {
              initialCount: submissionsWithRelations.length,
              finalCount: validSubmissions.length
          });
      }

      this.logger.endTask(task, 'SUCCESS', { finalCount: validSubmissions.length });
      return validSubmissions;

    } catch (error) {
      this.logger.error('Error al obtener la cola de curación', error as Error);
      this.logger.endTask(task, 'FAILURE', { error: (error as Error).message });
      throw error;
    }
  }
}
