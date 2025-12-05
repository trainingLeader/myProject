# 🤖 Documentación de APIs de IA - Learning Assistant

Documentación completa de las APIs de Inteligencia Artificial utilizadas en el proyecto Learning Assistant.

---

## 📋 Tabla de Contenidos

1. [Resumen General](#resumen-general)
2. [HuggingFace Inference API](#huggingface-inference-api)
3. [Servicios de IA Implementados](#servicios-de-ia-implementados)
4. [Configuración](#configuración)
5. [Uso en el Proyecto](#uso-en-el-proyecto)
6. [Modelos Utilizados](#modelos-utilizados)
7. [Estrategias de Fallback](#estrategias-de-fallback)
8. [Ejemplos de Uso](#ejemplos-de-uso)

---

## 🎯 Resumen General

El proyecto Learning Assistant utiliza **HuggingFace Inference API** para proporcionar capacidades de análisis de IA. Actualmente, el sistema implementa análisis basado en reglas como método principal, con soporte para integración futura con modelos de HuggingFace.

### APIs de IA Utilizadas

| Proveedor | Servicio | Estado | Propósito |
|-----------|----------|--------|-----------|
| **HuggingFace** | Inference API | ⚠️ Configurado (Fallback activo) | Análisis de estilos de aprendizaje y detección de dificultades cognitivas |

---

## 🔗 HuggingFace Inference API

### Información General

**URL Base:** `https://api-inference.huggingface.co/models`

**Documentación Oficial:** [https://huggingface.co/docs/api-inference](https://huggingface.co/docs/api-inference)

**Tipo de Autenticación:** Bearer Token

### Configuración

Las credenciales de HuggingFace se configuran mediante variables de entorno:

```env
HUGGINGFACE_API_TOKEN=your-huggingface-token
HUGGINGFACE_API_URL=https://api-inference.huggingface.co/models
```

**Obtener Token:**
1. Crear cuenta en [HuggingFace](https://huggingface.co/)
2. Ir a [Settings > Access Tokens](https://huggingface.co/settings/tokens)
3. Crear un nuevo token con permisos de lectura
4. Copiar el token y agregarlo al archivo `.env`

### Endpoints Disponibles

#### POST `/models/{model_id}`

Endpoint para inferencia de modelos específicos.

**Headers:**
```
Authorization: Bearer <HUGGINGFACE_API_TOKEN>
Content-Type: application/json
```

**Request Body:**
```json
{
  "inputs": "texto a analizar"
}
```

**Response:**
```json
[
  {
    "label": "LABEL",
    "score": 0.95
  }
]
```

---

## 🛠️ Servicios de IA Implementados

El proyecto implementa tres servicios principales de IA a través de la clase `AIService`:

### 1. Análisis de Estilo de Aprendizaje

**Método:** `analyze_learning_style()`

**Propósito:** Analiza las respuestas de un test para identificar el estilo de aprendizaje del estudiante (VARK: Visual, Auditivo, Kinestésico, Lectura/Escritura).

**Parámetros:**
- `test_answers` (Dict[str, Any]): Diccionario con las respuestas del test
- `student_responses` (List[Dict[str, Any]]): Lista de patrones de respuestas del estudiante

**Retorna:**
```python
{
    "style_type": "visual",  # visual, auditory, kinesthetic, reading
    "style_category": "VARK",
    "visual_score": 0.85,
    "auditory_score": 0.45,
    "kinesthetic_score": 0.30,
    "reading_score": 0.60,
    "confidence": 0.92,
    "description": "Estilo de aprendizaje predominante: visual"
}
```

**Modelo Planeado:** `distilbert-base-uncased` (clasificación de texto)

**Estado Actual:** ⚠️ Usa análisis basado en reglas (mock)

---

### 2. Detección de Dificultades Cognitivas

**Método:** `detect_cognitive_difficulties()`

**Propósito:** Detecta dificultades cognitivas basándose en patrones de errores en los tests.

**Parámetros:**
- `test_results` (Dict[str, Any]): Datos del resultado del test
- `error_patterns` (List[Dict[str, Any]]): Patrones de errores detectados

**Retorna:**
```python
[
    {
        "difficulty_type": "abstraction",  # abstraction, logic, memory, attention
        "severity": "medium",  # medium, high
        "severity_score": 0.6,
        "description": "Dificultad detectada en: abstraction",
        "detected_patterns": [...]
    }
]
```

**Tipos de Dificultades Detectadas:**
- `abstraction`: Dificultad con conceptos abstractos
- `logic`: Problemas de razonamiento lógico
- `memory`: Dificultades de memoria
- `attention`: Problemas de atención y enfoque

**Estado Actual:** ✅ Implementado con análisis basado en reglas

---

### 3. Generación de Recomendaciones Personalizadas

**Método:** `generate_recommendations()`

**Propósito:** Genera recomendaciones personalizadas de estudio basadas en el estilo de aprendizaje y dificultades detectadas.

**Parámetros:**
- `learning_style` (Dict[str, Any]): Estilo de aprendizaje del estudiante
- `cognitive_difficulties` (List[Dict[str, Any]]): Dificultades cognitivas detectadas
- `student_profile` (Dict[str, Any]): Información del perfil del estudiante

**Retorna:**
```python
[
    {
        "title": "Usa diagramas y visualizaciones",
        "description": "Crea diagramas de flujo, mapas mentales...",
        "category": "study_method",  # study_method, technique
        "priority": 8,  # 1-10
        "estimated_impact": 0.85,
        "resources": [
            {
                "type": "tool",
                "name": "Draw.io",
                "url": "https://app.diagrams.net/"
            }
        ]
    }
]
```

**Categorías de Recomendaciones:**
- `study_method`: Métodos de estudio
- `technique`: Técnicas específicas de aprendizaje

**Estado Actual:** ✅ Implementado con reglas basadas en estilo y dificultades

---

## ⚙️ Configuración

### Variables de Entorno

Agregar al archivo `backend/.env`:

```env
# HuggingFace API Configuration
HUGGINGFACE_API_TOKEN=tu_token_aqui
HUGGINGFACE_API_URL=https://api-inference.huggingface.co/models
```

### Estructura del Servicio

El servicio de IA está implementado en `backend/app/services/ai_service.py`:

```python
from app.services.ai_service import ai_service

# Uso del servicio
analysis = await ai_service.analyze_learning_style(test_answers, [])
difficulties = await ai_service.detect_cognitive_difficulties(test_results, error_patterns)
recommendations = await ai_service.generate_recommendations(learning_style, difficulties, profile)
```

---

## 📍 Uso en el Proyecto

### Integración en Tests

El servicio de IA se integra automáticamente cuando un estudiante completa un test:

**Ubicación:** `backend/app/api/v1/tests.py`

**Flujo:**
1. Estudiante completa un test → `POST /tests/submit`
2. Se calcula el puntaje del test
3. Si el test es de tipo `learning_style`:
   - Se llama a `ai_service.analyze_learning_style()`
   - Se crea un registro de `LearningStyle`
   - Se generan recomendaciones automáticamente
4. Si el test es de tipo `cognitive`:
   - Se llama a `ai_service.detect_cognitive_difficulties()`
   - Se crean registros de `CognitiveDifficulty`

**Código de Ejemplo:**
```python
# En tests.py, después de guardar el resultado
if test.test_type == "learning_style":
    await analyze_learning_style_results(test_result, submission.answers, db)
elif test.test_type == "cognitive":
    await analyze_cognitive_results(test_result, submission.answers, db)
```

---

## 🤖 Modelos Utilizados

### Modelo Actual (Mock)

**Modelo:** Análisis basado en reglas (no requiere API externa)

**Funcionamiento:**
- Analiza palabras clave en las respuestas
- Calcula puntajes para cada estilo VARK
- Determina el estilo predominante

### Modelo Planeado

**Modelo:** `distilbert-base-uncased`

**Tipo:** Clasificación de texto

**Uso Propuesto:** Clasificar respuestas de tests para identificar estilos de aprendizaje

**URL del Modelo:** `https://api-inference.huggingface.co/models/distilbert-base-uncased`

**Nota:** Actualmente no se está utilizando, pero la infraestructura está preparada para su integración.

---

## 🔄 Estrategias de Fallback

El sistema implementa múltiples capas de fallback para garantizar disponibilidad:

### Nivel 1: HuggingFace API
```python
try:
    # Intentar usar HuggingFace API
    return await self._call_huggingface_api(model_name, data)
except Exception as e:
    # Fallback a análisis basado en reglas
    return self._rule_based_analysis(data)
```

### Nivel 2: Análisis Basado en Reglas
- Análisis de palabras clave
- Cálculo de puntajes VARK
- Detección de patrones de errores

### Nivel 3: Valores por Defecto
- Si todo falla, retorna valores predeterminados seguros

**Ventajas:**
- ✅ Sistema siempre disponible
- ✅ No depende de servicios externos
- ✅ Respuestas rápidas
- ✅ Sin costos de API

**Desventajas:**
- ⚠️ Menor precisión que modelos entrenados
- ⚠️ Limitado a reglas predefinidas

---

## 💡 Ejemplos de Uso

### Ejemplo 1: Análisis de Estilo de Aprendizaje

```python
from app.services.ai_service import ai_service

# Respuestas del test
test_answers = {
    "1": "visual",
    "2": "visual",
    "3": "auditory",
    "4": "kinesthetic"
}

# Analizar estilo
learning_style = await ai_service.analyze_learning_style(
    test_answers=test_answers,
    student_responses=[]
)

print(f"Estilo predominante: {learning_style['style_type']}")
print(f"Confianza: {learning_style['confidence']}")
```

**Salida Esperada:**
```
Estilo predominante: visual
Confianza: 0.5
```

---

### Ejemplo 2: Detección de Dificultades Cognitivas

```python
from app.services.ai_service import ai_service

# Patrones de errores
error_patterns = [
    {
        "type": "concept_misunderstanding",
        "frequency": 5,
        "severity": "high"
    },
    {
        "type": "syntax_error",
        "frequency": 2,
        "severity": "medium"
    }
]

# Detectar dificultades
difficulties = await ai_service.detect_cognitive_difficulties(
    test_results={"score": 60},
    error_patterns=error_patterns
)

for difficulty in difficulties:
    print(f"Tipo: {difficulty['difficulty_type']}")
    print(f"Severidad: {difficulty['severity']}")
```

**Salida Esperada:**
```
Tipo: abstraction
Severidad: medium
```

---

### Ejemplo 3: Generación de Recomendaciones

```python
from app.services.ai_service import ai_service

# Estilo de aprendizaje
learning_style = {
    "style_type": "visual",
    "visual_score": 0.85
}

# Dificultades detectadas
difficulties = [
    {
        "difficulty_type": "abstraction",
        "severity": "high"
    }
]

# Generar recomendaciones
recommendations = await ai_service.generate_recommendations(
    learning_style=learning_style,
    cognitive_difficulties=difficulties,
    student_profile={"id": 1}
)

for rec in recommendations:
    print(f"Título: {rec['title']}")
    print(f"Prioridad: {rec['priority']}")
    print(f"Categoría: {rec['category']}")
```

**Salida Esperada:**
```
Título: Usa diagramas y visualizaciones
Prioridad: 8
Categoría: study_method

Título: Trabaja con ejemplos concretos
Prioridad: 9
Categoría: technique
```

---

## 🔐 Seguridad y Límites

### Límites de HuggingFace API

- **Rate Limiting:** Varía según el plan (gratuito tiene límites)
- **Timeout:** 30 segundos por defecto
- **Tamaño Máximo:** Depende del modelo

### Mejores Prácticas

1. **Manejo de Errores:** Siempre implementar fallback
2. **Caché:** Cachear resultados cuando sea posible
3. **Validación:** Validar datos antes de enviar a la API
4. **Logging:** Registrar llamadas a la API para debugging

---

## 🚀 Mejoras Futuras

### Integración Completa con HuggingFace

1. **Implementar llamadas reales a la API:**
   ```python
   async def _call_huggingface_api(self, model_name, data):
       async with httpx.AsyncClient() as client:
           response = await client.post(
               f"{self.api_url}/{model_name}",
               headers=self.headers,
               json={"inputs": data},
               timeout=30.0
           )
           return response.json()
   ```

2. **Fine-tuning de Modelos:**
   - Entrenar modelos específicos para estilos de aprendizaje
   - Mejorar precisión de detección de dificultades

3. **Modelos Especializados:**
   - Usar modelos específicos para educación
   - Integrar modelos de análisis de texto educativo

### Otras APIs de IA Consideradas

- **OpenAI GPT:** Para generación de recomendaciones más naturales
- **Anthropic Claude:** Alternativa a GPT
- **Google Gemini:** Para análisis multimodal
- **LangChain:** Para orquestación de múltiples modelos

---

## 📊 Métricas y Monitoreo

### Métricas Recomendadas

- Tasa de éxito de llamadas a API
- Tiempo de respuesta promedio
- Uso de fallback vs API real
- Precisión de análisis (si se implementa evaluación)

### Logging

El servicio registra:
- Errores de API
- Uso de fallback
- Tiempos de respuesta

---

## 🔗 Referencias

- [HuggingFace Inference API Docs](https://huggingface.co/docs/api-inference)
- [HuggingFace Models](https://huggingface.co/models)
- [DistilBERT Documentation](https://huggingface.co/docs/transformers/model_doc/distilbert)

---

## 📝 Notas Importantes

1. **Estado Actual:** El sistema funciona completamente con análisis basado en reglas. La integración con HuggingFace está preparada pero no activa.

2. **Sin Costos:** El análisis actual no genera costos de API externa.

3. **Escalabilidad:** El sistema puede escalar fácilmente agregando más modelos o servicios de IA.

4. **Privacidad:** Los datos se procesan localmente (análisis basado en reglas) o se envían a HuggingFace según configuración.

---

**Última actualización:** 2024-01-01

**Versión del Documento:** 1.0.0

