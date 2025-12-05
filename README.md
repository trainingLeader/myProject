# Asistente de IA para Estudiantes de Desarrollo de Software

Sistema inteligente que ayuda a estudiantes a identificar su estilo de aprendizaje, recibir recomendaciones personalizadas y mejorar su proceso de aprendizaje en programación.

## Características

- 🎯 Identificación de estilos de aprendizaje
- 📊 Análisis de resultados y detección de dificultades cognitivas
- 📝 Generación de tests personalizados
- 📈 Informes y visualizaciones de progreso
- 🎓 Recomendaciones de métodos de estudio personalizados
- 👥 Panel para estudiantes y docentes

## Arquitectura

- **Frontend**: React + TypeScript + Chart.js
- **Backend**: FastAPI (Python)
- **Base de Datos**: MySQL
- **Autenticación**: Firebase Auth
- **IA**: HuggingFace Inference API (modelos open-source)

## Estructura del Proyecto

```
myProject/
├── backend/          # API FastAPI
├── frontend/         # Aplicación React
├── database/         # Scripts de base de datos
└── docs/            # Documentación
```

## Instalación

### Backend

```bash
cd backend
python -m venv venv

# Windows PowerShell:
venv\Scripts\Activate.ps1

# Windows CMD:
venv\Scripts\activate.bat

# Linux/Mac:
source venv/bin/activate

pip install -r requirements.txt
```

### Frontend

```bash
cd frontend
npm install
```

## Configuración

1. **Variables de entorno:**
   - Backend: Configurar `backend/.env` (ver `backend/env.example.txt`)
   - Frontend: Configurar `frontend/.env` (ver `frontend/env.example.txt`)

2. **Base de datos MySQL:**
   ```bash
   mysql -u root -p < database/schema.sql
   mysql -u root -p learning_assistant_db < database/seed_learning_style_test.sql
   ```

3. **Firebase Auth:**
   - 📖 Ver guía completa: [docs/FIREBASE_SETUP.md](docs/FIREBASE_SETUP.md)
   - Resumen: Crear proyecto → Habilitar Email/Password → Obtener credenciales

4. **HuggingFace API (Opcional):**
   - Obtener token desde: https://huggingface.co/settings/tokens
   - Agregar a `backend/.env` como `HUGGINGFACE_API_TOKEN`

5. **Configurar Usuario Docente:**
   - 📖 **Guía Completa:** [docs/GUIA_MODULO_TEACHER.md](docs/GUIA_MODULO_TEACHER.md) - Implementación paso a paso
   - ⚡ **Resumen Rápido:** [docs/RESUMEN_RAPIDO_TEACHER.md](docs/RESUMEN_RAPIDO_TEACHER.md) - 5 pasos rápidos
   - 📚 **Acceso Docente:** [docs/TEACHER_ACCESS.md](docs/TEACHER_ACCESS.md) - Configuración de usuarios
   - 🔍 **Verificación:** `python scripts/verificar_teacher_module.py` - Script de verificación
   - Rápido: `UPDATE students SET role = 'teacher' WHERE email = 'tu-email@ejemplo.com';`

## Uso

### Backend

```bash
cd backend
uvicorn main:app --reload
```

### Frontend

```bash
cd frontend
npm start
```

## Licencia

MIT

