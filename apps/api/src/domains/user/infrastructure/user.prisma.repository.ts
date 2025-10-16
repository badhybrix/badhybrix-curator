// apps/api/src/domains/user/infrastructure/user.prisma.repository.ts
// @file: Implementación del Repositorio de Usuario con Prisma.
// @description: Adaptador que conecta el puerto del repositorio con la base de datos.
// @version: 1.0.0
// @author: L.I.A Legacy

import { Injectable } from '@nestjs/common';
import { PrismaService } from '~/shared/infrastructure/prisma/prisma.service';
import { UserRepositoryPort } from './user.repository.port';
import { UserEntity } from '../domain/entities/user.entity';
import { UserMapper } from '../presentation/user.mapper';
import { Option, Some, None } from 'oxide.ts';

@Injectable()
export class UserPrismaRepository implements UserRepositoryPort {
  constructor(private readonly prisma: PrismaService) {}

  async findBySpotifyId(spotifyId: string): Promise<Option<UserEntity>> {
    const user = await this.prisma.user.findUnique({
      where: { spotifyId },
    });

    return user ? Some(UserMapper.toDomain(user)) : None;
  }

  async findById(id: string): Promise<Option<UserEntity>> {
    const user = await this.prisma.user.findUnique({
      where: { id },
    });

    return user ? Some(UserMapper.toDomain(user)) : None;
  }

  async save(user: UserEntity): Promise<UserEntity> {
    const userPersistenceModel = UserMapper.toPersistence(user);

    const savedUser = await this.prisma.user.upsert({
      where: { id: user.id },
      update: userPersistenceModel,
      create: userPersistenceModel,
    });

    return UserMapper.toDomain(savedUser);
  }
}
