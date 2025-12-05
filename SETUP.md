# Guía de Configuración - Asistente de IA para Estudiantes

## Configuración de Variables de Entorno

### Backend (.env)

1. **Base de Datos MySQL**
   ```env
   DATABASE_URL=mysql+pymysql://usuario:contraseña@localhost:3306/learning_assistant_db
   ```
   - Reemplaza `usuario` y `contraseña` con tus credenciales de MySQL
   - Asegúrate de que la base de datos `learning_assistant_db` exista

2. **Seguridad**
   ```env
   SECRET_KEY=genera-una-clave-secreta-aleatoria-aqui
   ```
   - Genera una clave secreta segura para producción
   - Puedes usar: `python -c "import secrets; print(secrets.token_urlsafe(32))"`

3. **Firebase**
   ```env
   FIREBASE_CREDENTIALS_PATH=./firebase-credentials.json
   FIREBASE_PROJECT_ID=tu-project-id
   ```
   - Descarga el archivo de credenciales desde Firebase Console
   - Colócalo en el directorio `backend/`
   - Copia tu Project ID desde Firebase Console

4. **HuggingFace**
   ```env
   HUGGINGFACE_API_TOKEN=tu-token-de-huggingface
   ```
   - Obtén tu token desde: https://huggingface.co/settings/tokens
   - Puedes usar un token gratuito para desarrollo

### Frontend (.env)

1. **API Backend**
   ```env
   VITE_API_URL=http://localhost:8000/api/v1
   ```
   - Ajusta si tu backend corre en otro puerto

2. **Firebase**
   ```env
   VITE_FIREBASE_API_KEY=tu-api-key
   VITE_FIREBASE_AUTH_DOMAIN=tu-proyecto.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=tu-project-id
   VITE_FIREBASE_STORAGE_BUCKET=tu-proyecto.appspot.com
   VITE_FIREBASE_MESSAGING_SENDER_ID=tu-sender-id
   VITE_FIREBASE_APP_ID=tu-app-id
   ```
   - Obtén estos valores desde Firebase Console > Project Settings > General
   - Scroll hasta "Your apps" y copia los valores de configuración

## Pasos de Configuración

### 1. Configurar MySQL

```bash
# Crear base de datos
mysql -u root -p
CREATE DATABASE learning_assistant_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
EXIT;

# Ejecutar schema
mysql -u root -p learning_assistant_db < database/schema.sql
```

### 2. Configurar Firebase

1. Ve a [Firebase Console](https://console.firebase.google.com/)
2. Crea un nuevo proyecto o selecciona uno existente
3. Habilita Authentication > Sign-in method > Email/Password
4. Ve a Project Settings > Service Accounts
5. Genera nueva clave privada y descárgala como `firebase-credentials.json`
6. Coloca el archivo en `backend/`
7. Copia los valores de configuración para el frontend

### 3. Configurar HuggingFace (Opcional para desarrollo)

1. Crea cuenta en [HuggingFace](https://huggingface.co/)
2. Ve a Settings > Access Tokens
3. Crea un nuevo token
4. Cópialo en `backend/.env`

**Nota:** Para desarrollo, puedes dejar el token vacío y el sistema usará análisis basado en reglas.

### 4. Verificar Configuración

```bash
# Backend
cd backend
python -c "from app.core.config import settings; print('Config OK')"

# Frontend
cd frontend
npm run build  # Verifica que las variables se carguen correctamente
```

## Valores por Defecto para Desarrollo

Si solo quieres probar la aplicación sin configurar servicios externos:

### Backend
- **MySQL**: Usa credenciales locales
- **Firebase**: Puedes usar modo de desarrollo sin autenticación real (requiere modificar código)
- **HuggingFace**: Dejar vacío, usará análisis basado en reglas

### Frontend
- **Firebase**: Requerido para autenticación. Configura mínimo con proyecto de prueba.

## Solución de Problemas

### Error de conexión a MySQL
- Verifica que MySQL esté corriendo
- Confirma credenciales en `.env`
- Asegúrate de que la base de datos exista

### Error de Firebase
- Verifica que `firebase-credentials.json` esté en `backend/`
- Confirma que el Project ID sea correcto
- Verifica que Authentication esté habilitado

### Error de CORS
- Asegúrate de que `ALLOWED_ORIGINS` en backend incluya tu URL de frontend
- Verifica que ambos servidores estén corriendo

