import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '../config/api'
import { useAuth } from '../contexts/AuthContext'
import { 
  User, 
  Mail, 
  Save, 
  Edit, 
  Calendar, 
  Award, 
  FileText, 
  Brain, 
  TrendingUp,
  X,
  Camera,
  CheckCircle,
  GraduationCap,
  UserCircle
} from 'lucide-react'
import { useState } from 'react'

const ProfilePage = () => {
  const { user: firebaseUser, loading: authLoading } = useAuth()
  const queryClient = useQueryClient()
  const [isEditing, setIsEditing] = useState(false)
  const [formData, setFormData] = useState({
    full_name: '',
    bio: '',
    avatar_url: '',
  })

  const { data: profile, isLoading: profileLoading, error: profileError } = useQuery({
    queryKey: ['student-profile'],
    queryFn: async () => {
      try {
        // Ensure user is authenticated before making request
        if (!firebaseUser) {
          throw new Error('Usuario no autenticado. Por favor, inicia sesión.')
        }
        
        // Get fresh token
        const token = await firebaseUser.getIdToken(true)
        if (!token) {
          throw new Error('No se pudo obtener el token de autenticación')
        }
        
        const response = await api.get('/students/me', {
          headers: {
            Authorization: `Bearer ${token}`
          }
        })
        return response.data
      } catch (error: any) {
        console.error('Error loading profile:', error)
        console.error('Error details:', {
          message: error.message,
          response: error.response?.data,
          status: error.response?.status,
          user: firebaseUser?.email
        })
        throw error
      }
    },
    onSuccess: (data) => {
      setFormData({
        full_name: data.full_name || '',
        bio: data.bio || '',
        avatar_url: data.avatar_url || '',
      })
    },
    enabled: !!firebaseUser, // Only run if user is authenticated
    retry: 1,
    refetchOnWindowFocus: false
  })

  // Get user statistics
  const { data: statistics, isLoading: statisticsLoading } = useQuery({
    queryKey: ['user-statistics'],
    queryFn: async () => {
      try {
        const [testResultsResponse, learningStylesResponse] = await Promise.all([
          api.get('/tests/results/student/me').catch((err) => {
            console.log('Error loading test results:', err)
            return { data: [] }
          }),
          api.get('/learning-styles/me').catch((err) => {
            console.log('Error loading learning style:', err)
            return { data: null }
          })
        ])
        
        const testResults = testResultsResponse.data || []
        let learningStyle = null
        
        try {
          if (learningStylesResponse.data) {
            learningStyle = learningStylesResponse.data
          }
        } catch (error) {
          // Learning style might not exist yet
          learningStyle = null
        }
        
        const totalTests = testResults.length
        const avgScore = totalTests > 0
          ? testResults.reduce((sum: number, r: any) => sum + (r.score || 0), 0) / totalTests
          : 0
        const bestScore = totalTests > 0
          ? Math.max(...testResults.map((r: any) => r.score || 0))
          : 0
        
        return {
          totalTests,
          avgScore,
          bestScore,
          learningStyle
        }
      } catch (error) {
        console.error('Error loading statistics:', error)
        return {
          totalTests: 0,
          avgScore: 0,
          bestScore: 0,
          learningStyle: null
        }
      }
    },
    enabled: !!profile,
    retry: 1,
    refetchOnWindowFocus: false
  })

  const updateMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await api.put('/students/me', data)
      return response.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['student-profile'] })
      setIsEditing(false)
      // Show success message (you could use a toast library here)
      alert('Perfil actualizado exitosamente')
    },
    onError: (error: any) => {
      console.error('Error updating profile:', error)
      alert('Error al actualizar el perfil. Por favor, intenta nuevamente.')
    },
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    updateMutation.mutate(formData)
  }

  const getRoleBadge = (role: string) => {
    const roleConfig = {
      student: { label: 'Estudiante', color: 'bg-blue-100 text-blue-800', icon: User },
      teacher: { label: 'Docente', color: 'bg-purple-100 text-purple-800', icon: GraduationCap },
      admin: { label: 'Administrador', color: 'bg-red-100 text-red-800', icon: Award }
    }
    
    const config = roleConfig[role as keyof typeof roleConfig] || roleConfig.student
    const Icon = config.icon
    
    return (
      <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold ${config.color}`}>
        <Icon className="w-4 h-4 mr-1" />
        {config.label}
      </span>
    )
  }

  const getLearningStyleBadge = (styleType: string) => {
    const styleConfig: Record<string, { label: string; color: string }> = {
      visual: { label: 'Visual', color: 'bg-blue-100 text-blue-800' },
      auditory: { label: 'Auditivo', color: 'bg-green-100 text-green-800' },
      kinesthetic: { label: 'Kinestésico', color: 'bg-orange-100 text-orange-800' },
      reading: { label: 'Lectura/Escritura', color: 'bg-purple-100 text-purple-800' }
    }
    
    const config = styleConfig[styleType] || { label: styleType, color: 'bg-gray-100 text-gray-800' }
    
    return (
      <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold ${config.color}`}>
        <Brain className="w-4 h-4 mr-1" />
        {config.label}
      </span>
    )
  }

  // Wait for auth to load
  if (authLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Verificando autenticación...</p>
        </div>
      </div>
    )
  }

  // Check if user is authenticated
  if (!firebaseUser) {
    return (
      <div className="max-w-6xl mx-auto">
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-8 text-center">
          <h2 className="text-2xl font-semibold text-yellow-800 mb-4">
            No estás autenticado
          </h2>
          <p className="text-yellow-600 mb-4">
            Por favor, inicia sesión para ver tu perfil.
          </p>
          <a
            href="/login"
            className="inline-block px-6 py-2 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 transition-colors"
          >
            Ir a Iniciar Sesión
          </a>
        </div>
      </div>
    )
  }

  if (profileLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Cargando perfil...</p>
        </div>
      </div>
    )
  }

  if (profileError) {
    return (
      <div className="max-w-6xl mx-auto">
        <div className="bg-red-50 border border-red-200 rounded-xl p-8 text-center">
          <h2 className="text-2xl font-semibold text-red-800 mb-4">
            Error al cargar el perfil
          </h2>
          <p className="text-red-600 mb-4">
            {profileError instanceof Error 
              ? profileError.message 
              : 'No se pudo cargar la información del perfil'}
          </p>
          <button
            onClick={() => window.location.reload()}
            className="px-6 py-2 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 transition-colors"
          >
            Recargar página
          </button>
        </div>
      </div>
    )
  }

  if (!profile) {
    return (
      <div className="max-w-6xl mx-auto">
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-8 text-center">
          <h2 className="text-2xl font-semibold text-yellow-800 mb-4">
            Perfil no encontrado
          </h2>
          <p className="text-yellow-600">
            No se encontró información del perfil. Por favor, intenta recargar la página.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Mi Perfil</h1>
        <p className="text-gray-600">Gestiona tu información personal y visualiza tus estadísticas</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Profile Info */}
        <div className="lg:col-span-2 space-y-6">
          {/* Profile Card */}
          <div className="bg-white rounded-xl shadow-md p-8">
            {/* Header */}
            <div className="flex items-start justify-between mb-6">
              <div className="flex items-center">
                <div className="relative">
                  <div className="w-24 h-24 bg-primary-100 rounded-full flex items-center justify-center mr-6 overflow-hidden">
                    {profile.avatar_url ? (
                      <img
                        src={profile.avatar_url}
                        alt={profile.full_name}
                        className="w-24 h-24 rounded-full object-cover"
                      />
                    ) : (
                      <UserCircle className="w-16 h-16 text-primary-600" />
                    )}
                  </div>
                  {isEditing && (
                    <button
                      type="button"
                      className="absolute bottom-0 right-6 w-8 h-8 bg-primary-600 rounded-full flex items-center justify-center text-white hover:bg-primary-700 transition-colors"
                      onClick={() => {
                        const url = prompt('Ingresa la URL de tu avatar:')
                        if (url) {
                          setFormData({ ...formData, avatar_url: url })
                        }
                      }}
                    >
                      <Camera className="w-4 h-4" />
                    </button>
                  )}
                </div>
                <div>
                  <h2 className="text-2xl font-semibold text-gray-900">
                    {isEditing ? (
                      <input
                        type="text"
                        value={formData.full_name}
                        onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                        className="text-2xl font-semibold border-b-2 border-primary-500 focus:outline-none"
                      />
                    ) : (
                      profile.full_name
                    )}
                  </h2>
                  <div className="flex items-center gap-3 mt-2">
                    <p className="text-gray-600 flex items-center">
                      <Mail className="w-4 h-4 mr-2" />
                      {firebaseUser?.email}
                    </p>
                    {getRoleBadge(profile.role)}
                  </div>
                  {profile.created_at && (
                    <p className="text-sm text-gray-500 flex items-center mt-2">
                      <Calendar className="w-4 h-4 mr-1" />
                      Miembro desde {new Date(profile.created_at).toLocaleDateString('es-ES', { 
                        year: 'numeric', 
                        month: 'long', 
                        day: 'numeric' 
                      })}
                    </p>
                  )}
                </div>
              </div>
              {!isEditing && (
                <button
                  type="button"
                  onClick={() => setIsEditing(true)}
                  className="flex items-center px-4 py-2 text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                >
                  <Edit className="w-4 h-4 mr-2" />
                  Editar
                </button>
              )}
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Bio */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Biografía
                </label>
                {isEditing ? (
                  <textarea
                    value={formData.bio}
                    onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                    rows={4}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none text-gray-900 resize-none"
                    placeholder="Cuéntanos sobre ti..."
                  />
                ) : (
                  <p className="text-gray-900 whitespace-pre-wrap">
                    {profile.bio || (
                      <span className="text-gray-400 italic">No has agregado una biografía aún</span>
                    )}
                  </p>
                )}
              </div>

              {/* Avatar URL */}
              {isEditing && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    URL del Avatar
                  </label>
                  <input
                    type="url"
                    value={formData.avatar_url}
                    onChange={(e) => setFormData({ ...formData, avatar_url: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none text-gray-900"
                    placeholder="https://ejemplo.com/avatar.jpg"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Ingresa una URL de imagen para tu avatar
                  </p>
                </div>
              )}

              {/* Action Buttons */}
              {isEditing && (
                <div className="flex gap-4 pt-4 border-t border-gray-200">
                  <button
                    type="submit"
                    disabled={updateMutation.isPending}
                    className="flex items-center px-6 py-3 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {updateMutation.isPending ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        Guardando...
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4 mr-2" />
                        Guardar Cambios
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsEditing(false)
                      setFormData({
                        full_name: profile.full_name || '',
                        bio: profile.bio || '',
                        avatar_url: profile.avatar_url || '',
                      })
                    }}
                    className="flex items-center px-6 py-3 bg-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
                  >
                    <X className="w-4 h-4 mr-2" />
                    Cancelar
                  </button>
                </div>
              )}
            </form>
          </div>
        </div>

        {/* Right Column - Statistics */}
        <div className="space-y-6">
          {/* Statistics Card */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Estadísticas</h3>
            {statisticsLoading ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
                  <div className="flex items-center">
                    <FileText className="w-8 h-8 text-blue-600 mr-3" />
                    <div>
                      <p className="text-sm text-gray-600">Tests Completados</p>
                      <p className="text-2xl font-bold text-gray-900">
                        {statistics?.totalTests || 0}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
                  <div className="flex items-center">
                    <TrendingUp className="w-8 h-8 text-green-600 mr-3" />
                    <div>
                      <p className="text-sm text-gray-600">Promedio</p>
                      <p className="text-2xl font-bold text-gray-900">
                        {statistics?.avgScore ? statistics.avgScore.toFixed(1) : '0.0'}%
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between p-4 bg-yellow-50 rounded-lg">
                  <div className="flex items-center">
                    <Award className="w-8 h-8 text-yellow-600 mr-3" />
                    <div>
                      <p className="text-sm text-gray-600">Mejor Calificación</p>
                      <p className="text-2xl font-bold text-gray-900">
                        {statistics?.bestScore ? statistics.bestScore.toFixed(1) : '0.0'}%
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Learning Style Card */}
          {statistics?.learningStyle && (
            <div className="bg-white rounded-xl shadow-md p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <Brain className="w-5 h-5 mr-2 text-primary-600" />
                Estilo de Aprendizaje
              </h3>
              <div className="space-y-3">
                {getLearningStyleBadge(statistics.learningStyle.style_type)}
                {statistics.learningStyle.confidence && (
                  <div className="mt-3">
                    <p className="text-sm text-gray-600 mb-1">Confianza</p>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-primary-600 h-2 rounded-full"
                        style={{ width: `${(statistics.learningStyle.confidence * 100)}%` }}
                      ></div>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      {(statistics.learningStyle.confidence * 100).toFixed(0)}%
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Account Info */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Información de Cuenta</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Estado:</span>
                <span className={`font-semibold ${profile.is_active ? 'text-green-600' : 'text-red-600'}`}>
                  {profile.is_active ? (
                    <span className="flex items-center">
                      <CheckCircle className="w-4 h-4 mr-1" />
                      Activo
                    </span>
                  ) : (
                    'Inactivo'
                  )}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Verificado:</span>
                <span className={`font-semibold ${profile.is_verified ? 'text-green-600' : 'text-gray-400'}`}>
                  {profile.is_verified ? 'Sí' : 'No'}
                </span>
              </div>
              {profile.role && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Rol:</span>
                  <span className="font-semibold text-gray-900">
                    {profile.role === 'student' ? 'Estudiante' : profile.role === 'teacher' ? 'Docente' : 'Administrador'}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProfilePage

