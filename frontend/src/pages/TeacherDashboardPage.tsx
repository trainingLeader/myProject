import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import api from '../config/api'
import { useAuth } from '../contexts/AuthContext'
import { 
  Users, 
  FileText, 
  Brain, 
  TrendingUp, 
  Eye, 
  Headphones, 
  Hand, 
  BookOpen,
  BarChart3,
  Calendar,
  Search,
  User,
  Mail,
  Clock,
  Award,
  ChevronRight
} from 'lucide-react'
import { Doughnut, Bar } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
} from 'chart.js'
import { useNavigate } from 'react-router-dom'

ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  Title
)

const TeacherDashboardPage = () => {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState<'overview' | 'students'>('overview')
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedStudent, setSelectedStudent] = useState<number | null>(null)

  const { data: statistics, isLoading: statsLoading } = useQuery({
    queryKey: ['admin-statistics'],
    queryFn: async () => {
      const response = await api.get('/admin/statistics')
      return response.data
    },
  })

  const { data: learningStyles, isLoading: stylesLoading } = useQuery({
    queryKey: ['admin-learning-styles'],
    queryFn: async () => {
      const response = await api.get('/admin/learning-styles')
      return response.data
    },
  })

  const { data: testResults, isLoading: resultsLoading } = useQuery({
    queryKey: ['admin-test-results'],
    queryFn: async () => {
      const response = await api.get('/admin/test-results')
      return response.data
    },
  })

  const { data: students, isLoading: studentsLoading } = useQuery({
    queryKey: ['admin-students'],
    queryFn: async () => {
      const response = await api.get('/admin/students')
      return response.data
    },
  })

  const { data: studentDetails, isLoading: studentDetailsLoading } = useQuery({
    queryKey: ['student-details', selectedStudent],
    queryFn: async () => {
      if (!selectedStudent) return null
      const [studentResponse, testResultsResponse] = await Promise.all([
        api.get(`/students/${selectedStudent}`),
        api.get(`/admin/test-results?student_id=${selectedStudent}`)
      ])
      return {
        student: studentResponse.data,
        testResults: testResultsResponse.data
      }
    },
    enabled: selectedStudent !== null
  })

  if (!user || (user.role !== 'teacher' && user.role !== 'admin')) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="bg-red-50 border border-red-200 rounded-xl p-8 text-center">
          <h2 className="text-2xl font-semibold text-red-800 mb-4">
            Acceso Restringido
          </h2>
          <p className="text-red-600">
            Esta sección está disponible solo para docentes y administradores.
          </p>
        </div>
      </div>
    )
  }

  if (statsLoading || stylesLoading || resultsLoading || studentsLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  // Filter students based on search term
  const filteredStudents = students?.filter((student: any) => 
    student.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.email?.toLowerCase().includes(searchTerm.toLowerCase())
  ) || []

  // Prepare chart data for learning style distribution
  const styleDistributionData = statistics?.learning_style_distribution || {}
  const styleLabels = ['Visual', 'Auditivo', 'Kinestésico', 'Lectura']
  const styleKeys = ['visual', 'auditory', 'kinesthetic', 'reading']
  const styleCounts = styleKeys.map(key => styleDistributionData[key] || 0)

  const distributionChartData = {
    labels: styleLabels,
    datasets: [{
      label: 'Estudiantes',
      data: styleCounts,
      backgroundColor: ['#3B82F6', '#10B981', '#F59E0B', '#8B5CF6'],
    }],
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
      case 'visual': return 'bg-blue-100 text-blue-800'
      case 'auditory': return 'bg-green-100 text-green-800'
      case 'kinesthetic': return 'bg-orange-100 text-orange-800'
      case 'reading': return 'bg-purple-100 text-purple-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Panel de Docente</h1>
        <p className="text-gray-600">
          Visualiza y analiza los resultados de tus estudiantes
        </p>
      </div>

      {/* Tabs */}
      <div className="mb-6 border-b border-gray-200">
        <nav className="flex space-x-8">
          <button
            onClick={() => {
              setActiveTab('overview')
              setSelectedStudent(null)
            }}
            className={`py-4 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'overview'
                ? 'border-primary-500 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <BarChart3 className="w-5 h-5 inline mr-2" />
            Resumen
          </button>
          <button
            onClick={() => setActiveTab('students')}
            className={`py-4 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'students'
                ? 'border-primary-500 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <Users className="w-5 h-5 inline mr-2" />
            Estudiantes
          </button>
        </nav>
      </div>

      {/* Student Detail View */}
      {selectedStudent && studentDetails && (
        <div className="mb-8 bg-white rounded-xl shadow-lg p-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center">
              <button
                onClick={() => setSelectedStudent(null)}
                className="mr-4 text-gray-500 hover:text-gray-700"
              >
                ← Volver
              </button>
              <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mr-4">
                <span className="text-primary-600 font-bold text-xl">
                  {studentDetails.student.full_name?.charAt(0) || 'U'}
                </span>
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-900">
                  {studentDetails.student.full_name}
                </h2>
                <p className="text-gray-600">{studentDetails.student.email}</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">Tests Completados</p>
              <p className="text-2xl font-bold text-gray-900">
                {studentDetails.testResults?.length || 0}
              </p>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">Promedio</p>
              <p className="text-2xl font-bold text-gray-900">
                {studentDetails.testResults?.length > 0
                  ? (studentDetails.testResults.reduce((sum: number, r: any) => sum + r.score, 0) / studentDetails.testResults.length).toFixed(1)
                  : 0}%
              </p>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">Mejor Calificación</p>
              <p className="text-2xl font-bold text-gray-900">
                {studentDetails.testResults?.length > 0
                  ? Math.max(...studentDetails.testResults.map((r: any) => r.score)).toFixed(1)
                  : 0}%
              </p>
            </div>
          </div>

          <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Resultados de Tests</h3>
            <div className="space-y-3">
              {studentDetails.testResults && studentDetails.testResults.length > 0 ? (
                studentDetails.testResults.map((result: any, index: number) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50"
                  >
                    <div className="flex items-center">
                      <FileText className="w-5 h-5 text-primary-600 mr-3" />
                      <div>
                        <p className="font-semibold text-gray-900">{result.test_title}</p>
                        <p className="text-sm text-gray-600">
                          {result.completed_at
                            ? new Date(result.completed_at).toLocaleDateString()
                            : 'Sin completar'}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      {result.learning_style && (
                        <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getStyleColor(result.learning_style.style_type)}`}>
                          {result.learning_style.style_type}
                        </span>
                      )}
                      <span className="font-bold text-lg text-gray-900">
                        {result.score.toFixed(1)}%
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-gray-500 text-center py-4">
                  Este estudiante aún no ha completado ningún test
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Estudiantes</p>
              <p className="text-3xl font-bold text-gray-900">
                {statistics?.total_students || 0}
              </p>
            </div>
            <Users className="w-12 h-12 text-primary-600" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Tests Completados</p>
              <p className="text-3xl font-bold text-gray-900">
                {statistics?.total_tests_completed || 0}
              </p>
            </div>
            <FileText className="w-12 h-12 text-green-600" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Estilos Identificados</p>
              <p className="text-3xl font-bold text-gray-900">
                {statistics?.total_learning_styles_identified || 0}
              </p>
            </div>
            <Brain className="w-12 h-12 text-purple-600" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Promedio General</p>
              <p className="text-3xl font-bold text-gray-900">
                {statistics?.average_test_score?.toFixed(1) || 0}%
              </p>
            </div>
            <TrendingUp className="w-12 h-12 text-yellow-600" />
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Learning Style Distribution */}
        <div className="bg-white rounded-xl shadow-lg p-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
            <BarChart3 className="w-6 h-6 mr-2 text-primary-600" />
            Distribución de Estilos de Aprendizaje
          </h2>
          <div className="h-64">
            <Bar 
              data={distributionChartData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: {
                    display: false
                  }
                },
                scales: {
                  y: {
                    beginAtZero: true,
                    ticks: {
                      stepSize: 1
                    }
                  }
                }
              }}
            />
          </div>
        </div>

        {/* Doughnut Chart */}
        <div className="bg-white rounded-xl shadow-lg p-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
            <Brain className="w-6 h-6 mr-2 text-primary-600" />
            Proporción de Estilos
          </h2>
          <div className="h-64">
            <Doughnut 
              data={distributionChartData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: {
                    position: 'bottom'
                  }
                }
              }}
            />
          </div>
        </div>
      </div>

      {/* Learning Styles Table */}
      <div className="bg-white rounded-xl shadow-lg p-8 mb-8">
        <h2 className="text-2xl font-semibold text-gray-900 mb-6 flex items-center">
          <Users className="w-6 h-6 mr-2 text-primary-600" />
          Estilos de Aprendizaje por Estudiante
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Estudiante</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Email</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Estilo</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Confianza</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Fecha</th>
              </tr>
            </thead>
            <tbody>
              {learningStyles && learningStyles.length > 0 ? (
                learningStyles.map((style: any, index: number) => {
                  const StyleIcon = getStyleIcon(style.style_type)
                  return (
                    <tr key={index} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-4 px-4 font-medium text-gray-900">
                        {style.student_name}
                      </td>
                      <td className="py-4 px-4 text-gray-600">
                        {style.student_email}
                      </td>
                      <td className="py-4 px-4">
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold ${getStyleColor(style.style_type)}`}>
                          <StyleIcon className="w-4 h-4 mr-2" />
                          {style.style_name}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <span className="font-semibold text-gray-900">
                          {(style.confidence * 100).toFixed(0)}%
                        </span>
                      </td>
                      <td className="py-4 px-4 text-gray-600">
                        {new Date(style.created_at).toLocaleDateString()}
                      </td>
                    </tr>
                  )
                })
              ) : (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-gray-500">
                    No hay resultados disponibles aún
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recent Test Results */}
      <div className="bg-white rounded-xl shadow-lg p-8">
        <h2 className="text-2xl font-semibold text-gray-900 mb-6 flex items-center">
          <FileText className="w-6 h-6 mr-2 text-primary-600" />
          Resultados Recientes de Tests
        </h2>
        <div className="space-y-4">
          {testResults && testResults.length > 0 ? (
            testResults.slice(0, 10).map((result: any, index: number) => (
              <div
                key={index}
                className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center">
                  <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center mr-4">
                    <span className="text-primary-600 font-semibold">
                      {result.student_name.charAt(0)}
                    </span>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">{result.student_name}</p>
                    <p className="text-sm text-gray-600">{result.test_title}</p>
                  </div>
                </div>
                <div className="flex items-center gap-6">
                  {result.learning_style && (
                    <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getStyleColor(result.learning_style.style_type)}`}>
                      {result.learning_style.style_type}
                    </span>
                  )}
                  <span className="font-semibold text-gray-900">
                    {result.score.toFixed(1)}%
                  </span>
                  <span className="text-sm text-gray-500 flex items-center">
                    <Calendar className="w-4 h-4 mr-1" />
                    {result.completed_at ? new Date(result.completed_at).toLocaleDateString() : 'N/A'}
                  </span>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-8 text-gray-500">
              No hay resultados de tests disponibles aún
            </div>
          )}
        </div>
      </div>
        </>
      )}

      {/* Students Tab */}
      {activeTab === 'students' && !selectedStudent && (
        <div className="bg-white rounded-xl shadow-lg p-8">
          <div className="mb-6">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4 flex items-center">
              <Users className="w-6 h-6 mr-2 text-primary-600" />
              Lista de Estudiantes
            </h2>
            
            {/* Search Bar */}
            <div className="relative mb-6">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Buscar por nombre o email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
              />
            </div>

            {/* Students List */}
            <div className="space-y-3">
              {filteredStudents.length > 0 ? (
                filteredStudents.map((student: any) => {
                  // Get student's test results and learning style
                  const studentTestResults = testResults?.filter((r: any) => r.student_id === student.id) || []
                  const studentLearningStyle = learningStyles?.find((ls: any) => ls.student_email === student.email)
                  const avgScore = studentTestResults.length > 0
                    ? studentTestResults.reduce((sum: number, r: any) => sum + r.score, 0) / studentTestResults.length
                    : 0

                  return (
                    <div
                      key={student.id}
                      onClick={() => setSelectedStudent(student.id)}
                      className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
                    >
                      <div className="flex items-center flex-1">
                        <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center mr-4">
                          <span className="text-primary-600 font-bold text-lg">
                            {student.full_name?.charAt(0) || 'U'}
                          </span>
                        </div>
                        <div className="flex-1">
                          <p className="font-semibold text-gray-900">{student.full_name}</p>
                          <div className="flex items-center mt-1">
                            <Mail className="w-4 h-4 text-gray-400 mr-1" />
                            <p className="text-sm text-gray-600">{student.email}</p>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-6">
                        <div className="text-right">
                          <p className="text-sm text-gray-600">Tests</p>
                          <p className="font-semibold text-gray-900">{studentTestResults.length}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm text-gray-600">Promedio</p>
                          <p className="font-semibold text-gray-900">
                            {avgScore > 0 ? avgScore.toFixed(1) : '-'}%
                          </p>
                        </div>
                        {studentLearningStyle && (
                          <div>
                            <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold ${getStyleColor(studentLearningStyle.style_type)}`}>
                              {studentLearningStyle.style_name}
                            </span>
                          </div>
                        )}
                        <ChevronRight className="w-5 h-5 text-gray-400" />
                      </div>
                    </div>
                  )
                })
              ) : (
                <div className="text-center py-12 text-gray-500">
                  {searchTerm ? (
                    <>
                      <Search className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                      <p>No se encontraron estudiantes que coincidan con "{searchTerm}"</p>
                    </>
                  ) : (
                    <>
                      <Users className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                      <p>No hay estudiantes registrados aún</p>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default TeacherDashboardPage

