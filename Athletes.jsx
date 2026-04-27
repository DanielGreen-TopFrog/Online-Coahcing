import { useState, useRef, useEffect } from 'react'
import { useApp } from '../store.jsx'
import { PageHeader, Avatar } from '../components/UI.jsx'

export default function Messages() {
  const { role, athletes, currentAthleteId, setCurrentAthleteId, athleteMessages, addMessage } = useApp()
  const [text, setText] = useState('')
  const bottomRef = useRef(null)

  const targetId = role === 'coach' ? currentAthleteId : currentAthleteId
  const msgs = athleteMessages(targetId)
  const athlete = athletes.find(a => a.id === targetId)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [msgs])

  const send = () => {
    if (!text.trim()) return
    const now = new Date()
    addMessage({
      fromCoach: role === 'coach',
      athleteId: targetId,
      text: text.trim(),
      time: `${now.getHours()}h${String(now.getMinutes()).padStart(2, '0')}`,
    })
    setText('')
  }

  return (
    <div>
      <PageHeader
        title="Messages"
        sub={role === 'coach' ? `Conversation avec ${athlete?.name}` : 'Votre coach'}
      />

      {/* Athlete selector (coach only) */}
      {role === 'coach' && (
        <div className="flex gap-2 mb-4 flex-wrap">
          {athletes.map(a => (
            <button
              key={a.id}
              onClick={() => setCurrentAthleteId(a.id)}
              className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-medium transition-all ${
                currentAthleteId === a.id
                  ? 'border-brand-300 bg-brand-50 text-brand-700'
                  : 'border-slate-200 bg-white text-slate-500 hover:bg-slate-50'
              }`}
            >
              <Avatar initials={a.avatar} bg={a.bg} color={a.color} size={20} />
              {a.name.split(' ')[0]}
            </button>
          ))}
        </div>
      )}

      <div className="card flex flex-col" style={{ minHeight: 420 }}>
        {/* Messages */}
        <div className="flex-1 overflow-y-auto flex flex-col gap-3 mb-4" style={{ maxHeight: 360 }}>
          {msgs.length === 0 && (
            <div className="flex-1 flex items-center justify-center text-slate-400 text-sm py-10">
              Aucun message. Démarrez la conversation !
            </div>
          )}
          {msgs.map(m => {
            const isMe = (role === 'coach' && m.fromCoach) || (role === 'athlete' && !m.fromCoach)
            return (
              <div key={m.id} className={`flex gap-2 items-end ${isMe ? 'flex-row-reverse' : ''}`}>
                <Avatar
                  initials={m.fromCoach ? 'SC' : athlete?.avatar}
                  bg={m.fromCoach ? '#E6F1FB' : athlete?.bg}
                  color={m.fromCoach ? '#185FA5' : athlete?.color}
                  size={28}
                />
                <div className={`max-w-[72%] ${isMe ? 'items-end' : 'items-start'} flex flex-col`}>
                  <div
                    className={`px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed ${
                      isMe
                        ? 'bg-brand-600 text-white rounded-br-sm'
                        : 'bg-slate-100 text-slate-800 rounded-bl-sm'
                    }`}
                  >
                    {m.text}
                  </div>
                  <div className="text-xs text-slate-400 mt-1 px-1">{m.time}</div>
                </div>
              </div>
            )
          })}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div className="flex gap-2 pt-3 border-t border-slate-100">
          <input
            className="input flex-1 text-sm"
            placeholder="Écrire un message..."
            value={text}
            onChange={e => setText(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && send()}
          />
          <button onClick={send} className="btn-primary px-5">Envoyer</button>
        </div>
      </div>
    </div>
  )
}
