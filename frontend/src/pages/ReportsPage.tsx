import { useQuery } from '@tanstack/react-query'
import api from '../config/api'
import { FileText, TrendingUp, Calendar } from 'lucide-react'
import { Doughnut } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
} from 'chart.js'

ChartJS.register(ArcElement, Tooltip, Legend)

const ReportsPage = () => {
  const { data: report, isLoading } = useQuery({
    queryKey: ['student-report'],
    queryFn: async () => {
      const response = await api.get('/reports/student/me')
      return response.data
    },
  })

  const { data: testResults } = useQuery({
    queryKey: ['test-results'],
    queryFn: async () => {
      const response = await api.get('/tests/results/student/me')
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

  const learningStyleData = report?.learning_style
    ? {
        labels: ['Visual', 'Auditivo', 'Kinestésico', 'Lectura'],
        datasets: [
          {
            data: [
              report.learning_style.visual_score * 100,
              report.learning_style.auditory_score * 100,
              report.learning_style.kinesthetic_score * 100,
              report.learning_style.reading_score * 100,
            ],
            backgroundColor: ['#3B82F6', '#10B981', '#F59E0B', '#8B5CF6'],
          },
        ],
      }
    : null

  return (
    <div className="max-w-7xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Informes</h1>

      {/* Learning Style Section */}
      {report?.learning_style && (
        <div className="bg-white rounded-xl shadow-md p-8 mb-8">
          <h2 className="text-2xl font-semibold text-gray-900 mb-6">
            Estilo de Aprendizaje Identificado
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              {learningStyleData && (
                <div className="h-64">
                  <Doughnut data={learningStyleData} />
                </div>
              )}
            </div>
            <div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">
                {report.learning_style.style_type}
              </h3>
              <p className="text-gray-600 mb-4">
                {report.learning_style.description || 'Sin descripción disponible'}
              </p>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span>Confianza:</span>
                  <span className="font-semibold">
                    {(report.learning_style.confidence * 100).toFixed(1)}%
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Cognitive Difficulties */}
      {report?.cognitive_difficulties && report.cognitive_difficulties.length > 0 && (
        <div className="bg-white rounded-xl shadow-md p-8 mb-8">
          <h2 className="text-2xl font-semibold text-gray-900 mb-6">
            Dificultades Cognitivas Detectadas
          </h2>
          <div className="space-y-4">
            {report.cognitive_difficulties.map((difficulty: any, index: number) => (
              <div
                key={index}
                className="border-l-4 border-red-500 pl-4 py-2 bg-red-50 rounded"
              >
                <h3 className="font-semibold text-gray-900">{difficulty.difficulty_type}</h3>
                <p className="text-sm text-gray-600">Severidad: {difficulty.severity}</p>
                <p className="text-gray-700 mt-2">{difficulty.description}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Test Results */}
      {testResults && testResults.length > 0 && (
        <div className="bg-white rounded-xl shadow-md p-8">
          <h2 className="text-2xl font-semibold text-gray-900 mb-6">
            Historial de Tests
          </h2>
          <div className="space-y-4">
            {testResults.map((result: any) => (
              <div
                key={result.id}
                className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50"
              >
                <div className="flex items-center">
                  <FileText className="w-5 h-5 text-primary-600 mr-3" />
                  <div>
                    <p className="font-semibold text-gray-900">
                      Test #{result.id}
                    </p>
                    <p className="text-sm text-gray-600">
                      {new Date(result.completed_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div className="flex items-center">
                  <TrendingUp className="w-5 h-5 text-green-600 mr-2" />
                  <span className="text-lg font-semibold text-gray-900">
                    {result.score.toFixed(1)}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default ReportsPage

