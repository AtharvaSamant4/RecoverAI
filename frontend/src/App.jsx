import React from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import useStore from './store/useStore'
import LoginPage from './pages/LoginPage'
import PatientDashboard from './pages/PatientDashboard'
import DoctorDashboard from './pages/DoctorDashboard'
import CaregiverPortal from './pages/CaregiverPortal'
import LandingPage from './pages/LandingPage'

const AppToasts = () => {
  const toasts = useStore(state => state.toasts)
  
  if (toasts.length === 0) return null
  
  return (
    <div className="fixed bottom-6 right-6 z-[100] flex flex-col space-y-3 pointer-events-none">
      {toasts.map(t => {
        let colors = 'bg-gray-900 text-white'
        if (t.type === 'success') colors = 'bg-green-600 text-white'
        if (t.type === 'error') colors = 'bg-red-600 text-white'
        if (t.type === 'info') colors = 'bg-indigo-600 text-white'
        
        return (
          <div key={t.id} className={`${colors} px-5 py-3 rounded-xl shadow-xl flex items-center font-semibold text-sm animate-[slideIn_0.3s_ease-out] pointer-events-auto max-w-sm`}>
            {t.message}
          </div>
        )
      })}
    </div>
  )
}

const ProtectedRoute = ({ children, allowedRoute }) => {
  const user = useStore(state => state.user)
  if (!user) return <Navigate to="/login" replace />
  if (allowedRoute && user.role !== allowedRoute) {
    if (user.role === 'patient') return <Navigate to="/patient" replace />
    if (user.role === 'doctor') return <Navigate to="/doctor" replace />
    if (user.role === 'caregiver') return <Navigate to="/caregiver" replace />
  }
  return children
}

const App = () => {
  return (
    <Router>
      <AppToasts />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        
        <Route path="/patient" element={
          <ProtectedRoute allowedRoute="patient">
            <PatientDashboard />
          </ProtectedRoute>
        } />
        
        <Route path="/doctor" element={
          <ProtectedRoute allowedRoute="doctor">
            <DoctorDashboard />
          </ProtectedRoute>
        } />
        
        <Route path="/caregiver" element={
          <ProtectedRoute allowedRoute="caregiver">
            <CaregiverPortal />
          </ProtectedRoute>
        } />
        
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  )
}

export default App
