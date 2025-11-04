# m8flix - Aplicación de Películas

## Descripción General
m8flix es una aplicación web de películas que utiliza la API de TMDb (The Movie Database) para obtener información de películas, incluyendo portadas, valoraciones, descripciones, reparto, y recomendaciones. La aplicación permite a los usuarios buscar películas, explorar tendencias por género y año, y reproducir películas a través de un reproductor iframe integrado.

## Tecnologías Utilizadas

### Frontend
- **HTML5** estructura semántica
- **CSS3** con estilos personalizados
- **JavaScript ES6+** (Vanilla JS con módulos)
- **Tailwind CSS** (vía CDN) para estilos
- Routing con History API

### Backend
- **Node.js** con Express (servidor estático mínimo)
- **TMDb API** para datos de películas
- Sin compilación de frontend necesaria

### Diseño
- Paleta de colores oscuros con tema moderno
- Color primario: Naranja (#FF6B00)
- Diseño responsive adaptado a móviles, tablets y desktop
- Animaciones suaves y transiciones con semi-transparencias
- Efectos hover mejorados con sombras y transformaciones

## Estructura del Proyecto

```
├── index.html                          # Página HTML principal
├── login.html                          # Página de autenticación
├── styles.css                          # Estilos CSS personalizados
├── app.js                              # Aplicación principal con routing
├── components.js                       # Componentes UI (películas y series)
├── api.js                              # Cliente de TMDb API
├── series-api.js                       # Scraper client-side para series de RePelisHD
├── config.js                           # Configuración con API key
├── serve.js                            # Servidor HTTP estático simple
├── scraper.js                          # Script de scraping (Node.js, opcional)
└── data/                               # Datos JSON (no usados actualmente)
```

## Rutas de la Aplicación

### Frontend
- `/` - Página principal con hero y carruseles de películas
- `/search?q={query}` - Resultados de búsqueda de películas
- `/movie/{id}` - Detalles de película con reproductor
- `/series` - Listado de series (scrapeadas en tiempo real de RePelisHD)
- `/series/{id}` - Detalles de serie con temporadas, episodios y reproductor

### APIs
- **TMDb API**: Llamadas directas desde el navegador para películas
- **RePelisHD Scraping**: Web scraping client-side en tiempo real usando CORS proxy para obtener series, episodios y embeds

## Características Principales

### 1. Búsqueda de Películas
- Buscador en el header siempre visible
- Búsqueda en tiempo real con resultados de TMDb
- Paginación de resultados
- Grid responsive de tarjetas de películas

### 2. Exploración de Contenido
- Sección hero con película destacada
- Múltiples carruseles:
  - Tendencias
  - En Cines Ahora
  - Popular en MovieFlix
  - Mejor Valoradas
- Navegación horizontal con flechas

### 3. Detalles de Película
- Portada y backdrop de alta calidad
- Información completa:
  - Título, año, duración
  - Valoración de TMDb (escala /10)
  - Géneros
  - Sinopsis
  - Director y reparto principal
- Reproductor iframe integrado (`https://verhdlink.cam/movie/{imdbId}`)
- Sección de recomendaciones
- Manejo de errores robusto

### 4. Reproductor de Películas
- Integración con iframe de terceros
- Utiliza IMDb ID de TMDb para el enlace
- Aspect ratio 16:9
- Botón deshabilitado si no hay IMDb ID disponible

### 5. Protección con Contraseña
- Sistema de autenticación client-side con sessionStorage
- Página de login simple y limpia
- Contraseña: **999** (hardcoded en login.html línea 77)
- Redirección automática a login si no está autenticado
- Pide contraseña cada vez que abres el sitio en una nueva ventana/pestaña
- Compatible con hosting estático (Netlify, Vercel, GitHub Pages)
- Para cambiar contraseña: editar `login.html` línea 77

## Variables de Entorno

```
TMDB_API_KEY=tu_api_key_aqui
```

El servidor inyecta automáticamente la API key en `config.js` para seguridad.

## Configuración de TMDb API

1. Crear cuenta en https://www.themoviedb.org/
2. Ir a Configuración → API
3. Solicitar API Key (Developer)
4. Copiar el API Key (v3 auth)
5. Agregar como secreto en Replit: `TMDB_API_KEY`

## Mejoras Implementadas

### Manejo de Errores
- Timeout de 10s en llamadas a TMDb
- Reintentos automáticos en queries
- Estados de error diferenciados:
  - Error de red/servidor (502)
  - Timeout (504)
  - Película no encontrada
- Mensajes de error amigables al usuario
- Valores por defecto para datos faltantes

### Optimización de Rendimiento
- Cache de queries con `staleTime` (5 min para búsquedas)
- Lazy loading de imágenes
- Paginación en búsquedas
- Query keys estructurados para mejor invalidación de cache

### Experiencia de Usuario
- Estados de carga descriptivos
- Botón "Volver al inicio" en páginas de error
- Mensaje cuando reproductor no está disponible
- Diseño responsive en todos los dispositivos
- Scroll horizontal suave en carruseles

## Flujo de Datos

1. Usuario interactúa con la UI (búsqueda, navegación)
2. Frontend realiza petición al backend Express
3. Backend consulta TMDb API con timeout y manejo de errores
4. TMDb devuelve datos de películas (incluye IMDb IDs)
5. Backend formatea y normaliza la respuesta
6. Frontend recibe datos y actualiza la UI
7. Para reproducción, se usa el IMDb ID en el iframe

## Comandos de Desarrollo

```bash
node serve.js    # Inicia servidor estático en puerto 5000
```

## Deployment en Netlify

Simplemente sube todos los archivos HTML, CSS, JS, y config.js a Netlify. La autenticación funcionará automáticamente en modo client-side.

## Créditos

- **TMDb API** para datos de películas
- **Shadcn UI** para componentes
- **Verhdlink.cam** para reproductor de películas

## Cambios Recientes (Noviembre 2025)

### Migración a Vanilla JavaScript (Nov 3, 2025)
- ✅ Convertido de React + Express fullstack a HTML/CSS/JavaScript puro
- ✅ Eliminado React, Vite, TypeScript, y dependencias de compilación
- ✅ Implementado routing con History API
- ✅ Creado sistema de componentes con JavaScript vanilla
- ✅ API client directo a TMDb desde el navegador
- ✅ Servidor Express mínimo solo para servir archivos estáticos
- ✅ Sin necesidad de compilación o build

### Mejoras de Diseño
- ✅ Tema cambiado de rojo a naranja (#FF6B00)
- ✅ Efectos hover mejorados con gradientes semi-transparentes
- ✅ Botones con sombras y animaciones de elevación
- ✅ Header con efecto blur y sombra al hacer scroll
- ✅ Navegación mejorada: clic en Inicio/Tendencias/Popular desde cualquier página
- ✅ Sin emojis en la interfaz, iconos SVG en su lugar
- ✅ Ratings mostrados como "X.X/10"
- ✅ Diseño moderno y limpio

### Protección con Contraseña (Nov 3, 2025)
- ✅ Sistema de autenticación **client-side con sessionStorage**
- ✅ Página de login simple y limpia (sin efectos flashy)
- ✅ Contraseña: 999 (ahora hasheda con SHA-256 para seguridad)
- ✅ Pide contraseña cada vez que abres una nueva ventana/pestaña
- ✅ Auth check en `<head>` previene flash de contenido
- ✅ Compatible con hosting estático (Netlify, Vercel, etc.)
- ✅ Redirección automática si no autenticado
- ✅ Badge BETA visible en header y login
- ✅ **Mejora de seguridad**: Contraseña hasheada con SHA-256 usando Web Crypto API
- ✅ Hash almacenado: `83cf8b609de60036a8277bd0e96135751bbc07eb234256d4b65b893360651bf2`

### Mejoras de Experiencia (Nov 3, 2025)
- ✅ **Responsive mobile mejorado**: Media queries para 768px y 480px
- ✅ Navegación oculta en móviles pequeños para mejor espacio
- ✅ Tamaños de tarjetas ajustados para pantallas móviles
- ✅ Spinner de carga naranja con fondo transparente en iframe del reproductor
- ✅ Loading automático que desaparece cuando el iframe carga

### Configuración en Replit
- ✅ Workflow configurado: `node serve.js`
- ✅ Puerto 5000 con webview
- ✅ Servidor HTTP estático simple (sin dependencias pesadas)
- ✅ Deployment configurado (autoscale)

## Estado Actual

✅ Aplicación 100% funcional con HTML/CSS/JavaScript puro
✅ Protección con contraseña (999) implementada
✅ Sistema de autenticación **client-side con sessionStorage** (compatible con Netlify)
✅ Integración con TMDb API funcionando
✅ **Sección de Series con scraping en tiempo real desde RePelisHD**
✅ Búsqueda de películas operativa con paginación
✅ Carruseles con datos reales de TMDb
✅ Detalles de película con toda la información
✅ Reproductor iframe integrado con IMDb ID
✅ **Reproductor de series con temporadas y episodios scrapeados en vivo**
✅ Navegación funcionando desde cualquier página
✅ Routing con History API (SPA)
✅ Manejo robusto de errores con timeouts
✅ Diseño responsive moderno con tema naranja
✅ Sin dependencias de compilación ni backend
✅ Listo para deployment en Netlify y Replit
✅ Badge BETA añadido al logo
✅ Login page simplificado y limpio
