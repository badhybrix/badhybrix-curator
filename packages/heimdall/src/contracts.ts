// packages/heimdall/src/contracts.ts
// @file: Contratos Soberanos del Protocolo Heimdall para badhybrix-curator.
// @description: Define la estructura semántica de los eventos de telemetría.
// @version: 6.0.0 (Agnostic Adaptation)
// @author: L.I.A Legacy & RaZ Podestá

import { z } from 'zod';

// --- Contratos de Aplicación (Zod) ---
export const EventStatusSchema = z.enum(["SUCCESS", "FAILURE", "IN_PROGRESS"]);
export type EventStatus = z.infer<typeof EventStatusSchema>;

export const EventIdentifierSchema = z.object({
  domain: z.string().describe("Dominio de negocio (ej. AUTH, SUBMISSION)"),
  entity: z.string().describe("Entidad específica (ej. USER_SESSION, TRACK)"),
  action: z.string().describe("Acción concreta (ej. LOGIN_INITIATED, CREATE_SUCCESS)"),
});
export type EventIdentifier = z.infer<typeof EventIdentifierSchema>;

export const HeimdallEventSchema = z.object({
  eventId: z.string().cuid2(),
  traceId: z.string(),
  taskId: z.string().optional(),
  event: EventIdentifierSchema,
  title: z.string().describe("Descripción legible para logs de desarrollo."),
  status: EventStatusSchema,
  stepName: z.string().optional(),
  timestamp: z.string().datetime(),
  duration: z.number().optional(),
  payload: z.record(z.unknown()).optional(),
  context: z.object({
    runtime: z.enum(["browser", "server", "edge"]),
    user: z.string().optional(),
    path: z.string().optional(),
  }),
});
export type HeimdallEvent = z.infer<typeof HeimdallEventSchema>;

export const HeimdallIngestPayloadSchema = z.object({
  events: z.array(HeimdallEventSchema),
});

// --- Contrato de Persistencia (Agnóstico) ---
export interface IHeimdallEventRepository {
  saveEvents(events: HeimdallEvent[]): Promise<void>;
}
