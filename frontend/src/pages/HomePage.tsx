import { Link } from 'react-router-dom'
import { ArrowRight, BookOpen, Brain, TrendingUp, Users } from 'lucide-react'

const HomePage = () => {
  const features = [
    {
      icon: Brain,
      title: 'Identifica tu Estilo de Aprendizaje',
      description: 'Descubre cómo aprendes mejor mediante tests personalizados',
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
    },
    {
      icon: BookOpen,
      title: 'Métodos de Estudio Personalizados',
      description: 'Recibe recomendaciones adaptadas a tu estilo de aprendizaje',
      color: 'text-green-600',
      bgColor: 'bg-green-100',
    },
    {
      icon: TrendingUp,
      title: 'Seguimiento de Progreso',
      description: 'Visualiza tu evolución y mejora continua',
      color: 'text-purple-600',
      bgColor: 'bg-purple-100',
    },
    {
      icon: Users,
      title: 'Panel para Docentes',
      description: 'Accede a informes y análisis de tus estudiantes',
      color: 'text-orange-600',
      bgColor: 'bg-orange-100',
    },
  ]

  return (
    <div className="max-w-7xl mx-auto">
      {/* Hero Section */}
      <div className="text-center mb-12">
        <h1 className="text-5xl font-bold text-gray-900 mb-4">
          Bienvenido al Asistente de IA
        </h1>
        <p className="text-xl text-gray-600 mb-8">
          Optimiza tu aprendizaje de programación con inteligencia artificial
        </p>
        <div className="flex justify-center gap-4">
          <Link
            to="/learning-style-test"
            className="px-6 py-3 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 transition-colors flex items-center"
          >
            Identificar Mi Estilo de Aprendizaje
            <ArrowRight className="ml-2 w-5 h-5" />
          </Link>
          <Link
            to="/tests"
            className="px-6 py-3 bg-white text-primary-600 border-2 border-primary-600 rounded-lg font-semibold hover:bg-primary-50 transition-colors"
          >
            Ver Todos los Tests
          </Link>
        </div>
      </div>

      {/* Features Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
        {features.map((feature, index) => {
          const Icon = feature.icon
          return (
            <div
              key={index}
              className="bg-white p-6 rounded-xl shadow-md hover:shadow-lg transition-shadow"
            >
              <div className={`w-12 h-12 ${feature.bgColor} rounded-lg flex items-center justify-center mb-4`}>
                <Icon className={`w-6 h-6 ${feature.color}`} />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                {feature.title}
              </h3>
              <p className="text-gray-600">{feature.description}</p>
            </div>
          )
        })}
      </div>

      {/* CTA Section */}
      <div className="bg-gradient-to-r from-primary-600 to-primary-700 rounded-xl p-8 text-white text-center">
        <h2 className="text-3xl font-bold mb-4">
          ¿Listo para mejorar tu aprendizaje?
        </h2>
        <p className="text-lg mb-6 opacity-90">
          Completa un test y descubre tu estilo de aprendizaje personalizado
        </p>
        <Link
          to="/tests"
          className="inline-block px-8 py-3 bg-white text-primary-600 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
        >
          Comenzar Ahora
        </Link>
      </div>
    </div>
  )
}

export default HomePage

