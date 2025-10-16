// packages/schemas/src/coin.schema.ts
// @file: Contrato Soberano para las entidades Coin y CoinPackage.
// @version: 1.0.0
// @author: L.I.A Legacy

import { z } from 'zod';

export const CoinStatusSchema = z.enum(['AVAILABLE', 'USED', 'EXPIRED']);
export type CoinStatus = z.infer<typeof CoinStatusSchema>;

export const CoinPackageSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  price: z.number().int().positive(),
  currency: z.string().length(3).default('USD'),
  priority: z.number().int().positive(),
  isActive: z.boolean(),
  createdAt: z.date(),
});
export type CoinPackage = z.infer<typeof CoinPackageSchema>;

export const CoinSchema = z.object({
  id: z.string().uuid(),
  status: CoinStatusSchema,
  ownerId: z.string().uuid(),
  packageId: z.string().uuid(),
  createdAt: z.date(),
  usedAt: z.date().nullable(),
});
export type Coin = z.infer<typeof CoinSchema>;
