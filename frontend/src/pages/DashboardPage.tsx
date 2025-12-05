import { useQuery } from '@tanstack/react-query'
import api from '../config/api'
import { TrendingUp, FileText, Lightbulb, AlertTriangle, Brain } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Doughnut, Line } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
} from 'chart.js'

ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title
)

const DashboardPage = () => {
  const { data: report, isLoading } = useQuery({
    queryKey: ['student-report'],
    queryFn: async () => {
      const response = await api.get('/reports/student/me')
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
            backgroundColor: [
              '#3B82F6',
              '#10B981',
              '#F59E0B',
              '#8B5CF6',
            ],
          },
        ],
      }
    : null

  return (
    <div className="max-w-7xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Dashboard</h1>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Puntuación General</p>
              <p className="text-3xl font-bold text-gray-900">
                {report?.overall_progress?.overall_score?.toFixed(1) || 0}%
              </p>
            </div>
            <TrendingUp className="w-12 h-12 text-primary-600" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Tests Completados</p>
              <p className="text-3xl font-bold text-gray-900">
                {report?.test_summary?.completed_tests || 0}
              </p>
            </div>
            <FileText className="w-12 h-12 text-green-600" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Recomendaciones</p>
              <p className="text-3xl font-bold text-gray-900">
                {report?.recommendations_summary?.pending || 0}
              </p>
            </div>
            <Lightbulb className="w-12 h-12 text-yellow-600" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Dificultades</p>
              <p className="text-3xl font-bold text-gray-900">
                {report?.cognitive_difficulties?.length || 0}
              </p>
            </div>
            <AlertTriangle className="w-12 h-12 text-red-600" />
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {/* Learning Style Chart */}
        {learningStyleData && (
          <div className="bg-white p-6 rounded-xl shadow-md">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              Estilo de Aprendizaje
            </h2>
            <div className="h-64">
              <Doughnut data={learningStyleData} />
            </div>
            <p className="text-center mt-4 text-gray-600">
              Estilo predominante: <strong>{report?.learning_style?.style_type}</strong>
            </p>
          </div>
        )}

        {/* Test Scores */}
        <div className="bg-white p-6 rounded-xl shadow-md">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Resumen de Tests
          </h2>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between mb-2">
                <span className="text-sm text-gray-600">Promedio</span>
                <span className="text-sm font-semibold">
                  {report?.test_summary?.average_score?.toFixed(1) || 0}%
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-primary-600 h-2 rounded-full"
                  style={{
                    width: `${report?.test_summary?.average_score || 0}%`,
                  }}
                ></div>
              </div>
            </div>
            <div>
              <div className="flex justify-between mb-2">
                <span className="text-sm text-gray-600">Mejor Puntuación</span>
                <span className="text-sm font-semibold">
                  {report?.test_summary?.best_score?.toFixed(1) || 0}%
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-green-600 h-2 rounded-full"
                  style={{
                    width: `${report?.test_summary?.best_score || 0}%`,
                  }}
                ></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white p-6 rounded-xl shadow-md">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">
          Acciones Rápidas
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link
            to="/learning-style-test"
            className="p-4 border-2 border-primary-200 rounded-lg hover:bg-primary-50 transition-colors text-center"
          >
            <Brain className="w-8 h-8 text-primary-600 mx-auto mb-2" />
            <p className="font-semibold text-gray-900">Identificar Estilo</p>
          </Link>
          <Link
            to="/tests"
            className="p-4 border-2 border-blue-200 rounded-lg hover:bg-blue-50 transition-colors text-center"
          >
            <FileText className="w-8 h-8 text-blue-600 mx-auto mb-2" />
            <p className="font-semibold text-gray-900">Ver Todos los Tests</p>
          </Link>
          <Link
            to="/recommendations"
            className="p-4 border-2 border-yellow-200 rounded-lg hover:bg-yellow-50 transition-colors text-center"
          >
            <Lightbulb className="w-8 h-8 text-yellow-600 mx-auto mb-2" />
            <p className="font-semibold text-gray-900">Ver Recomendaciones</p>
          </Link>
          <Link
            to="/reports"
            className="p-4 border-2 border-purple-200 rounded-lg hover:bg-purple-50 transition-colors text-center"
          >
            <TrendingUp className="w-8 h-8 text-purple-600 mx-auto mb-2" />
            <p className="font-semibold text-gray-900">Ver Informes</p>
          </Link>
        </div>
      </div>
    </div>
  )
}

export default DashboardPage


