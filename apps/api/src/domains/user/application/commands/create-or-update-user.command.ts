// apps/api/src/domains/user/application/commands/create-or-update-user.handler.ts
// @file: Handler para el comando CreateOrUpdateUser.
// @description: Orquesta la lógica del caso de uso de creación/actualización de usuario.
// @version: 1.0.0
// @author: L.I.A Legacy

import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject } from '@nestjs/common';
import { CreateOrUpdateUserCommand } from './create-or-update-user.command';
import { UserRepositoryPort } from '../../infrastructure/user.repository.port';
import { UserEntity } from '../../domain/entities/user.entity';
import { Result } from 'oxide.ts';
import { createLogger, Logger } from '@/heimdall';

@CommandHandler(CreateOrUpdateUserCommand)
export class CreateOrUpdateUserHandler implements ICommandHandler<CreateOrUpdateUserCommand, Result<UserEntity, Error>> {

  // Instanciamos nuestro logger soberano con el contexto de este "aparato".
  private readonly logger: Logger = createLogger(CreateOrUpdateUserHandler.name);

  constructor(
    // Inyectamos el Repositorio usando su token de abstracción (el Puerto).
    @Inject(UserRepositoryPort)
    private readonly userRepository: UserRepositoryPort,
  ) {}

  /**
   * Ejecuta el caso de uso de creación o actualización de un usuario.
   * Busca un usuario por su spotifyId. Si existe, actualiza sus datos.
   * Si no existe, crea una nueva entidad de usuario.
   * @param command El comando con los datos del usuario de Spotify.
   * @returns Un `Result` que contiene la entidad UserEntity en caso de éxito, o un Error en caso de fallo.
   */
  async execute(command: CreateOrUpdateUserCommand): Promise<Result<UserEntity, Error>> {
    const task = this.logger.startTask({
      domain: 'AUTH',
      entity: 'USER',
      action: 'CREATE_OR_UPDATE_FROM_SPOTIFY',
    }, 'Procesando registro de usuario desde Spotify');

    const { dto } = command;
    this.logger.taskStep(task, 'Datos recibidos', 'IN_PROGRESS', { email: dto.email, spotifyId: dto.spotifyId });

    // 1. Buscar si el usuario ya existe.
    const existingUserOption = await this.userRepository.findBySpotifyId(dto.spotifyId);

    let userEntity: UserEntity;

    if (existingUserOption.isSome()) {
      // 2a. Si el usuario existe, lo actualizamos.
      userEntity = existingUserOption.unwrap();

      // Aquí iría la lógica para actualizar propiedades si fuera necesario.
      // Por ejemplo: userEntity.updateDisplayName(dto.displayName);
      // Por ahora, solo lo recuperamos.
      this.logger.taskStep(task, 'Usuario existente encontrado', 'IN_PROGRESS', { userId: userEntity.id });

    } else {
      // 2b. Si el usuario no existe, creamos una nueva entidad.
      const createResult = UserEntity.create({
        spotifyId: dto.spotifyId,
        displayName: dto.displayName,
        email: dto.email,
        avatarUrl: dto.avatarUrl,
      });

      if (createResult.isErr()) {
        // Si la creación de la entidad falla (por validación, etc.), terminamos la tarea y devolvemos el error.
        this.logger.endTask(task, 'FAILURE', { error: createResult.unwrapErr().message });
        return createResult; // Propagamos el error.
      }

      userEntity = createResult.unwrap();
      this.logger.taskStep(task, 'Nuevo usuario creado en dominio', 'IN_PROGRESS', { userId: userEntity.id });
    }

    // 3. Persistir la entidad (ya sea nueva o actualizada) en la base de datos.
    const savedUser = await this.userRepository.save(userEntity);

    this.logger.endTask(task, 'SUCCESS', { userId: savedUser.id });
    return Result.Ok(savedUser);
  }
}
