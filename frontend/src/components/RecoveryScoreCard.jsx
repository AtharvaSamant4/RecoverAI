import React from 'react'
import { TrendingUp, TrendingDown, Minus } from 'lucide-react'

const RecoveryScoreCard = ({ score, trend }) => {
  const getScoreColor = (s) => {
    if (s == null) return 'text-gray-400'
    if (s >= 70) return 'text-green-500'
    if (s >= 40) return 'text-amber-500'
    return 'text-red-500'
  }

  const getCircleColor = (s) => {
    if (s == null) return 'stroke-gray-200'
    if (s >= 70) return 'stroke-green-500'
    if (s >= 40) return 'stroke-amber-500'
    return 'stroke-red-500'
  }

  const circumference = 2 * Math.PI * 45 // radius 45
  const strokeDashoffset = score ? circumference - (score / 100) * circumference : circumference

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex flex-col items-center justify-center">
      <h2 className="text-lg font-semibold text-gray-700 mb-4">Current Recovery Score</h2>
      
      <div className="relative w-48 h-48 flex items-center justify-center">
        <svg className="w-full h-full transform -rotate-90">
          <circle cx="96" cy="96" r="45" className="stroke-gray-100" strokeWidth="10" fill="transparent" />
          <circle 
            cx="96" cy="96" r="45"
            className={`${getCircleColor(score)} transition-all duration-1000 ease-out`}
            strokeWidth="10"
            fill="transparent"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
          />
        </svg>
        <div className="absolute flex flex-col items-center justify-center">
          <span className={`text-4xl font-bold ${getScoreColor(score)}`}>
            {score != null ? score.toFixed(1) : '--'}
          </span>
          <span className="text-sm text-gray-500">/ 100</span>
        </div>
      </div>

      {trend && (
        <div className="mt-4 flex items-center space-x-2 text-sm text-gray-600">
          <span>Trend:</span>
          {trend === 'up' && <TrendingUp className="text-green-500 w-5 h-5" />}
          {trend === 'down' && <TrendingDown className="text-red-500 w-5 h-5" />}
          {trend === 'stable' && <Minus className="text-gray-500 w-5 h-5" />}
        </div>
      )}
    </div>
  )
}

export default RecoveryScoreCard
