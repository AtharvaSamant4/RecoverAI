import React from 'react'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts'

const CustomDot = (props) => {
  const { cx, cy, payload } = props;
  if (payload.medication_taken === false) {
    return (
      <circle cx={cx} cy={cy} r={5} fill="#f59e0b" stroke="#fff" strokeWidth={2} />
    );
  }
  return <circle cx={cx} cy={cy} r={4} fill="#4f46e5" stroke="#fff" strokeWidth={2} />;
};

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-white p-3 border border-gray-200 shadow-md rounded-md text-sm">
        <p className="font-bold text-gray-700 mb-1">{data.date}</p>
        <p className="text-indigo-600 font-semibold mb-1">Score: {data.recovery_score}</p>
        <div className="text-gray-600 text-xs space-y-1">
          <p>Pain: {data.pain_level}/10</p>
          <p>Fatigue: {data.fatigue_level}/10</p>
          <p>Mood: {data.mood_score}/10</p>
        </div>
        {!data.medication_taken && (
          <p className="text-amber-600 text-xs font-semibold mt-2">Missed Medication</p>
        )}
      </div>
    );
  }
  return null;
};

const TrendChart = ({ data }) => {
  if (!data || data.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex items-center justify-center h-full min-h-[220px]">
        <span className="text-gray-400 font-medium">No check-in data available</span>
      </div>
    );
  }

  // Calculate change for the badge
  const last = data[data.length - 1];
  const prev = data.length > 1 ? data[data.length - 2] : null;
  let changeBadge = null;
  if (prev) {
    const diff = last.recovery_score - prev.recovery_score;
    const isUp = diff >= 0;
    changeBadge = (
      <span className={`text-sm font-bold ml-2 ${isUp ? 'text-green-500' : 'text-red-500'}`}>
        {isUp ? '+' : ''}{diff.toFixed(1)} {isUp ? '↑' : '↓'}
      </span>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex flex-col h-full min-h-[300px]">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-700">7-Day Recovery Trend</h2>
        {changeBadge}
      </div>
      
      <div className="flex-1 w-full min-h-[200px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
            <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6b7280' }} />
            <YAxis domain={[0, 100]} axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6b7280' }} ticks={[0, 40, 70, 100]} />
            <Tooltip content={<CustomTooltip />} />
            
            <ReferenceLine y={70} stroke="#22c55e" strokeDasharray="3 3" label={{ position: 'insideTopLeft', value: 'Stable', fill: '#22c55e', fontSize: 10 }} />
            <ReferenceLine y={40} stroke="#ef4444" strokeDasharray="3 3" label={{ position: 'insideTopLeft', value: 'Alert', fill: '#ef4444', fontSize: 10 }} />
            
            <Area 
              type="monotone" 
              dataKey="recovery_score" 
              stroke="#4f46e5" 
              strokeWidth={3}
              fillOpacity={1} 
              fill="url(#colorScore)" 
              isAnimationActive={true}
              dot={<CustomDot />}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

export default TrendChart
