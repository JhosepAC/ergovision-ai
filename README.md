# ErgoVision AI

Aplicación web de análisis postural en tiempo real mediante webcam e inteligencia artificial ejecutada 100% en el navegador.

## Características principales

- **Procesamiento local y privado**: Utiliza MediaPipe Tasks Vision (`PoseLandmarker`) directamente en el navegador. No envía video a servidores ni almacena imágenes.
- **Módulo de cámara real**: Selección de cámara disponible, control de permisos, pausa/reanudación y liberación limpia de recursos.
- **Análisis postural calibrable**: Captura una postura base cómoda y evalúa inclinación lateral de cabeza, simetría de hombros, aproximación de adelantamiento 2D y estabilidad general con suavizado temporal.
- **Motor de recomendaciones ergonómicas**: Sugerencias dinámicas no médicas con control de frecuencia para evitar alertas repetitivas.
- **Dashboard y estadísticas**: Gráficos en tiempo real con Recharts, resumen al finalizar sesión e historial persistido únicamente con métricas resumidas en `LocalStorage`.
- **Modo oscuro por defecto** con soporte para modo claro y configuración de sensibilidad, sonidos y recordatorios.

## Stack tecnológico

- React 19 + TypeScript + Vite
- Tailwind CSS + componentes estilo shadcn/ui + Lucide React
- MediaPipe Tasks Vision (`@mediapipe/tasks-vision`)
- Recharts
- Vitest + Testing Library

## Ejecución local

```bash
npm install
npm run dev
```

## Comprobación y pruebas

```bash
npm run build
npm run lint
npm run test
```

> **Nota sobre limitaciones 2D**: Una cámara web estándar proporciona coordenadas 2D (y profundidad relativa aproximada), por lo que las métricas representan estimaciones ergonómicas orientativas y no constituyen diagnósticos médicos.
