-- Script para configurar un usuario como docente
-- Modifica los valores según tus necesidades

USE learning_assistant_db;

-- Opción 1: Actualizar usuario existente
-- Reemplaza 'tu-email@ejemplo.com' con tu email real
UPDATE students 
SET role = 'teacher' 
WHERE email = 'tu-email@ejemplo.com';

-- Opción 2: Crear nuevo usuario docente
-- Descomenta y completa los valores si prefieres crear un nuevo usuario
/*
INSERT INTO students (
    firebase_uid, 
    email, 
    full_name, 
    role, 
    is_active, 
    is_verified,
    created_at
) VALUES (
    'REEMPLAZA_CON_FIREBASE_UID',  -- Obtén el UID de Firebase Console
    'docente@ejemplo.com',          -- Email del docente
    'Nombre Docente',                -- Nombre completo
    'teacher',                       -- Rol: teacher
    TRUE,                            -- Activo
    TRUE,                            -- Verificado
    NOW()                            -- Fecha de creación
);
*/

-- Verificar que se actualizó correctamente
SELECT 
    id,
    email,
    full_name,
    role,
    is_active,
    is_verified
FROM students 
WHERE role = 'teacher';

-- Mostrar todos los usuarios para referencia
SELECT 
    id,
    email,
    full_name,
    role
FROM students
ORDER BY created_at DESC;

