# Despedida de año 2026 🎉

Página web **mobile-first** hecha con **Vite + React + TypeScript** para que amigos y familiares compartan sus fotos y recuerdos de fin de año 2026 directamente hacia Google Drive.

## Características

- **Diseño pensado para móviles**: botones grandes para **Galería** (selección múltiple) y **Tomar foto** (abre la cámara del celular con `capture="environment"`), áreas táctiles cómodas y soporte de `safe-area-inset`.
- **Animaciones festivas suaves**: fondo de destellos dorados y fuegos artificiales ligeros en canvas, transiciones con **Framer Motion**, brillo dorado en el año **2026** y confeti al completar la subida (respeta `prefers-reduced-motion`).
- **Previsualización y progreso**: cuadrícula de fotos seleccionadas, tamaño de archivo, barra de progreso individual y global, y galería rápida de recuerdos enviados en la sesión.
- **Conexión flexible con Google Drive**: soporta tanto una **API REST (`multipart/form-data`)** como una **Web App de Google Apps Script (`base64` JSON)** configurables desde `.env`.
- **Modo vista previa**: si aún no configuras `VITE_DRIVE_API_URL`, la app funciona en modo simulación para que puedas probar todo el flujo y las animaciones.

## Instalación y ejecución local

```bash
npm install
npm run dev
```

Vite tiene `host: true` activado en `vite.config.ts`, por lo que podrás abrir la URL de red local (por ejemplo `http://192.168.1.X:5173`) directamente desde tu celular conectado al mismo Wi-Fi.

## Conectar con tu API de Google Drive

1. Copia el archivo de ejemplo:

   ```bash
   cp .env.example .env
   ```

2. Configura las variables:

   ```env
   VITE_DRIVE_API_URL=https://tu-api.com/upload
   VITE_DRIVE_API_KEY=
   VITE_DRIVE_UPLOAD_MODE=multipart
   VITE_DRIVE_FOLDER_ID=
   ```

### Opción A: API REST propia (`VITE_DRIVE_UPLOAD_MODE=multipart`)

El frontend envía una petición `POST` con `FormData`:
- `file`: archivo de imagen
- `author`: nombre opcional de quien sube la foto
- `note`: mensaje breve opcional
- `folderId`: ID de carpeta (si configuraste `VITE_DRIVE_FOLDER_ID`)
- `year`: `"2026"`

Respuesta JSON opcional esperada:
```json
{
  "fileId": "id-en-drive",
  "url": "https://drive.google.com/file/d/.../view",
  "name": "foto.jpg"
}
```

### Opción B: Google Apps Script (`VITE_DRIVE_UPLOAD_MODE=base64`)

Envía un JSON en `POST` con `filename`, `mimeType`, `data` (base64), `author`, `note`, `folderId` y `year`.

Ejemplo mínimo para pegar en Google Apps Script y desplegar como **Aplicación web** (Acceso: Cualquier usuario):

```javascript
function doPost(e) {
  const body = JSON.parse(e.postData.contents);
  const folder = DriveApp.getFolderById(body.folderId || 'TU_FOLDER_ID');
  const bytes = Utilities.base64Decode(body.data);
  const blob = Utilities.newBlob(bytes, body.mimeType, body.filename);
  const file = folder.createFile(blob);
  if (body.author || body.note) {
    file.setDescription(`Subida por: ${body.author || 'Anónimo'} | ${body.note || ''}`);
  }
  return ContentService.createTextOutput(
    JSON.stringify({ fileId: file.getId(), url: file.getUrl(), name: file.getName() })
  ).setMimeType(ContentService.MimeType.JSON);
}
```

## Compilar para producción

```bash
npm run build
```

Los archivos listos para publicar quedarán en la carpeta `dist/`.
