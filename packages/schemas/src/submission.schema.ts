// packages/schemas/src/submission.schema.ts
// @file: Contrato Soberano para la entidad Submission y sus DTOs relacionados.
// @description: Define la estructura, validaciones y tipos inferidos para todo lo
//               relacionado con los envíos de canciones. Esta es la Única Fuente
//               de Verdad para la forma de los datos de Submission.
// @version: 2.0.0 (Canon Version)
// @author: L.I.A Legacy & RaZ Podestá

import { z } from 'zod';
import { CoinPackageSchema } from './coin.schema';

/**
 * @const SubmissionStatusSchema
 * @description Define los estados posibles del ciclo de vida de un envío, garantizando
 *              que el estado sea siempre uno de los valores permitidos.
 */
export const SubmissionStatusSchema = z.enum(['PENDING', 'REJECTED', 'ACCEPTED']);
export type SubmissionStatus = z.infer<typeof SubmissionStatusSchema>;

/**
 * @const SubmissionSchema
 * @description Define la estructura fundamental y las validaciones para un envío en
 *              la base de datos, según el modelo de Prisma.
 */
export const SubmissionSchema = z.object({
  id: z.string().uuid(),
  trackId: z.string(),
  trackTitle: z.string(),
  trackArtist: z.string(),
  trackUrl: z.string().url(),
  status: SubmissionStatusSchema,
  submittedById: z.string().uuid(),
  usedCoinId: z.string().uuid(),
  curatedAt: z.date().nullable(),
  createdAt: z.date(),
  updatedAt: z.date(),
});
export type Submission = z.infer<typeof SubmissionSchema>;

/**
 * @const SubmissionWithPrioritySchema
 * @description [DTO Soberano] Define la estructura enriquecida de un envío, que incluye
 *              la información de prioridad del paquete de monedas con el que fue pagado.
 *              Este es el contrato de datos para la vista de la cola de curación, uniendo
 *              información de múltiples dominios para un caso de uso específico.
 */
export const SubmissionWithPrioritySchema = SubmissionSchema.extend({
  priority: CoinPackageSchema.shape.priority,
  packageName: CoinPackageSchema.shape.name,
});
export type SubmissionWithPriority = z.infer<typeof SubmissionWithPrioritySchema>;
