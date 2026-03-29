import React from 'react'
import { useNavigate } from 'react-router-dom'
import { RecoverAILogo } from '../components/NavBar'
import { ClipboardList, Brain, ActivitySquare } from 'lucide-react'

const LandingPage = () => {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      {/* NAV */}
      <nav className="bg-white border-b border-gray-100 px-6 py-4 flex justify-between items-center shadow-sm sticky top-0 z-50">
        <RecoverAILogo size="md" />
        <button 
          onClick={() => navigate('/login')} 
          className="border-2 border-indigo-600 text-indigo-700 px-5 py-2 rounded-lg font-bold hover:bg-indigo-50 transition"
        >
          Login
        </button>
      </nav>

      <main className="flex-1 w-full max-w-5xl mx-auto items-center flex flex-col">
        {/* HERO SECTION */}
        <section className="bg-white w-full py-24 px-6 flex flex-col items-center text-center shadow-sm rounded-b-3xl border border-t-0 border-gray-200">
          <div className="bg-indigo-100 text-indigo-700 font-bold px-4 py-1.5 rounded-full text-sm mb-8 inline-flex items-center shadow-inner">
            <span className="w-2 h-2 rounded-full bg-indigo-500 mr-2 animate-pulse"></span>
            HC-01 · Nakshatra Tech Hackathon 2026
          </div>
          <h1 className="text-5xl md:text-6xl font-extrabold text-gray-900 tracking-tight leading-tight max-w-4xl">
            The AI Layer Between <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600">Discharge and Readmission</span>
          </h1>
          <p className="text-xl text-gray-500 max-w-2xl mt-6 font-medium leading-relaxed">
            1 in 5 patients is readmitted within 30 days of discharge. 
            RecoverAI monitors every patient passively — so doctors know before a crisis happens.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-10">
            <button 
              onClick={() => navigate('/login')}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-lg px-8 py-3.5 rounded-xl shadow-lg hover:shadow-xl transition-all w-full sm:w-auto transform hover:-translate-y-0.5"
            >
              View Demo
            </button>
            <a 
              href="#how-it-works"
              className="bg-gray-50 border-2 border-gray-200 hover:border-gray-300 text-gray-700 font-bold text-lg px-8 py-3.5 rounded-xl transition w-full sm:w-auto text-center"
            >
              See How It Works
            </a>
          </div>
        </section>

        {/* STAT STRIP */}
        <section className="bg-indigo-600 w-full rounded-2xl shadow-xl mt-8 px-8 py-10 transform -translate-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center divide-y md:divide-y-0 md:divide-x divide-indigo-400">
            <div className="flex flex-col p-4">
              <span className="text-4xl font-black text-white mb-2">1 in 5</span>
              <span className="text-indigo-200 font-medium">Patients readmitted within 30 days</span>
            </div>
            <div className="flex flex-col p-4">
              <span className="text-4xl font-black text-white mb-2">₹4.8k Cr</span>
              <span className="text-indigo-200 font-medium">Annual readmission cost in India</span>
            </div>
            <div className="flex flex-col p-4">
              <span className="text-4xl font-black text-white mb-2">0%</span>
              <span className="text-indigo-200 font-medium">AI-driven continuous coverage today</span>
            </div>
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section id="how-it-works" className="w-full py-20 px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 tracking-tight">Three layers. One platform.</h2>
            <div className="w-24 h-1.5 bg-indigo-500 rounded-full mx-auto mt-6"></div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white rounded-2xl p-8 border border-gray-100 shadow-sm border-l-4 border-l-indigo-500 hover:shadow-md transition">
              <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600 mb-6 border border-indigo-100">
                <ClipboardList size={24} />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Layer 1 — Core Monitoring</h3>
              <p className="text-gray-500 leading-relaxed font-medium">
                Daily check-ins, Recovery Score engine, structured medication reminders, and rules-based automated alerts for rapid triage.
              </p>
            </div>
            
            <div className="bg-white rounded-2xl p-8 border border-gray-100 shadow-sm border-l-4 border-l-purple-500 hover:shadow-md transition">
              <div className="w-12 h-12 bg-purple-50 rounded-xl flex items-center justify-center text-purple-600 mb-6 border border-purple-100">
                <Brain size={24} />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Layer 2 — AI Intelligence</h3>
              <p className="text-gray-500 leading-relaxed font-medium">
                Gemini-powered personalized health companion, predictive 7-day trend analysis, and comprehensive doctor & caregiver dashboards.
              </p>
            </div>

            <div className="bg-white rounded-2xl p-8 border border-gray-100 shadow-sm border-l-4 border-l-amber-500 hover:shadow-md transition">
              <div className="w-12 h-12 bg-amber-50 rounded-xl flex items-center justify-center text-amber-600 mb-6 border border-amber-100">
                <ActivitySquare size={24} />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Layer 3 — Cognitive Screening</h3>
              <p className="text-gray-500 leading-relaxed font-medium">
                Voice input symptom logging, Python NLP speech analysis, and Cognitive Load Index — catching cognitive decline passively.
              </p>
            </div>
          </div>
        </section>

        {/* DEMO ROLES */}
        <section className="bg-white w-full rounded-3xl py-16 px-6 mb-20 shadow-sm border border-gray-200">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 tracking-tight">Three portals. One shared reality.</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            <div className="relative overflow-hidden bg-indigo-50 rounded-2xl p-8 border-2 border-indigo-100 hover:border-indigo-300 transition group flex flex-col justify-between h-full">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-indigo-500 mb-2">For Recovery</div>
                <h3 className="text-2xl font-black text-indigo-900 mb-3">Patient Portal</h3>
                <p className="text-indigo-800 font-medium mb-6">Daily check-ins, AI companion chat, and medication tracking.</p>
              </div>
              <button onClick={() => navigate('/login')} className="w-full bg-white text-indigo-700 font-bold py-3 px-4 rounded-xl border border-indigo-200 group-hover:bg-indigo-600 group-hover:text-white transition">
                Login as Patient
              </button>
            </div>

            <div className="relative overflow-hidden bg-purple-50 rounded-2xl p-8 border-2 border-purple-100 hover:border-purple-300 transition group flex flex-col justify-between h-full">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-purple-500 mb-2">For Triage</div>
                <h3 className="text-2xl font-black text-purple-900 mb-3">Doctor Dashboard</h3>
                <p className="text-purple-800 font-medium mb-6">Multi-patient monitoring, AI alerts, and cognitive trend flags.</p>
              </div>
              <button onClick={() => navigate('/login')} className="w-full bg-white text-purple-700 font-bold py-3 px-4 rounded-xl border border-purple-200 group-hover:bg-purple-600 group-hover:text-white transition">
                Login as Doctor
              </button>
            </div>

            <div className="relative overflow-hidden bg-emerald-50 rounded-2xl p-8 border-2 border-emerald-100 hover:border-emerald-300 transition group flex flex-col justify-between h-full">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-emerald-500 mb-2">For Support</div>
                <h3 className="text-2xl font-black text-emerald-900 mb-3">Caregiver Portal</h3>
                <p className="text-emerald-800 font-medium mb-6">Simplified daily summaries, real-time status and emergency actions.</p>
              </div>
              <button onClick={() => navigate('/login')} className="w-full bg-white text-emerald-700 font-bold py-3 px-4 rounded-xl border border-emerald-200 group-hover:bg-emerald-600 group-hover:text-white transition">
                Login as Caregiver
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="bg-gray-900 py-12 px-6 text-center text-gray-400 mt-auto">
        <div className="flex items-center justify-center gap-2 mb-4 opacity-50 grayscale">
          <RecoverAILogo size="sm" />
        </div>
        <p className="font-medium text-sm">HC-01 · A.P Shah Institute of Technology · Nakshatra Tech Hackathon 2026</p>
        <p className="mt-2 text-xs text-gray-500 tracking-wide font-semibold">Built by Antigravity Team</p>
      </footer>
    </div>
  )
}

export default LandingPage
