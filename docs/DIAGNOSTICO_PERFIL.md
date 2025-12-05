# 🔍 Diagnóstico: Problema con Carga del Perfil

## Problema: El perfil de usuario no carga

Esta guía te ayudará a identificar y resolver el problema.

---

## ✅ Verificaciones Paso a Paso

### 1. Verificar Consola del Navegador

**Abre las DevTools (F12) y revisa:**

1. **Pestaña Console:**
   - Busca errores en rojo
   - Mensajes como: `Error loading profile: ...`
   - Errores de red o autenticación

2. **Pestaña Network:**
   - Busca la petición a `/api/v1/students/me`
   - Verifica el **Status Code**:
     - ✅ `200` = Éxito
     - ❌ `401` = No autenticado
     - ❌ `403` = No autorizado
     - ❌ `404` = No encontrado
     - ❌ `500` = Error del servidor

### 2. Verificar Autenticación

**En la consola del navegador, ejecuta:**

```javascript
// Verificar usuario de Firebase
import { auth } from './config/firebase'
console.log('Current user:', auth.currentUser)

// Verificar token
auth.currentUser?.getIdToken().then(token => {
  console.log('Token:', token)
})
```

**Si no hay usuario:**
- Cierra sesión y vuelve a iniciar sesión
- Verifica que Firebase esté configurado correctamente

### 3. Verificar Backend

**Abre otra terminal y prueba el endpoint:**

```bash
# Obtén el token de Firebase primero (desde la consola del navegador)
# Luego prueba:

curl -X GET "http://localhost:8000/api/v1/students/me" \
  -H "Authorization: Bearer TU_TOKEN_AQUI"
```

**O usa Swagger UI:**
1. Abre `http://localhost:8000/docs`
2. Busca `GET /students/me`
3. Haz clic en "Authorize"
4. Ingresa: `Bearer TU_TOKEN`
5. Prueba el endpoint

### 4. Verificar Base de Datos

**Verifica que el usuario exista:**

```sql
USE learning_assistant_db;

-- Verificar usuario por email
SELECT id, email, full_name, role, is_active 
FROM students 
WHERE email = 'tu-email@ejemplo.com';

-- Verificar usuario por Firebase UID
SELECT id, email, full_name, role, firebase_uid 
FROM students 
WHERE firebase_uid = 'TU_FIREBASE_UID';
```

**Si el usuario NO existe:**
- El usuario se creará automáticamente en el primer login
- O puedes crearlo manualmente ejecutando el registro

---

## 🔧 Soluciones Comunes

### Problema 1: Error 401 "No autorizado"

**Causa:** El token de Firebase no se está enviando o es inválido.

**Solución:**

1. **Verifica que estés logueado:**
   ```javascript
   // En la consola del navegador
   console.log('User:', auth.currentUser)
   ```

2. **Verifica el interceptor de axios:**
   - Abre `frontend/src/config/api.ts`
   - Verifica que el interceptor esté agregando el token

3. **Recarga la página después de iniciar sesión**

### Problema 2: Error 404 "No encontrado"

**Causa:** El usuario no existe en la base de datos.

**Solución:**

1. **El usuario se crea automáticamente en el primer login**
2. **Si no se crea, verifica:**
   ```sql
   -- Verificar que el usuario se haya creado
   SELECT * FROM students ORDER BY created_at DESC LIMIT 5;
   ```

3. **Si sigue sin funcionar, crea el usuario manualmente:**
   - Usa el formulario de registro
   - O crea el usuario directamente en la BD

### Problema 3: Error 500 "Error del servidor"

**Causa:** Error en el backend al procesar la petición.

**Solución:**

1. **Revisa los logs del backend:**
   ```bash
   # En la terminal donde corre el backend
   # Busca mensajes de error
   ```

2. **Verifica la conexión a la base de datos:**
   ```bash
   python backend/scripts/diagnostico_bd.py
   ```

3. **Verifica que el campo `created_at` exista:**
   ```sql
   DESCRIBE students;
   ```

### Problema 4: La página se queda cargando infinitamente

**Causa:** La petición nunca completa o hay un error silencioso.

**Solución:**

1. **Abre DevTools → Network**
2. **Busca la petición a `/students/me`**
3. **Verifica:**
   - ¿Se está enviando? (debe aparecer en la lista)
   - ¿Qué status code tiene?
   - ¿Cuál es la respuesta?

4. **Si la petición no aparece:**
   - Verifica que el backend esté corriendo
   - Verifica la URL en `frontend/src/config/api.ts`

---

## 🧪 Pruebas Rápidas

### Test 1: Verificar que el Backend Responda

```bash
# Terminal 1 - Backend debe estar corriendo
cd backend
uvicorn main:app --reload

# Terminal 2 - Probar endpoint
curl http://localhost:8000/health
# Debe retornar: {"status":"healthy"}
```

### Test 2: Verificar Autenticación

1. **Inicia sesión en la aplicación**
2. **Abre DevTools → Console**
3. **Ejecuta:**
   ```javascript
   // Verificar que hay un usuario
   import { auth } from './config/firebase'
   console.log('User:', auth.currentUser?.email)
   
   // Obtener token
   auth.currentUser?.getIdToken().then(token => {
     console.log('Token length:', token.length)
   })
   ```

### Test 3: Probar Endpoint Directamente

```bash
# Obtén el token de Firebase (desde la consola del navegador)
# Luego ejecuta:

curl -X GET "http://localhost:8000/api/v1/students/me" \
  -H "Authorization: Bearer TU_TOKEN_AQUI" \
  -H "Content-Type: application/json"
```

**Debe retornar:**
```json
{
  "id": 1,
  "email": "tu@email.com",
  "full_name": "Tu Nombre",
  "role": "student",
  ...
}
```

---

## 📊 Checklist de Diagnóstico

- [ ] Backend está corriendo en `http://localhost:8000`
- [ ] Frontend está corriendo en `http://localhost:3000`
- [ ] Estás logueado en la aplicación
- [ ] El token de Firebase se está generando
- [ ] El interceptor de axios está agregando el token
- [ ] La petición aparece en Network tab
- [ ] El endpoint `/students/me` existe en el backend
- [ ] El usuario existe en la base de datos
- [ ] No hay errores en la consola del navegador
- [ ] No hay errores en los logs del backend

---

## 🛠️ Mejoras Implementadas

Se han agregado las siguientes mejoras:

1. **Manejo de Errores Mejorado:**
   - Mensajes de error específicos
   - Estados de carga claros
   - Manejo de errores de red

2. **Interceptores de Axios:**
   - Manejo de errores 401, 403, 500
   - Logging de errores para debugging

3. **Estados de Carga:**
   - Spinner mientras carga
   - Mensajes informativos
   - Botón de recargar en caso de error

---

## 🔍 Código de Debugging

**Agrega esto temporalmente en `ProfilePage.tsx` para debugging:**

```typescript
const { data: profile, isLoading: profileLoading, error: profileError } = useQuery({
  queryKey: ['student-profile'],
  queryFn: async () => {
    console.log('🔍 Loading profile...')
    try {
      const response = await api.get('/students/me')
      console.log('✅ Profile loaded:', response.data)
      return response.data
    } catch (error: any) {
      console.error('❌ Error loading profile:', error)
      console.error('Error details:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status
      })
      throw error
    }
  },
  // ... resto del código
})
```

---

## 📝 Pasos para Resolver

1. **Abre DevTools (F12)**
2. **Ve a la pestaña Console**
3. **Recarga la página del perfil**
4. **Busca mensajes de error**
5. **Ve a la pestaña Network**
6. **Busca la petición a `/students/me`**
7. **Revisa el Status Code y la respuesta**
8. **Comparte el error específico para más ayuda**

---

## 🆘 Si Nada Funciona

1. **Verifica que todo esté corriendo:**
   ```bash
   # Backend
   cd backend
   uvicorn main:app --reload
   
   # Frontend (otra terminal)
   cd frontend
   npm start
   ```

2. **Limpia la caché del navegador:**
   - Ctrl + Shift + Delete
   - Limpia caché y cookies
   - Recarga la página

3. **Verifica las variables de entorno:**
   - `frontend/.env` debe tener `VITE_API_URL`
   - `backend/.env` debe tener `DATABASE_URL`

4. **Revisa los logs completos:**
   - Backend: Terminal donde corre uvicorn
   - Frontend: Console del navegador

---

**Última actualización:** Mejoras en manejo de errores y debugging implementadas.

