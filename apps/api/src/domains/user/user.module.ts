// apps/api/src/domains/user/user.module.ts
// @file: Módulo Soberano de NestJS para el Dominio User.
// @description: Ensambla de forma cohesiva todos los aparatos del dominio (controladores,
//               casos de uso, repositorios, estrategias) y gestiona sus dependencias.
// @version: 2.0.0 (Elite Refactor)
// @author: L.I.A Legacy & RaZ Podestá

import { Module, Provider } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { ConfigModule } from '@nestjs/config'; // Necesario para que las estrategias accedan a env vars.

import { AuthHttpController } from './presentation/auth.http.controller';
import { SpotifyStrategy } from './infrastructure/spotify.strategy';
import { UserRepositoryPort } from './infrastructure/user.repository.port';
import { UserPrismaRepository } from './infrastructure/user.prisma.repository';
import { CreateOrUpdateUserHandler } from './application/commands/create-or-update-user.handler';

/**
 * @const commandHandlers
 * @description Lista centralizada de todos los manejadores de comandos para este dominio.
 *              Facilita la mantenibilidad y el registro en el módulo.
 */
const commandHandlers: Provider[] = [CreateOrUpdateUserHandler];

/**
 * @const queryHandlers
 * @description Lista centralizada de todos los manejadores de queries para este dominio.
 */
const queryHandlers: Provider[] = [];

/**
 * @const repositories
 * @description Lista centralizada de las implementaciones de repositorios.
 *              Define la inyección de la implementación concreta (`UserPrismaRepository`)
 *              cuando se solicita la abstracción (`UserRepositoryPort`).
 */
const repositories: Provider[] = [
  {
    provide: UserRepositoryPort,
    useClass: UserPrismaRepository,
  },
];

/**
 * @const strategies
 * @description Lista centralizada de todas las estrategias de autenticación para este dominio.
 */
const strategies: Provider[] = [SpotifyStrategy];

/**
 * @class UserModule
 * @description El módulo que encapsula y exporta toda la funcionalidad del dominio User.
 */
@Module({
  imports: [
    CqrsModule,
    ConfigModule, // Aseguramos que ConfigService esté disponible para ser inyectado.
  ],
  controllers: [
    AuthHttpController,
  ],
  providers: [
    ...commandHandlers,
    ...queryHandlers,
    ...repositories,
    ...strategies,
  ],
})
export class UserModule {}
