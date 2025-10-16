El Manifiesto del Protocolo Heimdall
badhybrix-curator no solo se ejecuta; se observa, se entiende y se auto-diagnostica. El Protocolo Heimdall es nuestra Única Fuente de Verdad sobre el comportamiento del sistema. Su implementación no es opcional; es la base de nuestra Calidad de Élite Innegociable.
Los 4 Pilares Soberanos de Heimdall
El Ojo que Todo lo Ve (Observabilidad Semántica):
No registramos mensajes; registramos eventos. Cada evento se adhiere a una taxonomía estricta (domain, entity, action). Esto transforma los logs de un texto pasivo a una base de datos de comportamiento analizable. Buscamos entender el "por qué" detrás de cada acción, no solo el "qué".
El Escriba Inmutable (Cero Pérdida de Datos):
Un evento generado es un evento que debe ser persistido. En el cliente, la lógica de encolado, localStorage y reintentos garantiza que la telemetría sobrevive a fallos de red y cierres de pestaña. En el servidor, los logs son streams de JSON estructurado, el formato más robusto para la ingesta. La pérdida de datos no es una opción.
El Tejedor del Destino (Trazabilidad Absoluta):
Ningún evento existe en el vacío. Cada acción forma parte de una tarea (taskId) o un rastro (traceId). Desde la petición inicial en el frontend hasta la escritura final en la base de datos, debemos ser capaces de seguir el hilo completo de una operación a través de todas las capas del sistema. Esto permite un diagnóstico forense instantáneo.
El Fantasma en la Máquina (Rendimiento No-Invasivo):
La observabilidad nunca debe degradar la experiencia del usuario o el rendimiento del servidor. En el cliente, el envío por lotes y el uso de sendBeacon minimizan el impacto en el hilo principal. En el servidor, el uso de console con JSON estructurado (sin formateadores síncronos en producción) garantiza un rendimiento de logging de microsegundos.
Estrategia de Implementación Holística
Implementaremos el Protocolo Heimdall como un Aparato Soberano inyectable, no como una utilidad global.
El Paquete @/heimdall:
Todo el código del protocolo (contratos, emisor) vivirá en packages/heimdall. Será un paquete agnóstico al framework, con cero dependencias de NestJS o React.
Implementación en el Backend (NestJS):
Inyección de Dependencia: Crearemos un LoggerModule en NestJS. Este módulo usará la factory de nuestro paquete @/heimdall para crear e inyectar instancias del logger.
Contextualización Automática: Cuando un servicio como UserService solicite un logger, el módulo le inyectará una instancia que ya "sabe" que su contexto es UserService.
Persistencia de Telemetría: Crearemos un TelemetryService que implemente la interfaz IHeimdallEventRepository. Será el responsable de recibir los eventos del cliente a través de un endpoint /api/telemetry/ingest y guardarlos en la base de datos usando Prisma.
Implementación en el Frontend (Next.js):
Contexto de Sesión: Crearemos un hook useSessionContext que provea la función getSessionContext que el emitter necesita, obteniendo el userId de next-auth.
Instanciación: La factory createLogger se usará en el nivel más alto de la aplicación (en providers.tsx) para crear una instancia del logger que se pasará a través de un Contexto de React o se usará directamente.
Uso en Componentes/Hooks: Los componentes o hooks podrán instanciar loggers contextuales para sus propias tareas, por ejemplo: const featureLogger = createLogger(...); featureLogger.startTask(...).

---


