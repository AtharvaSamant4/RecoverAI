import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import useStore from '../store/useStore'
import { Brain, Activity, Heart, User, Sparkles } from 'lucide-react'

const LoginPage = () => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const login = useStore(state => state.login)
  const navigate = useNavigate()

  const handleLogin = async (e) => {
    e.preventDefault()
    setIsLoading(true)
    try {
      const user = await login(email, password)
      setTimeout(() => {
        if (user.role === 'patient') navigate('/patient')
        if (user.role === 'doctor') navigate('/doctor')
        if (user.role === 'caregiver') navigate('/caregiver')
      }, 500)
    } catch (err) {
      setError('Invalid credentials')
      setIsLoading(false)
    }
  }

  const quickLogin = async (roleEmail) => {
    setIsLoading(true)
    try {
      const user = await login(roleEmail, 'demo123')
      setTimeout(() => {
        if (user.role === 'patient') navigate('/patient')
        if (user.role === 'doctor') navigate('/doctor')
        if (user.role === 'caregiver') navigate('/caregiver')
      }, 500)
    } catch (err) {
      setError('Login failed')
      setIsLoading(false)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center">
          <div className="w-16 h-16 relative">
            <div className="absolute inset-0 bg-indigo-200 rounded-full animate-ping opacity-75"></div>
            <div className="relative flex items-center justify-center w-16 h-16 bg-indigo-600 rounded-full text-white">
              <Brain size={32} />
            </div>
          </div>
          <h2 className="mt-4 text-xl font-bold text-gray-800">Loading RecoverAI...</h2>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 via-white to-purple-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl w-full grid grid-cols-1 md:grid-cols-2 gap-8 bg-white/60 backdrop-blur-xl rounded-3xl shadow-xl border border-white/40 p-2 overflow-hidden items-center">
        
        {/* Left Side: Branding */}
        <div className="bg-indigo-600 rounded-2xl p-10 h-full flex flex-col justify-center text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 -mt-16 -mr-16 text-indigo-500/30">
            <Sparkles size={250} />
          </div>
          <div className="relative z-10 flex flex-col items-start w-full">
            <div className="w-16 h-16 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center mb-6">
              <Brain size={36} className="text-white" />
            </div>
            <h1 className="text-4xl font-extrabold tracking-tight mb-2">RecoverAI</h1>
            <p className="text-indigo-100 text-lg mb-8 font-medium">AI-Powered Post-Discharge Clinical Companion.</p>
            <div className="space-y-4">
              <div className="flex items-center space-x-3 text-indigo-100">
                <Activity size={20} className="text-green-300" /> 
                <span>Monitor vitals & symptoms locally.</span>
              </div>
              <div className="flex items-center space-x-3 text-indigo-100">
                <Brain size={20} className="text-purple-300" />
                <span>Track Cognitive Load via speech.</span>
              </div>
              <div className="flex items-center space-x-3 text-indigo-100">
                 <Heart size={20} className="text-red-300" />
                 <span>Automated Alert triage for Doctors.</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Login Form */}
        <div className="p-8 w-full max-w-md mx-auto relative">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">Welcome Back</h2>
          
          <form className="space-y-6" onSubmit={handleLogin}>
            <div className="space-y-4">
              <div>
                <input
                  id="email-address"
                  name="email"
                  type="email"
                  required
                  className="appearance-none relative block w-full px-4 py-3 border border-gray-200 placeholder-gray-400 text-gray-900 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all sm:text-sm bg-gray-50/50 focus:bg-white"
                  placeholder="Email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div>
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  className="appearance-none relative block w-full px-4 py-3 border border-gray-200 placeholder-gray-400 text-gray-900 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all sm:text-sm bg-gray-50/50 focus:bg-white"
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            {error && <p className="text-red-500 text-sm text-center font-medium animate-pulse">{error}</p>}

            <div>
              <button
                type="submit"
                className="w-full flex justify-center py-3 px-4 border border-transparent text-sm font-bold rounded-xl text-white bg-indigo-600 hover:bg-indigo-700 shadow-md hover:shadow-lg transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              >
                Sign In
              </button>
            </div>
          </form>

          <div className="mt-8">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-200" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-3 bg-white text-gray-400 font-medium">Demo Credentials</span>
              </div>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-3">
              <button onClick={() => quickLogin('patient@demo.com')} className="w-full flex items-center justify-between px-4 py-3 border border-gray-200 shadow-sm text-sm font-bold rounded-xl text-gray-700 bg-white hover:border-indigo-300 hover:bg-indigo-50 transition-all group">
                <div className="flex items-center text-left">
                  <User size={18} className="mr-3 text-indigo-500 group-hover:scale-110 transition-transform" /> 
                  <div>
                    <div className="text-gray-900">Raj Mehta (Patient)</div>
                    <div className="text-xs text-red-500 font-medium">Cognitive Decline + Alerts</div>
                  </div>
                </div>
              </button>
              
              <button onClick={() => quickLogin('priya@demo.com')} className="w-full flex items-center justify-between px-4 py-3 border border-gray-200 shadow-sm text-sm font-bold rounded-xl text-gray-700 bg-white hover:border-green-300 hover:bg-green-50 transition-all group">
                <div className="flex items-center text-left">
                  <User size={18} className="mr-3 text-green-500 group-hover:scale-110 transition-transform" /> 
                  <div>
                    <div className="text-gray-900">Priya Sharma (Patient)</div>
                    <div className="text-xs text-green-600 font-medium">Stable Recovery</div>
                  </div>
                </div>
              </button>

              <div className="grid grid-cols-2 gap-3 mt-2">
                <button onClick={() => quickLogin('doctor@demo.com')} className="w-full flex flex-col items-center justify-center py-3 px-4 border border-gray-200 shadow-sm text-sm font-bold rounded-xl text-gray-700 bg-white hover:bg-gray-50 transition-all">
                  <span className="mb-1 text-indigo-600">👨‍⚕️</span> Doctor
                </button>
                <button onClick={() => quickLogin('caregiver@demo.com')} className="w-full flex flex-col items-center justify-center py-3 px-4 border border-gray-200 shadow-sm text-sm font-bold rounded-xl text-gray-700 bg-white hover:bg-gray-50 transition-all">
                  <span className="mb-1 text-purple-600">🫂</span> Caregiver
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default LoginPage
