// apps/api/src/domains/coin/infrastructure/coin.mapper.ts
// @file: Mapper (Shaper) Soberano para la entidad Coin.
// @description: Orquesta la conversión de datos entre el modelo de la base de datos (Prisma)
//               y la entidad de dominio `CoinEntity`. Actúa como un guardián de contrato
//               en la frontera entre la infraestructura y el dominio.
// @version: 1.0.0
// @author: L.I.A Legacy

import { Coin as CoinPrismaModel } from '@prisma/client';
import { CoinEntity } from '../domain/entities/coin.entity';
import { Coin, CoinStatus } from '@/schemas/coin.schema';

/**
 * @class CoinMapper
 * @description Proporciona métodos estáticos para mapear datos de la entidad Coin.
 */
export class CoinMapper {
  /**
   * @method toPersistence
   * @description Convierte una `CoinEntity` del dominio a un modelo de datos plano
   *              compatible con Prisma para operaciones de escritura (crear/actualizar).
   * @param {CoinEntity} entity - La instancia de la entidad de dominio.
   * @returns {CoinPrismaModel} El modelo de datos listo para ser persistido.
   */
  public static toPersistence(entity: CoinEntity): CoinPrismaModel {
    const props = entity.toObject();
    return {
      id: props.id,
      status: props.status,
      ownerId: props.ownerId,
      packageId: props.packageId,
      createdAt: props.createdAt,
      usedAt: props.usedAt,
    };
  }

  /**
   * @method toDomain
   * @description Convierte un modelo de datos de Prisma (`CoinPrismaModel`) a una
   *              `CoinEntity` del dominio. Se utiliza después de leer de la base de datos.
   * @param {CoinPrismaModel} prismaModel - El modelo de datos obtenido de Prisma.
   * @returns {CoinEntity} La instancia de la entidad de dominio reconstituida.
   */
  public static toDomain(prismaModel: CoinPrismaModel): CoinEntity {
    const coinProps: Coin = {
      id: prismaModel.id,
      status: prismaModel.status as CoinStatus,
      ownerId: prismaModel.ownerId,
      packageId: prismaModel.packageId,
      createdAt: prismaModel.createdAt,
      usedAt: prismaModel.usedAt,
    };
    // Reconstituimos la entidad usando el factory method 'fromPersistence'.
    return CoinEntity.fromPersistence(coinProps);
  }
}
