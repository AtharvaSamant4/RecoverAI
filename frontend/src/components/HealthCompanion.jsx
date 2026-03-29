import React, { useState, useEffect, useRef } from 'react'
import useStore from '../store/useStore'
import client from '../api/client'
import { Send } from 'lucide-react'

const HealthCompanion = ({ patientId, patientName }) => {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const scrollRef = useRef(null)

  useEffect(() => {
    // Initial greeting
    if (messages.length === 0 && patientName) {
      setMessages([{
        role: 'model',
        content: `Hi ${patientName.split(' ')[0]}! I'm your RecoverAI companion. How are you feeling today?`
      }])
    }
  }, [patientName])

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages])

  const quickReplies = [
    "Is my pain level normal?",
    "What should I avoid eating?",
    "When should I worry about my symptoms?"
  ]

  const handleSend = async (text) => {
    if (!text.trim() || !patientId) return
    
    const userMsg = { role: 'user', content: text }
    const newHistory = [...messages, userMsg]
    setMessages(newHistory)
    setInput('')
    setLoading(true)

    try {
      const res = await client.post('/companion/chat', {
        patient_id: patientId,
        message: text,
        chat_history: messages
      })
      setMessages([...newHistory, { role: 'model', content: res.data.reply }])
    } catch (error) {
      console.error(error)
      setMessages([...newHistory, { role: 'model', content: "I'm having trouble connecting right now. Remember to reach out to your doctor directly if symptoms worsen." }])
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    handleSend(input)
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 flex flex-col h-96">
      <div className="bg-indigo-600 px-4 py-3 rounded-t-xl flex justify-between items-center">
        <h2 className="text-white font-semibold">RecoverAI Companion</h2>
        <div className="flex space-x-1">
          <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></div>
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-4" ref={scrollRef}>
        {messages.map((m, i) => (
          <div key={i} className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}>
            {m.role === 'model' && <span className="text-xs text-gray-400 ml-1 mb-1">RecoverAI</span>}
            <div className={`max-w-[80%] px-4 py-2 rounded-2xl ${
              m.role === 'user' 
                ? 'bg-indigo-600 text-white rounded-br-none' 
                : 'bg-gray-100 text-gray-800 rounded-bl-none'
            }`}>
              <p className="text-sm whitespace-pre-wrap leading-relaxed">{m.content}</p>
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex flex-col items-start">
            <span className="text-xs text-gray-400 ml-1 mb-1">RecoverAI</span>
            <div className="bg-gray-100 px-4 py-3 rounded-2xl rounded-bl-none flex space-x-1">
              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
            </div>
          </div>
        )}
      </div>

      <div className="p-3 border-t border-gray-100 bg-gray-50 rounded-b-xl">
        <div className="flex space-x-2 overflow-x-auto pb-2 mb-2 custom-scrollbar">
          {quickReplies.map((qr, i) => (
            <button
              key={i}
              onClick={() => handleSend(qr)}
              className="flex-shrink-0 bg-white border border-indigo-200 text-indigo-700 hover:bg-indigo-50 px-3 py-1.5 rounded-full text-xs font-medium transition-colors"
            >
              {qr}
            </button>
          ))}
        </div>
        <form onSubmit={handleSubmit} className="flex items-center space-x-2">
          <input
            type="text"
            className="flex-1 bg-white border border-gray-300 rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            placeholder="Ask your health companion..."
            value={input}
            onChange={e => setInput(e.target.value)}
            disabled={loading}
          />
          <button 
            type="submit" 
            disabled={!input.trim() || loading}
            className="bg-indigo-600 text-white p-2 rounded-full hover:bg-indigo-700 disabled:opacity-50 transition-colors"
          >
            <Send size={18} />
          </button>
        </form>
      </div>
    </div>
  )
}

export default HealthCompanion
