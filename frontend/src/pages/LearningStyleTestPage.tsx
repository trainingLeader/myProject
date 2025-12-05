import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery, useMutation } from '@tanstack/react-query'
import api from '../config/api'
import { 
  Brain, 
  Eye, 
  Headphones, 
  Hand, 
  BookOpen, 
  ArrowRight, 
  ArrowLeft,
  CheckCircle,
  Clock,
  TrendingUp,
  Lightbulb
} from 'lucide-react'
import { Doughnut } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
} from 'chart.js'

ChartJS.register(ArcElement, Tooltip, Legend)

interface Question {
  id: number
  question_text: string
  question_type: string
  options: Record<string, string>
  order: number
}

interface TestResult {
  learning_style: {
    style_type: string
    visual_score: number
    auditory_score: number
    kinesthetic_score: number
    reading_score: number
    confidence: number
    description: string
  }
}

const LearningStyleTestPage = () => {
  const navigate = useNavigate()
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [answers, setAnswers] = useState<Record<number, string>>({})
  const [testStarted, setTestStarted] = useState(false)
  const [timeStarted, setTimeStarted] = useState<Date | null>(null)
  const [showResults, setShowResults] = useState(false)

  // Preguntas predefinidas para el test de estilo de aprendizaje (VARK)
  const learningStyleQuestions: Question[] = [
    {
      id: 1,
      question_text: "Cuando aprendo un nuevo concepto de programación, prefiero:",
      question_type: "multiple_choice",
      options: {
        a: "Ver diagramas y visualizaciones del código",
        b: "Escuchar explicaciones o podcasts sobre el tema",
        c: "Escribir y ejecutar código yo mismo",
        d: "Leer documentación y artículos técnicos"
      },
      order: 1
    },
    {
      id: 2,
      question_text: "Para recordar la sintaxis de un lenguaje, me resulta más fácil:",
      question_type: "multiple_choice",
      options: {
        a: "Ver ejemplos visuales con colores y formato",
        b: "Escuchar a alguien explicándolo en voz alta",
        c: "Escribir código repetidamente hasta memorizarlo",
        d: "Leer la documentación oficial varias veces"
      },
      order: 2
    },
    {
      id: 3,
      question_text: "Cuando tengo un error en mi código, primero:",
      question_type: "multiple_choice",
      options: {
        a: "Busco visualmente el problema en el código",
        b: "Pregunto a alguien o explico el problema en voz alta",
        c: "Pruebo diferentes soluciones ejecutando el código",
        d: "Busco el error en documentación o foros"
      },
      order: 3
    },
    {
      id: 4,
      question_text: "Para entender un algoritmo complejo:",
      question_type: "multiple_choice",
      options: {
        a: "Necesito ver un diagrama de flujo o animación",
        b: "Prefiero que alguien me lo explique paso a paso",
        c: "Lo implemento y lo pruebo con diferentes casos",
        d: "Leo el pseudocódigo y la explicación escrita"
      },
      order: 4
    },
    {
      id: 5,
      question_text: "Cuando estudio para un examen de programación:",
      question_type: "multiple_choice",
      options: {
        a: "Creo mapas mentales y diagramas visuales",
        b: "Grabó explicaciones y las escucho",
        c: "Resuelvo muchos ejercicios prácticos",
        d: "Reviso apuntes y libros de texto"
      },
      order: 5
    },
    {
      id: 6,
      question_text: "Para aprender una nueva librería o framework:",
      question_type: "multiple_choice",
      options: {
        a: "Veo tutoriales en video con ejemplos visuales",
        b: "Escucho podcasts o charlas sobre el tema",
        c: "Sigo un tutorial práctico paso a paso",
        d: "Leo la documentación oficial completa"
      },
      order: 6
    },
    {
      id: 7,
      question_text: "Cuando trabajo en un proyecto en equipo:",
      question_type: "multiple_choice",
      options: {
        a: "Prefiero usar herramientas visuales como diagramas",
        b: "Disfruto las reuniones y discusiones en voz alta",
        c: "Me gusta trabajar directamente en el código",
        d: "Prefiero documentar todo por escrito"
      },
      order: 7
    },
    {
      id: 8,
      question_text: "Para memorizar conceptos de programación:",
      question_type: "multiple_choice",
      options: {
        a: "Uso flashcards con colores e imágenes",
        b: "Repito los conceptos en voz alta",
        c: "Practico escribiendo código",
        d: "Escribo resúmenes y los releo"
      },
      order: 8
    }
  ]

  const submitMutation = useMutation({
    mutationFn: async (data: any) => {
      // Buscar o crear el test de estilo de aprendizaje
      let testId = 1 // Default, pero intentaremos obtenerlo del backend
      
      try {
        // Intentar obtener el test de estilo de aprendizaje
        const testsResponse = await api.get('/tests/', {
          params: { test_type: 'learning_style' }
        })
        
        if (testsResponse.data && testsResponse.data.length > 0) {
          testId = testsResponse.data[0].id
        } else {
          // Si no existe, crear el test (esto requeriría un endpoint de creación)
          // Por ahora usamos el ID por defecto
          console.warn('Test de estilo de aprendizaje no encontrado, usando ID por defecto')
        }
      } catch (error) {
        console.warn('Error al buscar test, usando ID por defecto:', error)
      }

      // Enviar respuestas al backend
      const response = await api.post('/tests/submit', {
        test_id: testId,
        answers: data.answers,
        time_taken_minutes: data.time_taken_minutes
      })
      
      return response.data
    },
    onSuccess: (data) => {
      setShowResults(true)
      // Invalidar queries para actualizar datos en otras páginas
    },
  })

  const handleAnswer = (questionId: number, answer: string) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: answer
    }))
  }

  const handleStart = () => {
    setTestStarted(true)
    setTimeStarted(new Date())
  }

  const handleNext = () => {
    if (currentQuestion < learningStyleQuestions.length - 1) {
      setCurrentQuestion(currentQuestion + 1)
    }
  }

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1)
    }
  }

  const handleSubmit = () => {
    const timeTaken = timeStarted 
      ? Math.floor((new Date().getTime() - timeStarted.getTime()) / 60000)
      : 0

    // Convertir respuestas al formato esperado por el backend
    const formattedAnswers: Record<string, string> = {}
    Object.entries(answers).forEach(([questionId, answer]) => {
      formattedAnswers[questionId] = answer
    })

    submitMutation.mutate({
      answers: formattedAnswers,
      time_taken_minutes: timeTaken
    })
  }

  const calculateResults = () => {
    const scores = {
      visual: 0,
      auditory: 0,
      kinesthetic: 0,
      reading: 0
    }

    // Mapear respuestas a estilos
    Object.values(answers).forEach(answer => {
      switch(answer) {
        case 'a': scores.visual++; break
        case 'b': scores.auditory++; break
        case 'c': scores.kinesthetic++; break
        case 'd': scores.reading++; break
      }
    })

    const total = Object.values(scores).reduce((a, b) => a + b, 0)
    const percentages = {
      visual: total > 0 ? scores.visual / total : 0,
      auditory: total > 0 ? scores.auditory / total : 0,
      kinesthetic: total > 0 ? scores.kinesthetic / total : 0,
      reading: total > 0 ? scores.reading / total : 0
    }

    const maxScore = Math.max(...Object.values(scores))
    const primaryStyle = Object.entries(scores).find(([_, score]) => score === maxScore)?.[0] || 'visual'

    const styleNames: Record<string, string> = {
      visual: 'Visual',
      auditory: 'Auditivo',
      kinesthetic: 'Kinestésico',
      reading: 'Lectura/Escritura'
    }

    const descriptions: Record<string, string> = {
      visual: 'Aprendes mejor viendo información representada de forma gráfica, diagramas, colores y visualizaciones.',
      auditory: 'Aprendes mejor escuchando explicaciones, discutiendo conceptos y procesando información auditiva.',
      kinesthetic: 'Aprendes mejor haciendo, practicando y experimentando directamente con el código.',
      reading: 'Aprendes mejor leyendo documentación, tomando notas y procesando información escrita.'
    }

    return {
      style_type: primaryStyle,
      visual_score: percentages.visual,
      auditory_score: percentages.auditory,
      kinesthetic_score: percentages.kinesthetic,
      reading_score: percentages.reading,
      confidence: maxScore / total,
      description: descriptions[primaryStyle],
      style_name: styleNames[primaryStyle]
    }
  }

  const getStyleIcon = (style: string) => {
    switch(style) {
      case 'visual': return Eye
      case 'auditory': return Headphones
      case 'kinesthetic': return Hand
      case 'reading': return BookOpen
      default: return Brain
    }
  }

  const getStyleColor = (style: string) => {
    switch(style) {
      case 'visual': return 'bg-blue-500'
      case 'auditory': return 'bg-green-500'
      case 'kinesthetic': return 'bg-orange-500'
      case 'reading': return 'bg-purple-500'
      default: return 'bg-gray-500'
    }
  }

  if (!testStarted) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="bg-gradient-to-br from-primary-600 to-primary-800 rounded-2xl shadow-2xl p-12 text-white text-center mb-8">
          <Brain className="w-20 h-20 mx-auto mb-6" />
          <h1 className="text-4xl font-bold mb-4">Test de Estilo de Aprendizaje</h1>
          <p className="text-xl opacity-90 mb-8">
            Descubre cómo aprendes mejor y recibe recomendaciones personalizadas
          </p>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-8 mb-8">
          <h2 className="text-2xl font-semibold text-gray-900 mb-6">¿Qué aprenderás?</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex items-start">
              <Eye className="w-6 h-6 text-blue-600 mr-3 mt-1" />
              <div>
                <h3 className="font-semibold text-gray-900 mb-1">Estilo Visual</h3>
                <p className="text-gray-600 text-sm">Aprende mejor con diagramas y visualizaciones</p>
              </div>
            </div>
            <div className="flex items-start">
              <Headphones className="w-6 h-6 text-green-600 mr-3 mt-1" />
              <div>
                <h3 className="font-semibold text-gray-900 mb-1">Estilo Auditivo</h3>
                <p className="text-gray-600 text-sm">Aprende mejor escuchando explicaciones</p>
              </div>
            </div>
            <div className="flex items-start">
              <Hand className="w-6 h-6 text-orange-600 mr-3 mt-1" />
              <div>
                <h3 className="font-semibold text-gray-900 mb-1">Estilo Kinestésico</h3>
                <p className="text-gray-600 text-sm">Aprende mejor haciendo y practicando</p>
              </div>
            </div>
            <div className="flex items-start">
              <BookOpen className="w-6 h-6 text-purple-600 mr-3 mt-1" />
              <div>
                <h3 className="font-semibold text-gray-900 mb-1">Estilo Lectura</h3>
                <p className="text-gray-600 text-sm">Aprende mejor leyendo documentación</p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center">
              <Clock className="w-5 h-5 text-gray-600 mr-2" />
              <span className="text-gray-700">Tiempo estimado: 5-10 minutos</span>
            </div>
            <div className="flex items-center">
              <CheckCircle className="w-5 h-5 text-gray-600 mr-2" />
              <span className="text-gray-700">{learningStyleQuestions.length} preguntas</span>
            </div>
          </div>
          <button
            onClick={handleStart}
            className="w-full bg-primary-600 text-white py-4 rounded-lg font-semibold text-lg hover:bg-primary-700 transition-colors flex items-center justify-center"
          >
            Comenzar Test
            <ArrowRight className="ml-2 w-5 h-5" />
          </button>
        </div>
      </div>
    )
  }

  if (showResults) {
    const results = calculateResults()
    const Icon = getStyleIcon(results.style_type)
    const colorClass = getStyleColor(results.style_type)

    const chartData = {
      labels: ['Visual', 'Auditivo', 'Kinestésico', 'Lectura'],
      datasets: [{
        data: [
          results.visual_score * 100,
          results.auditory_score * 100,
          results.kinesthetic_score * 100,
          results.reading_score * 100
        ],
        backgroundColor: ['#3B82F6', '#10B981', '#F59E0B', '#8B5CF6'],
      }],
    }

    // Información detallada por estilo
    const styleDetails: Record<string, {
      title: string
      description: string
      characteristics: string[]
      tips: string[]
      tools: string[]
      examples: string[]
    }> = {
      visual: {
        title: 'Aprendizaje Visual',
        description: 'Aprendes mejor cuando la información se presenta de forma gráfica, con imágenes, diagramas, colores y representaciones visuales.',
        characteristics: [
          'Prefieres ver código con sintaxis resaltada',
          'Te ayudan los diagramas de flujo y arquitectura',
          'Memorizas mejor con mapas mentales',
          'Entiendes conceptos abstractos con visualizaciones'
        ],
        tips: [
          'Usa herramientas como Draw.io o Miro para crear diagramas',
          'Aprovecha el resaltado de sintaxis en tu editor',
          'Crea mapas mentales antes de programar',
          'Visualiza algoritmos con animaciones (VisuAlgo, etc.)',
          'Usa colores para organizar tu código'
        ],
        tools: [
          'Draw.io / diagrams.net',
          'Miro para mapas mentales',
          'VisuAlgo para visualizar algoritmos',
          'CodePen para ver código visualmente',
          'PlantUML para diagramas UML'
        ],
        examples: [
          'Antes de escribir código, dibuja la estructura',
          'Usa diagramas de flujo para planificar funciones',
          'Colorea diferentes partes de tu código por función',
          'Crea wireframes antes de desarrollar interfaces'
        ]
      },
      auditory: {
        title: 'Aprendizaje Auditivo',
        description: 'Aprendes mejor escuchando explicaciones, discutiendo conceptos y procesando información a través del sonido y el habla.',
        characteristics: [
          'Prefieres explicaciones habladas',
          'Aprendes mejor en discusiones grupales',
          'Memorizas repitiendo en voz alta',
          'Entiendes mejor cuando alguien te explica'
        ],
        tips: [
          'Explica el código en voz alta (técnica Feynman)',
          'Escucha podcasts de programación',
          'Participa en code reviews y discusiones',
          'Graba tus propias explicaciones',
          'Únete a comunidades de programadores'
        ],
        tools: [
          'Podcasts: Syntax.fm, CodeNewbie',
          'YouTube: canales educativos de programación',
          'Discord/Slack: comunidades de desarrolladores',
          'Pair programming',
          'Code review sessions'
        ],
        examples: [
          'Explica tu código como si enseñaras a alguien',
          'Escucha podcasts mientras viajas',
          'Participa activamente en reuniones técnicas',
          'Enseña lo que aprendes a otros'
        ]
      },
      kinesthetic: {
        title: 'Aprendizaje Kinestésico',
        description: 'Aprendes mejor haciendo, practicando y experimentando directamente con el código. La práctica activa es clave para ti.',
        characteristics: [
          'Aprendes haciendo, no solo leyendo',
          'Necesitas experimentar con código',
          'Prefieres proyectos prácticos',
          'Memorizas escribiendo código repetidamente'
        ],
        tips: [
          'Construye proyectos reales desde el inicio',
          'Practica con ejercicios de coding (LeetCode, HackerRank)',
          'Experimenta modificando código existente',
          'Haz katas de programación regularmente',
          'Crea un portafolio de proyectos'
        ],
        tools: [
          'LeetCode / HackerRank',
          'GitHub para proyectos',
          'CodePen / JSFiddle para experimentar',
          'FreeCodeCamp proyectos prácticos',
          'The Odin Project'
        ],
        examples: [
          'Construye clones de aplicaciones populares',
          'Resuelve problemas de programación diariamente',
          'Modifica código open source',
          'Crea tus propios proyectos personales'
        ]
      },
      reading: {
        title: 'Aprendizaje por Lectura/Escritura',
        description: 'Aprendes mejor leyendo documentación, tomando notas, escribiendo resúmenes y procesando información textual.',
        characteristics: [
          'Prefieres leer documentación completa',
          'Tomas notas detalladas',
          'Aprendes mejor con textos estructurados',
          'Memorizas escribiendo y releyendo'
        ],
        tips: [
          'Lee la documentación oficial completa',
          'Mantén un blog o notas técnicas',
          'Escribe resúmenes de lo que aprendes',
          'Lee código fuente de proyectos open source',
          'Estudia patrones de diseño y arquitectura'
        ],
        tools: [
          'MDN Web Docs',
          'Dev.to / Medium para artículos',
          'GitHub para leer código',
          'Notion / Obsidian para notas',
          'Stack Overflow para consultas'
        ],
        examples: [
          'Lee la documentación antes de usar una librería',
          'Escribe resúmenes de cada concepto aprendido',
          'Estudia el código fuente de frameworks',
          'Mantén un diario de aprendizaje'
        ]
      }
    }

    const styleInfo = styleDetails[results.style_type] || styleDetails.visual

    return (
      <div className="max-w-6xl mx-auto">
        {/* Hero Section - Resultado Principal */}
        <div className={`${colorClass} rounded-2xl shadow-2xl p-12 text-white mb-8 relative overflow-hidden`}>
          <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-10 rounded-full -mr-32 -mt-32"></div>
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-white opacity-10 rounded-full -ml-24 -mb-24"></div>
          <div className="relative z-10 text-center">
            <div className="inline-flex items-center justify-center w-24 h-24 bg-white bg-opacity-20 rounded-full mb-6">
              <Icon className="w-12 h-12" />
            </div>
            <h1 className="text-5xl font-bold mb-4">¡Tu Estilo de Aprendizaje!</h1>
            <h2 className="text-4xl font-semibold mb-6">{styleInfo.title}</h2>
            <p className="text-xl opacity-95 max-w-3xl mx-auto leading-relaxed">
              {styleInfo.description}
            </p>
            <div className="mt-8 inline-flex items-center px-6 py-3 bg-white bg-opacity-20 rounded-lg backdrop-blur-sm">
              <TrendingUp className="w-5 h-5 mr-2" />
              <span className="font-semibold">Confianza: {(results.confidence * 100).toFixed(0)}%</span>
            </div>
          </div>
        </div>

        {/* Distribución de Estilos */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <div className="lg:col-span-2 bg-white rounded-xl shadow-lg p-8">
            <h3 className="text-2xl font-semibold text-gray-900 mb-6 flex items-center">
              <Brain className="w-6 h-6 mr-2 text-primary-600" />
              Tu Perfil de Aprendizaje Completo
            </h3>
            <div className="h-80 mb-6">
              <Doughnut 
                data={chartData}
                options={{
                  plugins: {
                    legend: {
                      position: 'bottom',
                      labels: {
                        padding: 20,
                        font: {
                          size: 14
                        }
                      }
                    },
                    tooltip: {
                      callbacks: {
                        label: function(context) {
                          return `${context.label}: ${context.parsed.toFixed(1)}%`
                        }
                      }
                    }
                  }
                }}
              />
            </div>
            <div className="space-y-4">
              {[
                { name: 'Visual', score: results.visual_score, icon: Eye, color: 'blue' },
                { name: 'Auditivo', score: results.auditory_score, icon: Headphones, color: 'green' },
                { name: 'Kinestésico', score: results.kinesthetic_score, icon: Hand, color: 'orange' },
                { name: 'Lectura', score: results.reading_score, icon: BookOpen, color: 'purple' }
              ].map((style) => {
                const StyleIcon = style.icon
                const colorClasses = {
                  blue: 'bg-blue-600',
                  green: 'bg-green-600',
                  orange: 'bg-orange-600',
                  purple: 'bg-purple-600'
                }
                return (
                  <div key={style.name}>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-gray-700 font-medium flex items-center">
                        <StyleIcon className={`w-5 h-5 mr-2 text-${style.color}-600`} />
                        {style.name}
                      </span>
                      <span className="font-semibold text-gray-900">
                        {(style.score * 100).toFixed(1)}%
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-3">
                      <div
                        className={`${colorClasses[style.color as keyof typeof colorClasses]} h-3 rounded-full transition-all duration-500`}
                        style={{ width: `${style.score * 100}%` }}
                      ></div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="bg-gradient-to-br from-primary-50 to-primary-100 rounded-xl shadow-lg p-8">
            <h3 className="text-xl font-semibold text-gray-900 mb-4">¿Qué significa esto?</h3>
            <p className="text-gray-700 mb-6 leading-relaxed">
              Tu estilo de aprendizaje predominante es <strong className="text-primary-700">{styleInfo.title}</strong>. 
              Esto significa que optimizarás tu aprendizaje cuando uses métodos que se alineen con este estilo.
            </p>
            <div className="bg-white rounded-lg p-4 mb-4">
              <p className="text-sm text-gray-600 mb-2">💡 Recuerda:</p>
              <p className="text-sm text-gray-800">
                Todos tenemos una combinación de estilos. Usa tu estilo predominante como base, pero no descartes los demás.
              </p>
            </div>
            <div className="space-y-2">
              <div className="flex items-start">
                <CheckCircle className="w-5 h-5 text-green-600 mr-2 mt-0.5 flex-shrink-0" />
                <span className="text-sm text-gray-700">Personaliza tu método de estudio</span>
              </div>
              <div className="flex items-start">
                <CheckCircle className="w-5 h-5 text-green-600 mr-2 mt-0.5 flex-shrink-0" />
                <span className="text-sm text-gray-700">Aprovecha tus fortalezas naturales</span>
              </div>
              <div className="flex items-start">
                <CheckCircle className="w-5 h-5 text-green-600 mr-2 mt-0.5 flex-shrink-0" />
                <span className="text-sm text-gray-700">Mejora tu eficiencia de aprendizaje</span>
              </div>
            </div>
          </div>
        </div>

        {/* Características del Estilo */}
        <div className="bg-white rounded-xl shadow-lg p-8 mb-8">
          <h3 className="text-2xl font-semibold text-gray-900 mb-6 flex items-center">
            <Eye className="w-6 h-6 mr-2 text-primary-600" />
            Características de tu Estilo
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {styleInfo.characteristics.map((char, index) => (
              <div key={index} className="flex items-start p-4 bg-gray-50 rounded-lg">
                <div className={`w-8 h-8 ${colorClass} rounded-full flex items-center justify-center mr-3 flex-shrink-0`}>
                  <span className="text-white font-bold">{index + 1}</span>
                </div>
                <p className="text-gray-700">{char}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Consejos Prácticos */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-lg p-8">
            <h3 className="text-2xl font-semibold text-gray-900 mb-6 flex items-center">
              <Lightbulb className="w-6 h-6 mr-2 text-yellow-500" />
              Consejos para Programar
            </h3>
            <div className="space-y-4">
              {styleInfo.tips.map((tip, index) => (
                <div key={index} className="flex items-start">
                  <div className={`w-6 h-6 ${colorClass} rounded-full flex items-center justify-center mr-3 flex-shrink-0 mt-0.5`}>
                    <span className="text-white text-xs font-bold">{index + 1}</span>
                  </div>
                  <p className="text-gray-700 leading-relaxed">{tip}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-8">
            <h3 className="text-2xl font-semibold text-gray-900 mb-6 flex items-center">
              <BookOpen className="w-6 h-6 mr-2 text-primary-600" />
              Herramientas Recomendadas
            </h3>
            <div className="space-y-3">
              {styleInfo.tools.map((tool, index) => (
                <div key={index} className="flex items-center p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                  <div className={`w-8 h-8 ${colorClass} rounded-lg flex items-center justify-center mr-3`}>
                    <span className="text-white font-bold text-sm">{index + 1}</span>
                  </div>
                  <span className="text-gray-800 font-medium">{tool}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Ejemplos Prácticos */}
        <div className="bg-gradient-to-r from-primary-600 to-primary-700 rounded-xl shadow-lg p-8 mb-8 text-white">
          <h3 className="text-2xl font-semibold mb-6 flex items-center">
            <CheckCircle className="w-6 h-6 mr-2" />
            Ejemplos Prácticos para Ti
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {styleInfo.examples.map((example, index) => (
              <div key={index} className="bg-white bg-opacity-20 backdrop-blur-sm rounded-lg p-4">
                <div className="flex items-start">
                  <span className="font-bold mr-3">{index + 1}.</span>
                  <p className="opacity-95">{example}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Acciones */}
        <div className="bg-white rounded-xl shadow-lg p-8">
          <h3 className="text-2xl font-semibold text-gray-900 mb-6 text-center">
            ¿Qué sigue ahora?
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button
              onClick={() => navigate('/recommendations')}
              className="p-6 bg-gradient-to-br from-primary-600 to-primary-700 text-white rounded-xl font-semibold hover:from-primary-700 hover:to-primary-800 transition-all transform hover:scale-105 shadow-lg flex flex-col items-center"
            >
              <Lightbulb className="w-8 h-8 mb-3" />
              <span>Ver Recomendaciones</span>
              <span className="text-sm opacity-90 mt-1">Personalizadas para ti</span>
            </button>
            <button
              onClick={() => navigate('/dashboard')}
              className="p-6 bg-gradient-to-br from-blue-600 to-blue-700 text-white rounded-xl font-semibold hover:from-blue-700 hover:to-blue-800 transition-all transform hover:scale-105 shadow-lg flex flex-col items-center"
            >
              <TrendingUp className="w-8 h-8 mb-3" />
              <span>Ir al Dashboard</span>
              <span className="text-sm opacity-90 mt-1">Ver tu progreso</span>
            </button>
            <button
              onClick={() => {
                setShowResults(false)
                setTestStarted(false)
                setCurrentQuestion(0)
                setAnswers({})
              }}
              className="p-6 bg-gradient-to-br from-gray-600 to-gray-700 text-white rounded-xl font-semibold hover:from-gray-700 hover:to-gray-800 transition-all transform hover:scale-105 shadow-lg flex flex-col items-center"
            >
              <Brain className="w-8 h-8 mb-3" />
              <span>Repetir Test</span>
              <span className="text-sm opacity-90 mt-1">Ver resultados nuevamente</span>
            </button>
          </div>
        </div>
      </div>
    )
  }

  const question = learningStyleQuestions[currentQuestion]
  const progress = ((currentQuestion + 1) / learningStyleQuestions.length) * 100
  const answered = answers[question.id] !== undefined

  return (
    <div className="max-w-4xl mx-auto">
      {/* Progress Bar */}
      <div className="bg-white rounded-xl shadow-md p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center">
            <Brain className="w-6 h-6 text-primary-600 mr-2" />
            <span className="text-gray-700 font-semibold">
              Pregunta {currentQuestion + 1} de {learningStyleQuestions.length}
            </span>
          </div>
          <div className="text-sm text-gray-500">
            {Object.keys(answers).length} / {learningStyleQuestions.length} respondidas
          </div>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-3">
          <div
            className="bg-primary-600 h-3 rounded-full transition-all duration-300"
            style={{ width: `${progress}%` }}
          ></div>
        </div>
      </div>

      {/* Question Card */}
      <div className="bg-white rounded-xl shadow-lg p-8 mb-6">
        <div className="flex items-center mb-6">
          <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center mr-4">
            <span className="text-primary-600 font-bold text-lg">{currentQuestion + 1}</span>
          </div>
          <h2 className="text-2xl font-semibold text-gray-900">{question.question_text}</h2>
        </div>

        <div className="space-y-4">
          {Object.entries(question.options).map(([key, value]) => {
            const isSelected = answers[question.id] === key
            return (
              <button
                key={key}
                onClick={() => handleAnswer(question.id, key)}
                className={`w-full text-left p-4 rounded-lg border-2 transition-all ${
                  isSelected
                    ? 'border-primary-600 bg-primary-50'
                    : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                }`}
              >
                <div className="flex items-center">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center mr-4 font-semibold ${
                    isSelected
                      ? 'bg-primary-600 text-white'
                      : 'bg-gray-200 text-gray-700'
                  }`}>
                    {key.toUpperCase()}
                  </div>
                  <span className="text-gray-900">{value}</span>
                  {isSelected && (
                    <CheckCircle className="w-5 h-5 text-primary-600 ml-auto" />
                  )}
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* Navigation */}
      <div className="flex justify-between">
        <button
          onClick={handlePrevious}
          disabled={currentQuestion === 0}
          className="flex items-center px-6 py-3 bg-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <ArrowLeft className="w-5 h-5 mr-2" />
          Anterior
        </button>

        {currentQuestion === learningStyleQuestions.length - 1 ? (
          <button
            onClick={handleSubmit}
            disabled={!answered || submitMutation.isPending}
            className="flex items-center px-6 py-3 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {submitMutation.isPending ? (
              'Enviando...'
            ) : (
              <>
                Finalizar Test
                <CheckCircle className="w-5 h-5 ml-2" />
              </>
            )}
          </button>
        ) : (
          <button
            onClick={handleNext}
            disabled={!answered}
            className="flex items-center px-6 py-3 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Siguiente
            <ArrowRight className="w-5 h-5 ml-2" />
          </button>
        )}
      </div>
    </div>
  )
}

export default LearningStyleTestPage

