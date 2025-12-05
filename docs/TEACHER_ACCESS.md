# 👨‍🏫 Guía: Acceso como Docente

## 📋 Opciones para Acceder como Docente

Hay varias formas de configurar un usuario como docente. Elige la que prefieras:

---

## 🔧 Opción 1: Modificar Usuario Existente (Recomendado)

### Paso 1: Identificar tu Usuario

1. Inicia sesión en la aplicación con tu cuenta de estudiante
2. Ve a tu perfil para ver tu email
3. O consulta directamente en la base de datos:

```sql
USE learning_assistant_db;
SELECT id, email, full_name, role FROM students WHERE email = 'tu-email@ejemplo.com';
```

### Paso 2: Actualizar el Rol

Ejecuta este comando SQL reemplazando el email:

```sql
USE learning_assistant_db;
UPDATE students 
SET role = 'teacher' 
WHERE email = 'tu-email@ejemplo.com';
```

### Paso 3: Verificar

```sql
SELECT id, email, full_name, role FROM students WHERE email = 'tu-email@ejemplo.com';
```

Deberías ver `role = 'teacher'`

---

## 🆕 Opción 2: Crear Usuario Docente desde Cero

### Paso 1: Crear Usuario en Firebase

1. Ve a [Firebase Console](https://console.firebase.google.com/)
2. Authentication → Users
3. Agrega un nuevo usuario con email y contraseña
4. Anota el **UID** del usuario creado

### Paso 2: Insertar en Base de Datos

Ejecuta este SQL reemplazando los valores:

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
    'FIREBASE_UID_AQUI',           -- Reemplaza con el UID de Firebase
    'docente@ejemplo.com',          -- Tu email
    'Nombre del Docente',            -- Tu nombre completo
    'teacher',                       -- Rol de docente
    TRUE,                            -- Activo
    TRUE                             -- Verificado
);
```

### Paso 3: Iniciar Sesión

1. Cierra sesión si estás logueado
2. Inicia sesión con el email y contraseña del usuario docente
3. Deberías ver el menú "Panel Docente" en la barra lateral

---

## 🚀 Opción 3: Script Automatizado

He creado un script SQL que facilita el proceso. Sigue estos pasos:

### Paso 1: Ejecutar el Script

```bash
# Windows PowerShell
mysql -u root -p learning_assistant_db < database/setup_teacher.sql

# Linux/Mac
mysql -u root -p learning_assistant_db < database/setup_teacher.sql
```

### Paso 2: Editar el Script

Abre `database/setup_teacher.sql` y modifica:
- El email del usuario
- El nombre completo
- El Firebase UID (si ya tienes uno)

### Paso 3: Ejecutar Nuevamente

```bash
mysql -u root -p learning_assistant_db < database/setup_teacher.sql
```

---

## ✅ Verificación

Después de configurar el rol, verifica que todo funcione:

1. **Cierra sesión** en la aplicación
2. **Inicia sesión** nuevamente con tu cuenta
3. Deberías ver en el menú lateral:
   - ✅ "Panel Docente" (nuevo)
   - ✅ Acceso a `/teacher`

4. **Accede al panel docente:**
   - Haz clic en "Panel Docente" en el menú
   - O ve directamente a: `http://localhost:3000/teacher`

---

## 🔍 Solución de Problemas

### No veo "Panel Docente" en el menú

**Causa:** El rol no se actualizó correctamente o necesitas recargar.

**Solución:**
1. Cierra sesión completamente
2. Inicia sesión nuevamente
3. Verifica el rol en la base de datos:
   ```sql
   SELECT role FROM students WHERE email = 'tu-email@ejemplo.com';
   ```

### Error 403: "No autorizado"

**Causa:** Tu rol no es "teacher" o "admin".

**Solución:**
1. Verifica tu rol en la base de datos
2. Actualiza el rol si es necesario:
   ```sql
   UPDATE students SET role = 'teacher' WHERE email = 'tu-email@ejemplo.com';
   ```
3. Cierra e inicia sesión nuevamente

### No puedo acceder a `/teacher`

**Causa:** El frontend no detecta tu rol correctamente.

**Solución:**
1. Verifica que el backend esté corriendo
2. Verifica que Firebase Auth esté configurado
3. Revisa la consola del navegador para errores
4. Asegúrate de que el token de Firebase se esté enviando correctamente

---

## 📝 Notas Importantes

- **Seguridad:** Solo usuarios con `role = 'teacher'` o `role = 'admin'` pueden acceder al panel docente
- **Firebase:** El usuario debe existir en Firebase Authentication
- **Base de Datos:** El `firebase_uid` debe coincidir con el UID de Firebase
- **Sesión:** Siempre cierra e inicia sesión después de cambiar el rol

---

## 🎯 Roles Disponibles

- `student` - Estudiante (por defecto)
- `teacher` - Docente (acceso al panel docente)
- `admin` - Administrador (acceso completo)

---

## 💡 Consejo Rápido

La forma más rápida es usar la **Opción 1**:

```sql
UPDATE students SET role = 'teacher' WHERE email = 'tu-email@ejemplo.com';
```

Luego cierra e inicia sesión nuevamente. ¡Listo! 🎉

