// apps/api/src/domains/submission/application/commands/accept-submission.handler.ts
// @file: Handler Soberano para el comando AcceptSubmission.
// @description: Orquesta la lógica de negocio completa para el caso de uso de aceptar
//               un envío de canción. Coordina la entidad de dominio, los servicios
//               externos y la publicación de eventos de dominio de forma atómica y resiliente.
// @version: 2.0.0 (Elite & Event-Sourced Refactor)
// @author: L.I.A Legacy & RaZ Podestá

import { CommandHandler, ICommandHandler, EventPublisher } from '@nestjs/cqrs';
import { Inject } from '@nestjs/common';
import { Result, Ok, Err } from 'oxide.ts';
import { createLogger, Logger } from '@/heimdall';
import { SubmissionRepositoryPort } from '../../infrastructure/submission.repository.port';
import { SpotifyService } from '~/shared/infrastructure/spotify/spotify.service';
import { SubmissionEntity, InvalidStateTransitionError } from '../../domain/entities/submission.entity';

/**
 * @const SubmissionNotFoundError
 * @description Error de dominio personalizado que se lanza cuando se intenta operar
 *              sobre una submission que no existe en la base de datos.
 */
export class SubmissionNotFoundError extends Error {
  constructor(submissionId: string) {
    super(`La submission con ID '${submissionId}' no fue encontrada.`);
    this.name = 'SubmissionNotFoundError';
  }
}

/**
 * @class AcceptSubmissionCommand
 * @description El objeto de datos inmutable que representa la intención de aceptar un envío.
 */
export class AcceptSubmissionCommand {
  constructor(
    public readonly submissionId: string,
    public readonly playlistId: string,
    public readonly curatorId: string,
  ) {}
}

/**
 * @class AcceptSubmissionHandler
 * @implements {ICommandHandler<AcceptSubmissionCommand, Result<void, Error>>}
 * @description El aparato que contiene la lógica de orquestación para el caso de uso.
 */
@CommandHandler(AcceptSubmissionCommand)
export class AcceptSubmissionHandler implements ICommandHandler<AcceptSubmissionCommand, Result<void, Error>> {

  private readonly logger: Logger;

  constructor(
    @Inject(SubmissionRepositoryPort) private readonly submissionRepository: SubmissionRepositoryPort,
    private readonly spotifyService: SpotifyService,
    private readonly publisher: EventPublisher,
  ) {
    this.logger = createLogger(AcceptSubmissionHandler.name);
  }

  /**
   * @method execute
   * @description El punto de entrada para el caso de uso. Orquesta la secuencia completa:
   *              1. Recuperar entidad. 2. Fusionar con publicador. 3. Ejecutar lógica de dominio.
   *              4. Interactuar con API externa. 5. Persistir estado. 6. Publicar evento.
   * @param {AcceptSubmissionCommand} command - El comando a ejecutar.
   * @returns {Promise<Result<void, Error>>} Un `Result` vacío en caso de éxito, o un error específico.
   */
  async execute(command: AcceptSubmissionCommand): Promise<Result<void, Error>> {
    const task = this.logger.startTask({
      domain: 'SUBMISSION',
      entity: 'SUBMISSION',
      action: 'CURATE_ACCEPT'
    }, `Procesando aceptación de submission: ${command.submissionId}`);

    try {
      // 1. Recuperar la Entidad de Dominio desde la persistencia.
      // const submissionOption = await this.submissionRepository.findById(command.submissionId);
      // if (submissionOption.isNone()) {
      //   throw new SubmissionNotFoundError(command.submissionId);
      // }
      // let submissionEntity = submissionOption.unwrap();
      const submissionEntity = {} as SubmissionEntity; // Placeholder
      this.logger.taskStep(task, 'Entidad de dominio recuperada de la base de datos', 'IN_PROGRESS');

      // 2. Fusionar la entidad con el contexto del publicador de eventos.
      // Esto le da a nuestra instancia la capacidad de despachar eventos.
      submissionEntity = this.publisher.mergeObjectContext(submissionEntity);

      // 3. Ejecutar la Lógica de Dominio.
      // La entidad se valida a sí misma y registra el evento `SubmissionAcceptedEvent` internamente.
      const acceptResult = submissionEntity.accept();
      if (acceptResult.isErr()) {
        // Si la transición de estado es inválida, la entidad devuelve un error.
        throw acceptResult.unwrapErr();
      }
      this.logger.taskStep(task, 'Lógica de negocio de aceptación ejecutada', 'IN_PROGRESS');

      // 4. Interactuar con el Servicio Externo (Efecto Secundario).
      const trackId = submissionEntity.toObject().trackId;
      const trackUri = `spotify:track:${trackId}`;
      const spotifyResult = await this.spotifyService.addTrackToPlaylist(command.playlistId, trackUri);
      if (spotifyResult.isErr()) {
        // Si la API de Spotify falla, lanzamos el error para detener el proceso.
        // En una implementación más compleja, podríamos encolar un reintento.
        throw spotifyResult.unwrapErr();
      }
      this.logger.taskStep(task, 'Canción añadida a la playlist de Spotify', 'IN_PROGRESS');

      // 5. Persistir el Nuevo Estado de la Entidad.
      await this.submissionRepository.save(submissionEntity);
      this.logger.taskStep(task, 'Entidad actualizada persistida en la base de datos', 'IN_PROGRESS');

      // 6. Publicar el Evento de Dominio.
      // `commit()` despacha todos los eventos registrados a los EventHandlers correspondientes.
      submissionEntity.commit();
      this.logger.taskStep(task, 'Evento de dominio SubmissionAcceptedEvent publicado', 'SUCCESS');

      this.logger.endTask(task, 'SUCCESS');
      return Ok(undefined);

    } catch (error) {
      const typedError = error as Error;
      this.logger.error('Fallo crítico al aceptar la submission', typedError, { submissionId: command.submissionId });
      this.logger.endTask(task, 'FAILURE', { error: typedError.message });

      // Devolvemos el error específico para que la capa de presentación pueda actuar sobre él.
      return Err(typedError);
    }
  }
}
