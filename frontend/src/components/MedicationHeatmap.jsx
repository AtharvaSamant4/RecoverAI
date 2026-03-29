import React from 'react'

const MedicationHeatmap = ({ data }) => {
  // We need 7 slots. If data has less than 7, pad with nulls at the beginning.
  const paddedData = Array(7).fill(null).map((_, i) => {
    const idx = data.length - 7 + i;
    return idx >= 0 ? data[idx] : null;
  });

  const takenCount = data.filter(d => d.medication_taken).length;
  const percentage = data.length > 0 ? Math.round((takenCount / data.length) * 100) : 0;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex flex-col items-center min-h-[160px]">
      <h2 className="text-lg font-semibold text-gray-700 mb-2">7-Day Medication Adherence</h2>
      <p className="text-sm font-medium text-gray-500 mb-4">{takenCount}/{data.length} days ({percentage}%)</p>
      
      <div className="flex space-x-2">
        {paddedData.map((d, i) => {
          let bgColor = 'bg-gray-200';
          if (d) {
            bgColor = d.medication_taken ? 'bg-green-400' : 'bg-red-400';
          }
          return (
            <div key={i} className="flex flex-col items-center">
              <div
                className={`w-10 h-10 rounded-md ${bgColor} shadow-sm border border-gray-100`}
                title={d ? `Date: ${d.date}\nScore: ${d.recovery_score}\nMeds: ${d.medication_taken ? 'Taken' : 'Missed'}` : 'No Data'}
              />
              <span className="text-xs text-gray-400 mt-2 font-medium">
                {d ? d.day : '-'}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  )
}

export default MedicationHeatmap
