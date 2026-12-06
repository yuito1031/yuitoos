import { useEffect, useState } from 'react'

type AppName = 'Terminal' | 'Files' | 'Memo' | 'Settings'

type WindowInfo = {
  name: AppName
  z: number
}

const apps: { name: AppName; icon: string }[] = [
  { name: 'Terminal', icon: '⌁' },
  { name: 'Files', icon: '▦' },
  { name: 'Memo', icon: '✎' },
  { name: 'Settings', icon: '⚙' },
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
      if (existing) {
        return current.map((window) =>
          window.name === name ? { ...window, z: topZ() } : window,
        )
      }
      return [...current, { name, z: topZ() }]
    })
    setActive(name)
  }

  const closeApp = (name: AppName) => {
    setOpenWindows((current) => current.filter((window) => window.name !== name))
    setActive((current) => (current === name ? null : current))
  }

  const activateApp = (name: AppName) => {
    setOpenWindows((current) =>
      current.map((window) =>
        window.name === name ? { ...window, z: topZ() } : window,
      ),
    )
    setActive(name)
  }

  return (
    <main className="desktop">
      <header className="topbar">
        <strong>yuitoos</strong>
        <div className="status">
          <span>{clock.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
        </div>
      </header>

      <section className="grid" aria-label="Applications">
        {apps.map((app) => (
          <button className="app-icon" key={app.name} onClick={() => openApp(app.name)}>
            <span className="icon">{app.icon}</span>
            <span>{app.name}</span>
          </button>
        ))}
      </section>

      {openWindows.map((window) => (
        <Window
          key={window.name}
          name={window.name}
          z={window.z}
          active={active === window.name}
          theme={theme}
          setTheme={setTheme}
          onActivate={() => activateApp(window.name)}
          onClose={() => closeApp(window.name)}
        />
      ))}

      <footer className="dock">
        {apps.map((app) => (
          <button
            className={openWindows.some((window) => window.name === app.name) ? 'dock-button running' : 'dock-button'}
            key={app.name}
            title={app.name}
            onClick={() => openApp(app.name)}
          >
            {app.icon}
          </button>
        ))}
      </footer>
    </main>
  )
}

function Window({
  name,
  z,
  active,
  theme,
  setTheme,
  onActivate,
  onClose,
}: {
  name: AppName
  z: number
  active: boolean
  theme: string
  setTheme: (theme: string) => void
  onActivate: () => void
  onClose: () => void
}) {
  return (
    <article
      className={active ? 'window active' : 'window'}
      style={{ zIndex: z }}
      onPointerDown={onActivate}
    >
      <div className="titlebar">
        <div className="traffic">
          <button aria-label="閉じる" className="close" onClick={onClose}>×</button>
        </div>
        <strong>{name}</strong>
      </div>
      <div className="window-content">
        {name === 'Terminal' && <Terminal />}
        {name === 'Files' && <Files />}
        {name === 'Memo' && <Memo />}
        {name === 'Settings' && (
          <Settings theme={theme} setTheme={setTheme} />
        )}
      </div>
    </article>
  )
}

function Terminal() {
  const [lines, setLines] = useState(['yuitoos shell 1.0', 'Type "help" for commands.', ''])
  const [input, setInput] = useState('')

  const run = (event: React.FormEvent) => {
    event.preventEvent?.()
  }

  return (
    <div className="terminal">
      <div className="output">
        {lines.map((line, index) => <div key={index}>{line}</div>)}
      </div>
      <form onSubmit={(event) => {
        event.preventDefault()
        const command = input.trim()
        let response = `command not found: ${command}`
        if (!command) response = ''
        if (command === 'help') response = 'Commands: help, date, clear, about'
        if (command === 'date') response = new Date().toString()
        if (command === 'about') response = 'yuitoos — a tiny browser desktop'
        if (command === 'clear') {
          setLines([])
          setInput('')
          return
        }
        setLines((current) => [...current, `$ ${command}`, response])
        setInput('')
      }}>
        <span>$</span>
        <input
          aria-label="Terminal command"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          autoFocus
        />
      </form>
    </div>
  )
}

function Files() {
  const files = ['Readme.txt', 'Photos', 'Projects', 'Downloads']
  return (
    <div className="files">
      {files.map((file, index) => (
        <div className="file" key={file}><span>{index === 1 ? '▰' : '▧'}</span>{file}</div>
      ))}
    </div>
  )
}

function Memo() {
  const [memo, setMemo] = useState(() => localStorage.getItem('yuitoos-memo') || '')

  const save = (value: string) => {
    setMemo(value)
    localStorage.setItem('yuitoos-memo', value)
  }

  return <textarea className="memo" value={memo} onChange={(event) => save(event.target.value)} placeholder="メモを書いてください…" />
}

function Settings({ theme, setTheme }: { theme: string; setTheme: (theme: string) => void }) {
  return (
    <div className="settings">
      <h2>外観</h2>
      <label>
        テーマ
        <select value={theme} onChange={(event) => setTheme(event.target.value)}>
          <option value="dark">ダーク</option>
          <option value="light">ライト</option>
        </select>
      </label>
    </div>
  )
}
