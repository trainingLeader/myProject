# 🔍 Guía de Diagnóstico: Problemas con Base de Datos

## Problema: No se está guardando información en la base de datos

Esta guía te ayudará a identificar y resolver problemas relacionados con el guardado de datos.

---

## ✅ Verificaciones Rápidas

### 1. Verificar Conexión a la Base de Datos

**Ejecuta el script de diagnóstico:**

```bash
cd backend
python scripts/diagnostico_bd.py
```

Este script verificará:
- ✅ Configuración de DATABASE_URL
- ✅ Conexión a MySQL
- ✅ Existencia de tablas
- ✅ Estructura de tablas
- ✅ Registros existentes

### 2. Verificar Archivo .env

**Ubicación:** `backend/.env`

**Debe contener:**

```env
DATABASE_URL=mysql+pymysql://usuario:contraseña@localhost:3306/learning_assistant_db
SECRET_KEY=tu-secret-key
FIREBASE_CREDENTIALS_PATH=./firebase-credentials.json
FIREBASE_PROJECT_ID=tu-project-id
```

**Verificar:**

```bash
# Windows PowerShell
cd backend
Get-Content .env | Select-String "DATABASE_URL"

# Linux/Mac
cd backend
grep DATABASE_URL .env
```

### 3. Verificar que MySQL esté Corriendo

```bash
# Windows
# Abre "Servicios" y busca "MySQL"

# Linux
sudo systemctl status mysql

# Mac
brew services list | grep mysql
```

### 4. Verificar que la Base de Datos Exista

```sql
mysql -u root -p

-- Dentro de MySQL:
SHOW DATABASES;
USE learning_assistant_db;
SHOW TABLES;
```

---

## 🔧 Soluciones Comunes

### Problema 1: Error de Conexión

**Síntomas:**
- Error: `Can't connect to MySQL server`
- Error: `Access denied for user`

**Solución:**

1. **Verificar credenciales en .env:**
   ```env
   DATABASE_URL=mysql+pymysql://usuario:contraseña@localhost:3306/learning_assistant_db
   ```

2. **Probar conexión manualmente:**
   ```bash
   mysql -u usuario -p -h localhost learning_assistant_db
   ```

3. **Verificar permisos del usuario:**
   ```sql
   GRANT ALL PRIVILEGES ON learning_assistant_db.* TO 'usuario'@'localhost';
   FLUSH PRIVILEGES;
   ```

### Problema 2: Tablas No Existen

**Síntomas:**
- Error: `Table 'learning_assistant_db.students' doesn't exist`

**Solución:**

```bash
# Ejecutar el esquema
mysql -u root -p < database/schema.sql

# O desde Python
cd backend
python -c "from app.core.database import Base, engine; Base.metadata.create_all(bind=engine)"
```

### Problema 3: Errores de Transacción

**Síntomas:**
- Los datos no se guardan
- No hay errores visibles
- Los commits no funcionan

**Solución:**

Los endpoints ahora tienen manejo de errores mejorado. Verifica los logs:

```bash
# Inicia el backend con logs detallados
cd backend
uvicorn main:app --reload --log-level debug
```

Busca mensajes como:
- `Error al guardar estudiante: ...`
- `Error al guardar resultado: ...`

### Problema 4: Violaciones de Restricciones

**Síntomas:**
- Error: `Duplicate entry`
- Error: `Cannot add or update a child row`

**Solución:**

1. **Verificar datos duplicados:**
   ```sql
   SELECT email, COUNT(*) FROM students GROUP BY email HAVING COUNT(*) > 1;
   ```

2. **Verificar foreign keys:**
   ```sql
   -- Verificar que los IDs referenciados existan
   SELECT * FROM test_results WHERE student_id NOT IN (SELECT id FROM students);
   ```

### Problema 5: Autocommit Deshabilitado

**Síntomas:**
- Los datos aparecen temporalmente pero desaparecen
- Los commits no persisten

**Solución:**

Verifica la configuración en `backend/app/core/database.py`:

```python
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
```

**Esto está correcto.** El problema podría ser que no se está llamando `db.commit()`.

---

## 🧪 Pruebas de Guardado

### Test 1: Crear un Estudiante

```python
# Desde Python shell
cd backend
python

from app.core.database import SessionLocal
from app.models.student import Student

db = SessionLocal()
try:
    student = Student(
        firebase_uid="test_uid_123",
        email="test@example.com",
        full_name="Test User"
    )
    db.add(student)
    db.commit()
    print(f"✅ Estudiante creado con ID: {student.id}")
except Exception as e:
    db.rollback()
    print(f"❌ Error: {e}")
finally:
    db.close()
```

### Test 2: Verificar que se Guardó

```sql
SELECT * FROM students WHERE email = 'test@example.com';
```

### Test 3: Probar Endpoint de API

```bash
# Obtener token de autenticación primero
# Luego probar crear un estudiante vía login

curl -X POST "http://localhost:8000/api/v1/auth/verify" \
  -H "Content-Type: application/json" \
  -d '{"token": "TU_TOKEN_FIREBASE"}'
```

---

## 📊 Verificar Logs del Backend

### Habilitar Logs Detallados

**Opción 1: Variables de entorno**

```bash
export DEBUG=True
uvicorn main:app --reload
```

**Opción 2: Configuración en código**

El código ahora incluye logging automático. Los errores se registran en:
- Consola del servidor
- Logs de Python

### Buscar Errores Específicos

```bash
# Windows PowerShell
Get-Content logs.txt | Select-String "Error"

# Linux/Mac
grep -i error logs.txt
```

---

## 🔍 Checklist de Diagnóstico

- [ ] MySQL está corriendo
- [ ] Base de datos `learning_assistant_db` existe
- [ ] Tablas están creadas (`students`, `tests`, `test_results`, etc.)
- [ ] Archivo `.env` está configurado correctamente
- [ ] Credenciales de MySQL son correctas
- [ ] El usuario de MySQL tiene permisos
- [ ] No hay errores en los logs del backend
- [ ] Los endpoints retornan códigos 200 (no 500)
- [ ] Los commits se ejecutan sin errores
- [ ] Los datos aparecen en la base de datos después de commit

---

## 🛠️ Mejoras Implementadas

Se han agregado las siguientes mejoras para prevenir problemas:

1. **Manejo de Errores:**
   - Try-except en todos los endpoints que guardan datos
   - Rollback automático en caso de error
   - Logging de errores para debugging

2. **Validación:**
   - Verificación de datos antes de guardar
   - Manejo de excepciones específicas de base de datos

3. **Transacciones:**
   - Commits explícitos después de cada operación
   - Rollbacks en caso de error
   - Refresh de objetos después de commit

---

## 📝 Ejemplo de Uso Correcto

```python
try:
    # Crear objeto
    obj = Modelo(...)
    db.add(obj)
    
    # Guardar
    db.commit()
    db.refresh(obj)
    
    # Continuar con operaciones relacionadas
    # ...
    
except Exception as e:
    # En caso de error, hacer rollback
    db.rollback()
    logging.error(f"Error: {str(e)}")
    raise HTTPException(status_code=500, detail=str(e))
```

---

## 🆘 Si Nada Funciona

1. **Verifica los logs del backend:**
   ```bash
   cd backend
   uvicorn main:app --reload --log-level debug
   ```

2. **Ejecuta el script de diagnóstico:**
   ```bash
   python scripts/diagnostico_bd.py
   ```

3. **Prueba conexión directa:**
   ```python
   from app.core.database import engine
   with engine.connect() as conn:
       result = conn.execute(text("SELECT 1"))
       print(result.scalar())
   ```

4. **Revisa la configuración:**
   - Archivo `.env` existe y está correcto
   - MySQL está corriendo
   - Base de datos existe
   - Usuario tiene permisos

---

## 📚 Recursos Adicionales

- [Documentación de SQLAlchemy](https://docs.sqlalchemy.org/)
- [Documentación de FastAPI](https://fastapi.tiangolo.com/)
- [Guía de MySQL](https://dev.mysql.com/doc/)

---

**Última actualización:** Mejoras implementadas en manejo de errores y transacciones.

