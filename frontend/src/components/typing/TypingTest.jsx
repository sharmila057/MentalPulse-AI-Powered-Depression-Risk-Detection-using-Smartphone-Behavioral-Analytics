import { useState, useEffect, useRef, useCallback } from 'react'

const PASSAGES = [
  "The morning sun cast long shadows across the quiet street as Sarah walked to the corner café. She ordered her usual black coffee and sat by the window, watching the city slowly come alive. The warm cup in her hands felt comforting against the cool autumn air drifting through the open door.",
  "Scientists have long believed that regular physical activity improves mental health by releasing endorphins and reducing stress hormones. Even a short daily walk can make a significant difference in mood and energy levels. Building consistent habits is more important than intensity when starting an exercise routine.",
  "Technology has transformed the way we communicate with each other over the past two decades. Social media platforms allow people to connect across vast distances, but researchers warn that excessive usage may contribute to feelings of loneliness and inadequacy. Balance is essential in our digital lives.",
]

export default function TypingTest({ onResult }) {
  const [passage]     = useState(() => PASSAGES[Math.floor(Math.random() * PASSAGES.length)])
  const [input, setInput]     = useState('')
  const [started, setStarted] = useState(false)
  const [finished, setFinished] = useState(false)
  const [timeLeft, setTimeLeft] = useState(60)
  const [result, setResult]   = useState(null)
  const intervalRef = useRef(null)
  const textareaRef = useRef(null)

  const endTest = useCallback((typed) => {
    clearInterval(intervalRef.current)
    setFinished(true)

    const words = typed.trim().split(/\s+/).filter(Boolean)
    const passageWords = passage.trim().split(/\s+/)
    let correct = 0, mistakes = 0

    words.forEach((w, i) => {
      if (w === passageWords[i]) correct++
      else mistakes++
    })

    const wpm = words.length  // typed in ~1 min
    const accuracy = words.length > 0 ? (correct / words.length) * 100 : 0

    const res = { wpm: Math.round(wpm), accuracy: Math.round(accuracy * 10) / 10, mistakes }
    setResult(res)
    onResult(res)
  }, [passage, onResult])

  useEffect(() => {
    if (!started || finished) return
    intervalRef.current = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) {
          setInput(prev => { endTest(prev); return prev })
          return 0
        }
        return t - 1
      })
    }, 1000)
    return () => clearInterval(intervalRef.current)
  }, [started, finished, endTest])

  const handleInput = (e) => {
    const val = e.target.value
    if (!started) setStarted(true)
    if (finished) return
    setInput(val)

    // Auto-finish if typed enough
    if (val.length >= passage.length - 5) endTest(val)
  }

  const restart = () => {
    setInput('')
    setStarted(false)
    setFinished(false)
    setTimeLeft(60)
    setResult(null)
    clearInterval(intervalRef.current)
    setTimeout(() => textareaRef.current?.focus(), 100)
  }

  // Render highlighted passage
  const renderPassage = () => {
    return passage.split('').map((char, i) => {
      let cls = 'text-slate-500'
      if (i < input.length) {
        cls = input[i] === char ? 'text-sage-400' : 'text-red-400 bg-red-900/30'
      } else if (i === input.length) {
        cls = 'text-slate-100 border-b-2 border-sage-400'
      }
      return <span key={i} className={cls}>{char}</span>
    })
  }

  const timerColor = timeLeft > 20 ? 'text-sage-400' : timeLeft > 10 ? 'text-amber-400' : 'text-red-400'

  return (
    <div className="space-y-4">
      {/* Timer & status */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className={`font-mono text-2xl font-bold ${timerColor}`}>
            {String(Math.floor(timeLeft / 60)).padStart(2, '0')}:{String(timeLeft % 60).padStart(2, '0')}
          </div>
          <div className="text-slate-500 text-sm">
            {!started ? 'Start typing to begin' : finished ? 'Test complete!' : 'Keep going…'}
          </div>
        </div>
        {started && (
          <div className="text-slate-400 text-sm font-mono">
            {input.trim().split(/\s+/).filter(Boolean).length} words
          </div>
        )}
      </div>

      {/* Timer bar */}
      <div className="h-1 bg-slate-700 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-1000 ${timeLeft > 20 ? 'bg-sage-500' : timeLeft > 10 ? 'bg-amber-500' : 'bg-red-500'}`}
          style={{ width: `${(timeLeft / 60) * 100}%` }}
        />
      </div>

      {/* Passage display */}
      <div className="bg-slate-900 rounded-xl p-4 font-mono text-sm leading-loose border border-slate-700 select-none min-h-[100px]">
        {renderPassage()}
      </div>

      {/* Input */}
      {!finished ? (
        <textarea
          ref={textareaRef}
          value={input}
          onChange={handleInput}
          disabled={finished}
          autoFocus
          placeholder="Start typing the passage above…"
          rows={4}
          className="input-field font-mono text-sm resize-none"
        />
      ) : (
        <div className="space-y-3">
          <div className="bg-sage-900/30 border border-sage-700 rounded-xl p-4 text-center">
            <p className="text-sage-300 font-medium text-sm mb-1">Test Complete!</p>
            {result && (
              <div className="grid grid-cols-3 gap-4 mt-3">
                <div>
                  <div className="font-mono text-2xl font-bold text-blue-400">{result.wpm}</div>
                  <div className="text-slate-500 text-xs">WPM</div>
                </div>
                <div>
                  <div className="font-mono text-2xl font-bold text-sage-400">{result.accuracy}%</div>
                  <div className="text-slate-500 text-xs">Accuracy</div>
                </div>
                <div>
                  <div className="font-mono text-2xl font-bold text-red-400">{result.mistakes}</div>
                  <div className="text-slate-500 text-xs">Mistakes</div>
                </div>
              </div>
            )}
          </div>
          <button onClick={restart} className="btn-secondary w-full text-sm">↺ Retake Test</button>
        </div>
      )}
    </div>
  )
}
