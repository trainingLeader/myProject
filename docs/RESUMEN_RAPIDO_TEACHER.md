# ⚡ Resumen Rápido: Módulo de Teacher

## 🚀 Implementación en 5 Pasos

### Paso 1: Verificar Archivos ✅

```bash
# Ejecuta el script de verificación
python scripts/verificar_teacher_module.py
```

O verifica manualmente:
- ✅ `backend/app/api/v1/admin.py` existe
- ✅ `frontend/src/pages/TeacherDashboardPage.tsx` existe
- ✅ `frontend/src/App.tsx` tiene ruta `/teacher`

### Paso 2: Verificar Base de Datos 🗄️

```sql
USE learning_assistant_db;

-- Verificar que existe el campo 'role'
DESCRIBE students;

-- Si NO existe, agregarlo:
ALTER TABLE students 
ADD COLUMN role VARCHAR(50) DEFAULT 'student' 
AFTER full_name;
```

### Paso 3: Configurar Usuario Teacher 👤

```sql
USE learning_assistant_db;

-- Opción más rápida: Actualizar usuario existente
UPDATE students 
SET role = 'teacher' 
WHERE email = 'tu-email@ejemplo.com';

-- Verificar
SELECT email, full_name, role FROM students WHERE email = 'tu-email@ejemplo.com';
```

### Paso 4: Iniciar Servidores 🖥️

**Terminal 1 - Backend:**
```bash
cd backend
venv\Scripts\Activate.ps1  # Windows
# o
source venv/bin/activate   # Linux/Mac

uvicorn main:app --reload
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm start
```

### Paso 5: Probar 🧪

1. **Cierra sesión** si estás logueado
2. **Inicia sesión** con el usuario teacher
3. **Verifica el menú:** Deberías ver "Panel Docente"
4. **Haz clic en "Panel Docente"**
5. **Verifica:**
   - ✅ Pestaña "Resumen" con estadísticas
   - ✅ Pestaña "Estudiantes" con lista
   - ✅ Búsqueda funciona
   - ✅ Clic en estudiante muestra detalles

---

## 🎯 Comandos Rápidos

### Verificar Rol de Usuario
```sql
SELECT email, role FROM students WHERE email = 'tu-email@ejemplo.com';
```

### Listar Todos los Teachers
```sql
SELECT id, email, full_name FROM students WHERE role = 'teacher';
```

### Verificar Endpoints del Backend
```bash
# Abre en el navegador:
http://localhost:8000/docs

# Busca endpoints bajo:
/api/v1/admin/*
```

---

## ❌ Problemas Comunes

### No veo "Panel Docente"
```sql
-- Verifica el rol
SELECT role FROM students WHERE email = 'tu-email@ejemplo.com';

-- Si no es 'teacher', actualízalo:
UPDATE students SET role = 'teacher' WHERE email = 'tu-email@ejemplo.com';

-- Luego cierra e inicia sesión nuevamente
```

### Error 403 "No autorizado"
- Verifica que el token de Firebase se esté enviando
- Verifica el rol en la base de datos
- Verifica que el backend esté corriendo

### No aparecen estudiantes
```sql
-- Verifica que haya estudiantes
SELECT COUNT(*) FROM students WHERE role = 'student';
```

---

## 📚 Documentación Completa

Para una guía detallada paso a paso, consulta:
- **[Guía Completa](GUIA_MODULO_TEACHER.md)** - Implementación detallada
- **[Acceso como Docente](TEACHER_ACCESS.md)** - Configuración de usuarios

---

## ✅ Checklist Final

- [ ] Campo `role` existe en `students`
- [ ] Usuario tiene rol `teacher`
- [ ] Backend corriendo en `http://localhost:8000`
- [ ] Frontend corriendo en `http://localhost:3000`
- [ ] Puedes acceder a `/teacher`
- [ ] Lista de estudiantes se muestra
- [ ] Búsqueda funciona
- [ ] Vista detallada funciona

---

**¿Listo?** 🎉 Si completaste todos los pasos, el módulo está funcionando.

