// apps/api/src/domains/coin/domain/entities/coin.entity.ts
// @file: Entidad Soberana del Dominio Coin.
// @description: Representa una moneda editorial y su ciclo de vida.
// @version: 1.0.0
// @author: L.I.A Legacy

import { randomUUID } from 'crypto';
import { Result, Ok, Err } from 'oxide.ts';
import { Coin, CoinSchema, CoinStatus } from '@/schemas/coin.schema';

type CreateCoinProps = Omit<Coin, 'id' | 'status' | 'createdAt' | 'usedAt'>;

export class CoinEntity {
  private constructor(private props: Coin) {}

  public static create(props: CreateCoinProps): CoinEntity {
    const newCoinProps: Coin = {
      id: randomUUID(),
      ...props,
      status: 'AVAILABLE',
      createdAt: new Date(),
      usedAt: null,
    };
    return new CoinEntity(newCoinProps);
  }

  public static fromPersistence(props: Coin): CoinEntity {
    return new CoinEntity(props);
  }

  public use(): Result<void, Error> {
    if (this.props.status !== 'AVAILABLE') {
      return Err(new Error('La moneda no está disponible para ser usada.'));
    }
    this.props.status = 'USED';
    this.props.usedAt = new Date();
    return Ok(undefined);
  }

  get id(): string { return this.props.id; }
  get ownerId(): string { return this.props.ownerId; }
  get status(): CoinStatus { return this.props.status; }

  public toObject(): Coin {
    return { ...this.props };
  }
}
