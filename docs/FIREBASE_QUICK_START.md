# ⚡ Firebase Setup - Guía Rápida

## 🎯 En 5 Pasos

### 1️⃣ Crear Proyecto
```
1. Ve a: https://console.firebase.google.com/
2. Click: "Agregar proyecto"
3. Nombre: "learning-assistant-ia"
4. Click: "Continuar" → "Crear proyecto"
```

### 2️⃣ Habilitar Authentication
```
1. Menú → "Authentication"
2. Tab: "Sign-in method"
3. Click: "Email/Password"
4. Activar toggle → "Guardar"
```

### 3️⃣ Obtener Credenciales Frontend
```
1. ⚙️ Configuración → "Project settings"
2. Scroll → "Your apps"
3. Click: Ícono Web </>
4. Nombre: "Learning Assistant"
5. Click: "Register app"
6. Copiar valores del código
```

**Pegar en `frontend/.env`:**
```env
VITE_FIREBASE_API_KEY=AIzaSyC...          ← apiKey
VITE_FIREBASE_AUTH_DOMAIN=xxx.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=xxx
VITE_FIREBASE_STORAGE_BUCKET=xxx.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456
VITE_FIREBASE_APP_ID=1:123:web:abc
```

### 4️⃣ Obtener Credenciales Backend
```
1. Project settings → Tab "Service accounts"
2. Click: "Generate new private key"
3. Click: "Generate key"
4. Descargar JSON
5. Renombrar a: firebase-credentials.json
6. Mover a: backend/
```

**Actualizar `backend/.env`:**
```env
FIREBASE_CREDENTIALS_PATH=./firebase-credentials.json
FIREBASE_PROJECT_ID=tu-project-id  ← Copiar de Project settings
```

### 5️⃣ Verificar
```bash
# Frontend
cd frontend
npm run dev  # Sin errores = ✅

# Backend
cd backend
python -c "from app.services.firebase_auth import firebase_auth_service; print('OK')"
```

---

## 📍 Ubicaciones Clave

| Qué necesitas | Dónde encontrarlo |
|--------------|-------------------|
| API Key Frontend | Project settings → Your apps → Web app |
| Project ID | Project settings → General → Project ID |
| Credenciales Backend | Project settings → Service accounts → Generate key |

---

## ⚠️ Errores Comunes

| Error | Solución |
|-------|----------|
| `auth/invalid-api-key` | Verificar que copiaste bien el apiKey |
| `FileNotFoundError` | Verificar que `firebase-credentials.json` está en `backend/` |
| `Firebase App initialization error` | Verificar que Project ID coincide |

---

📖 **Guía completa:** Ver [FIREBASE_SETUP.md](FIREBASE_SETUP.md)

