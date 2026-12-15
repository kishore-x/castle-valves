import { useEffect, useRef, useState } from 'react'
import { Bot, Send, Sparkles, User } from 'lucide-react'
import { aiAnswer, aiSuggestions } from '../data'
import { api } from '../api'

interface Msg {
  role: 'user' | 'ai'
  text: string
}

function renderText(text: string) {
  // very small markdown-ish bold renderer for **..**
  const parts = text.split(/(\*\*[^*]+\*\*)/g)
  return parts.map((p, i) =>
    p.startsWith('**') && p.endsWith('**') ? (
      <strong key={i} className="font-bold text-ink">{p.slice(2, -2)}</strong>
    ) : (
      <span key={i}>{p}</span>
    )
  )
}

export default function AIAssistant() {
  const [messages, setMessages] = useState<Msg[]>([
    { role: 'ai', text: "Hello S. Kumar 👋 I'm **Castle AI Sales Manager**. Ask me about sales, pipeline, approvals, quotations or team performance. (Demo mode — answers are generated from live application data; connect an LLM for free-form reasoning.)" },
  ])
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const endRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, typing])

  const ask = async (q: string) => {
    if (!q.trim()) return
    setMessages((m) => [...m, { role: 'user', text: q }])
    setInput('')
    setTyping(true)
    try {
      const res = await api.post('/ai/ask', { q })
      setMessages((m) => [...m, { role: 'ai', text: res?.answer ?? aiAnswer(q) }])
    } catch {
      setMessages((m) => [...m, { role: 'ai', text: aiAnswer(q) }])
    } finally {
      setTyping(false)
    }
  }

  return (
    <div className="animate-fade h-[calc(100vh-72px-2.5rem)] flex flex-col">
      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <div className="h-11 w-11 rounded-xl bg-brand-blue text-white flex items-center justify-center">
          <Bot size={22} />
        </div>
        <div>
          <h1 className="text-xl font-bold text-ink flex items-center gap-2">
            Castle AI Sales Manager <Sparkles size={16} className="text-brand-orange" />
          </h1>
          <p className="text-sm text-ink-soft">Context-aware assistant over your sales data</p>
        </div>
        <span className="ml-auto chip bg-brand-green/10 text-brand-green">● Demo mode</span>
      </div>

      <div className="flex-1 card overflow-hidden flex flex-col">
        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((m, i) => (
            <div key={i} className={`flex gap-2.5 ${m.role === 'user' ? 'flex-row-reverse' : ''}`}>
              <div className={`h-8 w-8 rounded-lg flex items-center justify-center shrink-0 ${m.role === 'user' ? 'bg-navy text-white' : 'bg-brand-blue/10 text-brand-blue'}`}>
                {m.role === 'user' ? <User size={16} /> : <Bot size={16} />}
              </div>
              <div className={`max-w-[75%] rounded-xl px-3.5 py-2.5 text-sm leading-relaxed ${m.role === 'user' ? 'bg-brand-blue text-white' : 'bg-canvas text-ink'}`}>
                {m.role === 'ai' ? renderText(m.text) : m.text}
              </div>
            </div>
          ))}
          {typing && (
            <div className="flex gap-2.5">
              <div className="h-8 w-8 rounded-lg bg-brand-blue/10 text-brand-blue flex items-center justify-center"><Bot size={16} /></div>
              <div className="bg-canvas rounded-xl px-4 py-3 flex gap-1">
                {[0, 1, 2].map((d) => (
                  <span key={d} className="h-1.5 w-1.5 rounded-full bg-ink-soft/60 animate-bounce" style={{ animationDelay: `${d * 0.15}s` }} />
                ))}
              </div>
            </div>
          )}
          <div ref={endRef} />
        </div>

        {/* Suggestions */}
        {messages.length <= 1 && (
          <div className="px-4 pb-2 flex flex-wrap gap-2">
            {aiSuggestions.map((s) => (
              <button key={s} onClick={() => ask(s)} className="text-xs font-medium text-ink-soft border border-hair rounded-full px-3 py-1.5 hover:border-brand-blue/50 hover:text-brand-blue transition-colors">
                {s}
              </button>
            ))}
          </div>
        )}

        {/* Input */}
        <form onSubmit={(e) => { e.preventDefault(); ask(input) }} className="border-t border-hair p-3 flex items-center gap-2">
          <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask Castle AI anything about your sales…" className="input py-2.5" />
          <button type="submit" disabled={!input.trim()} className="btn-primary px-4 disabled:opacity-50"><Send size={16} /></button>
        </form>
      </div>
      <p className="text-2xs text-ink-soft text-center mt-2">
        Responses use authorized application data only. LLM integration point is ready in <code className="text-ink">src/data/index.ts → aiAnswer()</code>.
      </p>
    </div>
  )
}
