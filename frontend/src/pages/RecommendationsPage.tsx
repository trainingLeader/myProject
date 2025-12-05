import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '../config/api'
import { Lightbulb, CheckCircle, ExternalLink, Star } from 'lucide-react'
import { useState } from 'react'

interface Recommendation {
  id: number
  title: string
  description: string
  category: string
  priority: number
  estimated_impact: number
  resources: any
  is_applied: boolean
  effectiveness_score: number | null
  created_at: string
}

const RecommendationsPage = () => {
  const queryClient = useQueryClient()
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)

  const { data: recommendations, isLoading } = useQuery({
    queryKey: ['recommendations', selectedCategory],
    queryFn: async () => {
      const params = selectedCategory ? { category: selectedCategory } : {}
      const response = await api.get('/recommendations/me', { params })
      return response.data
    },
  })

  const applyMutation = useMutation({
    mutationFn: async ({ id, effectiveness_score }: { id: number; effectiveness_score?: number }) => {
      const response = await api.put(`/recommendations/${id}/apply`, {
        effectiveness_score,
      })
      return response.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['recommendations'] })
    },
  })

  const getPriorityColor = (priority: number) => {
    if (priority >= 8) return 'bg-red-100 text-red-800'
    if (priority >= 5) return 'bg-yellow-100 text-yellow-800'
    return 'bg-blue-100 text-blue-800'
  }

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'study_method':
        return 'bg-purple-100 text-purple-800'
      case 'technique':
        return 'bg-green-100 text-green-800'
      case 'resource':
        return 'bg-blue-100 text-blue-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  const categories = ['study_method', 'technique', 'resource']
  const appliedCount = recommendations?.filter((r: Recommendation) => r.is_applied).length || 0
  const pendingCount = recommendations?.filter((r: Recommendation) => !r.is_applied).length || 0

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Recomendaciones Personalizadas
        </h1>
        <p className="text-gray-600">
          Recomendaciones basadas en tu estilo de aprendizaje y análisis cognitivo
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total</p>
              <p className="text-3xl font-bold text-gray-900">
                {recommendations?.length || 0}
              </p>
            </div>
            <Lightbulb className="w-12 h-12 text-primary-600" />
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Aplicadas</p>
              <p className="text-3xl font-bold text-green-600">{appliedCount}</p>
            </div>
            <CheckCircle className="w-12 h-12 text-green-600" />
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Pendientes</p>
              <p className="text-3xl font-bold text-yellow-600">{pendingCount}</p>
            </div>
            <Star className="w-12 h-12 text-yellow-600" />
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="mb-6 flex gap-2">
        <button
          onClick={() => setSelectedCategory(null)}
          className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
            selectedCategory === null
              ? 'bg-primary-600 text-white'
              : 'bg-white text-gray-700 hover:bg-gray-100'
          }`}
        >
          Todas
        </button>
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
              selectedCategory === cat
                ? 'bg-primary-600 text-white'
                : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            {cat === 'study_method' ? 'Método de Estudio' : cat === 'technique' ? 'Técnica' : 'Recurso'}
          </button>
        ))}
      </div>

      {/* Recommendations List */}
      <div className="space-y-4">
        {recommendations && recommendations.length > 0 ? (
          recommendations
            .sort((a: Recommendation, b: Recommendation) => b.priority - a.priority)
            .map((recommendation: Recommendation) => (
              <div
                key={recommendation.id}
                className={`bg-white rounded-xl shadow-md p-6 ${
                  recommendation.is_applied ? 'border-l-4 border-green-500' : ''
                }`}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="text-xl font-semibold text-gray-900">
                        {recommendation.title}
                      </h3>
                      <span
                        className={`px-2 py-1 text-xs font-semibold rounded-full ${getCategoryColor(
                          recommendation.category
                        )}`}
                      >
                        {recommendation.category}
                      </span>
                      <span
                        className={`px-2 py-1 text-xs font-semibold rounded-full ${getPriorityColor(
                          recommendation.priority
                        )}`}
                      >
                        Prioridad: {recommendation.priority}
                      </span>
                    </div>
                    <p className="text-gray-600 mb-4">{recommendation.description}</p>
                    {recommendation.resources && (
                      <div className="mt-4">
                        <p className="text-sm font-semibold text-gray-700 mb-2">Recursos:</p>
                        <div className="flex flex-wrap gap-2">
                          {Array.isArray(recommendation.resources) &&
                            recommendation.resources.map((resource: any, idx: number) => (
                              <a
                                key={idx}
                                href={resource.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center px-3 py-1 bg-primary-100 text-primary-700 rounded-lg text-sm hover:bg-primary-200 transition-colors"
                              >
                                {resource.name}
                                <ExternalLink className="w-3 h-3 ml-1" />
                              </a>
                            ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
                {!recommendation.is_applied && (
                  <button
                    onClick={() => applyMutation.mutate({ id: recommendation.id })}
                    disabled={applyMutation.isPending}
                    className="px-6 py-2 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 transition-colors disabled:opacity-50"
                  >
                    Marcar como Aplicada
                  </button>
                )}
                {recommendation.is_applied && (
                  <div className="flex items-center text-green-600">
                    <CheckCircle className="w-5 h-5 mr-2" />
                    <span className="font-semibold">Aplicada</span>
                  </div>
                )}
              </div>
            ))
        ) : (
          <div className="bg-white rounded-xl shadow-md p-12 text-center">
            <Lightbulb className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              No hay recomendaciones disponibles
            </h3>
            <p className="text-gray-600">
              Completa un test para recibir recomendaciones personalizadas.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

export default RecommendationsPage

