// apps/api/src/domains/coin/infrastructure/coin.prisma.repository.ts
// @file: Implementación del Repositorio de Coin con Prisma.
// @description: Adaptador que implementa el `CoinRepositoryPort` utilizando Prisma
//               para interactuar con la base de datos PostgreSQL.
// @version: 1.0.0
// @author: L.I.A Legacy

import { Injectable } from '@nestjs/common';
import { PrismaService } from '~/shared/infrastructure/prisma/prisma.service';
import { CoinRepositoryPort } from './coin.repository.port';
import { CoinEntity } from '../domain/entities/coin.entity';
import { CoinMapper } from './coin.mapper';
import { Option, Some, None } from 'oxide.ts';

/**
 * @class CoinPrismaRepository
 * @implements {CoinRepositoryPort}
 * @description Implementación concreta para la persistencia de la entidad Coin.
 */
@Injectable()
export class CoinPrismaRepository implements CoinRepositoryPort {
  /**
   * @param {PrismaService} prisma - Cliente de Prisma inyectado para el acceso a la DB.
   */
  constructor(private readonly prisma: PrismaService) {}

  /**
   * @method findAvailableByOwnerId
   * @description Busca la primera moneda disponible (estado 'AVAILABLE') para un usuario específico.
   * @param {string} ownerId - El UUID del usuario propietario.
   * @returns {Promise<Option<CoinEntity>>} Un `Option` que contiene la `CoinEntity` si se encuentra,
   *          o `None` si el usuario no tiene monedas disponibles.
   */
  async findAvailableByOwnerId(ownerId: string): Promise<Option<CoinEntity>> {
    const coinPrismaModel = await this.prisma.coin.findFirst({
      where: {
        ownerId: ownerId,
        status: 'AVAILABLE',
      },
    });

    return coinPrismaModel ? Some(CoinMapper.toDomain(coinPrismaModel)) : None;
  }

  /**
   * @method save
   * @description Persiste el estado de una `CoinEntity` en la base de datos.
   *              Utiliza una operación `upsert` para crear o actualizar el registro.
   * @param {CoinEntity} coin - La instancia de la entidad de dominio a guardar.
   * @returns {Promise<CoinEntity>} La entidad de dominio persistida y reconstituida.
   */
  async save(coin: CoinEntity): Promise<CoinEntity> {
    const coinPersistenceModel = CoinMapper.toPersistence(coin);

    const savedCoin = await this.prisma.coin.upsert({
      where: { id: coin.id },
      update: coinPersistenceModel,
      create: coinPersistenceModel,
    });

    return CoinMapper.toDomain(savedCoin);
  }
}
