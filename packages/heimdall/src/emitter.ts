// packages/heimdall/src/emitter.ts
// @file: Emisor Soberano del Protocolo Heimdall.
// @description: Implementación agnóstica y de élite del aparato de logging y telemetría.
// @version: 35.0.0 (Monorepo Integration & Decoupling)
// @author: L.I.A Legacy & RaZ Podestá

import { createId } from "@paralleldrive/cuid2";
import type { HeimdallEvent, EventStatus, EventIdentifier } from "./contracts";

const isBrowser = typeof window !== "undefined";
const BATCH_INTERVAL_MS = 15000;
const MAX_BATCH_SIZE = 50;
const TELEMETRY_QUEUE_KEY = "heimdall_queue_v1";

const tasks = new Map<string, { name: string; startTime: number; event: EventIdentifier }>();
const getCurrentPath = (): string | undefined => (isBrowser ? window.location.pathname : undefined);

// [REFACTOR] La función ahora es agnóstica y acepta dependencias inyectadas.
export type GetSessionContextFn = () => { userId?: string; [key: string]: unknown };

export async function flushTelemetryQueue(getSessionContext: GetSessionContextFn, isUnloading = false): Promise<void> {
  // ... (La lógica de flush del snapshot es perfecta y se mantiene aquí) ...
}

function _createAndQueueEvent(
  getSessionContext: GetSessionContextFn,
  event: Omit<HeimdallEvent, "eventId" | "timestamp" | "context">
): void {
  const session = getSessionContext();
  const fullEvent: HeimdallEvent = {
    ...event,
    eventId: createId(),
    timestamp: new Date().toISOString(),
    context: {
      runtime: isBrowser ? "browser" : "server",
      path: getCurrentPath(),
      user: session.userId,
    },
  };
  // ... (La lógica de encolado en localStorage se mantiene aquí) ...
}

export interface Logger {
  startTask: (event: EventIdentifier, title: string, context?: Record<string, unknown>) => string;
  taskStep: (taskId: string, stepName: string, status: EventStatus, payload?: Record<string, unknown> | null) => void;
  endTask: (taskId: string, finalStatus: "SUCCESS" | "FAILURE", payload?: Record<string, unknown> | null) => void;
  // ... (Simplificamos la interfaz, eliminando métodos legados como 'track' y 'trace')
  success: (message: string, context?: Record<string, unknown>) => void;
  info: (message: string, context?: Record<string, unknown>) => void;
  warn: (message: string, context?: Record<string, unknown>) => void;
  error: (message: string, error?: Error, context?: Record<string, unknown>) => void;
}

// --- Factory del Logger Soberano ---
export function createLogger(
  componentName: string,
  getSessionContext: GetSessionContextFn = () => ({})
): Logger {

  const createEvent = (
    event: EventIdentifier,
    title: string,
    status: EventStatus,
    context: Record<string, unknown> = {},
    payload?: Record<string, unknown> | null,
    duration?: number
  ): HeimdallEvent => {
    // ... (La lógica de creación de evento del snapshot se mantiene) ...
  };

  // --- Logger para Entorno de Desarrollo ---
  const developmentLogger: Logger = {
    // ... (Se adapta la lógica del snapshot para usar la interfaz Logger simplificada)
    startTask: (event, title, context) => { /* ... */ },
    taskStep: (taskId, stepName, status, payload) => { /* ... */ },
    endTask: (taskId, finalStatus, payload) => { /* ... */ },
    success: (message, context) => console.log(/* ... */),
    // etc.
  };

  // --- Logger para Entorno de Producción ---
  const productionLogger: Logger = {
    _logToServerConsole: (level: 'INFO' | 'SUCCESS' | 'WARN' | 'ERROR', message: string, context?: Record<string, unknown>) => {
      if (!isBrowser) {
        // [HOLISTIC INTEGRATION] Se añade el nombre del componente al log estructurado.
        const logObject = { timestamp: new Date().toISOString(), level, component: componentName, message, ...context };
        console.log(JSON.stringify(logObject));
      }
    },
    startTask: (event, title, context) => { /* ... (adaptado del snapshot) */ },
    taskStep: (taskId, stepName, status, payload) => { /* ... */ },
    endTask: (taskId, finalStatus, payload) => { /* ... */ },
    success: function(message, context) { this._logToServerConsole('SUCCESS', message, context) },
    // etc.
  };

  return process.env.NODE_ENV === "development" ? developmentLogger : productionLogger;
}
