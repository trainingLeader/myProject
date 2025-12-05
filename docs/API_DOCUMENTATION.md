# 📚 Documentación de APIs - Learning Assistant

Documentación completa de todas las APIs disponibles en el proyecto Learning Assistant.

**Base URL:** `http://localhost:8000/api/v1`

**Autenticación:** Todas las rutas protegidas requieren un token Bearer en el header `Authorization`:
```
Authorization: Bearer <firebase_token>
```

---

## 📋 Tabla de Contenidos

1. [Autenticación](#autenticación)
2. [Estudiantes](#estudiantes)
3. [Tests](#tests)
4. [Estilos de Aprendizaje](#estilos-de-aprendizaje)
5. [Recomendaciones](#recomendaciones)
6. [Reportes](#reportes)
7. [Administración (Docentes)](#administración-docentes)
8. [Endpoints Generales](#endpoints-generales)

---

## 🔐 Autenticación

### POST `/auth/verify`

Verifica un token de Firebase y retorna información del usuario.

**Autenticación:** No requerida

**Request Body:**
```json
{
  "token": "string"
}
```

**Response 200:**
```json
{
  "authenticated": true,
  "user": {
    "id": 1,
    "email": "usuario@ejemplo.com",
    "full_name": "Nombre Usuario",
    "role": "student"
  }
}
```

**Response 401:**
```json
{
  "detail": "Token inválido"
}
```

---

### POST `/auth/register`

Registra un nuevo usuario (estudiante o docente) en el sistema.

**Autenticación:** No requerida

**Request Body:**
```json
{
  "firebase_uid": "string",
  "email": "usuario@ejemplo.com",
  "full_name": "Nombre Completo",
  "role": "student" // "student" o "teacher"
}
```

**Response 200:**
```json
{
  "id": 1,
  "email": "usuario@ejemplo.com",
  "full_name": "Nombre Completo",
  "role": "student",
  "message": "Usuario registrado exitosamente"
}
```

**Errores:**
- `400`: Rol inválido o usuario ya existe
- `500`: Error al registrar usuario

---

## 👤 Estudiantes

### GET `/students/me`

Obtiene el perfil del usuario autenticado.

**Autenticación:** Requerida

**Response 200:**
```json
{
  "id": 1,
  "email": "usuario@ejemplo.com",
  "full_name": "Nombre Completo",
  "role": "student",
  "bio": "Biografía del usuario",
  "avatar_url": "https://ejemplo.com/avatar.jpg",
  "is_active": true,
  "is_verified": false,
  "created_at": "2024-01-01T00:00:00"
}
```

**Errores:**
- `401`: No autenticado
- `500`: Error del servidor

---

### PUT `/students/me`

Actualiza el perfil del usuario autenticado.

**Autenticación:** Requerida

**Request Body:**
```json
{
  "full_name": "Nuevo Nombre",
  "bio": "Nueva biografía",
  "avatar_url": "https://ejemplo.com/nuevo-avatar.jpg"
}
```

**Response 200:**
```json
{
  "id": 1,
  "email": "usuario@ejemplo.com",
  "full_name": "Nuevo Nombre",
  "role": "student",
  "bio": "Nueva biografía",
  "avatar_url": "https://ejemplo.com/nuevo-avatar.jpg",
  "is_active": true,
  "is_verified": false,
  "created_at": "2024-01-01T00:00:00"
}
```

**Errores:**
- `401`: No autenticado
- `500`: Error al actualizar perfil

---

### GET `/students/{student_id}`

Obtiene el perfil de un estudiante específico (solo para docentes/admins).

**Autenticación:** Requerida (teacher/admin)

**Parámetros:**
- `student_id` (path): ID del estudiante

**Response 200:**
```json
{
  "id": 1,
  "email": "estudiante@ejemplo.com",
  "full_name": "Nombre Estudiante",
  "role": "student",
  "bio": null,
  "avatar_url": null,
  "is_active": true,
  "is_verified": false,
  "created_at": "2024-01-01T00:00:00"
}
```

**Errores:**
- `401`: No autenticado
- `403`: No autorizado (solo teachers/admins)
- `404`: Estudiante no encontrado

---

## 📝 Tests

### GET `/tests/`

Obtiene la lista de tests disponibles.

**Autenticación:** No requerida

**Query Parameters:**
- `test_type` (optional): Filtrar por tipo de test
- `category` (optional): Filtrar por categoría

**Response 200:**
```json
[
  {
    "id": 1,
    "title": "Test de Estilo de Aprendizaje",
    "description": "Identifica tu estilo de aprendizaje",
    "test_type": "learning_style",
    "category": "diagnostico",
    "duration_minutes": 30,
    "total_questions": 20
  }
]
```

---

### GET `/tests/{test_id}`

Obtiene información de un test específico.

**Autenticación:** No requerida

**Parámetros:**
- `test_id` (path): ID del test

**Response 200:**
```json
{
  "id": 1,
  "title": "Test de Estilo de Aprendizaje",
  "description": "Identifica tu estilo de aprendizaje",
  "test_type": "learning_style",
  "category": "diagnostico",
  "duration_minutes": 30,
  "total_questions": 20
}
```

**Errores:**
- `404`: Test no encontrado

---

### GET `/tests/{test_id}/questions`

Obtiene las preguntas de un test.

**Autenticación:** No requerida

**Parámetros:**
- `test_id` (path): ID del test

**Response 200:**
```json
[
  {
    "id": 1,
    "question_text": "¿Cómo prefieres aprender?",
    "question_type": "multiple_choice",
    "options": {
      "A": "Leyendo",
      "B": "Escuchando",
      "C": "Haciendo",
      "D": "Viendo"
    },
    "points": 1.0,
    "order": 1
  }
]
```

**Errores:**
- `404`: Test no encontrado

---

### POST `/tests/submit`

Envía las respuestas de un test y obtiene los resultados.

**Autenticación:** Requerida

**Request Body:**
```json
{
  "test_id": 1,
  "answers": {
    "1": "A",
    "2": "B",
    "3": "C"
  },
  "time_taken_minutes": 25
}
```

**Response 200:**
```json
{
  "id": 1,
  "test_id": 1,
  "score": 85.5,
  "total_questions": 20,
  "correct_answers": 17,
  "status": "completed",
  "completed_at": "2024-01-01T12:00:00"
}
```

**Notas:**
- Si el test es de tipo `learning_style`, se analizará automáticamente y se generará un estilo de aprendizaje
- Si el test es de tipo `cognitive`, se detectarán dificultades cognitivas
- Se generarán recomendaciones automáticamente después del análisis

**Errores:**
- `401`: No autenticado
- `404`: Test no encontrado
- `500`: Error al guardar resultado

---

### GET `/tests/results/{result_id}`

Obtiene un resultado de test específico.

**Autenticación:** Requerida

**Parámetros:**
- `result_id` (path): ID del resultado

**Response 200:**
```json
{
  "id": 1,
  "test_id": 1,
  "score": 85.5,
  "total_questions": 20,
  "correct_answers": 17,
  "status": "completed",
  "completed_at": "2024-01-01T12:00:00"
}
```

**Errores:**
- `401`: No autenticado
- `403`: No autorizado (solo el dueño o teachers/admins)
- `404`: Resultado no encontrado

---

### GET `/tests/results/student/me`

Obtiene todos los resultados de tests del usuario autenticado.

**Autenticación:** Requerida

**Response 200:**
```json
[
  {
    "id": 1,
    "test_id": 1,
    "score": 85.5,
    "total_questions": 20,
    "correct_answers": 17,
    "status": "completed",
    "completed_at": "2024-01-01T12:00:00"
  }
]
```

**Errores:**
- `401`: No autenticado

---

## 🧠 Estilos de Aprendizaje

### GET `/learning-styles/me`

Obtiene el estilo de aprendizaje del usuario autenticado.

**Autenticación:** Requerida

**Response 200:**
```json
{
  "id": 1,
  "style_type": "visual",
  "style_category": "VARK",
  "visual_score": 0.85,
  "auditory_score": 0.45,
  "kinesthetic_score": 0.30,
  "reading_score": 0.60,
  "confidence": 0.92,
  "description": "Estilo de aprendizaje visual predominante",
  "created_at": "2024-01-01T12:00:00"
}
```

**Errores:**
- `401`: No autenticado
- `404`: No se ha identificado un estilo de aprendizaje

---

### GET `/learning-styles/student/{student_id}`

Obtiene el estilo de aprendizaje de un estudiante específico (solo para docentes/admins).

**Autenticación:** Requerida (teacher/admin)

**Parámetros:**
- `student_id` (path): ID del estudiante

**Response 200:**
```json
{
  "id": 1,
  "style_type": "visual",
  "style_category": "VARK",
  "visual_score": 0.85,
  "auditory_score": 0.45,
  "kinesthetic_score": 0.30,
  "reading_score": 0.60,
  "confidence": 0.92,
  "description": "Estilo de aprendizaje visual predominante",
  "created_at": "2024-01-01T12:00:00"
}
```

**Errores:**
- `401`: No autenticado
- `403`: No autorizado (solo teachers/admins)
- `404`: Estilo de aprendizaje no encontrado

---

## 💡 Recomendaciones

### GET `/recommendations/me`

Obtiene las recomendaciones del usuario autenticado.

**Autenticación:** Requerida

**Query Parameters:**
- `category` (optional): Filtrar por categoría
- `is_applied` (optional): Filtrar por estado (true/false)

**Response 200:**
```json
[
  {
    "id": 1,
    "title": "Usa diagramas visuales",
    "description": "Intenta usar diagramas y gráficos para entender mejor los conceptos",
    "category": "study_methods",
    "priority": 8,
    "estimated_impact": 0.85,
    "resources": {
      "links": ["https://ejemplo.com/diagramas"]
    },
    "is_applied": false,
    "effectiveness_score": null,
    "created_at": "2024-01-01T12:00:00"
  }
]
```

**Errores:**
- `401`: No autenticado

---

### PUT `/recommendations/{recommendation_id}/apply`

Marca una recomendación como aplicada.

**Autenticación:** Requerida

**Parámetros:**
- `recommendation_id` (path): ID de la recomendación

**Request Body:**
```json
{
  "effectiveness_score": 0.8 // Opcional: puntuación de efectividad (0-1)
}
```

**Response 200:**
```json
{
  "id": 1,
  "title": "Usa diagramas visuales",
  "description": "Intenta usar diagramas y gráficos para entender mejor los conceptos",
  "category": "study_methods",
  "priority": 8,
  "estimated_impact": 0.85,
  "resources": {
    "links": ["https://ejemplo.com/diagramas"]
  },
  "is_applied": true,
  "effectiveness_score": 0.8,
  "created_at": "2024-01-01T12:00:00"
}
```

**Errores:**
- `401`: No autenticado
- `404`: Recomendación no encontrada
- `500`: Error al aplicar recomendación

---

## 📊 Reportes

### GET `/reports/student/me`

Obtiene un reporte completo del usuario autenticado.

**Autenticación:** Requerida

**Response 200:**
```json
{
  "student_id": 1,
  "student_name": "Nombre Usuario",
  "learning_style": {
    "style_type": "visual",
    "style_category": "VARK",
    "visual_score": 0.85,
    "auditory_score": 0.45,
    "kinesthetic_score": 0.30,
    "reading_score": 0.60,
    "confidence": 0.92
  },
  "overall_progress": {
    "overall_score": 75.5,
    "improvement_rate": 0.15,
    "tests_completed": 5,
    "study_hours": 20.5
  },
  "test_summary": {
    "total_tests": 5,
    "completed_tests": 5,
    "average_score": 75.5,
    "best_score": 90.0
  },
  "cognitive_difficulties": [
    {
      "difficulty_type": "concept_misunderstanding",
      "severity": "medium",
      "severity_score": 0.6,
      "description": "Dificultad para entender conceptos abstractos"
    }
  ],
  "recommendations_summary": {
    "total": 10,
    "applied": 3,
    "pending": 7
  },
  "generated_at": "2024-01-01T12:00:00"
}
```

**Errores:**
- `401`: No autenticado

---

### GET `/reports/student/{student_id}`

Obtiene un reporte completo de un estudiante específico (solo para docentes/admins).

**Autenticación:** Requerida (teacher/admin)

**Parámetros:**
- `student_id` (path): ID del estudiante

**Response 200:**
```json
{
  "student_id": 1,
  "student_name": "Nombre Estudiante",
  // ... mismo formato que /reports/student/me
}
```

**Errores:**
- `401`: No autenticado
- `403`: No autorizado (solo teachers/admins)
- `404`: Estudiante no encontrado

---

## 👨‍🏫 Administración (Docentes)

Todas las rutas de administración requieren rol `teacher` o `admin`.

### GET `/admin/students`

Obtiene la lista de todos los estudiantes.

**Autenticación:** Requerida (teacher/admin)

**Query Parameters:**
- `skip` (optional): Número de registros a saltar (default: 0)
- `limit` (optional): Número máximo de registros (default: 100, max: 100)

**Response 200:**
```json
[
  {
    "id": 1,
    "full_name": "Nombre Estudiante",
    "email": "estudiante@ejemplo.com",
    "role": "student",
    "created_at": "2024-01-01T00:00:00"
  }
]
```

**Errores:**
- `401`: No autenticado
- `403`: No autorizado (solo teachers/admins)

---

### GET `/admin/test-results`

Obtiene todos los resultados de tests.

**Autenticación:** Requerida (teacher/admin)

**Query Parameters:**
- `test_id` (optional): Filtrar por ID de test
- `student_id` (optional): Filtrar por ID de estudiante
- `skip` (optional): Número de registros a saltar (default: 0)
- `limit` (optional): Número máximo de registros (default: 100, max: 100)

**Response 200:**
```json
[
  {
    "student_id": 1,
    "student_name": "Nombre Estudiante",
    "student_email": "estudiante@ejemplo.com",
    "test_id": 1,
    "test_title": "Test de Estilo de Aprendizaje",
    "score": 85.5,
    "completed_at": "2024-01-01T12:00:00",
    "learning_style": {
      "style_type": "visual",
      "visual_score": 0.85,
      "auditory_score": 0.45,
      "kinesthetic_score": 0.30,
      "reading_score": 0.60,
      "confidence": 0.92
    }
  }
]
```

**Errores:**
- `401`: No autenticado
- `403`: No autorizado (solo teachers/admins)

---

### GET `/admin/learning-styles`

Obtiene todos los estilos de aprendizaje identificados.

**Autenticación:** Requerida (teacher/admin)

**Query Parameters:**
- `skip` (optional): Número de registros a saltar (default: 0)
- `limit` (optional): Número máximo de registros (default: 100, max: 100)

**Response 200:**
```json
[
  {
    "student_id": 1,
    "student_name": "Nombre Estudiante",
    "student_email": "estudiante@ejemplo.com",
    "style_type": "visual",
    "style_name": "Visual",
    "visual_score": 0.85,
    "auditory_score": 0.45,
    "kinesthetic_score": 0.30,
    "reading_score": 0.60,
    "confidence": 0.92,
    "created_at": "2024-01-01T12:00:00"
  }
]
```

**Errores:**
- `401`: No autenticado
- `403`: No autorizado (solo teachers/admins)

---

### GET `/admin/statistics`

Obtiene estadísticas generales del sistema.

**Autenticación:** Requerida (teacher/admin)

**Response 200:**
```json
{
  "total_students": 150,
  "total_tests_completed": 500,
  "total_learning_styles_identified": 120,
  "average_test_score": 75.5,
  "learning_style_distribution": {
    "visual": 45,
    "auditory": 30,
    "kinesthetic": 25,
    "reading": 20
  }
}
```

**Errores:**
- `401`: No autenticado
- `403`: No autorizado (solo teachers/admins)

---

## 🌐 Endpoints Generales

### GET `/`

Endpoint raíz de la API.

**Autenticación:** No requerida

**Response 200:**
```json
{
  "message": "Bienvenido al Asistente de IA para Estudiantes",
  "version": "1.0.0",
  "docs": "/docs"
}
```

---

### GET `/health`

Verifica el estado de salud de la API.

**Autenticación:** No requerida

**Response 200:**
```json
{
  "status": "healthy"
}
```

---

## 🔒 Códigos de Estado HTTP

| Código | Descripción |
|--------|-------------|
| 200 | Éxito |
| 400 | Solicitud incorrecta |
| 401 | No autenticado |
| 403 | No autorizado |
| 404 | Recurso no encontrado |
| 500 | Error del servidor |

---

## 📝 Notas Importantes

### Autenticación

- Todas las rutas protegidas requieren un token de Firebase válido
- El token debe enviarse en el header `Authorization` con el formato: `Bearer <token>`
- Los tokens de Firebase expiran después de 1 hora
- El sistema crea automáticamente un usuario en la base de datos si no existe al hacer login

### Roles

- **student**: Puede acceder a sus propios datos y realizar tests
- **teacher**: Puede acceder a datos de todos los estudiantes y estadísticas
- **admin**: Mismo acceso que teacher (puede extenderse en el futuro)

### Paginación

Las rutas que soportan paginación usan los parámetros:
- `skip`: Número de registros a saltar
- `limit`: Número máximo de registros a retornar (máximo 100)

### Fechas

Todas las fechas se retornan en formato ISO 8601: `YYYY-MM-DDTHH:mm:ss`

---

## 🔗 Documentación Interactiva

La API incluye documentación interactiva generada automáticamente:

- **Swagger UI**: `http://localhost:8000/docs`
- **ReDoc**: `http://localhost:8000/redoc`

---

## 📚 Ejemplos de Uso

### Ejemplo: Obtener perfil del usuario

```bash
curl -X GET "http://localhost:8000/api/v1/students/me" \
  -H "Authorization: Bearer <firebase_token>" \
  -H "Content-Type: application/json"
```

### Ejemplo: Enviar respuestas de un test

```bash
curl -X POST "http://localhost:8000/api/v1/tests/submit" \
  -H "Authorization: Bearer <firebase_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "test_id": 1,
    "answers": {
      "1": "A",
      "2": "B",
      "3": "C"
    },
    "time_taken_minutes": 25
  }'
```

### Ejemplo: Obtener estadísticas (docente)

```bash
curl -X GET "http://localhost:8000/api/v1/admin/statistics" \
  -H "Authorization: Bearer <firebase_token>" \
  -H "Content-Type: application/json"
```

---

**Última actualización:** 2024-01-01

