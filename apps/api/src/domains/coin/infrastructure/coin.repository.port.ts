// apps/api/src/domains/coin/infrastructure/coin.repository.port.ts

import { Option } from 'oxide.ts';
import { CoinEntity } from '../domain/entities/coin.entity';

export abstract class CoinRepositoryPort {
  abstract findAvailableByOwnerId(ownerId: string): Promise<Option<CoinEntity>>;
  abstract save(coin: CoinEntity): Promise<CoinEntity>;
}
