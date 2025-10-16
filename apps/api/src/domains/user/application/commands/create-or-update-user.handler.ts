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
import { createLogger, Logger } from '@/heimdall'; // ¡Usando nuestro Logger Soberano!

@CommandHandler(CreateOrUpdateUserCommand)
export class CreateOrUpdateUserHandler implements I
