// apps/api/src/domains/user/infrastructure/user.repository.port.ts
// @file: Puerto del Repositorio de Usuario.
// @description: Define el contrato que la capa de infraestructura debe implementar
//               para la persistencia de la entidad User.
// @version: 1.0.0
// @author: L.I.A Legacy

import { UserEntity } from '../domain/entities/user.entity';
import { Option } from 'oxide.ts'; // Usamos Option para manejar valores que pueden no existir.

export abstract class UserRepositoryPort {
  abstract findBySpotifyId(spotifyId: string): Promise<Option<UserEntity>>;
  abstract findById(id: string): Promise<Option<UserEntity>>;
  abstract save(user: UserEntity): Promise<UserEntity>;
}
