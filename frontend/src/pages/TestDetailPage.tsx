import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation } from '@tanstack/react-query'
import api from '../config/api'
import { Clock, CheckCircle } from 'lucide-react'

interface Question {
  id: number
  question_text: string
  question_type: string
  options: any
  points: number
  order: number
}

const TestDetailPage = () => {
  const { testId } = useParams<{ testId: string }>()
  const navigate = useNavigate()
  const [answers, setAnswers] = useState<Record<string, any>>({})
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [timeStarted] = useState(new Date())

  const { data: test } = useQuery({
    queryKey: ['test', testId],
    queryFn: async () => {
      const response = await api.get(`/tests/${testId}`)
      return response.data
    },
  })

  const { data: questions } = useQuery({
    queryKey: ['test-questions', testId],
    queryFn: async () => {
      const response = await api.get(`/tests/${testId}/questions`)
      return response.data
    },
    enabled: !!testId,
  })

  const submitMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await api.post('/tests/submit', data)
      return response.data
    },
    onSuccess: () => {
      navigate('/reports')
    },
  })

  const handleAnswer = (questionId: number, answer: any) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: answer,
    }))
  }

  const handleNext = () => {
    if (currentQuestion < (questions?.length || 0) - 1) {
      setCurrentQuestion(currentQuestion + 1)
    }
  }

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1)
    }
  }

  const handleSubmit = () => {
    const timeTaken = Math.floor((new Date().getTime() - timeStarted.getTime()) / 60000)
    submitMutation.mutate({
      test_id: parseInt(testId || '0'),
      answers,
      time_taken_minutes: timeTaken,
    })
  }

  if (!test || !questions) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  const question = questions[currentQuestion] as Question
  const progress = ((currentQuestion + 1) / questions.length) * 100
  const allAnswered = Object.keys(answers).length === questions.length

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="bg-white rounded-xl shadow-md p-6 mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">{test.title}</h1>
        <p className="text-gray-600 mb-4">{test.description}</p>
        <div className="flex items-center justify-between">
          <div className="flex items-center text-sm text-gray-500">
            <Clock className="w-4 h-4 mr-1" />
            Pregunta {currentQuestion + 1} de {questions.length}
          </div>
          <div className="w-64 bg-gray-200 rounded-full h-2">
            <div
              className="bg-primary-600 h-2 rounded-full transition-all"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </div>
      </div>

      {/* Question */}
      <div className="bg-white rounded-xl shadow-md p-8 mb-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-6">
          {question.question_text}
        </h2>

        {question.question_type === 'multiple_choice' && question.options && (
          <div className="space-y-3">
            {Object.entries(question.options).map(([key, value]: [string, any]) => (
              <label
                key={key}
                className={`flex items-center p-4 border-2 rounded-lg cursor-pointer transition-colors ${
                  answers[question.id] === key
                    ? 'border-primary-600 bg-primary-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <input
                  type="radio"
                  name={`question-${question.id}`}
                  value={key}
                  checked={answers[question.id] === key}
                  onChange={() => handleAnswer(question.id, key)}
                  className="mr-3"
                />
                <span className="text-gray-900">{value}</span>
              </label>
            ))}
          </div>
        )}

        {question.question_type === 'scale' && (
          <div className="space-y-4">
            <div className="flex justify-between text-sm text-gray-600 mb-2">
              <span>Muy en desacuerdo</span>
              <span>Muy de acuerdo</span>
            </div>
            <div className="flex justify-between">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  onClick={() => handleAnswer(question.id, value.toString())}
                  className={`w-12 h-12 rounded-full font-semibold transition-colors ${
                    answers[question.id] === value.toString()
                      ? 'bg-primary-600 text-white'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  {value}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Navigation */}
      <div className="flex justify-between">
        <button
          onClick={handlePrevious}
          disabled={currentQuestion === 0}
          className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Anterior
        </button>

        {currentQuestion === questions.length - 1 ? (
          <button
            onClick={handleSubmit}
            disabled={!allAnswered || submitMutation.isPending}
            className="px-6 py-3 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
          >
            {submitMutation.isPending ? (
              'Enviando...'
            ) : (
              <>
                Finalizar Test
                <CheckCircle className="ml-2 w-5 h-5" />
              </>
            )}
          </button>
        ) : (
          <button
            onClick={handleNext}
            className="px-6 py-3 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 transition-colors"
          >
            Siguiente
          </button>
        )}
      </div>
    </div>
  )
}

export default TestDetailPage

