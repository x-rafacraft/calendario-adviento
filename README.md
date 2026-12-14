# Calendario de Adviento 2026

Aplicación web interactiva para compartir un calendario de adviento del 1 al 24 de diciembre. Cada casilla puede mostrar una carta, una foto, un audio, un vale canjeable o un minijuego.

Construido con React, Vite, Tailwind CSS, Lucide y Supabase.

## Características

- Calendario con 24 días y desbloqueo automático según la fecha.
- Modo edición protegido por PIN desde `/#/admin`.
- Vista previa de todos los días para el modo administrador.
- Contenido editable: título, mensaje, tipo de sorpresa y medios.
- Tipos de sorpresa:
  - Carta
  - Foto
  - Audio
  - Vale canjeable
  - Minijuegos
- Registro del estado de apertura y los vales canjeados.
- Compresión de imágenes antes de subirlas a Supabase Storage.
- Diseño adaptable para móvil y escritorio.
- Tres minijuegos incluidos:
  - Atrapa los regalos
  - Trineo Express
  - Caminata por nuestros 3 meses

## Tecnologías

- React 19
- Vite 8
- Tailwind CSS 4
- Supabase (base de datos y almacenamiento)
- Lucide React
- Oxlint

## Requisitos

- Node.js 20 o superior
- npm
- Un proyecto de Supabase

## Instalación

1. Clona el repositorio:

```bash
git clone <URL_DEL_REPOSITORIO>
cd calendario-adviento
```

2. Instala las dependencias:

```bash
npm install
```

3. Crea un archivo `.env.local` en la raíz del proyecto:

```dotenv
VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
VITE_SUPABASE_ANON_KEY=tu_clave_publica_anonima
VITE_EDITOR_PIN=tu_pin_privado
```

4. Inicia la aplicación:

```bash
npm run dev
```

La aplicación estará disponible en `http://localhost:5173`.

> `VITE_EDITOR_PIN` se incorpora al código del cliente como variable pública de Vite. Es apropiado para una clave ligera de edición, pero no debe considerarse seguridad real. Para proteger datos o operaciones sensibles, implementa autenticación y políticas RLS estrictas en Supabase.

## Configuración de Supabase

### Tabla `advent_days`

Crea una tabla con la siguiente estructura:

| Columna | Tipo | Uso |
| --- | --- | --- |
| `day_number` | `integer`, clave primaria | Día del 1 al 24 |
| `unlock_date` | `date` | Fecha en que el día se desbloquea |
| `title` | `text` | Título mostrado al abrir el día |
| `message` | `text` | Mensaje o descripción |
| `surprise_type` | `text` | `letter`, `photo`, `audio`, `voucher` o `game` |
| `media_url` | `text` | URL pública de una foto o audio |
| `voucher_text` | `text` | Texto del vale o identificador del juego |
| `is_opened` | `boolean` | Indica si el día fue abierto |
| `opened_at` | `timestamptz` | Fecha de apertura |
| `voucher_redeemed` | `boolean` | Indica si el vale fue canjeado |
| `updated_at` | `timestamptz` | Fecha de última edición |

Ejemplo para crear la tabla e inicializar los 24 días:

```sql
create table public.advent_days (
  day_number integer primary key check (day_number between 1 and 24),
  unlock_date date not null,
  title text,
  message text,
  surprise_type text default 'letter',
  media_url text,
  voucher_text text,
  is_opened boolean not null default false,
  opened_at timestamptz,
  voucher_redeemed boolean not null default false,
  updated_at timestamptz
);

insert into public.advent_days (day_number, unlock_date)
select
  day_number,
  date '2026-12-01' + (day_number - 1)
from generate_series(1, 24) as day_number;
```

La aplicación necesita permisos de lectura y actualización sobre `advent_days`. Al usar la clave pública (`anon`) puedes habilitar políticas de Row Level Security para lectura pública y actualización controlada, o sustituirlas por una autenticación más robusta.

Ejemplo básico de RLS para un entorno privado o de demostración:

```sql
alter table public.advent_days enable row level security;

create policy "Lectura pública"
on public.advent_days
for select
using (true);

create policy "Actualización pública"
on public.advent_days
for update
using (true)
with check (true);
```

> Estas políticas permiten actualizaciones desde el cliente. Para producción, limita los campos y las operaciones mediante usuarios autenticados, políticas específicas o una API intermedia.

### Storage

Crea en Supabase Storage un bucket público llamado `advent-media`.

La carpeta y el nombre de cada archivo se generan automáticamente con esta estructura:

```text
advent-media/day-01/<marca-de-tiempo>.<extensión>
```

Configura una política que permita:

- Lectura pública de los objetos del bucket.
- Subida de archivos para la sesión o usuario autorizado.

## Uso

### Abrir los días

Las casillas solo se pueden abrir desde su `unlock_date`. Al abrir un día se actualiza `is_opened` y `opened_at` en Supabase.

### Editar contenido

Abre:

```text
/#/admin
```

Introduce el PIN configurado en `VITE_EDITOR_PIN`. Desde el panel puedes:

- Seleccionar un día.
- Activar la vista previa de todos los días.
- Cambiar el título y el mensaje.
- Elegir una carta, foto, audio, vale o juego.
- Subir imágenes o audios.
- Guardar los cambios.

Las imágenes se comprimen antes de subirse. El audio no se transforma y conserva su formato original.

### Identificadores de juegos

Los juegos se configuran mediante `voucher_text`:

- `catch_gifts`
- `sleigh_race`
- `first_meet_walk`

## Scripts disponibles

```bash
npm run dev      # Servidor de desarrollo
npm run build    # Compila la aplicación para producción
npm run preview  # Previsualiza el build
npm run lint     # Ejecuta Oxlint
```

## Compilación y despliegue

Genera una versión de producción:

```bash
npm run build
```

El resultado se crea en `dist/`. Puede desplegarse en Vercel, Netlify, GitHub Pages u otro proveedor compatible con aplicaciones SPA.

Recuerda configurar en el proveedor las tres variables de entorno:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
- `VITE_EDITOR_PIN`

Para Vercel también debes permitir las rewrites de una aplicación SPA para que las rutas internas y el hash funcionen correctamente.

## Estructura principal

```text
src/
├── App.jsx                 # Vista principal y edición
├── components/
│   ├── calendar/           # Rejilla del calendario
│   ├── CatchGiftsMiniGame.jsx
│   ├── FirstMeetWalkGame.jsx
│   ├── SleighRaceMiniGame.jsx
│   └── VintageMotif.jsx
├── config/                 # Configuración visual y de escenas
├── games/registry.jsx      # Registro de minijuegos
├── services/
│   ├── adventDays.js       # Operaciones sobre Supabase
│   └── adventMedia.js      # Subida y URL de medios
├── utils/compressImage.js
└── supabase.js             # Cliente de Supabase
```

## Seguridad y mantenimiento

- No publiques claves privadas de Supabase ni cuentas de servicio en el frontend.
- Usa únicamente `VITE_SUPABASE_ANON_KEY` en este proyecto.
- Cambia el PIN mediante una variable de entorno antes de desplegar.
- Revisa las políticas RLS y Storage antes de publicar datos reales.
- Mantén un backup de la tabla `advent_days` y de los archivos del bucket.
