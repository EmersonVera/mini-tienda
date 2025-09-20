# Mini Tienda - Frontend

Aplicación React para una tienda en línea construida con Vite.

## Desarrollo Local

1. Instala las dependencias:
   ```bash
   npm install
   ```

2. Inicia el servidor de desarrollo:
   ```bash
   npm run dev
   ```

3. Abre [http://localhost:5173](http://localhost:5173) en tu navegador.

## Despliegue en Render

### Preparación

1. Asegúrate de que el backend esté desplegado en Render y obtén su URL (ej: `https://tu-backend.onrender.com`).

2. Copia el archivo `.env.example` a `.env` y configura la variable de entorno:
   ```
   VITE_API_URL=https://tu-backend.onrender.com/api
   ```

### Despliegue Automático con render.yaml

1. Sube este repositorio a GitHub.

2. En Render, conecta tu repositorio de GitHub.

3. Render detectará automáticamente el `render.yaml` y configurará el servicio estático.

4. En la configuración del servicio, establece la variable de entorno:
   - **Key**: `VITE_API_URL`
   - **Value**: La URL de tu backend desplegado (ej: `https://tu-backend.onrender.com/api`)

5. Despliega el servicio.

### Despliegue Manual

Si prefieres configurar manualmente:

1. En Render, crea un nuevo **Static Site**.

2. Conecta tu repositorio de GitHub.

3. Configura:
   - **Build Command**: `npm run build`
   - **Publish Directory**: `dist`
   - **Environment Variables**: `VITE_API_URL=https://tu-backend.onrender.com/api`

4. Despliega.

## Scripts Disponibles

- `npm run dev` - Inicia el servidor de desarrollo
- `npm run build` - Construye la aplicación para producción
- `npm run preview` - Vista previa de la build de producción
- `npm run lint` - Ejecuta ESLint
