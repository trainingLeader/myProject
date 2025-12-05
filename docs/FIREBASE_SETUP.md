# 🔥 Guía Completa: Configuración de Firebase para el Asistente de IA

## 📋 Índice
1. [¿Qué es Firebase?](#qué-es-firebase)
2. [Crear un Proyecto en Firebase](#crear-un-proyecto-en-firebase)
3. [Configurar Authentication](#configurar-authentication)
4. [Obtener las Credenciales para el Frontend](#obtener-las-credenciales-para-el-frontend)
5. [Obtener las Credenciales para el Backend](#obtener-las-credenciales-para-el-backend)
6. [Configurar los Archivos .env](#configurar-los-archivos-env)

---

## 🎯 ¿Qué es Firebase?

Firebase es una plataforma de Google que nos proporciona servicios backend como:
- **Authentication**: Login y registro de usuarios
- **Base de datos**: Almacenamiento en tiempo real
- **Hosting**: Para desplegar aplicaciones web

En nuestro proyecto, usamos Firebase principalmente para **autenticación de usuarios**.

---

## 🚀 Paso 1: Crear un Proyecto en Firebase

### 1.1. Acceder a Firebase Console

1. Ve a [Firebase Console](https://console.firebase.google.com/)
2. Si no tienes cuenta, crea una con tu correo de Google
3. Inicia sesión

### 1.2. Crear un Nuevo Proyecto

1. Haz clic en el botón **"Agregar proyecto"** o **"Add project"**
   
   ```
   ┌─────────────────────────────────┐
   │  Firebase Console               │
   │                                 │
   │  [+ Agregar proyecto]  ← Click │
   │                                 │
   └─────────────────────────────────┘
   ```

2. **Paso 1: Nombre del proyecto**
   - Ingresa un nombre descriptivo, por ejemplo: `learning-assistant-ia`
   - Haz clic en **"Continuar"**

3. **Paso 2: Google Analytics (Opcional)**
   - Puedes habilitarlo o deshabilitarlo según prefieras
   - Para desarrollo, puedes deshabilitarlo
   - Haz clic en **"Continuar"**

4. **Paso 3: Configurar Analytics (si lo habilitaste)**
   - Selecciona o crea una cuenta de Analytics
   - Haz clic en **"Crear proyecto"**

5. **Espera a que se cree el proyecto** (tarda unos segundos)
   - Haz clic en **"Continuar"** cuando termine

---

## 🔐 Paso 2: Configurar Authentication

### 2.1. Habilitar Authentication

1. En el menú lateral izquierdo, busca y haz clic en **"Authentication"** o **"Autenticación"**

   ```
   Menú Lateral:
   ├── Overview (Resumen)
   ├── Authentication ← Click aquí
   ├── Firestore Database
   ├── Storage
   └── ...
   ```

2. Si es la primera vez, verás una pantalla de bienvenida
3. Haz clic en **"Comenzar"** o **"Get started"**

### 2.2. Configurar Método de Autenticación

1. En la pestaña **"Sign-in method"** o **"Método de inicio de sesión"**, verás una lista de proveedores

2. Haz clic en **"Correo electrónico/Contraseña"** o **"Email/Password"**

   ```
   Proveedores disponibles:
   ┌─────────────────────────────────────┐
   │ Email/Password      [Deshabilitado]│ ← Click aquí
   │ Google              [Deshabilitado] │
   │ Facebook            [Deshabilitado]  │
   │ ...                                 │
   └─────────────────────────────────────┘
   ```

3. **Habilita el método:**
   - Activa el toggle en la parte superior
   - Deja **"Email/Password"** habilitado (es el que necesitamos)
   - Haz clic en **"Guardar"**

---

## 📱 Paso 3: Obtener las Credenciales para el Frontend

### 3.1. Acceder a la Configuración del Proyecto

1. Haz clic en el **ícono de engranaje (⚙️)** junto a "Project Overview" en el menú lateral
2. Selecciona **"Project settings"** o **"Configuración del proyecto"**

   ```
   ┌─────────────────────────────┐
   │ Project Overview            │
   │ ⚙️ [Configuración] ← Click  │
   └─────────────────────────────┘
   ```

### 3.2. Encontrar las Credenciales de la Web App

1. Desplázate hacia abajo hasta la sección **"Your apps"** o **"Tus aplicaciones"**

2. Si no tienes ninguna app web aún:
   - Haz clic en el **ícono de web (</>)** para agregar una nueva app web
   - Ingresa un nombre para la app (ej: "Learning Assistant Web")
   - **NO** marques "Also set up Firebase Hosting" (no lo necesitamos ahora)
   - Haz clic en **"Register app"**

3. **Verás un código de configuración** que se ve así:

   ```javascript
   const firebaseConfig = {
     apiKey: "AIzaSyC...",
     authDomain: "tu-proyecto.firebaseapp.com",
     projectId: "tu-proyecto-id",
     storageBucket: "tu-proyecto.appspot.com",
     messagingSenderId: "123456789",
     appId: "1:123456789:web:abcdef"
   };
   ```

### 3.3. Copiar los Valores al Archivo .env del Frontend

Abre el archivo `frontend/.env` y reemplaza los valores:

```env
VITE_API_URL=http://localhost:8000/api/v1
VITE_FIREBASE_API_KEY=AIzaSyC...                    ← Copia apiKey
VITE_FIREBASE_AUTH_DOMAIN=tu-proyecto.firebaseapp.com ← Copia authDomain
VITE_FIREBASE_PROJECT_ID=tu-proyecto-id             ← Copia projectId
VITE_FIREBASE_STORAGE_BUCKET=tu-proyecto.appspot.com ← Copia storageBucket
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789         ← Copia messagingSenderId
VITE_FIREBASE_APP_ID=1:123456789:web:abcdef         ← Copia appId
```

**Ejemplo visual:**

```
┌─────────────────────────────────────────────┐
│ Firebase Console                            │
│                                             │
│ apiKey: "AIzaSyC123456789"                 │
│         └─────────┬─────────┘              │
│                   │                         │
│                   ↓ Copiar                  │
│                                             │
│ frontend/.env                               │
│ VITE_FIREBASE_API_KEY=AIzaSyC123456789     │
└─────────────────────────────────────────────┘
```

---

## 🔧 Paso 4: Obtener las Credenciales para el Backend

### 4.1. Generar la Clave de Cuenta de Servicio

1. En la misma página de **"Project settings"**, ve a la pestaña **"Service accounts"** o **"Cuentas de servicio"**

   ```
   Pestañas:
   [General] [Service accounts] [Users & permissions]
                ↑ Click aquí
   ```

2. Verás una sección llamada **"Firebase Admin SDK"**

3. Haz clic en el botón **"Generate new private key"** o **"Generar nueva clave privada"**

   ```
   ┌─────────────────────────────────────┐
   │ Firebase Admin SDK                  │
   │                                     │
   │ [Generate new private key] ← Click  │
   │                                     │
   └─────────────────────────────────────┘
   ```

4. **⚠️ Advertencia de seguridad:**
   - Firebase te mostrará una advertencia sobre mantener segura esta clave
   - Haz clic en **"Generate key"** o **"Generar clave"**

5. **Se descargará un archivo JSON** con un nombre como:
   ```
   tu-proyecto-firebase-adminsdk-xxxxx-xxxxxxxxxx.json
   ```

### 4.2. Configurar el Archivo en el Backend

1. **Renombra el archivo descargado** a `firebase-credentials.json`

2. **Muévelo o cópialo** al directorio `backend/`

   ```
   Estructura esperada:
   backend/
   ├── app/
   ├── main.py
   ├── requirements.txt
   └── firebase-credentials.json  ← Aquí debe estar
   ```

3. **⚠️ IMPORTANTE:** Este archivo contiene credenciales sensibles
   - **NUNCA** lo subas a Git (ya está en .gitignore)
   - Mantén este archivo seguro y privado

### 4.3. Actualizar el Archivo .env del Backend

Abre `backend/.env` y actualiza:

```env
# Firebase
FIREBASE_CREDENTIALS_PATH=./firebase-credentials.json  ← Ruta al archivo
FIREBASE_PROJECT_ID=tu-proyecto-id                     ← Copia de Project settings
```

**Para obtener el Project ID:**
- Ve a **Project settings** > **General**
- En la sección **"Project ID"**, copia el valor

---

## ✅ Paso 5: Verificar la Configuración

### 5.1. Verificar Frontend

1. Abre `frontend/.env` y verifica que todos los valores estén completos
2. No deben quedar valores como `your-firebase-api-key`

### 5.2. Verificar Backend

1. Verifica que el archivo `firebase-credentials.json` esté en `backend/`
2. Abre `backend/.env` y verifica:
   - `FIREBASE_CREDENTIALS_PATH` apunta al archivo correcto
   - `FIREBASE_PROJECT_ID` tiene el ID correcto

### 5.3. Probar la Conexión

**Frontend:**
```bash
cd frontend
npm run dev
```
- Si no hay errores en la consola, la configuración está correcta

**Backend:**
```bash
cd backend
python -c "from app.services.firebase_auth import firebase_auth_service; print('Firebase config OK')"
```

---

## 🎓 Resumen Visual del Flujo

```
┌─────────────────────────────────────────────────────────┐
│ 1. Crear Proyecto en Firebase Console                   │
│    https://console.firebase.google.com/                 │
└────────────────────┬────────────────────────────────────┘
                     │
                     ↓
┌─────────────────────────────────────────────────────────┐
│ 2. Habilitar Authentication > Email/Password            │
└────────────────────┬────────────────────────────────────┘
                     │
                     ↓
┌─────────────────────────────────────────────────────────┐
│ 3. Project Settings > Your apps > Web App              │
│    Copiar: apiKey, authDomain, projectId, etc.         │
│    → Pegar en frontend/.env                            │
└────────────────────┬────────────────────────────────────┘
                     │
                     ↓
┌─────────────────────────────────────────────────────────┐
│ 4. Project Settings > Service accounts                 │
│    Generate new private key                            │
│    → Descargar JSON                                    │
│    → Renombrar a firebase-credentials.json             │
│    → Mover a backend/                                  │
└────────────────────┬────────────────────────────────────┘
                     │
                     ↓
┌─────────────────────────────────────────────────────────┐
│ 5. Actualizar backend/.env con:                        │
│    FIREBASE_CREDENTIALS_PATH=./firebase-credentials.json│
│    FIREBASE_PROJECT_ID=tu-project-id                   │
└─────────────────────────────────────────────────────────┘
```

---

## 🆘 Solución de Problemas Comunes

### Error: "Firebase: Error (auth/invalid-api-key)"
- **Causa:** La API key en `frontend/.env` es incorrecta
- **Solución:** Verifica que copiaste correctamente el `apiKey` desde Firebase Console

### Error: "FileNotFoundError: firebase-credentials.json"
- **Causa:** El archivo no está en el directorio `backend/`
- **Solución:** Asegúrate de que el archivo esté en `backend/firebase-credentials.json`

### Error: "Firebase App initialization error"
- **Causa:** El Project ID no coincide
- **Solución:** Verifica que `FIREBASE_PROJECT_ID` en `backend/.env` coincida con el Project ID en Firebase Console

### No puedo encontrar "Service accounts"
- **Causa:** Puede estar en una ubicación diferente según la versión
- **Solución:** Busca "Admin SDK" o "Cuentas de servicio" en Project settings

---

## 📚 Recursos Adicionales

- [Documentación oficial de Firebase](https://firebase.google.com/docs)
- [Guía de Authentication](https://firebase.google.com/docs/auth)
- [Firebase Console](https://console.firebase.google.com/)

---

## ✨ ¡Listo!

Una vez completados estos pasos, tendrás Firebase configurado correctamente para tu aplicación. El sistema podrá:
- ✅ Autenticar usuarios con email y contraseña
- ✅ Verificar tokens en el backend
- ✅ Gestionar sesiones de usuario

¡Feliz desarrollo! 🚀

