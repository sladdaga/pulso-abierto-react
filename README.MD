# Pulso Abierto

Aplicación web desarrollada con React, TypeScript y Vite para consultar cotizaciones de criptomonedas, filtrar resultados, visualizar información detallada y administrar una lista de monedas favoritas.

La aplicación permite consultar Bitcoin, Ethereum y Solana mediante la API de CoinGecko.

**Aplicación publicada:** https://pulso-abierto-react-ten.vercel.app/

## Tecnologías utilizadas

- React 19
- TypeScript
- Vite
- React Router
- Zustand para la gestión del estado global y favoritos.
- CoinGecko API para obtener cotizaciones.
- Vitest para pruebas automatizadas.
- React Testing Library para pruebas de componentes.
- ESLint para análisis estático del código.

## Requisitos

- Node.js 20.19+ o 22.12+
- npm

## Instalación y ejecución

### Clonar el repositorio

```bash
git clone https://github.com/sladdaga/pulso-abierto-react.git
```

### Ingresar a la carpeta del proyecto

```bash
cd pulso-abierto-react
```

### Instalar las dependencias

```bash
npm ci
```

### Iniciar el servidor de desarrollo

```bash
npm run dev
```

Abrir en el navegador la URL que muestra Vite en la terminal.

## Comandos disponibles

| Comando | Descripción |
|---|---|
| `npm run dev` | Inicia el servidor de desarrollo. |
| `npm run build` | Verifica TypeScript y genera la versión de producción. |
| `npm run preview` | Sirve localmente la versión de producción. |
| `npm run lint` | Ejecuta ESLint. |
| `npm test` | Ejecuta las pruebas con Vitest en modo interactivo. |
| `npm run test:run` | Ejecuta las pruebas automatizadas una vez. |

## Pruebas

El proyecto utiliza Vitest y React Testing Library para verificar el comportamiento de la aplicación y sus componentes.

## Generar y probar la versión de producción

Ejecutar:

```bash
npm run build
```

Luego:

```bash
npm run preview
```

Vite mostrará la dirección local para comprobar la versión generada.

## Funcionalidades principales

- Consulta de cotizaciones de criptomonedas.
- Filtrado y navegación por el listado.
- Visualización del detalle de cada criptomoneda.
- Administración de favoritos.
- Persistencia de favoritos mediante `localStorage`.
- Manejo de estados de carga y error.
- Navegación mediante React Router.

## Mejora de mantenibilidad

### Problema identificado

La lógica de formato de precios estaba duplicada en los componentes `CryptoCard` y `CryptoDetailPage`, lo que dificultaba mantenerla y cambiarla en un solo lugar.

### Cambio realizado

- Se creó la utilidad reutilizable `src/utils/formatCurrency.ts`, que centraliza el formato monetario mediante `Intl.NumberFormat`.
- Ambos componentes pasaron a importar esa función en lugar de repetir la lógica.
- Al revisar el resultado se corrigió una ruta de importación errónea en `CryptoCard` (`../utis/formatCurrency` en lugar de `../utils/formatCurrency`), que impedía compilar.

### Verificación de que no hubo regresiones

- `npm run build`: TypeScript y Vite compilan sin errores.
- `npm run test:run`: las 15 pruebas automatizadas se aprueban.
- `npm run lint`: ESLint no reporta problemas.

## Despliegue

La aplicación está publicada en Vercel:

**https://pulso-abierto-react-ten.vercel.app**

El proyecto utiliza integración con GitHub para mantener el despliegue actualizado a partir de los cambios enviados al repositorio.

## Variables de entorno

El proyecto no requiere variables de entorno: la API pública de CoinGecko se consulta sin clave.
