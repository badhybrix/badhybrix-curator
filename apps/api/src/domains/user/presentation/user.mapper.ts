// apps/api/src/domains/user/presentation/user.mapper.ts
// @file: Mapper (Shaper) de la entidad User.
// @description: Convierte datos entre el modelo de la base de datos (Prisma) y la entidad de dominio.
// @version: 1.0.0
// @author: L.I.A Legacy

import { User as UserPrismaModel } from '@prisma/client';
import { UserEntity } from '../domain/entities/user.entity';
import { User } from '@/schemas/user.schema';

export class UserMapper {
  // Convierte de la entidad de dominio al modelo de Prisma para guardar/actualizar.
  public static toPersistence(entity: UserEntity): UserPrismaModel {
    const props = entity.toObject();
    return {
      id: props.id,
      spotifyId: props.spotifyId,
      displayName: props.displayName,
      email: props.email,
      avatarUrl: props.avatarUrl,
      role: props.role,
      createdAt: props.createdAt,
      updatedAt: new Date(), // Siempre actualizamos el timestamp en cada guardado.
    };
  }

  // Convierte del modelo de Prisma a la entidad de dominio para usar en la lógica de negocio.
  public static toDomain(prismaModel: UserPrismaModel): UserEntity {
    const userProps: User = {
      id: prismaModel.id,
      spotifyId: prismaModel.spotifyId,
      displayName: prismaModel.displayName,
      email: prismaModel.email,
      avatarUrl: prismaModel.avatarUrl,
      role: prismaModel.role as User['role'], // Type assertion segura porque Prisma usa el enum de la DB.
      createdAt: prismaModel.createdAt,
      updatedAt: prismaModel.updatedAt,
    };
    return UserEntity.fromPersistence(userProps);
  }
}
