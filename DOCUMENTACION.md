# Documentación del Proyecto: GP Player

GP Player es un reproductor web de archivos Guitar Pro (`.gp`, `.gp3`, `.gp4`, `.gp5`, `.gpx`, `.gp7`) moderno y fluido, diseñado con una estética similar a Songsterr. Permite visualizar partituras y tablaturas interactivas, controlar pistas individualmente y ajustar la velocidad de reproducción directamente en el navegador.

## 🚀 Cómo utilizarlo

1.  **Instalación de Python:** Asegúrate de tener Python instalado en tu sistema.
2.  **Iniciar el Servidor:**
    *   **Windows:** Haz doble clic en el archivo `iniciar_servidor.bat`.
    *   **Manual:** Abre una terminal en la carpeta del proyecto y ejecuta:
        ```bash
        python server.py
        ```
3.  **Abrir en el Navegador:** Ve a `http://localhost:3000`.
4.  **Cargar Archivo:** Arrastra tu archivo Guitar Pro al centro de la pantalla o haz clic en "Seleccionar archivo".
5.  **Controles:**
    *   **Espacio:** Reproducir / Pausar.
    *   **S / Esc:** Detener.
    *   **Barra Lateral:** Haz clic en "Pistas" para controlar el volumen, silenciar (M) o poner en solo (S) cada instrumento.
    *   **Velocidad:** Ajusta el slider "Vel." para practicar secciones lentas.

---

## 🛠️ Estructura del Código

### 1. `server.py`
Es el corazón del backend. Es un servidor HTTP ligero escrito en Python puro (sin librerías externas necesarias).

*   **Propósito:** Servir los archivos estáticos (`index.html`, `app.js`, `style.css`) y manejar los Tipos MIME correctos para que el navegador entienda los archivos de música y scripts.
*   **Funciones Principales:**
    *   `Handler.do_GET()`: Captura las peticiones del navegador y decide qué archivo enviar.
    *   `Handler._serve_static(path)`: Busca el archivo en el disco y lo envía con el encabezado de seguridad y tipo de contenido adecuado.
    *   `Handler._send_cors()`: Permite que el navegador cargue recursos de forma segura.
    *   `main()`: Configura el puerto (por defecto 3000) e inicia el servidor.

### 2. `index.html`
Define la estructura visual de la aplicación.

*   **Secciones Principales:**
    *   `drop-overlay`: La pantalla inicial de "Arrastra y suelta".
    *   `header`: Contiene el título de la canción, el botón de pistas y el selector de vista (TAB,TAB+R, etc.).
    *   `sidebar`: El panel lateral donde se listan los instrumentos.
    *   `transport`: La barra inferior con botones de play, stop, progreso, velocidad y volumen maestro.
    *   `score-viewport`: El contenedor donde la librería **alphaTab** dibuja la partitura.

### 3. `app.js`
Contiene toda la lógica interactiva y la integración con la librería **alphaTab**.

*   **Funciones Críticas:**
    *   `initAlphaTab()`: Configura el motor de renderizado, colores de la partitura y el sintetizador de audio (SoundFont).
    *   `loadFile(file)`: Lee el archivo Guitar Pro local y lo convierte en datos binarios para que el reproductor los procese.
    *   `buildTrackPanel(score)`: Genera dinámicamente los controles (volumen, mute, solo) para cada instrumento encontrado en el archivo.
    *   `applySpeed(val)` / `applyMasterVolume(val)`: Ajustan los parámetros del reproductor en tiempo real.
    *   `waitForAlphaTab()`: Asegura que la librería externa esté lista antes de intentar iniciar la aplicación.

### 4. `style.css`
Define la estética "Premium Deep Dark" del proyecto.

*   **Características:**
    *   Utiliza variables CSS (`:root`) para una gestión de colores coherente.
    *   Incluye animaciones de "orbes" de fondo para un look moderno.
    *   Diseño responsive que se adapta a tablets y móviles.
    *   Personalización completa de los sliders y barras de desplazamiento.

---

## 📄 Archivo de Requerimientos

Este proyecto ha sido optimizado para ser **portátil y ligero**. 

*   **Requerimientos de Software:** Python 3.x.
*   **Dependencias de Python:** Ninguna. El servidor utiliza librerías estándar (`http.server`, `socketserver`).
*   **Dependencias de Frontend:** 
    *   **alphaTab:** Se carga vía CDN (no requiere instalación local).
    *   **Fuentes:** Google Fonts (Inter y Space Grotesk).

> [!NOTE]
> No es necesario instalar librerías adicionales con `pip` para que el reproductor funcione. El sistema está diseñado para ejecutarse "tal cual" tras descargar el código.
