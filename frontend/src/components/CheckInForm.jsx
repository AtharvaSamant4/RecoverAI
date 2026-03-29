import React, { useState } from 'react'
import useStore from '../store/useStore'

const CheckInForm = ({ patientId }) => {
  const submitCheckin = useStore(state => state.submitCheckin)

  const [formData, setFormData] = useState({
    pain_level: 5,
    fatigue_level: 5,
    mood_score: 5,
    temperature: '',
    activity_level: 5,
    medication_taken: true,
    notes: ''
  })
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState(false)

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setSuccess(false)
    try {
      await submitCheckin({
        patient_id: patientId,
        pain_level: parseInt(formData.pain_level),
        fatigue_level: parseInt(formData.fatigue_level),
        mood_score: parseInt(formData.mood_score),
        temperature: formData.temperature ? parseFloat(formData.temperature) : null,
        activity_level: parseInt(formData.activity_level),
        medication_taken: formData.medication_taken ? 1 : 0,
        notes: formData.notes
      })
      setSuccess(true)
      setTimeout(() => setSuccess(false), 3000)
    } catch (error) {
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
      <h2 className="text-xl font-bold text-gray-800 mb-6 border-b pb-2">Daily Check-In</h2>

      {success && (
        <div className="mb-4 bg-green-50 text-green-700 p-3 rounded-md border border-green-200 text-sm font-medium">
          Check-in submitted successfully! Watch your score update.
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Pain Level (0-10): {formData.pain_level}
          </label>
          <input 
            type="range" min="0" max="10" 
            name="pain_level"
            value={formData.pain_level} 
            onChange={handleChange}
            className="w-full accent-indigo-600 cursor-pointer" 
          />
          <div className="flex justify-between text-xs text-gray-400">
            <span>0 = No Pain</span>
            <span>10 = Severe Pain</span>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Fatigue Level (0-10): {formData.fatigue_level}
          </label>
          <input 
            type="range" min="0" max="10" 
            name="fatigue_level"
            value={formData.fatigue_level} 
            onChange={handleChange}
            className="w-full accent-indigo-600 cursor-pointer" 
          />
          <div className="flex justify-between text-xs text-gray-400">
            <span>0 = Energetic</span>
            <span>10 = Exhausted</span>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Mood Score (0-10): {formData.mood_score}
          </label>
          <input 
            type="range" min="0" max="10" 
            name="mood_score"
            value={formData.mood_score} 
            onChange={handleChange}
            className="w-full accent-indigo-600 cursor-pointer" 
          />
          <div className="flex justify-between text-xs text-gray-400">
            <span>0 = Very Low</span>
            <span>10 = Excellent</span>
          </div>
        </div>

        <div>
           <label className="block text-sm font-medium text-gray-700 mb-1">
            Activity Level (0-10): {formData.activity_level}
          </label>
          <input 
            type="range" min="0" max="10" 
            name="activity_level"
            value={formData.activity_level} 
            onChange={handleChange}
            className="w-full accent-indigo-600 cursor-pointer" 
          />
          <div className="flex justify-between text-xs text-gray-400">
            <span>0 = Bedrest</span>
            <span>10 = Fully Active</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Temperature (°C)
            </label>
            <input 
              type="number" step="0.1" 
              name="temperature"
              value={formData.temperature} 
              onChange={handleChange}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border" 
              placeholder="e.g. 36.6"
            />
          </div>

          <div className="flex items-center pt-8">
            <input 
              type="checkbox" 
              name="medication_taken"
              id="medication_taken"
              checked={formData.medication_taken} 
              onChange={handleChange}
              className="h-5 w-5 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" 
            />
            <label htmlFor="medication_taken" className="ml-2 block text-sm text-gray-900">
              Took scheduled meds
            </label>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Notes (optional)
          </label>
          <textarea 
            name="notes"
            rows="3" 
            value={formData.notes} 
            onChange={handleChange}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border" 
          />
        </div>

        <button 
          type="submit" 
          disabled={submitting}
          className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 uppercase tracking-wider"
        >
          {submitting ? 'Submitting...' : "Submit Today's Check-In"}
        </button>

      </form>
    </div>
  )
}

export default CheckInForm
