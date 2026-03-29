import React from 'react'
import { AlertTriangle, CheckCircle } from 'lucide-react'

const CognitiveAnalysisResult = ({ result }) => {
  if (!result) return null

  const { cli_score, components, speech_features, flagged, flag_message } = result
  
  const scoreColor = cli_score >= 70 ? 'text-green-500' : (cli_score >= 40 ? 'text-amber-500' : 'text-red-500')
  const badgeColor = cli_score >= 70 ? 'bg-green-100 text-green-800' : (cli_score >= 40 ? 'bg-amber-100 text-amber-800' : 'bg-red-100 text-red-800')
  const statusMsg = cli_score >= 70 ? 'Normal' : (cli_score >= 40 ? 'Monitor' : 'Review Recommended')
  const { wpm, lexical_diversity, pause_count, sentiment_score } = speech_features

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mt-6">
      <h3 className="text-lg font-bold text-gray-800 flex items-center mb-4 border-b pb-2">
        <span className="text-xl mr-2">🧠</span> Cognitive Analysis
      </h3>
      
      {flagged && (
        <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-6 rounded-r-lg flex items-start">
          <AlertTriangle className="text-red-500 mr-3 mt-0.5 flex-shrink-0" size={20} />
          <div>
            <h4 className="font-bold text-red-800">Cognitive flag raised</h4>
            <p className="text-sm text-red-700 mt-1">{flag_message || "Significant cognitive shift detected. Your doctor has been notified."}</p>
          </div>
        </div>
      )}

      <div className="flex flex-col md:flex-row gap-8 items-center md:items-start mb-6">
        <div className="flex flex-col items-center justify-center p-4">
          <span className={`text-6xl font-black ${scoreColor}`}>{Math.round(cli_score)}</span>
          <span className="text-gray-500 text-sm font-bold uppercase tracking-wider mt-1 mb-2">CLI Score</span>
          <span className={`px-3 py-1 rounded-full text-sm font-bold ${badgeColor}`}>{statusMsg}</span>
        </div>
        
        <div className="flex-1 w-full grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-gray-50 p-3 rounded-lg border border-gray-100 text-center">
            <div className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-1">WPM</div>
            <div className="text-xl font-bold text-gray-800">{wpm}</div>
          </div>
          <div className="bg-gray-50 p-3 rounded-lg border border-gray-100 text-center">
            <div className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-1">Vocabulary</div>
            <div className="text-xl font-bold text-gray-800">{(lexical_diversity * 100).toFixed(0)}%</div>
          </div>
          <div className="bg-gray-50 p-3 rounded-lg border border-gray-100 text-center">
            <div className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-1">Pauses</div>
            <div className="text-xl font-bold text-gray-800">{pause_count}</div>
          </div>
          <div className="bg-gray-50 p-3 rounded-lg border border-gray-100 text-center">
            <div className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-1">Mood</div>
            <div className="text-sm font-bold text-gray-800 mt-1 h-6 flex items-center justify-center">
              {sentiment_score > 0 ? <span className="text-green-600">Positive</span> : (sentiment_score < 0 ? <span className="text-amber-600">Concerned</span> : <span className="text-gray-600">Neutral</span>)}
            </div>
          </div>
        </div>
      </div>
      
      <div>
        <h4 className="text-sm font-bold text-gray-700 mb-3 uppercase tracking-wider">Component Breakdown</h4>
        <div className="space-y-4">
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-gray-600 font-medium">Speech Fluency</span>
              <span className="text-gray-400">{components.fluency_score}%</span>
            </div>
            <div className="w-full bg-gray-100 rounded h-2">
              <div className="h-2 bg-indigo-500 rounded" style={{ width: `${components.fluency_score}%` }}></div>
            </div>
          </div>
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-gray-600 font-medium">Lexical Richness</span>
              <span className="text-gray-400">{components.lexical_score}%</span>
            </div>
            <div className="w-full bg-gray-100 rounded h-2">
              <div className="h-2 bg-indigo-500 rounded" style={{ width: `${components.lexical_score}%` }}></div>
            </div>
          </div>
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-gray-600 font-medium">Pause Penalty (Inverted)</span>
              <span className="text-gray-400">{components.pause_score}%</span>
            </div>
            <div className="w-full bg-gray-100 rounded h-2">
              <div className="h-2 bg-indigo-500 rounded" style={{ width: `${components.pause_score}%` }}></div>
            </div>
          </div>
        </div>
      </div>
      
      {!flagged && cli_score >= 70 && (
         <div className="mt-6 flex items-center justify-center text-green-600 font-medium text-sm">
           <CheckCircle className="mr-2" size={16} /> 
           Cognitive profile matches healthy baseline.
         </div>
      )}
    </div>
  )
}

export default CognitiveAnalysisResult
