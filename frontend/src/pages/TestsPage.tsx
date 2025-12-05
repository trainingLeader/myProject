import { useQuery } from '@tanstack/react-query'
import api from '../config/api'
import { Link } from 'react-router-dom'
import { FileText, Clock, ArrowRight } from 'lucide-react'

interface Test {
  id: number
  title: string
  description: string
  test_type: string
  category: string | null
  duration_minutes: number | null
  total_questions: number
}

const TestsPage = () => {
  const { data: tests, isLoading } = useQuery({
    queryKey: ['tests'],
    queryFn: async () => {
      const response = await api.get('/tests/')
      return response.data
    },
  })

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  const getTestTypeColor = (type: string) => {
    switch (type) {
      case 'learning_style':
        return 'bg-blue-100 text-blue-800'
      case 'cognitive':
        return 'bg-purple-100 text-purple-800'
      case 'knowledge':
        return 'bg-green-100 text-green-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getTestTypeLabel = (type: string) => {
    switch (type) {
      case 'learning_style':
        return 'Estilo de Aprendizaje'
      case 'cognitive':
        return 'Cognitivo'
      case 'knowledge':
        return 'Conocimiento'
      default:
        return type
    }
  }

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Tests Disponibles</h1>
        <p className="text-gray-600">
          Completa tests para identificar tu estilo de aprendizaje y recibir recomendaciones personalizadas
        </p>
      </div>

      {tests && tests.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tests.map((test: Test) => (
            <div
              key={test.id}
              className="bg-white rounded-xl shadow-md hover:shadow-lg transition-shadow p-6"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center">
                  <FileText className="w-8 h-8 text-primary-600 mr-3" />
                  <div>
                    <h3 className="text-xl font-semibold text-gray-900">
                      {test.title}
                    </h3>
                    <span
                      className={`inline-block px-2 py-1 text-xs font-semibold rounded-full mt-1 ${getTestTypeColor(
                        test.test_type
                      )}`}
                    >
                      {getTestTypeLabel(test.test_type)}
                    </span>
                  </div>
                </div>
              </div>

              <p className="text-gray-600 mb-4">{test.description}</p>

              <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                <div className="flex items-center">
                  <FileText className="w-4 h-4 mr-1" />
                  {test.total_questions} preguntas
                </div>
                {test.duration_minutes && (
                  <div className="flex items-center">
                    <Clock className="w-4 h-4 mr-1" />
                    {test.duration_minutes} min
                  </div>
                )}
              </div>

              <Link
                to={`/tests/${test.id}`}
                className="w-full flex items-center justify-center px-4 py-2 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 transition-colors"
              >
                Comenzar Test
                <ArrowRight className="ml-2 w-4 h-4" />
              </Link>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-md p-12 text-center">
          <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">
            No hay tests disponibles
          </h3>
          <p className="text-gray-600">
            Los tests estarán disponibles pronto. Vuelve más tarde.
          </p>
        </div>
      )}
    </div>
  )
}

export default TestsPage

