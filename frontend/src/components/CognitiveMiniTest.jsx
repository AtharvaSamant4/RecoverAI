import React, { useState, useEffect } from 'react'
import { Brain, ArrowRight } from 'lucide-react'

// Memory words and patterns (static for demo)
const MEMORY_WORDS = ['APPLE', 'STREET', 'VELVET']
const PATTERNS = [
  { visual: "🟦 🟥 🟦 🟦 🟥 [ ? ]", options: ["🟦 Blue", "🟥 Red", "🟩 Green"], correctIndex: 0 },
  { visual: "🟡 🟢 🟡 🟡 🟢 [ ? ]", options: ["🟡 Yellow", "🔵 Blue", "🟢 Green"], correctIndex: 0 },
  { visual: "🔼 🔽 🔼 🔼 🔽 [ ? ]", options: ["🔼 Up", "🔽 Down", "⏺ Dot"], correctIndex: 0 }
]

const CognitiveMiniTest = ({ onComplete }) => {
  const [phase, setPhase] = useState('intro') // intro -> memory_show -> pattern_test -> memory_recall -> done
  const [patternIndex, setPatternIndex] = useState(0)
  
  const [memoryAnswers, setMemoryAnswers] = useState(['', '', ''])
  const [memoryScore, setMemoryScore] = useState(0)
  const [patternScore, setPatternScore] = useState(0)
  const [timeLeft, setTimeLeft] = useState(5)

  useEffect(() => {
    let timer;
    if (phase === 'memory_show') {
      timer = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            setPhase('pattern_test')
            clearInterval(timer)
            return 5
          }
          return prev - 1
        })
      }, 1000)
    }
    return () => clearInterval(timer)
  }, [phase])

  const startTest = () => {
    setPhase('memory_show')
  }

  const handlePatternAnswer = (idx) => {
    if (idx === PATTERNS[patternIndex].correctIndex) {
      setPatternScore(prev => prev + 1)
    }
    if (patternIndex < PATTERNS.length - 1) {
      setPatternIndex(prev => prev + 1)
    } else {
      setPhase('memory_recall')
    }
  }

  const handleMemorySubmit = (e) => {
    e.preventDefault()
    let score = 0
    // case insensitive match anywhere in the arrays
    const answers = memoryAnswers.map(a => a.trim().toUpperCase())
    const unmatched = [...MEMORY_WORDS]
    
    answers.forEach(ans => {
      const matchIdx = unmatched.findIndex(w => w === ans)
      if (matchIdx !== -1) {
        score++
        unmatched.splice(matchIdx, 1) // prevent double counting
      }
    })
    
    setMemoryScore(score)
    setPhase('done')
    // Provide both scores to parent immediately
    // Since set state is async, pass calculated score
    onComplete({ memory_test_score: score, pattern_test_score: patternScore })
  }

  if (phase === 'done') {
    return null // Test complete, Parent will render VoiceCheckIn
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 md:p-8 flex flex-col items-center">
      <div className="flex items-center space-x-3 mb-6">
        <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center">
          <Brain className="text-indigo-600" />
        </div>
        <h3 className="text-xl font-bold text-gray-800">Cognitive Screening</h3>
      </div>

      {phase === 'intro' && (
        <div className="text-center max-w-md">
          <p className="text-gray-600 mb-6 font-medium">
            This quick 30-second screening helps track changes in your cognitive load. It involves a short memory recall and a pattern test.
          </p>
          <button 
            onClick={startTest}
            className="w-full flex justify-center items-center py-3 px-4 rounded-xl text-white font-bold bg-indigo-600 hover:bg-indigo-700 transition"
          >
            Start Screening <ArrowRight className="ml-2" size={18} />
          </button>
        </div>
      )}

      {phase === 'memory_show' && (
        <div className="text-center w-full">
          <p className="font-bold text-gray-500 mb-2 uppercase tracking-wide text-sm">Memorize these words</p>
          <div className="bg-indigo-50 border border-indigo-100 rounded-2xl p-8 mb-6 mt-4">
            <h2 className="text-3xl md:text-5xl font-black text-indigo-800 tracking-wider">
              {MEMORY_WORDS.join(' • ')}
            </h2>
          </div>
          <p className="text-lg font-bold text-red-500 animate-pulse">Hiding in {timeLeft} seconds...</p>
        </div>
      )}

      {phase === 'pattern_test' && (
        <div className="text-center w-full max-w-md">
          <p className="font-bold text-gray-500 mb-2 uppercase tracking-wide text-sm">
            Pattern {patternIndex + 1} of {PATTERNS.length}
          </p>
          <div className="bg-gray-50 border border-gray-200 rounded-2xl p-8 my-6">
            <h2 className="text-3xl font-black tracking-widest leading-relaxed">
              {PATTERNS[patternIndex].visual}
            </h2>
          </div>
          <p className="text-gray-800 font-bold mb-4">What comes next?</p>
          <div className="space-y-3">
            {PATTERNS[patternIndex].options.map((opt, i) => (
              <button 
                key={i}
                onClick={() => handlePatternAnswer(i)}
                className="w-full p-4 border-2 border-gray-200 rounded-xl hover:border-indigo-500 hover:bg-indigo-50 font-bold text-gray-800 text-lg transition-all"
              >
                {opt}
              </button>
            ))}
          </div>
        </div>
      )}

      {phase === 'memory_recall' && (
        <div className="text-center w-full max-w-md">
          <p className="font-bold text-gray-500 mb-4 uppercase tracking-wide text-sm">Memory Recall</p>
          <p className="text-xl font-bold text-gray-800 mb-6">Type the 3 words you saw earlier:</p>
          
          <form className="space-y-4" onSubmit={handleMemorySubmit}>
            <input 
              type="text" 
              className="w-full text-center text-lg font-bold p-3 border-2 border-gray-200 rounded-xl focus:border-indigo-500 focus:outline-none"
              placeholder="Word 1" 
              value={memoryAnswers[0]}
              onChange={(e) => { const newA = [...memoryAnswers]; newA[0] = e.target.value; setMemoryAnswers(newA) }}
              required
            />
            <input 
              type="text" 
              className="w-full text-center text-lg font-bold p-3 border-2 border-gray-200 rounded-xl focus:border-indigo-500 focus:outline-none"
              placeholder="Word 2" 
              value={memoryAnswers[1]}
              onChange={(e) => { const newA = [...memoryAnswers]; newA[1] = e.target.value; setMemoryAnswers(newA) }}
              required
            />
            <input 
              type="text" 
              className="w-full text-center text-lg font-bold p-3 border-2 border-gray-200 rounded-xl focus:border-indigo-500 focus:outline-none"
              placeholder="Word 3" 
              value={memoryAnswers[2]}
              onChange={(e) => { const newA = [...memoryAnswers]; newA[2] = e.target.value; setMemoryAnswers(newA) }}
              required
            />
            
            <button 
              type="submit" 
              className="w-full mt-6 flex justify-center items-center py-4 px-4 rounded-xl text-white font-bold bg-indigo-600 hover:bg-indigo-700 transition"
            >
              Submit & Continue <ArrowRight className="ml-2" size={18} />
            </button>
          </form>
        </div>
      )}
    </div>
  )
}

export default CognitiveMiniTest
