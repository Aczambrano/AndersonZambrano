# Frontend de Productos Financieros

Este proyecto es la resolución de la prueba técnica para la gestión de productos financieros. Está desarrollado utilizando **Angular 14** y sigue principios de *Clean Code*, *Clean Architecture* y buenas prácticas de desarrollo. Todo el diseño y estilización se realizó utilizando **CSS Puro (Vanilla CSS)**, sin depender de librerías externas o frameworks como Bootstrap o Tailwind.

## Requisitos Previos

Antes de ejecutar este proyecto, asegúrate de tener instalados los siguientes componentes en tu entorno local:

- **Node.js**: Versión 14 o superior (recomendado).
- **Angular CLI**: Versión 14 (`npm install -g @angular/cli@14`).
- **Backend API**: La API de productos (servidor local) debe estar en ejecución en `http://localhost:3002`. Asegúrate de iniciarla antes de realizar operaciones de CRUD en el frontend.

## Instalación

1. Clona o descarga el repositorio del proyecto.
2. Abre una terminal y sitúate en el directorio raíz del proyecto (`financial-products`).
3. Instala todas las dependencias del proyecto ejecutando:
   ```bash
   npm install
   ```

## Ejecución de la Aplicación

Para iniciar el servidor de desarrollo local, asegúrate de que tu backend está corriendo y luego ejecuta el siguiente comando en la raíz del proyecto:

```bash
npm start
```
O de forma alternativa:
```bash
ng serve
```

Una vez que compile, abre tu navegador web y navega a `http://localhost:4200/`. La aplicación se recargará automáticamente cada vez que realices cambios en los archivos fuente.

## Funcionalidades Principales

- **Listado de Productos**: Visualización tabular de productos con buscador integrado y menú contextual (editar/eliminar).
- **Paginación Local**: Posibilidad de cambiar la cantidad de resultados por página (5, 10, 20).
- **Gestión de Productos (Formulario)**:
  - Validaciones síncronas para campos requeridos y restricciones lógicas (ej. fecha de liberación mayor o igual al día actual).
  - Autocálculo de la fecha de reestructuración sumando exactamente 1 año a la fecha de liberación.
  - Validación **asíncrona** en tiempo real para verificar si el ID del producto ingresado ya existe en la base de datos (con efecto debounce).
- **Interfaz "Premium" y Responsiva**: Diseño interactivo, transiciones, *skeleton loaders* simulando la carga, y manejo de excepciones presentados en pantalla mediante mensajes visuales (toasts / debajo de inputs).

## Pruebas Unitarias y Cobertura (Coverage)

Se han implementado pruebas robustas utilizando **Jasmine y Karma**, enfocadas tanto en los validadores asíncronos como en la lógica y renderizado de los componentes (`product-list` y `product-form`), superando el **90% de cobertura de código**.

Para ejecutar la batería de pruebas y visualizar el reporte de cobertura en la consola, ejecuta el siguiente comando:

```bash
npm test -- --code-coverage
```

### Visualizar el reporte detallado
Al finalizar la ejecución del comando anterior, se generará una carpeta `coverage/` en el directorio del proyecto. Puedes abrir el archivo `coverage/financial-products/index.html` en tu navegador web para visualizar el análisis de cobertura línea por línea de cada componente, servicio y validador del sistema.

## Arquitectura

El proyecto sigue una organización modular enfocada en escalabilidad:
- `src/app/core/`: Contiene los elementos fundamentales (modelos, servicios de API y validadores personalizados síncronos/asíncronos).
- `src/app/shared/`: Componentes reutilizables, como el modal genérico de confirmación (`app-modal`).
- `src/app/components/`: Componentes visuales acoplados a las características (Feature Components), en este caso las vistas de listado y de formulario.
