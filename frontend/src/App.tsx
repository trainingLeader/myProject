import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import { ProtectedRoute } from './components/auth/ProtectedRoute'
import Layout from './components/layout/Layout'
import HomePage from './pages/HomePage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import DashboardPage from './pages/DashboardPage'
import TestsPage from './pages/TestsPage'
import TestDetailPage from './pages/TestDetailPage'
import LearningStyleTestPage from './pages/LearningStyleTestPage'
import ReportsPage from './pages/ReportsPage'
import RecommendationsPage from './pages/RecommendationsPage'
import ProfilePage from './pages/ProfilePage'
import TeacherDashboardPage from './pages/TeacherDashboardPage'

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>
            }
          >
            <Route index element={<HomePage />} />
            <Route path="dashboard" element={<DashboardPage />} />
            <Route path="tests" element={<TestsPage />} />
            <Route path="tests/:testId" element={<TestDetailPage />} />
            <Route path="learning-style-test" element={<LearningStyleTestPage />} />
            <Route path="reports" element={<ReportsPage />} />
            <Route path="recommendations" element={<RecommendationsPage />} />
            <Route path="profile" element={<ProfilePage />} />
            <Route path="teacher" element={<TeacherDashboardPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  )
}

export default App

