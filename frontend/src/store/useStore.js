import { create } from 'zustand'
import client from '../api/client'

const useStore = create((set, get) => ({
  user: null, // { role, patient_id, name }
  currentPatient: null,
  checkins: [],
  trendData: null,
  alerts: [],
  medications: [],
  cognitiveModuleEnabled: true, // FLAG for Phase 3

  // Toasts
  toasts: [],
  showToast: (message, type = 'info') => set((state) => {
    const id = Date.now()
    setTimeout(() => get().removeToast(id), 3000)
    const newToasts = [...state.toasts, { id, message, type }].slice(-3)
    return { toasts: newToasts }
  }),
  removeToast: (id) => set((state) => ({
    toasts: state.toasts.filter(t => t.id !== id)
  })),

  login: async (email, password) => {
    try {
      const res = await client.post('/auth/login', { email, password })
      set({ user: res.data })
      return res.data
    } catch (error) {
      console.error("Login Error:", error)
      throw error
    }
  },

  logout: () => {
    set({ user: null, currentPatient: null, checkins: [], alerts: [], medications: [], trendData: null })
  },

  fetchPatient: async (id) => {
    try {
      const res = await client.get(`/patients/${id}`)
      set({ currentPatient: res.data })
    } catch (error) {
      console.error("Fetch Patient Error:", error)
    }
  },

  fetchCheckins: async (patientId) => {
    try {
      const res = await client.get(`/checkins/${patientId}`)
      set({ checkins: res.data })
      
      const trendRes = await client.get(`/checkins/${patientId}/trend`)
      set({ trendData: trendRes.data.trend })
    } catch (error) {
      console.error("Fetch Checkins Error:", error)
    }
  },

  submitCheckin: async (checkinData) => {
    try {
      const res = await client.post('/checkins/', checkinData)
      // On success, returns { checkin: {...}, alerts: [...] }
      const newCheckin = res.data.checkin
      const newAlerts = res.data.alerts
      
      set((state) => ({
        checkins: [...state.checkins, newCheckin],
        alerts: newAlerts,
        currentPatient: state.currentPatient ? {
          ...state.currentPatient, 
          latest_score: newCheckin.recovery_score, 
          has_alert: newAlerts.length > 0
        } : null
      }))
      return res.data
    } catch (error) {
      console.error("Submit Checkin Error:", error)
      throw error
    }
  },

  fetchAlerts: async () => {
    try {
      const { user } = get()
      if (!user) return
      
      let url = '/alerts/'
      if (user.role === 'patient' || user.role === 'caregiver') {
        const pId = user.patient_id || 1 // fallback to 1 for demo
        url = `/alerts/${pId}`
      }
      const res = await client.get(url)
      set({ alerts: res.data })
    } catch (error) {
      console.error("Fetch Alerts Error:", error)
    }
  },

  markAlertRead: async (alertId) => {
    try {
      await client.patch(`/alerts/${alertId}/read`)
      set((state) => ({
        alerts: state.alerts.filter((a) => a.id !== alertId)
      }))
    } catch (error) {
      console.error("Mark Alert Read Error:", error)
    }
  },

  fetchMedications: async (patientId) => {
    try {
      const res = await client.get(`/medications/${patientId}`)
      set({ medications: res.data })
    } catch (error) {
      console.error("Fetch Medications Error:", error)
    }
  }
}))

export default useStore
