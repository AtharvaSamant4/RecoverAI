import React from 'react'
import useStore from '../store/useStore'
import { Pill } from 'lucide-react'

const MedicationReminder = () => {
  const { medications } = useStore()

  if (!medications || medications.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex items-center justify-center min-h-[150px]">
        <span className="text-gray-400 font-medium text-lg">No Medications Scheduled</span>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
      <div className="flex items-center space-x-2 mb-4">
        <Pill className="text-indigo-600" />
        <h2 className="text-lg font-semibold text-gray-700">Today's Medications</h2>
      </div>

      <div className="space-y-4">
        {medications.map((m, idx) => (
          <div key={idx} className="flex items-start bg-gray-50 p-4 rounded-lg">
            <input 
              type="checkbox" 
              className="mt-1 h-5 w-5 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
            />
            <div className="ml-3">
              <span className="block text-sm font-medium text-gray-900">{m.name}</span>
              <span className="block text-sm text-gray-500">{m.dose} • {m.times.join(', ')}</span>
            </div>
          </div>
        ))}
      </div>
      
      <p className="mt-4 text-xs text-center text-gray-400">
        Use the check-in form to log medication adherence daily.
      </p>
    </div>
  )
}

export default MedicationReminder
