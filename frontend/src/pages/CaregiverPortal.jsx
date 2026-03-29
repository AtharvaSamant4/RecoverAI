import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import useStore from '../store/useStore'
import client from '../api/client'
import { Phone, AlertTriangle, Pill } from 'lucide-react'
import NavBar from '../components/NavBar'

const ScoreRing = ({ score }) => {
  const safeScore = score != null ? Math.round(score) : 0
  const color = safeScore >= 70 ? '#22C55E' : safeScore >= 40 ? '#F59E0B' : '#EF4444'
  const pct = safeScore / 100
  return (
    <div className="relative w-32 h-32 flex items-center justify-center mx-auto my-6 shadow-xl rounded-full bg-white">
      <div
        className="absolute inset-0 rounded-full"
        style={{
          background: `conic-gradient(${color} ${pct * 360}deg, #E5E7EB ${pct * 360}deg)`
        }}
      />
      <div className="absolute inset-2 bg-white rounded-full flex flex-col items-center justify-center shadow-inner">
        <span className="text-3xl font-black text-gray-900">{score != null ? safeScore : '--'}</span>
        <span className="text-xs font-bold text-gray-400 mt-0.5 tracking-wider">/ 100</span>
      </div>
    </div>
  )
}

const CaregiverPortal = () => {
  const { user } = useStore()
  const [summary, setSummary] = useState(null)
  const [loading, setLoading] = useState(true)
  const [medications, setMedications] = useState([])
  
  // Hardcoded patient ID = 1 for demo
  const PATIENT_ID = 1

  useEffect(() => {
    const fetchSummary = async () => {
      try {
        const res = await client.get(`/patients/${PATIENT_ID}/summary`)
        setSummary(res.data)
        const medRes = await client.get(`/medications/${PATIENT_ID}`)
        setMedications(medRes.data)
      } catch (e) {
        console.error(e)
      } finally {
        setLoading(false)
      }
    }
    fetchSummary()
  }, [])

  const handleEmergencyContact = (action) => {
    if (action === 'doctor') useStore.getState().showToast("Connecting to Dr. Smith...", "info")
    else useStore.getState().showToast("Dialing 108 Emergency...", "error")
  }

  if (loading || !summary) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
        <NavBar role="caregiver" />
        <main className="flex-1 w-full flex flex-col animate-pulse">
          <div className="w-full h-80 bg-indigo-200"></div>
          <div className="max-w-7xl mx-auto px-6 py-8 w-full grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="h-64 bg-gray-200 rounded-2xl"></div>
            <div className="h-64 bg-gray-200 rounded-2xl"></div>
          </div>
        </main>
      </div>
    )
  }

  const { patient, today_checkin, current_score, score_change_24h, active_alerts, streak_days } = summary
  
  const statusMsg = current_score >= 70 ? "Recovering steadily" : (current_score >= 40 ? "Needs attention today" : "Critical: Immediate action required")

  const getMetricColor = (val, isReversed) => {
    if (val == null) return 'bg-gray-100 text-gray-800 border-gray-200'
    const good = isReversed ? val >= 7 : val <= 3
    const bad = isReversed ? val <= 3 : val >= 7
    if (good) return 'bg-green-50 border-green-200 text-green-700'
    if (bad) return 'bg-red-50 border-red-200 text-red-700'
    return 'bg-amber-50 border-amber-200 text-amber-700'
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      <NavBar role="caregiver" />

      {/* Hero Card */}
      <div className="w-full bg-gradient-to-br from-indigo-600 to-indigo-900 text-white shadow-md">
        <div className="max-w-7xl mx-auto px-6 py-12 flex flex-col items-center text-center">
          <h2 className="text-4xl font-black mb-2">{patient.name}</h2>
          
          <ScoreRing score={current_score} />
          
          <h3 className="text-2xl font-bold bg-white/20 backdrop-blur-sm px-6 py-2 rounded-full inline-block mb-3 shadow-inner">
            {statusMsg}
          </h3>
          
          <div className="flex items-center space-x-4 mt-2">
            {score_change_24h !== 0 && (
              <span className={`px-4 py-1.5 rounded-full font-bold text-sm shadow-sm ${score_change_24h > 0 ? 'bg-green-400 text-green-900 border border-green-300' : 'bg-red-400 text-red-900 border border-red-300'}`}>
                {score_change_24h > 0 ? '↑' : '↓'} {Math.abs(score_change_24h)} pts since yesterday
              </span>
            )}
            <span className="text-sm font-bold bg-indigo-800/80 px-4 py-1.5 rounded-full text-indigo-100 border border-indigo-700">
              {streak_days}-Day Check-in Streak 🔥
            </span>
          </div>
        </div>
      </div>

      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          
          {/* Column 1: Vitals + Alerts */}
          <div className="space-y-10">
            <section>
              <h3 className="text-xl font-black text-gray-900 mb-6 flex items-center">
                Today's Vitals <span className="ml-3 text-sm font-bold text-gray-400 bg-gray-200 px-3 py-1 rounded-full uppercase tracking-wider">{today_checkin ? 'Logged' : 'Missing'}</span>
              </h3>
              {today_checkin ? (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div className={`rounded-2xl border p-5 flex flex-col items-center justify-center text-center shadow-sm ${getMetricColor(today_checkin.pain_level, false)}`}>
                    <span className="text-xs font-black uppercase tracking-wider opacity-70 mb-1">Pain</span>
                    <span className="text-3xl font-black">{today_checkin.pain_level}</span>
                  </div>
                  <div className={`rounded-2xl border p-5 flex flex-col items-center justify-center text-center shadow-sm ${getMetricColor(today_checkin.fatigue_level, false)}`}>
                    <span className="text-xs font-black uppercase tracking-wider opacity-70 mb-1">Fatigue</span>
                    <span className="text-3xl font-black">{today_checkin.fatigue_level}</span>
                  </div>
                  <div className={`rounded-2xl border p-5 flex flex-col items-center justify-center text-center shadow-sm ${getMetricColor(today_checkin.mood_score, true)}`}>
                    <span className="text-xs font-black uppercase tracking-wider opacity-70 mb-1">Mood</span>
                    <span className="text-3xl font-black">{today_checkin.mood_score}</span>
                  </div>
                  <div className={`rounded-2xl border p-5 flex flex-col items-center justify-center text-center shadow-sm ${getMetricColor(today_checkin.activity_level, true)}`}>
                    <span className="text-xs font-black uppercase tracking-wider opacity-70 mb-1">Activity</span>
                    <span className="text-3xl font-black">{today_checkin.activity_level}</span>
                  </div>
                </div>
              ) : (
                <div className="bg-amber-50 rounded-2xl shadow-inner border-2 border-dashed border-amber-300 p-8 text-center text-amber-700 font-bold">
                  Check-in not submitted yet today. Ensure patient logs their symptoms.
                </div>
              )}
            </section>

            <section>
              <h3 className="text-xl font-black text-gray-900 mb-6">Alert Timeline</h3>
              <div className="bg-white rounded-3xl shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] border border-gray-100 p-8">
                {active_alerts.length === 0 ? (
                  <div className="text-center py-6 text-green-600">
                    <CheckCircle className="mx-auto block text-green-500 mb-3 w-12 h-12 opacity-50" />
                    <p className="text-lg font-bold">No active alerts.</p>
                    <p className="font-medium mt-1">Patient is stable.</p>
                  </div>
                ) : (
                  <div className="relative border-l-4 border-indigo-100 ml-4 space-y-10 pl-8 pb-4 pt-2">
                    {active_alerts.slice(0, 5).map(a => (
                      <div key={a.id} className="relative">
                        <span className={`absolute -left-[45px] top-1 w-6 h-6 rounded-full border-4 border-white shadow-sm flex items-center justify-center ${a.severity === 'critical' ? 'bg-red-500 text-white' : 'bg-amber-400 text-amber-900'}`}></span>
                        <div className="bg-gray-50 rounded-2xl p-5 border border-gray-100 shadow-sm relative overflow-hidden group hover:border-indigo-200 transition">
                          <span className="text-xs font-black uppercase tracking-wider text-indigo-500 mb-2 block flex items-center">
                            <Clock size={12} className="mr-1" /> {new Date(a.created_at).toLocaleString()}
                          </span>
                          <p className="text-gray-900 font-bold leading-relaxed">{a.message}</p>
                          {a.ai_reasoning && (
                             <div className="mt-3 p-3 bg-white border border-gray-100 rounded-xl text-sm italic text-gray-600 shadow-sm">
                               {a.ai_reasoning}
                             </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>
          </div>

          {/* Column 2: Medications + Actions */}
          <div className="space-y-10">
            <section>
              <h3 className="text-xl font-black text-gray-900 mb-6 border-b border-gray-200 pb-2">Today's Schedule</h3>
              <div className="bg-white rounded-3xl shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] border border-gray-100 p-8">
                {medications.length === 0 ? (
                  <p className="text-gray-500 font-medium italic text-center py-4">No medications scheduled.</p>
                ) : (
                  <ul className="space-y-4">
                    {medications.map(med => (
                      <li key={med.id} className="flex items-center p-4 rounded-2xl bg-gray-50 border border-gray-100 shadow-sm">
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center mr-4 shadow-inner ${med.taken_today ? 'bg-green-100 text-green-600' : 'bg-indigo-100 text-indigo-500'}`}>
                          {med.taken_today ? <CheckCircle size={24} /> : <Pill size={24} />}
                        </div>
                        <div className="flex-1">
                          <h4 className="font-bold text-gray-900 text-lg">{med.name}</h4>
                          <p className="text-sm font-bold text-gray-500">{med.dosage} • {med.frequency}</p>
                        </div>
                        <div className={`px-4 py-1.5 rounded-full font-bold text-xs shadow-sm uppercase tracking-wider ${med.taken_today ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-600'}`}>
                          {med.taken_today ? 'Taken' : 'Pending'}
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </section>

            <section>
              <h3 className="text-xl font-black text-gray-900 mb-6 border-b border-gray-200 pb-2">Emergency Actions</h3>
              <div className="grid grid-cols-1 gap-5">
                <button 
                  onClick={() => handleEmergencyContact('doctor')}
                  className="w-full flex justify-center items-center py-5 px-6 border-2 border-indigo-200 rounded-2xl shadow-sm text-lg font-black text-indigo-700 bg-indigo-50 hover:bg-indigo-100 hover:border-indigo-300 transition-all transform hover:-translate-y-1"
                >
                  <Phone className="mr-3" size={24} /> Call Dr. Smith
                </button>
                <button 
                  onClick={() => handleEmergencyContact('emergency')}
                  className="w-full flex justify-center items-center py-5 px-6 border border-transparent rounded-2xl shadow-xl text-lg font-black text-white bg-red-600 hover:bg-red-700 transition-all transform hover:-translate-y-1"
                >
                  <AlertTriangle className="mr-3" size={24} /> Emergency: 108
                </button>
              </div>
            </section>
          </div>
          
        </div>
      </main>
    </div>
  )
}

export default CaregiverPortal
