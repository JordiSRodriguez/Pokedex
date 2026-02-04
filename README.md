<div align="center">

  <img src="https://img.shields.io/badge/Next.js-15-black?style=for-the-badge&logo=next.js" alt="Next.js" />
  <img src="https://img.shields.io/badge/TypeScript-5-blue?style=for-the-badge&logo=typescript" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Tailwind-3-38bdf8?style=for-the-badge&logo=tailwind-css" alt="Tailwind" />

  # 🔴 Pokédex

  *Una Pokédex interactiva con diseño inspirado en las juegos clásicos*


</div>

---

## 📋 Índice

- [Características](#-características)
- [Requisitos](#-requisitos)
- [Instalación](#-instalación)
- [Uso](#-uso)
- [Easter Eggs](#-easter-eggs)
- [Stack técnico](#-stack-técnico)

---

## ✨ Características

| Funcionalidad | Descripción |
|---------------|-------------|
| 🔍 **Búsqueda** | Busca Pokémon por nombre instantáneamente |
| 🎨 **Filtros** | Filtra por tipo (fuego, agua, etc.) y generación |
| 📊 **Stats** | Visualiza estadísticas base con barras animadas |
| ⭐ **Shiny** | Alterna entre versión normal y shiny |
| 🔗 **Evoluciones** | Navega la cadena evolutiva completa |
| 🎨 **Temas** | 4 colores de Pokédex diferentes |
| 📱 **Responsive** | Funciona en móvil, tablet y desktop |
| 🎮 **Easter Eggs** | Secretos ocultos para descubrir |

---

## 📦 Requisitos

Antes de empezar, asegúrate de tener instalado:

- **Node.js** 18 o superior ([descargar](https://nodejs.org/))
- **npm**, **pnpm** o **yarn** (npm viene con Node.js)

Verifica la instalación:
```bash
node --version
npm --version
```

---

## 🚀 Instalación

Sigue estos pasos para poner el proyecto en marcha:

### 1. Clona el repositorio

```bash
git clone <url-del-repositorio>
cd Pokedex
```

### 2. Instala las dependencias

```bash
npm install
# o si usas pnpm
pnpm install
# o si usas yarn
yarn install
```

### 3. Arranca el servidor de desarrollo

```bash
npm run dev
```

### 4. Abre tu navegador

Navega a [**http://localhost:3000**](http://localhost:3000)

¡Listo! La Pokédex debería estar funcionando 🎉

---

## 💻 Uso

### Comandos disponibles

| Comando | Descripción |
|---------|-------------|
| `npm run dev` | Arranca el servidor en modo desarrollo |
| `npm run build` | Compila la aplicación para producción |
| `npm run start` | Arranca el servidor de producción |
| `npm run lint` | Revisa el código en busca de errores |
| `npm run typecheck` | Verifica los tipos de TypeScript |

### Cómo filtrar Pokémon

1. **Por tipo**: Usa el selector "Tipo" para filtrar (fuego, agua, etc.)
2. **Por generación**: Usa "Generación" para filtrar por juego
3. **Por nombre**: Escribe en el buscador para filtrar en tiempo real

Los filtros se combinan entre sí.

### Ver detalles de un Pokémon

Haz click en cualquier tarjeta de Pokémon para ver:
- Estadísticas base (HP, Ataque, Defensa, etc.)
- Cadena evolutiva
- Habilidades
- Altura y peso
- Versión shiny (click en la ⭐)

### Cambiar el tema

Click en el sensor superior derecho para cambiar el color:
- 🔴 Rojo (clásico)
- 🔵 Azul
- 🟡 Amarillo
- 🟣 Púrpura

---

## 🎮 Easter Eggs

La Pokédex tiene algunos secretos... ¿puedes encontrarlos todos?

| Secreto | Cómo activarlo |
|---------|----------------|
| **Konami Code** | ⬆⬆⬇⬇⬅➡⬅➡🅱🅰 |
| **MissingNo** | Busca "missingno" |
| **Pikachu** | Busca "pikachu" |
| **Mew** | Busca "mew" |
| **Ditto** | Busca "ditto" |

---

## 🛠️ Stack técnico

<div align="center">

  <img src="https://img.shields.io/badge/Next.js-15-black?style=flat-square&logo=next.js" alt="Next.js" />
  <img src="https://img.shields.io/badge/TypeScript-5-blue?style=flat-square&logo=typescript" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Tailwind-3-38bdf8?style=flat-square&logo=tailwind-css" alt="Tailwind" />
  <img src="https://img.shields.io/badge/TanStack_Query-FF4154?style=flat-square&logo=reactquery" alt="TanStack" />
  <img src="https://img.shields.io/badge/Zustand-000000?style=flat-square&logo=zustand" alt="Zustand" />

</div>

- **Next.js 15** - Framework de React con App Router
- **TypeScript** - Tipado estático
- **Tailwind CSS** - Estilos utilitarios
- **shadcn/ui** - Componentes accesibles
- **TanStack Query** - Caché de peticiones a la API
- **Zustand** - Estado global
- **PokéAPI** - Datos de Pokémon

---

## 📁 Estructura del proyecto

```
src/
├── app/
│   ├── pokemon/[id]/      # Página de detalle
│   ├── layout.tsx         # Layout principal
│   └── page.tsx           # Home (listado)
├── components/
│   ├── pokemon/           # Componentes específicos
│   └── ui/                # Componentes base
├── lib/
│   ├── api/               # Cliente de PokéAPI
│   ├── hooks/             # Custom hooks
│   ├── store.ts           # Estado global
│   ├── types.ts           # Tipos TypeScript
│   └── utils.ts           # Utilidades
└── styles/
    └── globals.css        # Estilos globales
```

---

<div align="center">

  *© 2026 - Todos los derechos reservados*

</div>
