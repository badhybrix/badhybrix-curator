# // .docs/architecture/schema-manifesto.md
# Manifiesto de Contratos Soberanos (Schemas)

**Versión:** 1.0
**Fecha:** 15 de Octubre de 2025
**Autor:** L.I.A Legacy

## 1. Principio Raíz: El Contrato es Ley

Este documento establece los principios inmutables para la definición de todos los esquemas de datos dentro del proyecto `badhybrix-curator`. Los esquemas son la **Única Fuente de Verdad (SSoT)** para la forma y la integridad de nuestros datos, y su correcta implementación es la base de un sistema robusto, seguro y mantenible.

Nos adherimos a la filosofía de que un esquema no es solo un validador pasivo, sino un **Guardián de Contrato activo**. Su responsabilidad se extiende desde la definición de la forma hasta la transformación, sanitización y protección de los datos en cada frontera del sistema.

## 2. Los Pilares del Contrato Soberano

Cada esquema creado en este proyecto debe adherirse a los siguientes cinco pilares:

### Pilar I: Soberanía de Zod

*   **Directriz:** La única librería autorizada para la definición de esquemas es **Zod**.
*   **Justificación:** Zod proporciona un sistema de tipos estático a través de la inferencia (`z.infer<>`) que garantiza que nuestras validaciones en tiempo de ejecución y nuestros tipos en tiempo de desarrollo nunca diverjan. Esto cumple con el **Pilar II (Seguridad de Tipos Absoluta)** de nuestro manifiesto de programación. Se prohíbe el uso de interfaces o tipos manuales para definir la forma de las entidades de negocio.

### Pilar II: Composición a través de Primitivas Semánticas

*   **Directriz:** Los esquemas de componentes y dominios no deben usar los tipos base de Zod (como `z.string()` o `z.number()`) directamente. En su lugar, deben componerse a partir de **primitivas semánticas** reutilizables definidas en el paquete `@/schemas/primitives`.
*   **Ejemplo:**
    *   **Incorrecto:** `title: z.string().min(1).max(100)`
    *   **Correcto:** `title: TitleSchema`
*   **Justificación:** Este enfoque nos permite:
    *   **Personalización Centralizada:** Definir reglas de negocio globales (longitud, formato) en un solo lugar.
    *   **Identificación Clara:** Hacer que los esquemas sean auto-documentados y expresen la intención del dato.
    *   **Funcionalidad Embebida:** Cada primitiva puede y debe incluir transformaciones de sanitización y normalización.

### Pilar III: Sanitización en la Entrada (`transform`)

*   **Directriz:** Cada primitiva de esquema que maneje datos de entrada del usuario o de APIs externas **debe** incluir una etapa de `.transform()` para sanitizar y normalizar el valor.
*   **Ejemplo:** `ParagraphSchema` debe usar una función `sanitizeHtml` para eliminar etiquetas HTML peligrosas. `NameSchema` debe usar `.trim()` para eliminar espacios en blanco.
*   **Justificación:** La seguridad no es opcional. Al integrar la sanitización en la definición misma del tipo, garantizamos que ningún dato inseguro pueda llegar a nuestra lógica de negocio o ser almacenado en la base de datos. Esto es ser **"seguro por defecto"**.

### Pilar IV: El Esquema como Única Fuente de Verdad (SSoT)

*   **Directriz:** Un esquema de entidad (ej. `UserSchema`) es la definición canónica de esa entidad en todo el sistema. Debe ser utilizado para:
    1.  Inferir los tipos de **TypeScript** (`type User = z.infer<typeof UserSchema>`).
    2.  Inferir el modelo de **Prisma** (a través de generadores como `zod-prisma`).
    3.  Validar los **DTOs (Data Transfer Objects)** en los controladores de la API.
    4.  Validar las respuestas de **APIs externas**.
    5.  Validar los datos de los **formularios del frontend**.
*   **Justificación:** Este principio elimina la duplicación de lógica de validación y previene la deriva entre las diferentes capas de la aplicación (base de datos, backend, frontend). Si la forma de un `User` cambia, se cambia en un solo lugar: su schema.

### Pilar V: Granularidad Atómica y Cero Acoplamiento

*   **Directriz:** Cada esquema debe ser atómico y autocontenido, residiendo en su propio archivo dentro de la estructura de `packages/schemas`. Un esquema no debe tener conocimiento de la capa de presentación (React) o de la lógica de aplicación (servicios de NestJS). Su única responsabilidad es definir y proteger el contrato de datos.
*   **Justificación:** El desacoplamiento total asegura que nuestros contratos de datos sean puros y reutilizables en cualquier contexto (web, móvil, CLI, etc.) sin efectos secundarios.

## 4. Estructura y Organización

La implementación de este manifiesto se reflejará en la siguiente estructura de directorios:

```plaintext
/packages/schemas/src/
├── primitives/          # Primitivas Semánticas (Pilar II y III)
│   ├── text.ts          # TitleSchema, ParagraphSchema, etc.
│   ├── identifiers.ts   # UuidSchema, SpotifyIdSchema, etc.
│   ├── files.ts         # ImageFileSchema, etc.
│   └── ...
│
├── domains/             # Esquemas de Entidades de Negocio (Pilar IV)
│   ├── user.schema.ts
│   ├── submission.schema.ts
│   └── ...
│
└── components/          # Esquemas para contenido i18n de componentes (Pilar IV)
    ├── community-section.schema.ts
    └── ...


    ---

    
