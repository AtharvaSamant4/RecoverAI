import React, { useMemo } from 'react'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  Dot
} from 'recharts'
import { AlertTriangle } from 'lucide-react'

// Custom Dot to display flagged points as red diamonds
const CustomizedDot = (props) => {
  const { cx, cy, payload, value } = props
  if (payload.cli_flag) {
    return (
      <svg x={cx - 5} y={cy - 5} width={10} height={10} fill="red" viewBox="0 0 10 10">
        <polygon points="5,0 10,5 5,10 0,5" />
      </svg>
    )
  }
  return (
    <circle cx={cx} cy={cy} r={4} fill="#7C3AED" stroke="#fff" strokeWidth={2} />
  )
}

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload
    return (
      <div className="bg-white p-3 border border-gray-200 shadow-md rounded-lg text-sm">
        <p className="font-bold text-gray-800 mb-1">{data.day}, {new Date(data.date).toLocaleDateString()}</p>
        <p className="text-purple-700 font-bold">CLI: {data.cli_score}</p>
        <p className="text-gray-600 mt-1">WPM: <span className="font-medium">{data.wpm}</span></p>
        <p className="text-gray-600">Vocabulary: <span className="font-medium">{(data.lexical_diversity * 100).toFixed(0)}%</span></p>
        {data.cli_flag && (
          <p className="text-red-600 font-bold mt-2 flex items-center">
            <AlertTriangle size={14} className="mr-1" /> Flagged
          </p>
        )}
      </div>
    )
  }
  return null
}

const CLITrendChart = ({ data }) => {
  if (!data || !data.sessions || data.sessions.length === 0) {
    return (
      <div className="h-[220px] w-full flex items-center justify-center bg-gray-50 rounded-lg border border-gray-100">
        <p className="text-gray-400">No cognitive data available</p>
      </div>
    )
  }

  // Add the alert banner dynamically if flagged
  const isFlagged = data.is_flagged
  
  return (
    <div className="w-full relative">
      {isFlagged && (
         <div className="absolute -top-12 left-0 right-0 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700 font-bold flex items-center z-10 shadow-sm">
           <AlertTriangle size={16} className="mr-2 flex-shrink-0 text-red-600" />
           ⚠ Cognitive flag detected in recent trend
         </div>
      )}
      <div className={`h-[220px] w-full bg-white rounded-lg p-4 pt-6 pb-2 ${isFlagged ? 'mt-14 border-red-200 border-2' : 'border border-gray-100 shadow-sm'}`}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data.sessions} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
            <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6B7280' }} dy={10} />
            <YAxis hide domain={[0, 100]} />
            <Tooltip content={<CustomTooltip />} cursor={{ stroke: '#E5E7EB', strokeWidth: 2, strokeDasharray: '5 5' }} />
            
            {/* Reference Lines for baseline */}
            <ReferenceLine y={70} stroke="#10B981" strokeDasharray="3 3" label={{ position: 'insideTopLeft', value: 'Normal (70)', fill: '#10B981', fontSize: 10 }} />
            <ReferenceLine y={40} stroke="#F59E0B" strokeDasharray="3 3" label={{ position: 'insideTopLeft', value: 'Monitor (40)', fill: '#F59E0B', fontSize: 10 }} />
            
            <Line 
              type="monotone" 
              dataKey="cli_score" 
              stroke="#7C3AED" 
              strokeWidth={3}
              activeDot={{ r: 6 }}
              dot={<CustomizedDot />}
              animationDuration={1500}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

export default CLITrendChart
