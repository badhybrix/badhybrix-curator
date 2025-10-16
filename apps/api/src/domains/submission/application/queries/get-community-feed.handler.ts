// apps/api/src/domains/submission/application/queries/get-community-feed.handler.ts
// @file: Handler Soberano para la query GetCommunityFeed.
// @description: Orquesta la obtención paginada del feed de la comunidad.
// @version: 1.0.0 (Elite Implementation)
// @author: L.I.A Legacy & RaZ Podestá

import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { Inject } from '@nestjs/common';
import { PrismaService } from '~/shared/infrastructure/prisma/prisma.service'; // Inyectamos Prisma para una consulta compleja
import { GetCommunityFeedQuery } from './get-community-feed.query';
import { createLogger, Logger } from '@/heimdall';
import { CommunityFeedItem, CommunityFeedItemSchema } from '@/schemas/submission.schema';

@QueryHandler(GetCommunityFeedQuery)
export class GetCommunityFeedHandler implements IQueryHandler<GetCommunityFeedQuery, CommunityFeedItem[]> {

  private readonly logger: Logger;

  constructor(private readonly prisma: PrismaService) {
    this.logger = createLogger(GetCommunityFeedHandler.name);
  }

  async execute(query: GetCommunityFeedQuery): Promise<CommunityFeedItem[]> {
    const task = this.logger.startTask({
      domain: 'COMMUNITY',
      entity: 'FEED',
      action: 'FETCH'
    }, 'Obteniendo feed de la comunidad');

    try {
      const { page, limit } = query;
      const skip = (page - 1) * limit;

      const feedItems = await this.prisma.submission.findMany({
        where: {
          // Solo mostramos canciones que han sido aceptadas.
          status: 'ACCEPTED',
        },
        include: {
          // Hacemos JOIN con la tabla de usuarios para obtener los datos del artista.
          submittedBy: {
            select: {
              id: true,
              displayName: true,
              avatarUrl: true,
            },
          },
          // Usamos la magia de Prisma para contar las relaciones.
          _count: {
            select: {
              likes: true,
              comments: true,
            },
          },
        },
        orderBy: {
          // Ordenamos por la fecha de curación más reciente.
          curatedAt: 'desc',
        },
        skip,
        take: limit,
      });
      this.logger.taskStep(task, 'Consulta a base de datos completada', 'IN_PROGRESS', { count: feedItems.length, page, limit });

      // Guardian de Contrato en la Salida: Validamos cada item antes de devolverlo.
      const validationResult = z.array(CommunityFeedItemSchema).safeParse(feedItems);
      if (!validationResult.success) {
        this.logger.warn('Datos inconsistentes encontrados en el feed de la comunidad', { error: validationResult.error });
        // En este caso, es mejor lanzar un error que devolver datos malformados.
        throw new Error('La validación de los datos del feed falló.');
      }

      this.logger.endTask(task, 'SUCCESS', { count: validationResult.data.length });
      return validationResult.data;

    } catch (error) {
      this.logger.error('Fallo crítico al obtener el feed de la comunidad', error as Error);
      this.logger.endTask(task, 'FAILURE', { error: (error as Error).message });
      throw error;
    }
  }
}
