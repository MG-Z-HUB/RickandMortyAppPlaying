# Rick and Morty React App

App React que consume la API de Rick and Morty y muestra personajes, episodios o locaciones con paginación.

## Instalación

1. Abre una terminal en `c:\Users\DELL7040\Desktop\App Rick and Morty 1`
2. Ejecuta `npm install`
3. Ejecuta `npm run dev`

## Uso

- Abre la URL que muestre Vite en la terminal.
- Selecciona el tipo de contenido (Personajes, Episodios o Locaciones) usando el dropdown.
- Usa los botones `Anterior` y `Siguiente` para navegar entre páginas.
- Cada tipo muestra información relevante:
  - **Personajes**: Imagen, nombre, estado, especie, género y ubicación.
  - **Episodios**: Imagen temática de Rick and Morty (basada en locación principal), nombre, código del episodio, fecha de emisión, personajes participantes y enlace a Netflix.
  - **Locaciones**: Imagen temática de Rick and Morty (generada automáticamente), nombre, tipo, dimensión y residentes.

## Características Especiales

- **Imágenes Temáticas**: Las locaciones y episodios muestran imágenes relacionadas con el universo de Rick and Morty. Los episodios buscan imágenes reales en Unsplash usando términos como "rick and morty [nombre del episodio] cartoon" para encontrar contenido relacionado con la caricatura, mientras que las locaciones tienen términos específicos para cada tipo (planetas, ciudades futuristas, parques de diversiones, etc.).
- **Búsqueda en Google Images**: Al hacer clic en las imágenes de las locaciones y episodios, se abre una búsqueda en Google Images que incluye automáticamente "rick and morty" junto con los términos correspondientes para encontrar imágenes relacionadas con la caricatura.
