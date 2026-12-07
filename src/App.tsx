import { useEffect, useState } from 'react'

type AppName = 'Terminal' | 'Files' | 'Memo' | 'Settings' | 'Calculator' | 'Browser' | 'Timer'
type WindowInfo = { name: AppName; z: number }

const apps: { name: AppName; icon: string }[] = [
  { name: 'Terminal', icon: '⌁' }, { name: 'Files', icon: '▦' },
  { name: 'Memo', icon: '✎' }, { name: 'Settings', icon: '⚙' },
  { name: 'Calculator', icon: '🧮' }, { name: 'Browser', icon: '🌐' },
  { name: 'Timer', icon: '⏱' },
]

export default function App() {
  const [openWindows, setOpenWindows] = useState<WindowInfo[]>([])
  const [active, setActive] = useState<AppName | null>(null)
  const [theme, setTheme] = useState(() => localStorage.getItem('yuitoos-theme') || 'dark')
  const [clock, setClock] = useState(new Date())

  useEffect(() => {
    const timer = window.setInterval(() => setClock(new Date()), 1000)
    return () => window.clearInterval(timer)
  }, [])
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('yuitoos-theme', theme)
  }, [theme])

  const topZ = () => Math.max(10, ...openWindows.map((window) => window.z)) + 1
  const openApp = (name: AppName) => {
    setOpenWindows((current) => {
      const existing = current.find((window) => window.name === name)
      return existing
        ? current.map((window) => window.name === name ? { ...window, z: topZ() } : window)
        : [...current, { name, z: topZ() }]
    })
    setActive(name)
  }
  const closeApp = (name: AppName) => {
    setOpenWindows((current) => current.filter((window) => window.name !== name))
    setActive((current) => current === name ? null : current)
  }
  const activateApp = (name: AppName) => {
    setOpenWindows((current) => current.map((window) => window.name === name ? { ...window, z: topZ() } : window))
    setActive(name)
  }

  return (
    <main className="desktop">
      <header className="topbar"><strong>yuitoos</strong><div className="status"><span>{clock.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span></div></header>
      <section className="grid" aria-label="Applications">
        {apps.map((app) => <button className="app-icon" key={app.name} onClick={() => openApp(app.name)}><span className="icon">{app.icon}</span><span>{app.name}</span></button>)}
      </section>
      {openWindows.map((item) => <Window key={item.name} name={item.name} z={item.z} active={active === item.name} theme={theme} setTheme={setTheme} onActivate={() => activateApp(item.name)} onClose={() => closeApp(item.name)} />)}
      <footer className="dock">{apps.map((app) => <button className={openWindows.some((item) => item.name === app.name) ? 'dock-button running' : 'dock-button'} key={app.name} title={app.name} onClick={() => openApp(app.name)}>{app.icon}</button>)}</footer>
    </main>
  )
}

function Window({ name, z, active, theme, setTheme, onActivate, onClose }: {
  name: AppName; z: number; active: boolean; theme: string
  setTheme: (theme: string) => void; onActivate: () => void; onClose: () => void
}) {
  return <article className={active ? 'window active' : 'window'} style={{ zIndex: z }} onPointerDown={onActivate}>
    <div className="titlebar"><div className="traffic"><button aria-label="閉じる" className="close" onClick={onClose}>×</button></div><strong>{name}</strong></div>
    <div className="window-content">
      {name === 'Terminal' && <Terminal />}{name === 'Files' && <Files />}{name === 'Memo' && <Memo />}
      {name === 'Settings' && <Settings theme={theme} setTheme={setTheme} />}
      {name === 'Calculator' && <Calculator />}{name === 'Browser' && <Browser />}{name === 'Timer' && <Timer />}
    </div>
  </article>
}

function Terminal() {
  const [lines, setLines] = useState(['yuitoos shell 1.0', 'Type "help" for commands.', ''])
  const [input, setInput] = useState('')
  return <div className="terminal"><div className="output">{lines.map((line, index) => <div key={index}>{line}</div>)}</div>
    <form onSubmit={(event) => {
      event.preventDefault(); const command = input.trim(); let response = `command not found: ${command}`
      if (!command) response = ''
      if (command === 'help') response = 'Commands: help, date, clear, about'
      if (command === 'date') response = new Date().toString()
      if (command === 'about') response = 'yuitoos — a tiny browser desktop'
      if (command === 'clear') { setLines([]); setInput(''); return }
      setLines((current) => [...current, `$ ${command}`, response]); setInput('')
    }}><span>$</span><input aria-label="Terminal command" value={input} onChange={(event) => setInput(event.target.value)} autoFocus /></form>
  </div>
}

function Files() {
  const files = ['Readme.txt', 'Photos', 'Projects', 'Downloads']
  return <div className="files">{files.map((file, index) => <div className="file" key={file}><span>{index === 1 ? '▰' : '▧'}</span>{file}</div>)}</div>
}

function Memo() {
  const [memo, setMemo] = useState(() => localStorage.getItem('yuitoos-memo') || '')
  const save = (value: string) => { setMemo(value); localStorage.setItem('yuitoos-memo', value) }
  return <textarea className="memo" value={memo} onChange={(event) => save(event.target.value)} placeholder="メモを書いてください…" />
}

function Settings({ theme, setTheme }: { theme: string; setTheme: (theme: string) => void }) {
  return <div className="settings"><h2>外観</h2><label>テーマ<select value={theme} onChange={(event) => setTheme(event.target.value)}><option value="dark">ダーク</option><option value="light">ライト</option></select></label></div>
}

function Browser() {
  const [history, setHistory] = useState<string[]>([])
  const [historyIndex, setHistoryIndex] = useState(-1)
  const [address, setAddress] = useState('')
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)
  const currentUrl = history[historyIndex] || ''
  useEffect(() => setAddress(currentUrl), [currentUrl])
  const navigate = (event: React.FormEvent) => {
    event.preventDefault(); const text = address.trim(); if (!text) return
    let candidate = text
    if (!/^[a-z][a-z\d+.-]*:/i.test(candidate)) candidate = candidate.includes('.') || candidate.startsWith('localhost') ? `https://${candidate}` : `https://www.google.com/search?q=${encodeURIComponent(candidate)}`
    try {
      const parsed = new URL(candidate)
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') { setError('安全のため、http:// または https:// のURLだけを��けます。'); return }
      setError(''); const next = [...history.slice(0, historyIndex + 1), parsed.href]; setHistory(next); setHistoryIndex(next.length - 1)
    } catch { setError('URLまたは検索語句を確認してください。') }
  }
  return <section className="browser" aria-label="ウェブブラウザー">
    <div className="browser-toolbar">
      <button type="button" aria-label="戻る" disabled={historyIndex <= 0} onClick={() => historyIndex > 0 && setHistoryIndex(historyIndex - 1)}>←</button>
      <button type="button" aria-label="進む" disabled={historyIndex >= history.length - 1} onClick={() => historyIndex < history.length - 1 && setHistoryIndex(historyIndex + 1)}>→</button>
      <button type="button" aria-label="再読み込み" disabled={!currentUrl} onClick={() => setReloadKey((key) => key + 1)}>⟳</button>
      <form onSubmit={navigate}><input aria-label="URLまたは検索語句" value={address} onChange={(event) => setAddress(event.target.value)} placeholder="URLまたは検索語句を入力" autoComplete="url" /><button type="submit">��動</button></form>
      <button type="button" aria-label="新しいタブで開く" disabled={!currentUrl} onClick={() => currentUrl && window.open(currentUrl, '_blank', 'noopener,noreferrer')}>↗</button>
    </div>
    {error && <p className="browser-error" role="alert">{error}</p>}
    <div className="browser-page">{currentUrl ? <iframe key={`${currentUrl}-${reloadKey}`} title="ウェブページ" src={currentUrl} sandbox="allow-forms allow-scripts allow-popups allow-popups-to-escape-sandbox" referrerPolicy="no-referrer" /> : <div className="browser-welcome"><span aria-hidden="true">🌐</span><h2>ウェブを閲覧</h2><p>上の欄にURLまたは検索語句を入力してください。</p><p className="browser-note">一部のサイトは埋め込み表示を拒否するため、新しいタブで開いてください。</p></div>}</div>
  </section>
}

type CalculatorOperator = '+' | '−' | '×' | '÷'
function Calculator() {
  const [display, setDisplay] = useState('0')
  const [storedValue, setStoredValue] = useState<number | null>(null)
  const [operator, setOperator] = useState<CalculatorOperator | null>(null)
  const [startNewNumber, setStartNewNumber] = useState(false)
  const enterDigit = (digit: string) => setDisplay((current) => {
    if (startNewNumber) { setStartNewNumber(false); return digit === '.' ? '0.' : digit }
    if (digit === '.') return current.includes('.') ? current : `${current}.`
    return current === '0' ? digit : `${current}${digit}`
  })
  const calculate = (left: number, right: number, op: CalculatorOperator) => {
    switch (op) { case '+': return left + right; case '−': return left - right; case '×': return left * right; case '÷': return right === 0 ? NaN : left / right }
  }
  const chooseOperator = (next: CalculatorOperator) => {
    const value = Number(display)
    if (operator && storedValue !== null && !startNewNumber) {
      const result = calculate(storedValue, value, operator); setDisplay(Number.isFinite(result) ? String(Number(result.toPrecision(12))) : 'エラー'); setStoredValue(Number.isFinite(result) ? result : null)
    } else setStoredValue(value)
    setOperator(next); setStartNewNumber(true)
  }
  const equals = () => {
    if (operator === null || storedValue === null) return
    const result = calculate(storedValue, Number(display), operator); setDisplay(Number.isFinite(result) ? String(Number(result.toPrecision(12))) : 'エラー'); setStoredValue(null); setOperator(null); setStartNewNumber(true)
  }
  const clear = () => { setDisplay('0'); setStoredValue(null); setOperator(null); setStartNewNumber(false) }
  const buttons: { label: string; action: () => void; className?: string; ariaLabel?: string }[] = [
    { label: 'AC', action: clear, className: 'utility' }, { label: '±', action: () => setDisplay((v) => v === '0' || v === 'エラー' ? v : String(-Number(v))), className: 'utility', ariaLabel: '符号反転' },
    { label: '%', action: () => setDisplay((v) => String(Number(v) / 100)), className: 'utility' }, { label: '÷', action: () => chooseOperator('÷'), className: 'operator' },
    { label: '7', action: () => enterDigit('7') }, { label: '8', action: () => enterDigit('8') }, { label: '9', action: () => enterDigit('9') }, { label: '×', action: () => chooseOperator('×'), className: 'operator' },
    { label: '4', action: () => enterDigit('4') }, { label: '5', action: () => enterDigit('5') }, { label: '6', action: () => enterDigit('6') }, { label: '−', action: () => chooseOperator('−'), className: 'operator' },
    { label: '1', action: () => enterDigit('1') }, { label: '2', action: () => enterDigit('2') }, { label: '3', action: () => enterDigit('3') }, { label: '+', action: () => chooseOperator('+'), className: 'operator' },
    { label: '0', action: () => enterDigit('0'), className: 'zero' }, { label: '.', action: () => enterDigit('.') }, { label: '=', action: equals, className: 'operator' },
  ]
  return <section className="calculator" aria-label="電卓"><output className="calculator-display" aria-live="polite">{display}</output><div className="calculator-keys">{buttons.map((button) => <button key={button.label} type="button" className={button.className || ''} aria-label={button.ariaLabel || button.label} onClick={button.action}>{button.label}</button>)}</div></section>
}

function Timer() {
  const [inputMinutes, setInputMinutes] = useState('5')
  const [remaining, setRemaining] = useState(300)
  const [running, setRunning] = useState(false)
  const [finished, setFinished] = useState(false)

  useEffect(() => {
    if (!running) return
    const interval = window.setInterval(() => {
      setRemaining((value) => {
        if (value <= 1) { window.clearInterval(interval); setRunning(false); setFinished(true); return 0 }
        return value - 1
      })
    }, 1000)
    return () => window.clearInterval(interval)
  }, [running])

  const setDuration = (value: string) => {
    setInputMinutes(value)
    const parsed = Number(value)
    if (Number.isFinite(parsed) && parsed >= 0) { setRemaining(Math.floor(parsed * 60)); setFinished(false) }
  }
  const start = () => {
    if (remaining <= 0) {
      const parsed = Number(inputMinutes)
      if (!Number.isFinite(parsed) || parsed <= 0) return
      setRemaining(Math.floor(parsed * 60))
    }
    setFinished(false); setRunning(true)
  }
  const reset = () => { setRunning(false); setFinished(false); setRemaining(Math.floor((Number(inputMinutes) || 0) * 60)) }
  const display = `${String(Math.floor(remaining / 60)).padStart(2, '0')}:${String(remaining % 60).padStart(2, '0')}`
  return <section className="timer-app" aria-label="タイマー">
    <label className="timer-duration">時間（分）<input type="number" min="1" max="999" step="1" value={inputMinutes} disabled={running} onChange={(event) => setDuration(event.target.value)} /></label>
    <output className={finished ? 'timer-display finished' : 'timer-display'} aria-live="assertive">{finished ? '時間です！' : display}</output>
    <div className="timer-controls"><button type="button" onClick={running ? () => setRunning(false) : start}>{running ? '一時停止' : 'スタート'}</button><button type="button" onClick={reset}>リセット</button></div>
    {finished && <p className="timer-message" role="status">タイマーが終了しました。</p>}
  </section>
}
