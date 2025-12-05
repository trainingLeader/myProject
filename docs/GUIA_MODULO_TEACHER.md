# 📚 Guía Completa: Implementación del Módulo de Teacher

Esta guía te llevará paso a paso para implementar y configurar el módulo de teacher en tu aplicación.

---

## 📋 Tabla de Contenidos

1. [Prerrequisitos](#prerrequisitos)
2. [Paso 1: Verificar Estructura del Proyecto](#paso-1-verificar-estructura-del-proyecto)
3. [Paso 2: Configuración de Base de Datos](#paso-2-configuración-de-base-de-datos)
4. [Paso 3: Verificar Backend](#paso-3-verificar-backend)
5. [Paso 4: Verificar Frontend](#paso-4-verificar-frontend)
6. [Paso 5: Configurar Usuario Teacher](#paso-5-configurar-usuario-teacher)
7. [Paso 6: Probar el Sistema](#paso-6-probar-el-sistema)
8. [Solución de Problemas](#solución-de-problemas)

---

## ✅ Prerrequisitos

Antes de comenzar, asegúrate de tener:

- ✅ MySQL instalado y corriendo
- ✅ Python 3.8+ instalado
- ✅ Node.js 16+ instalado
- ✅ Firebase configurado (ver `docs/FIREBASE_SETUP.md`)
- ✅ Base de datos creada (`learning_assistant_db`)
- ✅ Backend y Frontend instalados

---

## 🔍 Paso 1: Verificar Estructura del Proyecto

### 1.1 Verificar Archivos del Backend

Asegúrate de que existan estos archivos:

```
backend/
├── app/
│   ├── api/v1/
│   │   ├── admin.py          ✅ (Endpoints de teacher)
│   │   ├── auth.py           ✅ (Autenticación)
│   │   └── students.py       ✅ (Gestión de estudiantes)
│   ├── models/
│   │   └── student.py        ✅ (Modelo con campo 'role')
│   └── core/
│       └── database.py       ✅ (Conexión a BD)
└── main.py                   ✅ (Aplicación FastAPI)
```

### 1.2 Verificar Archivos del Frontend

Asegúrate de que existan estos archivos:

```
frontend/
├── src/
│   ├── pages/
│   │   └── TeacherDashboardPage.tsx  ✅ (Panel de teacher)
│   ├── components/
│   │   └── layout/
│   │       └── Layout.tsx            ✅ (Navegación con Panel Docente)
│   ├── contexts/
│   │   └── AuthContext.tsx          ✅ (Contexto de autenticación)
│   └── config/
│       └── api.ts                    ✅ (Configuración de API)
└── App.tsx                          ✅ (Rutas incluyendo /teacher)
```

**✅ Si todos los archivos existen, continúa al Paso 2.**

---

## 🗄️ Paso 2: Configuración de Base de Datos

### 2.1 Verificar que la Tabla `students` tenga el Campo `role`

Ejecuta este comando SQL para verificar:

```sql
USE learning_assistant_db;

DESCRIBE students;
```

Deberías ver una columna `role` con tipo `VARCHAR(50)` y valor por defecto `'student'`.

### 2.2 Si NO existe el campo `role`, ejecuta:

```sql
USE learning_assistant_db;

ALTER TABLE students 
ADD COLUMN role VARCHAR(50) DEFAULT 'student' 
AFTER full_name;
```

### 2.3 Verificar Roles Existentes

```sql
SELECT DISTINCT role FROM students;
```

Deberías ver al menos `'student'` como rol disponible.

**✅ Si el campo `role` existe, continúa al Paso 3.**

---

## 🔧 Paso 3: Verificar Backend

### 3.1 Verificar Endpoints de Admin/Teacher

Abre el archivo `backend/app/api/v1/admin.py` y verifica que existan estos endpoints:

```python
# Debe existir:
@router.get("/students")              # Lista de estudiantes
@router.get("/test-results")          # Resultados de tests
@router.get("/learning-styles")       # Estilos de aprendizaje
@router.get("/statistics")            # Estadísticas generales
```

**✅ VERIFICACIÓN COMPLETA:** Todos los endpoints están implementados y funcionando correctamente.  
📄 Ver reporte detallado: [VERIFICACION_ENDPOINTS_TEACHER.md](VERIFICACION_ENDPOINTS_TEACHER.md)

### 3.2 Verificar Autenticación y Autorización

Abre `backend/app/api/v1/admin.py` y verifica que los endpoints tengan esta protección:

```python
if current_user.role not in ["teacher", "admin"]:
    raise HTTPException(status_code=403, detail="No autorizado")
```

### 3.3 Verificar que el Router esté Registrado

Abre `backend/app/api/v1/__init__.py` o `backend/main.py` y verifica:

```python
from app.api.v1 import admin

app.include_router(admin.router, prefix="/api/v1/admin", tags=["admin"])
```

### 3.4 Probar el Backend

```bash
cd backend
python -m venv venv  # Si no existe
# Activar venv (Windows PowerShell):
venv\Scripts\Activate.ps1
# Activar venv (Linux/Mac):
source venv/bin/activate

pip install -r requirements.txt
uvicorn main:app --reload
```

Abre `http://localhost:8000/docs` y verifica que aparezcan los endpoints bajo `/api/v1/admin`.

**✅ Si los endpoints aparecen, continúa al Paso 4.**

---

## 🎨 Paso 4: Verificar Frontend

### 4.1 Verificar Componentes

Abre `frontend/src/pages/TeacherDashboardPage.tsx` y verifica que tenga:

- ✅ Importación de hooks (`useState`, `useQuery`)
- ✅ Consultas a `/admin/students`, `/admin/test-results`, etc.
- ✅ Sistema de pestañas (Overview/Estudiantes)
- ✅ Lista de estudiantes con búsqueda
- ✅ Vista detallada de estudiante

### 4.2 Verificar Rutas

Abre `frontend/src/App.tsx` y verifica:

```typescript
import TeacherDashboardPage from './pages/TeacherDashboardPage'

// Dentro de Routes:
<Route path="teacher" element={<TeacherDashboardPage />} />
```

### 4.3 Verificar Navegación

Abre `frontend/src/components/layout/Layout.tsx` y verifica:

```typescript
// Debe existir:
if (user?.role === 'teacher' || user?.role === 'admin') {
  navigation.push({ name: 'Panel Docente', href: '/teacher', icon: Users })
}
```

### 4.4 Verificar Configuración de API

Abre `frontend/src/config/api.ts` y verifica que esté configurado:

```typescript
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:8000/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
})
```

### 4.5 Instalar Dependencias (si es necesario)

```bash
cd frontend
npm install
```

**✅ Si todo está verificado, continúa al Paso 5.**

---

## 👤 Paso 5: Configurar Usuario Teacher

Tienes **3 opciones** para configurar un usuario como teacher:

### Opción A: Actualizar Usuario Existente (Más Rápida) ⚡

1. **Identifica tu email:**
   - Inicia sesión en la aplicación
   - Ve a tu perfil para ver tu email

2. **Actualiza el rol en la base de datos:**

```sql
USE learning_assistant_db;

UPDATE students 
SET role = 'teacher' 
WHERE email = 'tu-email@ejemplo.com';  -- Reemplaza con tu email
```

3. **Verifica el cambio:**

```sql
SELECT id, email, full_name, role 
FROM students 
WHERE email = 'tu-email@ejemplo.com';
```

Deberías ver `role = 'teacher'`.

### Opción B: Usar Script SQL

1. **Edita el script:**

Abre `database/setup_teacher.sql` y modifica:

```sql
UPDATE students 
SET role = 'teacher' 
WHERE email = 'tu-email@ejemplo.com';  -- Cambia aquí
```

2. **Ejecuta el script:**

```bash
# Windows PowerShell
mysql -u root -p learning_assistant_db < database/setup_teacher.sql

# Linux/Mac
mysql -u root -p learning_assistant_db < database/setup_teacher.sql
```

### Opción C: Crear Nuevo Usuario Teacher

1. **Crea usuario en Firebase:**
   - Ve a [Firebase Console](https://console.firebase.google.com/)
   - Authentication → Users → Add user
   - Anota el **UID** del usuario

2. **Inserta en la base de datos:**

```sql
USE learning_assistant_db;

INSERT INTO students (
    firebase_uid, 
    email, 
    full_name, 
    role, 
    is_active, 
    is_verified
) VALUES (
    'FIREBASE_UID_AQUI',        -- Reemplaza con el UID de Firebase
    'docente@ejemplo.com',      -- Tu email
    'Nombre Docente',            -- Tu nombre
    'teacher',                   -- Rol de teacher
    TRUE,
    TRUE
);
```

**✅ Después de configurar el rol, continúa al Paso 6.**

---

## 🧪 Paso 6: Probar el Sistema

### 6.1 Iniciar Servidores

**Terminal 1 - Backend:**

```bash
cd backend
venv\Scripts\Activate.ps1  # Windows PowerShell
# o
source venv/bin/activate    # Linux/Mac

uvicorn main:app --reload
```

**Terminal 2 - Frontend:**

```bash
cd frontend
npm start
```

### 6.2 Verificar Acceso

1. **Cierra sesión** si estás logueado
2. **Inicia sesión** con el usuario que configuraste como teacher
3. **Verifica el menú lateral:**
   - Deberías ver **"Panel Docente"** en el menú
   - Con icono de usuarios (👥)

### 6.3 Probar Panel Docente

1. **Haz clic en "Panel Docente"** en el menú lateral
2. **Verifica que aparezcan:**
   - ✅ Pestaña "Resumen" con estadísticas
   - ✅ Pestaña "Estudiantes" con lista
   - ✅ Gráficos de distribución de estilos
   - ✅ Tabla de estilos de aprendizaje

### 6.4 Probar Funcionalidades

**En la pestaña "Estudiantes":**

1. ✅ **Búsqueda:** Escribe en el campo de búsqueda
2. ✅ **Lista:** Verifica que aparezcan estudiantes
3. ✅ **Clic en estudiante:** Debería mostrar detalles
4. ✅ **Vista detallada:** Verifica información del estudiante
5. ✅ **Botón "Volver":** Debería regresar a la lista

**En la pestaña "Resumen":**

1. ✅ **Tarjetas de estadísticas:** Deben mostrar números
2. ✅ **Gráficos:** Deben renderizarse correctamente
3. ✅ **Tablas:** Deben mostrar datos

### 6.5 Verificar Endpoints del Backend

Abre `http://localhost:8000/docs` y prueba:

1. **GET `/api/v1/admin/students`**
   - Debe requerir autenticación
   - Debe retornar lista de estudiantes

2. **GET `/api/v1/admin/statistics`**
   - Debe retornar estadísticas

3. **GET `/api/v1/admin/test-results`**
   - Debe retornar resultados de tests

**✅ Si todo funciona, ¡felicidades! El módulo está implementado.**

---

## 🔧 Solución de Problemas

### Problema 1: No veo "Panel Docente" en el menú

**Causa:** El rol no se actualizó o la sesión no se refrescó.

**Solución:**

1. Cierra sesión completamente
2. Inicia sesión nuevamente
3. Verifica el rol en la base de datos:
   ```sql
   SELECT role FROM students WHERE email = 'tu-email@ejemplo.com';
   ```
4. Si no es `'teacher'`, actualízalo:
   ```sql
   UPDATE students SET role = 'teacher' WHERE email = 'tu-email@ejemplo.com';
   ```

### Problema 2: Error 403 "No autorizado"

**Causa:** El backend no reconoce tu rol como teacher.

**Solución:**

1. Verifica que el token de Firebase se esté enviando:
   - Abre DevTools → Network
   - Busca una petición a `/admin/*`
   - Verifica el header `Authorization: Bearer <token>`

2. Verifica el rol en la base de datos:
   ```sql
   SELECT role FROM students WHERE firebase_uid = 'TU_UID';
   ```

3. Verifica que el backend esté obteniendo el usuario correcto:
   - Revisa `backend/app/api/v1/auth.py`
   - Verifica que `get_current_user` funcione

### Problema 3: No aparecen estudiantes en la lista

**Causa:** No hay estudiantes en la base de datos o el endpoint falla.

**Solución:**

1. Verifica que haya estudiantes:
   ```sql
   SELECT COUNT(*) FROM students WHERE role = 'student';
   ```

2. Verifica el endpoint en el navegador:
   - DevTools → Network → Busca `/admin/students`
   - Verifica la respuesta

3. Verifica la consola del navegador:
   - Busca errores de JavaScript
   - Verifica que React Query esté funcionando

### Problema 4: Los gráficos no se muestran

**Causa:** Chart.js no está instalado o configurado.

**Solución:**

```bash
cd frontend
npm install react-chartjs-2 chart.js
```

### Problema 5: Error de CORS

**Causa:** El backend no permite peticiones desde el frontend.

**Solución:**

Verifica que `backend/main.py` tenga:

```python
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],  # Frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

---

## 📝 Checklist Final

Antes de considerar el módulo completamente implementado, verifica:

- [ ] Campo `role` existe en la tabla `students`
- [ ] Backend tiene endpoints `/api/v1/admin/*`
- [ ] Endpoints requieren rol `teacher` o `admin`
- [ ] Frontend tiene `TeacherDashboardPage.tsx`
- [ ] Ruta `/teacher` está configurada en `App.tsx`
- [ ] Menú muestra "Panel Docente" para teachers
- [ ] Usuario tiene rol `teacher` en la base de datos
- [ ] Puedes acceder a `/teacher` sin errores
- [ ] Lista de estudiantes se muestra correctamente
- [ ] Búsqueda funciona
- [ ] Vista detallada de estudiante funciona
- [ ] Gráficos se renderizan
- [ ] Estadísticas se muestran

---

## 🎉 ¡Listo!

Si completaste todos los pasos y el checklist, el módulo de teacher está completamente implementado y funcionando.

**Próximos pasos sugeridos:**

1. Agregar más funcionalidades al panel (exportar datos, filtros avanzados)
2. Implementar permisos más granulares
3. Agregar notificaciones para docentes
4. Crear reportes personalizados

---

## 📚 Recursos Adicionales

- [Guía de Acceso como Docente](TEACHER_ACCESS.md)
- [Configuración de Firebase](FIREBASE_SETUP.md)
- [Documentación de la API](http://localhost:8000/docs)

---

**¿Necesitas ayuda?** Revisa la sección de [Solución de Problemas](#solución-de-problemas) o consulta los logs del backend y frontend.

