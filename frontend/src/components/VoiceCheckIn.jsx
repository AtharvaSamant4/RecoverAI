import React, { useState, useRef } from 'react'
import { Mic, Square, CheckCircle, RotateCcw } from 'lucide-react'

const VoiceCheckIn = ({ patientId, onTranscriptReady }) => {
  const [status, setStatus] = useState('idle') // idle | listening | processing | done
  const [transcript, setTranscript] = useState('')
  const [interimText, setInterimText] = useState('')
  const [duration, setDuration] = useState(0)
  const recognitionRef = useRef(null)
  const startTimeRef = useRef(null)

  const startListening = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      alert('Voice input not supported in this browser. Please use Chrome.')
      return
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    const recognition = new SpeechRecognition()
    recognition.continuous = true
    recognition.interimResults = true
    recognition.lang = 'en-US' 

    recognition.onstart = () => {
      setStatus('listening')
      startTimeRef.current = Date.now()
    }

    recognition.onresult = (event) => {
      let finalText = ''
      let interimT = ''
      for (let i = event.resultIndex; i < event.results.length; i++) {
        if (event.results[i].isFinal) {
          finalText += event.results[i][0].transcript + ' '
        } else {
          interimT += event.results[i][0].transcript
        }
      }
      if (finalText) setTranscript(prev => prev + finalText)
      setInterimText(interimT)
    }

    recognition.onerror = (event) => {
      console.error('Speech recognition error:', event.error)
      setStatus('idle')
    }

    recognitionRef.current = recognition
    recognition.start()
  }

  const stopListening = () => {
    if (recognitionRef.current && status === 'listening') {
      recognitionRef.current.stop()
      const elapsed = (Date.now() - startTimeRef.current) / 1000
      setDuration(elapsed)
      setStatus('done')
    }
  }

  const handleUseTranscript = () => {
    onTranscriptReady(transcript, duration)
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex flex-col items-center">
      <h3 className="text-lg font-bold text-gray-800 mb-2">Voice Check-in</h3>
      <p className="text-sm text-gray-500 mb-6 text-center max-w-sm">
        Tell us how you're feeling today. Mention any pain, fatigue, medication taken, or unusual symptoms.
      </p>

      {status === 'idle' && (
        <div className="flex flex-col items-center space-y-3 w-full">
          <button 
            onClick={startListening}
            className="flex flex-col items-center space-y-3 group"
          >
            <div className="w-20 h-20 rounded-full bg-indigo-100 flex items-center justify-center group-hover:bg-indigo-200 transition-colors">
              <Mic className="text-indigo-600 w-10 h-10" />
            </div>
            <span className="font-bold text-indigo-600">Tap to speak</span>
          </button>
          <div className="text-xs text-gray-400 mt-4 hover:underline cursor-pointer" onClick={() => setStatus('manual')}>
            Type instead
          </div>
        </div>
      )}

      {status === 'listening' && (
        <div className="flex flex-col items-center space-y-4 w-full">
          <button 
            onClick={stopListening}
            className="flex flex-col items-center space-y-3 group relative"
          >
            <div className="absolute inset-0 bg-red-100 rounded-full animate-ping opacity-75"></div>
            <div className="relative w-20 h-20 rounded-full bg-red-100 flex items-center justify-center group-hover:bg-red-200 transition-colors z-10">
              <Square className="text-red-600 w-8 h-8" fill="currentColor" />
            </div>
            <span className="font-bold text-red-600 animate-pulse">Listening... Tap to stop</span>
          </button>
          
          <div className="w-full bg-gray-50 rounded-lg p-4 min-h-24 max-h-48 overflow-y-auto">
            <p className="text-gray-800">{transcript}</p>
            <p className="text-gray-400 italic">{interimText}</p>
          </div>
        </div>
      )}

      {status === 'done' && (
        <div className="flex flex-col items-center w-full space-y-4">
          <div className="flex items-center space-x-2 text-green-600 font-bold">
            <CheckCircle /> <span>Recording Complete</span>
          </div>
          
          <div className="w-full bg-gray-50 rounded-lg p-4 min-h-24 max-h-48 overflow-y-auto border border-gray-200">
            <p className="text-gray-800">{transcript || "No speech detected."}</p>
          </div>
          
          <div className="flex space-x-4 w-full">
            <button 
              onClick={() => { setTranscript(''); setInterimText(''); setStatus('idle'); }}
              className="flex-1 flex justify-center items-center py-2 px-4 border border-gray-300 rounded-lg text-gray-700 bg-white hover:bg-gray-50 transition-colors"
            >
              <RotateCcw className="mr-2" size={16} /> Try again
            </button>
            <button 
              onClick={handleUseTranscript}
              disabled={!transcript}
              className="flex-1 py-2 px-4 border border-transparent rounded-lg shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 transition-colors font-medium"
            >
              Analyze & Submit
            </button>
          </div>
          
          <div className="text-xs text-gray-400 mt-2 hover:underline cursor-pointer" onClick={() => setStatus('manual')}>
            Type instead
          </div>
        </div>
      )}

      {status === 'manual' && (
        <div className="w-full flex flex-col space-y-4">
          <textarea
            className="w-full h-32 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
            placeholder="Type your check-in here..."
            value={transcript}
            onChange={(e) => setTranscript(e.target.value)}
          />
          <div className="flex space-x-4 w-full">
            <button 
              onClick={() => { setTranscript(''); setStatus('idle'); }}
              className="flex-1 flex justify-center items-center py-2 px-4 border border-gray-300 rounded-lg text-gray-700 bg-white hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button 
              onClick={() => onTranscriptReady(transcript, 10)} // Estimate 10s
              disabled={!transcript}
              className="flex-1 py-2 px-4 border border-transparent rounded-lg shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 transition-colors font-medium"
            >
              Analyze & Submit
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default VoiceCheckIn
