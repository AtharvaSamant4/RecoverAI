import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import useStore from '../store/useStore'
import client from '../api/client'
import { ChevronRight, CheckCircle, Bell, User, Send, Clock, X } from 'lucide-react'
import { LineChart, Line } from 'recharts'
import TrendChart from '../components/TrendChart'
import MedicationHeatmap from '../components/MedicationHeatmap'
import CLITrendChart from '../components/CLITrendChart'
import NavBar from '../components/NavBar'

const DoctorDashboard = () => {
  const { user, alerts, fetchAlerts, markAlertRead, cognitiveModuleEnabled, showToast } = useStore()
  
  const [patients, setPatients] = useState([])
  const [expandedPatientId, setExpandedPatientId] = useState(null)
  const [patientData, setPatientData] = useState({}) // stores trend data
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetchAlerts()
    fetchPatients()
  }, [])

  const fetchPatients = async () => {
    try {
      const res = await client.get('/patients/')
      const sorted = res.data.sort((a, b) => (b.has_alert ? 1 : 0) - (a.has_alert ? 1 : 0))
      setPatients(sorted)
      
      await Promise.all(sorted.map(async (p) => {
        try {
          const trendRes = await client.get(`/checkins/${p.id}/trend`)
          setPatientData(prev => ({ ...prev, [p.id]: { ...prev[p.id], ...trendRes.data } }))
          
          if (useStore.getState().cognitiveModuleEnabled) {
             const cliRes = await client.get(`/cognitive/${p.id}/trend`)
             setPatientData(prev => ({ ...prev, [p.id]: { ...prev[p.id], cliTrend: cliRes.data } }))
          }
        } catch (e) {
          console.error(e)
        }
      }))
    } catch (e) {
      console.error(e)
    } finally {
      setIsLoading(false)
    }
  }

  const getRelativeTime = (dateStr) => {
    if (!dateStr) return '--'
    const date = new Date(dateStr)
    const today = new Date()
    const diffTime = Math.abs(today - date)
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    
    if (diffDays === 0 || (diffDays === 1 && today.getDate() === date.getDate())) return "Today"
    if (diffDays === 1 || (diffDays === 2 && today.getDate() - 1 === date.getDate())) return "Yesterday"
    return `${diffDays} days ago`
  }

  const activePanelPatient = patients.find(p => p.id === expandedPatientId)
  const activePanelData = activePanelPatient ? patientData[expandedPatientId] : null

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      <NavBar role="doctor" titleText={`Doctor Dashboard → Dr. ${user?.name}`} />

      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-6 pb-24 space-y-12">
        
        {/* Patients Grid */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900 flex items-center">
              Patient Overview
            </h2>
            <div className="flex items-center space-x-3">
              <span className="bg-indigo-100 text-indigo-700 font-bold px-3 py-1 rounded-full text-sm">
                {patients.length} patients
              </span>
              <button onClick={() => {setIsLoading(true); fetchPatients(); fetchAlerts();}} className="text-sm font-bold text-gray-500 hover:text-indigo-600 transition bg-white border border-gray-200 shadow-sm px-4 py-1.5 rounded-lg">
                Refresh Data
              </button>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {isLoading ? (
              [...Array(3)].map((_, idx) => (
                <div key={idx} className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 h-56 animate-pulse flex flex-col justify-between">
                  <div className="flex justify-between items-start">
                    <div className="w-1/2 h-6 bg-gray-200 rounded"></div>
                    <div className="w-16 h-6 bg-gray-100 rounded"></div>
                  </div>
                  <div className="w-20 h-12 bg-gray-200 rounded mt-4"></div>
                  <div className="w-full h-8 bg-gray-100 rounded mt-4"></div>
                </div>
              ))
            ) : patients.length === 0 ? (
              <div className="col-span-1 border-2 border-dashed border-gray-300 rounded-2xl p-12 text-center text-gray-500">
                No patients assigned.
              </div>
            ) : (
              patients.map(p => {
                const data = patientData[p.id]
                const trendList = data?.trend || []
                const trendDir = data?.trend_direction || p.trend
                const lineColor = trendDir === 'up' ? '#22c55e' : (trendDir === 'down' ? '#ef4444' : '#6366f1')
                const borderColor = p.has_alert || (p.latest_score && p.latest_score < 40) ? 'border-l-red-500 bg-red-50/10' : 
                                  (p.latest_score && p.latest_score < 70 ? 'border-l-amber-500 bg-amber-50/10' : 'border-l-green-500 bg-green-50/10')

                return (
                  <div key={p.id} className={`bg-white rounded-2xl shadow-sm hover:shadow-md transition-all border border-gray-200 border-l-8 ${borderColor} flex flex-col p-6`}>
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-lg font-bold text-gray-900">{p.name}</h3>
                        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider truncate max-w-[180px]" title={p.diagnosis}>{p.diagnosis}</p>
                      </div>
                      {p.has_alert && (
                        <span className="bg-red-100 text-red-800 font-bold px-2.5 py-1 rounded-lg text-xs flex items-center shadow-sm">
                          <AlertTriangle size={12} className="mr-1" /> Alert
                        </span>
                      )}
                    </div>
                    
                    <div className="flex items-center justify-between mb-6">
                      <div className="flex items-baseline space-x-2">
                        <span className="text-4xl font-black text-gray-900">{p.latest_score != null ? p.latest_score.toFixed(1) : '--'}</span>
                        <span className="text-sm font-bold text-gray-400">/ 100</span>
                      </div>
                      <div className="flex items-center">
                         {trendList.length > 0 && (
                          <LineChart width={60} height={30} data={trendList}>
                            <Line type="monotone" dataKey="recovery_score" stroke={lineColor} strokeWidth={2.5} dot={false} />
                          </LineChart>
                        )}
                      </div>
                    </div>

                    <div className="mt-auto flex items-center justify-between pt-4 border-t border-gray-100">
                      <div className="flex flex-col space-y-1">
                        <span className="text-xs text-gray-500 flex items-center font-medium">
                          <Clock size={12} className="mr-1" /> {getRelativeTime(p.last_checkin_date)}
                        </span>
                        {cognitiveModuleEnabled && data?.cliTrend?.current_cli != null && (
                          <span className="text-xs text-indigo-600 font-bold flex items-center">
                            <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full mr-1.5"></span>
                            CLI: {Math.round(data.cliTrend.current_cli)}
                          </span>
                        )}
                      </div>
                      <button 
                        onClick={() => setExpandedPatientId(p.id)}
                        className="bg-gray-50 hover:bg-indigo-50 text-indigo-700 font-bold px-4 py-2 rounded-xl text-sm transition-colors border border-gray-200 hover:border-indigo-200 shadow-sm"
                      >
                        Details
                      </button>
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </section>

        {/* Alert Feed */}
        <section>
          <div className="flex items-center space-x-3 mb-6">
            <h2 className="text-2xl font-bold text-gray-900 flex items-center">
              Active Alerts
            </h2>
            {alerts.length > 0 && (
              <span className="bg-red-500 text-white font-bold px-2.5 py-1 rounded-full text-xs shadow-sm">
                {alerts.length} unread
              </span>
            )}
          </div>
          
          <div className="space-y-4">
            {isLoading ? (
               [...Array(2)].map((_, i) => <div key={i} className="h-24 bg-gray-200 rounded-2xl animate-pulse"></div>)
            ) : alerts.length === 0 ? (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-12 text-center text-gray-400 flex flex-col items-center">
                <CheckCircle className="text-green-500 mb-3 w-12 h-12" />
                <p className="text-xl font-bold text-gray-800">All caught up!</p>
                <p className="mt-1 font-medium">No active alerts across your assigned patients.</p>
              </div>
            ) : (
              alerts.map(a => (
                <div key={a.id} className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden flex flex-col sm:flex-row hover:shadow-md transition">
                  <div className={`w-3 ${a.severity === 'critical' ? 'bg-red-500' : 'bg-amber-500'} flex-shrink-0`}></div>
                  <div className="p-5 flex-1 flex flex-col sm:flex-row justify-between items-start sm:items-center">
                    <div className="flex-1 pr-6">
                      <div className="flex items-center space-x-3 mb-1.5">
                        <span className="font-bold text-gray-900">{a.patient_name}</span>
                        <span className="text-xs font-bold text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">{new Date(a.created_at).toLocaleString()}</span>
                      </div>
                      <p className="text-gray-800 font-medium mb-2">{a.message}</p>
                      {a.ai_reasoning && (
                        <div className="text-sm text-gray-600 bg-gray-50 border border-gray-100 p-3 rounded-xl border-l-2 border-l-indigo-300 italic font-medium">
                          {a.ai_reasoning}
                        </div>
                      )}
                    </div>
                    <button 
                      onClick={() => markAlertRead(a.id)}
                      className="mt-4 sm:mt-0 flex-shrink-0 px-4 py-2 bg-gray-50 hover:bg-gray-100 text-gray-700 hover:text-gray-900 text-sm font-bold rounded-xl border border-gray-200 shadow-sm transition"
                    >
                      Mark Read
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </main>

      {/* Side Panel Overlay */}
      {expandedPatientId && (
        <div className="fixed inset-0 z-[100] flex">
          <div className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm transition-opacity" onClick={() => setExpandedPatientId(null)}></div>
          
          <div className="relative ml-auto w-full max-w-[500px] h-full bg-white shadow-2xl flex flex-col animate-[slideInRight_0.3s_ease-out]">
            {/* Panel Header */}
            <div className="px-6 py-5 border-b border-gray-100 flex justify-between items-center bg-gray-50">
              <div>
                <h2 className="text-2xl font-black text-gray-900">{activePanelPatient?.name}</h2>
                <p className="text-sm font-bold text-gray-500">{activePanelPatient?.diagnosis}</p>
              </div>
              <button onClick={() => setExpandedPatientId(null)} className="p-2 bg-white hover:bg-gray-100 border border-gray-200 rounded-full text-gray-500 transition shadow-sm">
                <X size={20} />
              </button>
            </div>

            {/* Panel Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-8 bg-white">
              <section>
                <div className="h-64">
                  <TrendChart data={activePanelData?.trend || []} />
                </div>
              </section>

              {cognitiveModuleEnabled && activePanelData?.cliTrend && (
                <section>
                  <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-4 border-b border-gray-100 pb-2">Cognitive Load Index (7 Days)</h3>
                  <CLITrendChart data={activePanelData.cliTrend} />
                  {activePanelData.cliTrend?.is_flagged && (
                    <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-xl shadow-sm">
                      <p className="text-sm font-bold text-red-800 flex items-start">
                        <span className="text-red-500 mr-2">⚠</span> 
                        Cognitive flag raised recently. Formal screening recommended.
                      </p>
                    </div>
                  )}
                </section>
              )}

              <section>
                <MedicationHeatmap data={activePanelData?.trend || []} />
              </section>

            </div>

            {/* Panel Footer (Message) */}
            <div className="p-6 bg-gray-50 border-t border-gray-200">
              <button onClick={async () => {
                const msg = window.prompt(`Enter message for ${activePanelPatient?.name}:`);
                if (msg && msg.trim()) {
                  try {
                    await client.post(`/patients/${activePanelPatient.id}/messages`, { message: msg.trim() });
                    showToast("Message sent to patient dashboard!", "success");
                  } catch (error) {
                    showToast("Failed to send message.", "error");
                  }
                }
              }} className="w-full flex justify-center items-center bg-indigo-600 shadow-md text-white font-bold py-3 px-4 rounded-xl hover:bg-indigo-700 hover:shadow-lg transition">
                <Send size={18} className="mr-2" /> Send Direct Message
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Global Style for side panel slide in animation */}
      <style>{`
        @keyframes slideInRight {
          from { transform: translateX(100%); }
          to { transform: translateX(0); }
        }
        @keyframes slideIn {
          from { transform: translateY(100%) scale(0.9); opacity: 0; }
          to { transform: translateY(0) scale(1); opacity: 1; }
        }
      `}</style>
    </div>
  )
}

function AlertTriangle(props) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/>
    </svg>
  )
}

export default DoctorDashboard
