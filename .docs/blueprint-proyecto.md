Blueprint Técnico: badhybrix-curator v1.0
Filosofía Raíz: "Visión Holística, Cero Regresiones, Calidad de Élite Innegociable."
Documento Soberano: Este archivo es la Única Fuente de Verdad (SSoT) para todas las decisiones de arquitectura e implementación del proyecto badhybrix-curator. Se deriva del Documento Conceptual del Proyecto v1.0 y debe ser respetado sin excepción.
Índice del Blueprint
Roadmap de Desarrollo (MVP)
Los 12 Pilares: Directrices de Implementación
Stack Tecnológico Soberano
Arquitectura del Monorepo
4.1. Estructura de Directorios Raíz
4.2. Configuración de Toolchain (ESLint, Prettier, TypeScript)
Arquitectura del Backend (API DDD)
5.1. Estructura de Módulos de Dominio
5.2. Dominio Core: Autenticación y Usuarios
5.3. Dominio Core: Submissions y Monedas
5.4. Capa de Aplicación: CQRS
5.5. Capa de Infraestructura: Repositorios con Prisma
Arquitectura del Frontend (Web FSD)
6.1. Estructura de Slices (Feature-Sliced Design)
6.2. Capa app: Proveedores y Layouts Globales
6.3. Capa pages: Enrutamiento
6.4. Capa features: Lógica de Negocio Compleja
6.5. Capa entities: Modelos de Negocio
6.6. Capa shared: UI, Configuración y APIs
Paquetes Compartidos (packages)
7.1. @/schemas (El Contrato Soberano con Zod)
7.2. @/logger (Protocolo Heimdall)
7.3. @/ui (Sistema de Diseño Atómico)
Estrategia de Despliegue y CI/CD
7.4 respeto absoluto por las fronteras cliente y servidor de los componentes siempre.

1. Roadmap de Desarrollo (MVP)
El desarrollo se ejecutará en "Epopeyas" secuenciales. No se iniciará una epopeya hasta que la anterior esté 100% completada y validada.
Epopeya 0: Nivelación y Cimientos (Setup)
Objetivo: Reestructurar la plantilla base para alinearla con nuestra arquitectura soberana y los 12 Pilares.
Tareas Clave:
Limpieza de aplicaciones y librerías innecesarias.
Creación de la estructura de packages (schemas, logger, ui).
Configuración de Prisma y migración inicial de la base de datos.
Implementación del SovereignLogger.
Configuración de ESLint para forzar alias de importación (@/, ~/).
Epopeya 1: Dominio de Usuarios y Autenticación (Auth)
Objetivo: Permitir que un usuario se registre e inicie sesión usando su cuenta de Spotify.
Tareas Clave:
Backend: Crear el dominio User con su entidad, repositorio y lógica CQRS.
Backend: Implementar el flujo OAuth2 de Spotify en el backend.
Frontend: Crear la página de login y la lógica para manejar el callback de Spotify.
Frontend: Implementar la gestión de sesión del lado del cliente (ej. con next-auth).
Epopeya 2: El Panel del Artista y el Sistema de Monedas (Artist Dashboard & Wallet)
Objetivo: Construir la experiencia central del artista.
Tareas Clave:
Backend: Crear los dominios Coin y Submission.
Backend: Implementar la lógica para asignar la moneda gratuita y el sistema de compra de pases (integración con Stripe).
Frontend: Diseñar y construir el Dashboard del Artista, incluyendo la visualización de monedas y el historial de envíos.
Frontend: Implementar el flujo de envío de canción y el de compra de monedas.
Epopeya 3: El Panel del Curador (Curator's Studio)
Objetivo: Crear el entorno de trabajo para Miguel.
Tareas Clave:
Backend: Desarrollar los endpoints seguros para que el curador gestione la cola.
Frontend: Construir el Panel de Curación con la lista de espera interactiva.
Frontend: Integrar la lógica del spotify-player para el reproductor embebido.
Frontend: Implementar las acciones de "Aceptar" y "Rechazar".
Epopeya 4: La Plataforma Pública y el Lanzamiento (Public Platform)
Objetivo: Construir la "vidriera" del proyecto y prepararlo para el lanzamiento.
Tareas Clave:
Frontend: Crear la Landing Page, Página de Precios, Perfil del Curador y Galería de Playlists.
Backend: Implementar los endpoints públicos para las métricas y la galería.
Infra: Configurar el CI/CD para el despliegue automático en Vercel y Render.
Lanzamiento: Ejecutar la Fase 1 (Beta Privada).
2. Los 12 Pilares: Directrices de Implementación
Este manifiesto es ley. Cada Pull Request será evaluado contra estos pilares.
Visión Holística: Antes de cada tarea, se consultará este Blueprint y el Documento Conceptual.
Cero Regresiones: Se configurarán tests automatizados (unitarios, de integración y E2E) para cada funcionalidad crítica.
Seguridad de Tipos Absoluta:
I-II: Todo tipo será inferido desde un esquema en @/schemas.
III: El linter estará configurado para prohibir any.
IV-V: La arquitectura del backend forzará la validación y el uso de "shapers" (mappers).
VI-VII: Se usarán Props y tipos explícitos para todos los componentes y hooks.
VIII-IX: El uso de genéricos será la norma; as será una excepción documentada.
X: Las variables de entorno serán validadas al inicio de la aplicación con Zod.
Observabilidad (Protocolo Heimdall): El SovereignLogger del paquete @/logger será la única fuente de logging.
Adherencia Arquitectónica Soberana: La estructura de directorios FSD/DDD y los alias de importación son inmutables.
Internacionalización (i18n) Nativa: Se implementará next-intl. Cero texto hardcodeado en el frontend.
Theming Soberano y Semántico: Se usará Tailwind CSS con un theme.config.js centralizado que defina los tokens de diseño como variables CSS.
Resiliencia y Guardianes de Contrato: Uso extensivo de try/catch en el backend, ErrorBoundary en React y validación Zod en las fronteras.
Entrega Atómica y Completa: Cada bloque de código entregado será completo, sin placeholders como ....
Higiene de Código Absoluta: Se configurará el linter para eliminar automáticamente importaciones y variables no usadas.
Documentación Soberana: Se requerirá TSDoc/JSDoc para todas las funciones, tipos y módulos exportados.
Inteligencia Comportamental y MEA/UX: El diseño se enfocará en micro-interacciones y feedback inmediato para crear una experiencia memorable.
3. Stack Tecnológico Soberano
Capa	Tecnología	Justificación (En una línea)
Arquitectura	Monorepo Nx	Gestión unificada, CI/CD inteligente y coherencia de dependencias.
Lenguaje	TypeScript	Seguridad de tipos de extremo a extremo, alineado con el Manifiesto.
Frontend	Next.js 14 (App Router)	El estándar de oro de React para rendimiento, SEO y experiencia de desarrollo.
Backend	NestJS 10	Arquitectura modular (DDD/Lego), escalable y basada en TypeScript.
Base de Datos	PostgreSQL	Fiabilidad, robustez y el estándar open-source para datos relacionales.
ORM / Cliente DB	Prisma	Cliente de base de datos fuertemente tipado que acelera el desarrollo del backend.
Validación	Zod	El Contrato Soberano: define y valida todas nuestras estructuras de datos.
Estilos	Tailwind CSS	Desarrollo de UI rápido y mantenible a través de un sistema de diseño basado en utilidades.
Componentes UI	Shadcn/UI	Componentes accesibles, desacoplados y personalizables, construidos sobre Tailwind.
Estado (Frontend)	Zustand / Jotai	Gestores de estado minimalistas que evitan el boilerplate de Redux.
Autenticación	NextAuth.js	Solución completa para la autenticación en Next.js, simplificando el flujo de Spotify.
i18n	next-intl	Librería estándar y robusta para la internacionalización en Next.js App Router.
Logging	(pedir muestra), envuelto por nuestro SovereignLogger.
Hosting	Vercel (Web), Render (API), Supabase (DB)	Ecosistema de coste cero para el MVP, con escalabilidad bajo demanda.
Este es el final de la primera parte del Blueprint. Cubre los principios, el roadmap y el stack. Las siguientes secciones detallarán la implementación de la arquitectura de manera granular y atómica.

4. Arquitectura del Monorepo
4.1. Estructura de Directorios Raíz (Decisión Soberana)
La estructura será la base de nuestra organización.
code
Code
/badhybrix-curator/
├── apps/
│   ├── api/          # Aplicación Backend NestJS
│   └── web/          # Aplicación Frontend Next.js
│
├── packages/
│   ├── schemas/      # Zod Schemas (Contrato Soberano)
│   ├── logger/       # Logger Soberano (Protocolo Heimdall)
│   ├── ui/           # Componentes React reutilizables (Shadcn/UI)
│   ├── config/
│   │   ├── eslint/   # Configuraciones de ESLint compartidas
│   │   └── tsconfig/ # Configuraciones de TypeScript base
│   └── utils/        # Funciones de utilidad puras y compartidas
│
├── toolchain/
│   └── scripts/      # Scripts personalizados (ej. snapshots, generadores)
│
├── prisma/
│   └── schema.prisma # Única Fuente de Verdad para el esquema de la base de datos
│
├── .eslintrc.js      # Configuración raíz de ESLint
├── .prettierrc.js    # Configuración de Prettier
├── nx.json           # Configuración de Nx
├── package.json      # Dependencias del monorepo
└── tsconfig.base.json # Configuración base de TypeScript con alias
4.2. Configuración de Toolchain (Instrucciones Atómicas)
TypeScript (tsconfig.base.json):
Se configurarán alias para una importación soberana y coherente.
code
JSON
// tsconfig.base.json
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/schemas/*": ["packages/schemas/src/*"],
      "@/logger": ["packages/logger/src/index.ts"],
      "@/ui/*": ["packages/ui/src/*"],
      "@/config/*": ["packages/config/*"],
      "@/utils/*": ["packages/utils/src/*"],
      "~/api/*": ["apps/api/src/*"],
      "~/web/*": ["apps/web/src/*"]
    }
    // ... otras configuraciones base
  }
}
ESLint (packages/config/eslint/):
Crearemos una configuración base de ESLint que será extendida por apps y packages. Forzará el cumplimiento de los alias y prohibirá importaciones relativas entre packages o apps.
5. Arquitectura del Backend (API DDD)
La aplicación apps/api seguirá una estricta arquitectura de Diseño Guiado por Dominio (DDD) y CQRS.
5.1. Estructura de Módulos de Dominio (Blueprint)
Cada dominio de negocio (User, Submission, etc.) vivirá en su propio módulo.
code
Code
// apps/api/src/
├── app.module.ts
│
├── domains/
│   ├── user/
│   │   ├── application/              # Lógica de aplicación (CQRS Handlers)
│   │   │   ├── commands/
│   │   │   └── queries/
│   │   ├── domain/                   # El corazón del dominio (Entidades, Eventos)
│   │   │   ├── entities/
│   │   │   ├── events/
│   │   │   └── user.errors.ts
│   │   ├── infrastructure/           # Implementaciones concretas
│   │   │   ├── user.prisma.repository.ts # Adaptador de Repositorio con Prisma
│   │   │   └── user.repository.port.ts   # Interfaz del Repositorio (Puerto)
│   │   ├── presentation/             # Capa de presentación (Controllers)
│   │   │   ├── user.http.controller.ts
│   │   │   └── user.mapper.ts
│   │   └── user.module.ts            # Módulo de NestJS que une todo
│   │
│   └── submission/
│       └── ...                       # Misma estructura para el dominio de Submissions
│
└── shared/                           # Módulos compartidos por todos los dominios
    └── ...
5.2. Dominio Core: Autenticación y Usuarios (Blueprint Atómico)
Entidad y Schema (packages/schemas/src/user.ts):
Ya definido en el pilar anterior. Será la SSoT.
Repositorio (apps/api/src/domains/user/infrastructure/):
Se creará un UserPrismaRepository que implemente la interfaz UserRepositoryPort. Usará el cliente de Prisma para las operaciones CRUD y el UserMapper para convertir entre el modelo de Prisma y la UserEntity del dominio.
CQRS (apps/api/src/domains/user/application/):
Comando CreateUserFromSpotifyCommand: Se ejecutará después de una autenticación exitosa. Validará los datos con Zod y creará una UserEntity.
Query FindUserByIdQuery: Buscará un usuario por su ID.
Controller (apps/api/src/domains/user/presentation/):
AuthHttpController:
GET /v1/auth/spotify: Redirigirá al usuario a la página de consentimiento de Spotify.
GET /v1/auth/spotify/callback: Manejará el callback de Spotify, obtendrá los tokens, ejecutará CreateUserFromSpotifyCommand, generará un token de sesión (JWT) para nuestro frontend y lo devolverá en una cookie segura.
5.3. Dominio Core: Submissions y Monedas (Blueprint Atómico)
Entidades y Schemas (packages/schemas/):
Se crearán SubmissionSchema, CoinSchema y CoinPackageSchema siguiendo el Pilar 2.
Repositorios (apps/api/src/domains/submission/infrastructure/):
Se crearán SubmissionPrismaRepository y CoinPrismaRepository.
CQRS (apps/api/src/domains/submission/application/):
Comando CreateSubmissionCommand:
Recibirá el userId y trackUrl.
Guardia de Contrato: Verificará que el usuario tenga una moneda disponible. Si no, lanzará un InsufficientFundsError.
Lógica Atómica: Usará una transacción de Prisma para:
Marcar la moneda como "usada".
Crear la nueva entidad Submission.
Publicará un evento de dominio SubmissionCreatedEvent.
Comando ProcessSubmissionCommand (para el Curador):
Recibirá submissionId y decision ('ACCEPTED'/'REJECTED').
Actualizará el estado de la Submission.
Si es 'ACCEPTED', ejecutará la lógica para añadir la canción a la playlist de Spotify.
Publicará SubmissionProcessedEvent.
6. Arquitectura del Frontend (Web FSD)
La aplicación apps/web seguirá una estricta arquitectura Feature-Sliced Design (FSD).
6.1. Estructura de Slices (Blueprint)
code
Code
// apps/web/src/
├── app/          # (LAYER) Archivos raíz: providers, layouts, estilos globales
├── pages/        # (LAYER) Páginas: enrutamiento de alto nivel (si se usa Pages Router)
├── features/     # (LAYER) Funcionalidades de negocio (ej. Formulario de Envío)
├── entities/     # (LAYER) Entidades de negocio (ej. Tarjeta de Submission)
└── shared/       # (LAYER) UI reutilizable, config, APIs, utils
6.2. Capa app (Blueprint Atómico)
layout.tsx: El layout raíz que incluirá los proveedores globales.
providers.tsx: Contendrá todos los providers de contexto (Tema, Sesión de next-auth, i18n, etc.).
global.css: Definición de las variables CSS semánticas del Theming Soberano.
6.3. Capa pages / Enrutamiento (Blueprint Atómico)
Usando el App Router de Next.js, la estructura de carpetas definirá las rutas:
code
Code
// apps/web/src/app/
├── (public)/             # Rutas públicas (Landing, Precios)
│   ├── layout.tsx
│   └── page.tsx          # Landing Page
│
├── (dashboard)/          # Rutas protegidas que requieren autenticación
│   ├── layout.tsx        # Layout del dashboard (con sidebar, header)
│   ├── artist/
│   │   ├── page.tsx      # Dashboard del Artista
│   │   └── submissions/
│   │       └── page.tsx  # Historial de envíos
│   └── curator/
│       ├── page.tsx      # Panel de Curación
│       └── ...
│
└── api/auth/[...nextauth]/route.ts # Ruta para NextAuth.js
6.4 a 6.6. Capas features, entities, shared (Blueprint Atómico)
shared/ui: Implementará los componentes base de shadcn/ui y los exportará a través del paquete @/ui.
shared/api: Contendrá funciones fetch fuertemente tipadas para comunicarse con nuestra API de NestJS. Cada función usará Zod para validar la respuesta del servidor (Guardián de Contrato).
entities/submission: Contendrá componentes para representar una submission, como SubmissionCard o SubmissionRow.
features/submit-song: Contendrá el formulario completo para enviar una canción, incluyendo la lógica de estado y la llamada a la API.
7. Paquetes Compartidos (packages)
Estos son los pilares de nuestro manifiesto. Ya se han definido sus blueprints y estructuras internas en los puntos anteriores. Su implementación será la primera tarea de la Epopeya 0.
8. Estrategia de Despliegue y CI/CD
Decisión: Automatización completa con GitHub Actions.
Blueprint del Flujo de CI/CD:
En cada push a una rama de feature:
Se ejecutarán los comandos nx affected:lint y nx affected:test.
Se ejecutará tsc --noEmit en todas las apps y packages para garantizar la seguridad de tipos.
Al crear un Pull Request a main:
Se ejecutan todos los pasos anteriores.
Vercel/Render: Se generará una "Preview Deployment" automática para la web y la api, permitiendo probar los cambios en un entorno real antes de fusionar.
Al fusionar a main:
Se ejecutan todos los tests de nuevo.
Vercel/Render: Se disparará automáticamente el despliegue a Producción.
Prisma: Se ejecutará prisma migrate deploy para aplicar cualquier cambio en el esquema de la base de datos de producción.
Conclusión del Blueprint Técnico:
Este documento define la arquitectura y el plan de ejecución para badhybrix-curator. Es un sistema vivo que evolucionará, pero sus principios y estructuras fundamentales son soberanos.

---


