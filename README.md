# Almacén MVP

Estructura base para el proyecto **Almacén MVP**, una aplicación web ligera de gestión de almacén construida con tecnologías web estándar y Firebase.

---

## 🛠️ Tecnologías

Este proyecto está construido sin el uso de frameworks o preprocesadores de CSS complejos para mantenerlo ligero y fácil de depurar:
*   **HTML5:** Estructura semántica.
*   **CSS3:** Estilos personalizados mediante variables CSS y diseño adaptivo (Light/Dark mode integrado).
*   **JavaScript (ES6):** Modularizado mediante `type="module"`.
*   **Firebase / Firestore (v10+):** Utilizado a través del SDK CDN oficial.

---

## 📂 Estructura del Proyecto

El proyecto está organizado de la siguiente manera:

```text
almacen-mvp/
│
├── index.html          # Punto de entrada de la aplicación
├── README.md           # Documentación del proyecto
├── .gitignore          # Archivos omitidos en Git
│
├── css/
│   └── style.css       # Hoja de estilos con reset y sistema de diseño base
│
├── js/
│   ├── app.js          # Coordinador y punto de entrada de JavaScript
│   ├── firebase.js     # Configuración e inicialización de Firebase
│   ├── firestore.js    # Conexión y exportación de la base de datos Firestore
│   └── ui.js           # Lógica para interactuar con la interfaz gráfica (DOM)
│
└── assets/
    ├── icons/          # Iconografía del sistema (ej: SVGs)
    └── images/         # Imágenes e ilustraciones de la interfaz
```

---

## 🚀 Comenzar Desarrollo

### 1. Configurar Firebase
Para iniciar la conexión con tu base de datos de Firebase:
1. Dirígete a [Firebase Console](https://console.firebase.google.com/).
2. Crea un proyecto y registra una aplicación web.
3. Copia tus credenciales en el archivo `js/firebase.js` dentro del objeto `firebaseConfig`:
   ```javascript
   const firebaseConfig = {
       apiKey: "TU_API_KEY",
       authDomain: "TU_AUTH_DOMAIN",
       projectId: "TU_PROJECT_ID",
       storageBucket: "TU_STORAGE_BUCKET",
       messagingSenderId: "TU_MESSAGING_SENDER_ID",
       appId: "TU_APP_ID"
   };
   ```

### 2. Ejecutar Localmente
Debido a que el proyecto utiliza módulos de JavaScript (`type="module"`), el navegador requiere que los archivos sean servidos por un servidor HTTP en lugar de abrir el archivo directamente con doble clic (`file://`).

Puedes utilizar cualquiera de las siguientes herramientas rápidas:

*   **VS Code (Recomendado):** Instala la extensión **Live Server** y haz clic en *Go Live* en la esquina inferior derecha.
*   **Node.js / npm:**
    ```bash
    npx serve
    ```
*   **Python:**
    ```bash
    python -m http.server 8000
    ```
