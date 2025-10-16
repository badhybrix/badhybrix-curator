// apps/api/src/domains/submission/application/commands/submit-song.handler.ts
// @file: Handler para el comando SubmitSong.
// @description: Orquesta la lógica atómica del envío de una canción.
// @version: 1.0.0
// @author: L.I.A Legacy

import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject } from '@nestjs/common';
import { Result, Err, Ok } from 'oxide.ts';
import { PrismaService } from '~/shared/infrastructure/prisma/prisma.service';
import { createLogger, Logger } from '@/heimdall';
import { SubmitSongCommand } from './submit-song.command';
import { CoinRepositoryPort } from '~/domains/coin/infrastructure/coin.repository.port';
import { SubmissionRepositoryPort } from '../../infrastructure/submission.repository.port';
import { SubmissionEntity } from '../../domain/entities/submission.entity';

// Creamos un tipo de error personalizado para este caso de uso.
export class NoAvailableCoinsError extends Error {
  constructor() {
    super('El usuario no tiene monedas disponibles.');
    this.name = 'NoAvailableCoinsError';
  }
}

@CommandHandler(SubmitSongCommand)
export class SubmitSongHandler implements ICommandHandler<SubmitSongCommand, Result<SubmissionEntity, NoAvailableCoinsError | Error>> {

  private readonly logger: Logger = createLogger(SubmitSongHandler.name);

  constructor(
    @Inject(CoinRepositoryPort)
    private readonly coinRepository: CoinRepositoryPort,
    @Inject(SubmissionRepositoryPort)
    private readonly submissionRepository: SubmissionRepositoryPort,
    // Inyectamos PrismaService directamente para controlar la transacción.
    private readonly prisma: PrismaService,
  ) {}

  /**
   * Ejecuta el caso de uso de envío de canción.
   * 1. Busca una moneda disponible para el usuario.
   * 2. Si existe, la "gasta" y crea una nueva Submission.
   * 3. Ejecuta ambas operaciones en una transacción para garantizar la atomicidad.
   * @param command El comando con los datos de la canción a enviar.
   * @returns Un `Result` con la SubmissionEntity o un Error.
   */
  async execute(command: SubmitSongCommand): Promise<Result<SubmissionEntity, NoAvailableCoinsError | Error>> {
    const task = this.logger.startTask({
      domain: 'SUBMISSION',
      entity: 'SUBMISSION',
      action: 'CREATE',
    }, 'Procesando envío de canción');

    const { dto } = command;

    try {
      // Pilar de Resiliencia: Usamos $transaction para garantizar la atomicidad.
      // Si cualquiera de las operaciones dentro de este bloque falla, Prisma
      // hará rollback de todos los cambios en la base de datos.
      const submission = await this.prisma.$transaction(async (tx) => {
        const taskStepContext = { transactionId: task.taskId };
        this.logger.taskStep(task, 'Iniciando transacción', 'IN_PROGRESS', taskStepContext);

        // 1. Buscar una moneda disponible DENTRO de la transacción.
        // Creamos una instancia del repositorio que usa el cliente de transacción (tx).
        const coinRepoTx = new (this.coinRepository as any).constructor(tx);
        const availableCoinOption = await coinRepoTx.findAvailableByOwnerId(dto.submittedById);

        if (availableCoinOption.isNone()) {
          this.logger.taskStep(task, 'Fallo: No se encontraron monedas disponibles', 'FAILURE', taskStepContext);
          // Este error hará que la transacción falle y haga rollback.
          throw new NoAvailableCoinsError();
        }

        const coinEntity = availableCoinOption.unwrap();
        this.logger.taskStep(task, 'Moneda disponible encontrada', 'IN_PROGRESS', { ...taskStepContext, coinId: coinEntity.id });

        // 2. "Gastar" la moneda. La lógica de negocio está en la entidad.
        const useResult = coinEntity.use();
        if (useResult.isErr()) {
           throw useResult.unwrapErr(); // Propagar el error de la entidad.
        }

        // Guardamos el estado actualizado de la moneda.
        await coinRepoTx.save(coinEntity);
        this.logger.taskStep(task, 'Moneda marcada como usada', 'IN_PROGRESS', { ...taskStepContext, coinId: coinEntity.id });

        // 3. Crear la nueva entidad Submission.
        const submissionEntity = SubmissionEntity.create({
          trackId: dto.trackId,
          trackTitle: dto.trackTitle,
          trackArtist: dto.trackArtist,
          trackUrl: dto.trackUrl,
          submittedById: dto.submittedById,
          usedCoinId: coinEntity.id,
        });

        // Guardamos la nueva submission.
        const submissionRepoTx = new (this.submissionRepository as any).constructor(tx);
        const savedSubmission = await submissionRepoTx.save(submissionEntity);
        this.logger.taskStep(task, 'Submission creada en la base de datos', 'SUCCESS', { ...taskStepContext, submissionId: savedSubmission.id });

        return savedSubmission;
      });

      this.logger.endTask(task, 'SUCCESS', { submissionId: submission.id });
      return Ok(submission);

    } catch (error) {
      this.logger.error('Error durante la transacción de envío de canción', error as Error);
      this.logger.endTask(task, 'FAILURE', { error: (error as Error).message });

      if (error instanceof NoAvailableCoinsError) {
        return Err(error);
      }
      return Err(new Error('Fallo inesperado al procesar el envío.'));
    }
  }
}
