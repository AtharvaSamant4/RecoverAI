import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import useStore from '../store/useStore'
import RecoveryScoreCard from '../components/RecoveryScoreCard'
import MedicationReminder from '../components/MedicationReminder'
import CheckInForm from '../components/CheckInForm'
import AlertBanner from '../components/AlertBanner'
import TrendChart from '../components/TrendChart'
import MedicationHeatmap from '../components/MedicationHeatmap'
import VoiceCheckIn from '../components/VoiceCheckIn'
import CognitiveAnalysisResult from '../components/CognitiveAnalysisResult'
import HealthCompanion from '../components/HealthCompanion'
import CognitiveMiniTest from '../components/CognitiveMiniTest'
import NavBar from '../components/NavBar'
import { MessageSquare, HelpCircle } from 'lucide-react'
import client from '../api/client'

const PatientDashboard = () => {
  const { user, currentPatient, fetchPatient, fetchMedications, fetchCheckins, alerts, fetchAlerts, trendData, cognitiveModuleEnabled, showToast } = useStore()
  const navigate = useNavigate()

  const [cognitiveStep, setCognitiveStep] = useState('test') // test -> voice -> result
  const [testScores, setTestScores] = useState({ memory_test_score: 2, pattern_test_score: 2 })
  const [analysisResult, setAnalysisResult] = useState(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [messages, setMessages] = useState([])

  const fetchMessages = async () => {
    try {
      const res = await client.get(`/patients/${user.patient_id}/messages`);
      setMessages(res.data)
    } catch(e) {}
  }

  const markMessageRead = async (msgId) => {
    try {
      await client.post(`/patients/messages/${msgId}/read`);
      setMessages(prev => prev.filter(m => m.id !== msgId))
    } catch(e) {}
  }

  const handleMiniTestComplete = (scores) => {
    setTestScores(scores)
    setCognitiveStep('voice')
  }

  const handleTranscriptReady = async (transcript, duration) => {
    setIsAnalyzing(true)
    try {
      const res = await client.post('/cognitive/analyze', {
        patient_id: user.patient_id,
        transcript,
        duration_seconds: duration,
        ...testScores
      })
      setAnalysisResult(res.data)
      setCognitiveStep('result')
      fetchCheckins(user.patient_id) // refresh dashboard to get updated score
      showToast(`Analysis complete! CLI Score: ${res.data.cli_score}`, 'success')
    } catch (e) {
      console.error(e)
      showToast("Failed to analyze. Please try again.", 'error')
    } finally {
      setIsAnalyzing(false)
    }
  }

  useEffect(() => {
    if (user && user.patient_id) {
      fetchPatient(user.patient_id)
      fetchCheckins(user.patient_id)
      fetchMedications(user.patient_id)
      fetchAlerts()
      fetchMessages()
    }
  }, [user, fetchPatient, fetchMedications, fetchCheckins, fetchAlerts])

  const criticalAlert = alerts.find(a => a.severity === 'critical')

  if (!currentPatient) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <NavBar role="patient" />
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-8 space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
            <div className="h-48 bg-gray-200 rounded-xl animate-pulse"></div>
            <div className="h-48 bg-gray-200 rounded-xl animate-pulse"></div>
            <div className="flex flex-col space-y-6">
              <div className="h-24 bg-gray-200 rounded-xl animate-pulse"></div>
              <div className="h-20 bg-gray-200 rounded-xl animate-pulse"></div>
            </div>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="h-96 bg-gray-200 rounded-xl animate-pulse"></div>
            <div className="h-96 bg-gray-200 rounded-xl animate-pulse"></div>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      <NavBar role="patient" titleText={`Patient Portal → ${user?.name}`} />

      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-6 pb-24 space-y-6">
        
        {/* Section 1: Alert and Messages */}
        {criticalAlert && <AlertBanner alert={criticalAlert} />}
        
        {messages.map(msg => (
          <div key={msg.id} className="bg-indigo-50 border-l-4 border-indigo-500 p-4 rounded-r-lg flex items-start justify-between shadow-sm">
            <div className="flex items-start">
              <MessageSquare className="text-indigo-500 mr-3 mt-0.5" size={20} />
              <div>
                <h4 className="font-bold text-indigo-800">New Message from Doctor</h4>
                <p className="text-sm text-indigo-700 mt-1">{msg.message}</p>
                <div className="text-xs text-indigo-400 mt-2">{new Date(msg.created_at).toLocaleString()}</div>
              </div>
            </div>
            <button onClick={() => markMessageRead(msg.id)} className="text-indigo-400 hover:text-indigo-700 bg-white px-3 py-1 rounded-md text-xs font-bold border border-indigo-100 shadow-sm transition">
              Mark Read
            </button>
          </div>
        ))}

        {/* Section 2: Visuals */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
          <RecoveryScoreCard score={currentPatient?.latest_score} trend={currentPatient?.trend} />
          <TrendChart data={trendData || []} />
          <div className="flex flex-col space-y-6">
            <MedicationHeatmap data={trendData || []} />
            <MedicationReminder />
          </div>
        </div>

        {/* Section 3: Interaction */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <CheckInForm patientId={user?.patient_id} />
          <HealthCompanion patientId={user?.patient_id} patientName={user?.name} />
        </div>

        {/* Section 4: Cognitive Screening (Phase 3) */}
        {cognitiveModuleEnabled && (
          <div className="mt-8 border-t-2 border-dashed border-gray-200 pt-8">
            <div className="flex items-center mb-6">
              <h2 className="text-xl font-bold text-gray-800">Cognitive Screening (Optional)</h2>
              <div title="Passively track cognitive load through speech. This is a screening tool, not diagnostic." className="ml-2 text-gray-400 hover:text-indigo-500 cursor-help">
                <HelpCircle size={18} />
              </div>
            </div>
            
            <div className="max-w-4xl mx-auto">
              {cognitiveStep === 'test' && <CognitiveMiniTest onComplete={handleMiniTestComplete} />}
              {cognitiveStep === 'voice' && (
                <div className="relative">
                  <VoiceCheckIn patientId={user?.patient_id} onTranscriptReady={handleTranscriptReady} />
                  {isAnalyzing && (
                    <div className="absolute inset-0 bg-white/80 rounded-xl flex flex-col items-center justify-center z-10 backdrop-blur-sm shadow-inner border border-indigo-100">
                      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mb-4"></div>
                      <p className="font-bold text-indigo-800 animate-pulse">Running NLP Pipeline...</p>
                      <p className="text-sm text-gray-500 mt-2">Computing Words per Minute and Lexical Diversity</p>
                    </div>
                  )}
                </div>
              )}
              {cognitiveStep === 'result' && <CognitiveAnalysisResult result={analysisResult} />}
            </div>
          </div>
        )}
        
      </main>
    </div>
  )
}

export default PatientDashboard
