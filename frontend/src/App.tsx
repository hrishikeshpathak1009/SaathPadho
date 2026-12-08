import {
  useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState,
  type FormEvent, type ReactNode,
} from 'react'
import {
  LayoutDashboard, Users, CheckSquare, FileText, Settings,
  Search, Bell, Plus, ArrowRight, BookOpen, Code2, X, LogIn,
  GraduationCap, Menu, Copy, Check, Sun, Moon, Trash2, Send,
  ArrowLeft, Play, Pause, RotateCcw, Pin, Timer, Compass, LogOut,
  Mic, MicOff, Video, VideoOff, MonitorUp, MessageSquare, Terminal,
} from 'lucide-react'

/* ---------- Types ---------- */

type Message = { id: number; author: string; text: string; time: string }
type Room = {
  id: number
  name: string
  subject: string
  members: number
  color: string
  icon: 'code' | 'book'
  code: string
  messages: Message[]
}
type Priority = 'low' | 'medium' | 'high'
type Task = { id: number; title: string; done: boolean; priority: Priority; roomId: number | null }
type Note = { id: number; title: string; body: string; pinned: boolean; updatedAt: number }
type Activity = { id: number; text: string; time: string }
type View = 'dashboard' | 'discover' | 'tasks' | 'notes' | 'room'
type Theme = 'light' | 'dark'
type Lang = 'javascript' | 'python' | 'cpp' | 'java'
type CodeDoc = { code: string; lang: Lang }

/* ---------- Constants & helpers ---------- */

const STORAGE = {
  rooms: 'sp_rooms_v2',
  tasks: 'sp_tasks_v2',
  notes: 'sp_notes_v2',
  theme: 'sp_theme',
  name: 'sp_name',
  focus: 'sp_focus',
  activity: 'sp_activity',
}

const palette = [
  'bg-violet-100 text-violet-600 dark:bg-violet-500/15 dark:text-violet-300',
  'bg-blue-100 text-blue-600 dark:bg-blue-500/15 dark:text-blue-300',
  'bg-amber-100 text-amber-600 dark:bg-amber-500/15 dark:text-amber-300',
  'bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300',
  'bg-rose-100 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300',
]

const initialRooms: Room[] = [
  {
    id: 1, name: 'DSA Warriors', subject: 'Data Structures & Algorithms', members: 5,
    color: palette[0], icon: 'code', code: 'DSA101',
    messages: [
      { id: 1, author: 'Aman', text: 'Aaj ka target: 5 array problems 💪', time: '09:10 AM' },
      { id: 2, author: 'Riya', text: 'Done with two already. Two-pointer wale easy the.', time: '09:25 AM' },
    ],
  },
  { id: 2, name: 'Web Dev Squad', subject: 'Full Stack Development', members: 3, color: palette[1], icon: 'code', code: 'WEB202', messages: [] },
  { id: 3, name: 'Exam Prep', subject: 'Computer Science Fundamentals', members: 4, color: palette[2], icon: 'book', code: 'EXM303', messages: [] },
]

const discoverRooms: Omit<Room, 'messages'>[] = [
  { id: 101, name: 'Python Beginners', subject: 'Python Basics & Problem Solving', members: 12, color: palette[3], icon: 'code', code: 'PYT404' },
  { id: 102, name: 'AI & ML Circle', subject: 'Machine Learning Fundamentals', members: 8, color: palette[4], icon: 'code', code: 'AIM505' },
  { id: 103, name: 'Maths Mastery', subject: 'Discrete Maths & Probability', members: 6, color: palette[2], icon: 'book', code: 'MTH606' },
  { id: 104, name: 'GATE CSE Prep', subject: 'GATE Computer Science', members: 21, color: palette[0], icon: 'book', code: 'GAT707' },
]

const initialTasks: Task[] = [
  { id: 1, title: 'Solve 5 array problems', done: false, priority: 'high', roomId: 1 },
  { id: 2, title: 'Revise Operating Systems notes', done: false, priority: 'medium', roomId: 3 },
  { id: 3, title: 'Build login page UI', done: true, priority: 'low', roomId: 2 },
]

const initialNotes: Note[] = [
  {
    id: 1, title: 'Binary Search cheatsheet', pinned: true, updatedAt: Date.now(),
    body: 'lo = 0, hi = n - 1\nwhile lo <= hi: mid = (lo + hi) // 2\nSorted array chahiye. Time: O(log n).',
  },
]

const navItems: { id: Exclude<View, 'room'>; name: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', name: 'Dashboard', icon: LayoutDashboard },
  { id: 'discover', name: 'Discover', icon: Compass },
  { id: 'tasks', name: 'Tasks', icon: CheckSquare },
  { id: 'notes', name: 'Notes', icon: FileText },
]

const langs: { id: Lang; label: string }[] = [
  { id: 'javascript', label: 'JavaScript' },
  { id: 'python', label: 'Python' },
  { id: 'cpp', label: 'C++' },
  { id: 'java', label: 'Java' },
]

const starters: Record<Lang, string> = {
  javascript: `// Sab log milkar code karo 🚀
function fib(n) {
  return n < 2 ? n : fib(n - 1) + fib(n - 2)
}

for (let i = 0; i < 8; i++) {
  console.log('fib(' + i + ') =', fib(i))
}
`,
  python: `# Sab log milkar code karo 🚀
def fib(n):
    return n if n < 2 else fib(n - 1) + fib(n - 2)

for i in range(8):
    print(f"fib({i}) =", fib(i))
`,
  cpp: `// Sab log milkar code karo 🚀
#include <iostream>
using namespace std;

int fib(int n) { return n < 2 ? n : fib(n - 1) + fib(n - 2); }

int main() {
  for (int i = 0; i < 8; i++) cout << "fib(" << i << ") = " << fib(i) << endl;
  return 0;
}
`,
  java: `// Sab log milkar code karo 🚀
public class Main {
  static int fib(int n) { return n < 2 ? n : fib(n - 1) + fib(n - 2); }

  public static void main(String[] args) {
    for (int i = 0; i < 8; i++) System.out.println("fib(" + i + ") = " + fib(i));
  }
}
`,
}

const priorityStyle: Record<Priority, string> = {
  high: 'bg-red-50 text-red-600 dark:bg-red-500/15 dark:text-red-300',
  medium: 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300',
  low: 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300',
}

const card = 'rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'
const muted = 'text-slate-500 dark:text-slate-400'
const heading = 'text-slate-900 dark:text-slate-100'
const inputClass =
  'w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:ring-indigo-500/20'
const btnPrimary =
  'inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700 dark:shadow-none'
const btnGhost =
  'inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800'
const iconBtn =
  'rounded-xl p-2.5 text-slate-500 transition hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'

const uid = () => Date.now() + Math.floor(Math.random() * 1000)
const clock = () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
const shortDate = (n: number) => new Date(n).toLocaleDateString([], { day: 'numeric', month: 'short' })

function generateCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  return Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join('')
}

function stopStream(s: MediaStream | null) {
  s?.getTracks().forEach(t => t.stop())
}

function useLocalStorage<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const saved = localStorage.getItem(key)
      if (saved !== null) return JSON.parse(saved) as T
    } catch {
      /* ignore */
    }
    return initial
  })
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      /* ignore */
    }
  }, [key, value])
  return [value, setValue] as const
}

/* ---------- Small components ---------- */

function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/50 sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        onClick={e => e.stopPropagation()}
        className="max-h-[90vh] w-full overflow-y-auto rounded-t-2xl bg-white p-6 text-slate-800 shadow-2xl dark:bg-slate-900 dark:text-slate-100 sm:max-w-md sm:rounded-2xl"
      >
        <div className="mb-6 flex items-center justify-between">
          <h3 className="text-xl font-bold">{title}</h3>
          <button aria-label="Close" onClick={onClose} className={iconBtn}>
            <X size={20} />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

function EmptyState({ icon, title, text }: { icon: ReactNode; title: string; text: string }) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center dark:border-slate-700 dark:bg-slate-900">
      <div className="mb-4 rounded-2xl bg-slate-100 p-4 text-slate-400 dark:bg-slate-800">{icon}</div>
      <h4 className={`font-bold ${heading}`}>{title}</h4>
      <p className={`mt-1 text-sm ${muted}`}>{text}</p>
    </div>
  )
}

function SidebarContent({
  active, onSelect, onSettings, userName,
}: {
  active: View
  onSelect: (v: Exclude<View, 'room'>) => void
  onSettings: () => void
  userName: string
}) {
  return (
    <div className="flex h-full flex-col">
      <div className="mb-8 flex items-center gap-3">
        <div className="rounded-xl bg-indigo-600 p-2 text-white">
          <GraduationCap size={24} />
        </div>
        <span className={`text-xl font-bold tracking-tight ${heading}`}>SaathPadho</span>
      </div>

      <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">Workspace</p>
      <nav className="space-y-1.5">
        {navItems.map(item => {
          const isActive = (active === 'room' ? 'dashboard' : active) === item.id
          return (
            <button
              key={item.id}
              onClick={() => onSelect(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                isActive
                  ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300'
                  : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <item.icon size={19} /> {item.name}
            </button>
          )
        })}
      </nav>

      <div className="mt-auto">
        <button
          onClick={onSettings}
          className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-slate-500 transition hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-800"
        >
          <Settings size={19} /> Settings
        </button>
        <div className="mt-3 flex items-center gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 font-bold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
            {userName.charAt(0).toUpperCase() || 'U'}
          </div>
          <div className="min-w-0">
            <p className={`truncate text-sm font-semibold ${heading}`}>{userName}</p>
            <p className="text-xs text-slate-400">Student account</p>
          </div>
        </div>
      </div>
    </div>
  )
}

function RoomCard({
  room, onOpen, onCopy, copied,
}: {
  room: Room
  onOpen: () => void
  onCopy: () => void
  copied: boolean
}) {
  return (
    <article className={`${card} flex flex-col p-5 transition hover:-translate-y-1 hover:shadow-lg dark:hover:shadow-none sm:p-6`}>
      <div className="mb-5 flex items-start justify-between">
        <div className={`rounded-xl p-3 ${room.color}`}>
          {room.icon === 'code' ? <Code2 size={23} /> : <BookOpen size={23} />}
        </div>
        <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
          Active
        </span>
      </div>
      <h4 className={`text-lg font-bold ${heading}`}>{room.name}</h4>
      <p className={`mt-1 flex-1 text-sm ${muted}`}>{room.subject}</p>

      <button
        onClick={onCopy}
        title="Copy invite code"
        className="mt-4 flex w-fit items-center gap-2 rounded-lg bg-slate-50 px-3 py-1.5 font-mono text-xs font-semibold tracking-wider text-slate-600 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
      >
        {room.code}
        {copied ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />}
      </button>

      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-800">
        <span className={`flex items-center gap-2 text-sm ${muted}`}>
          <Users size={16} /> {room.members} members
        </span>
        <button
          onClick={onOpen}
          className="flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:text-indigo-800 dark:text-indigo-300 dark:hover:text-indigo-200"
        >
          Open Room <ArrowRight size={16} />
        </button>
      </div>
    </article>
  )
}

function FocusTimer({ onComplete }: { onComplete: (minutes: number) => void }) {
  const [minutes, setMinutes] = useState(25)
  const [remaining, setRemaining] = useState(25 * 60)
  const [running, setRunning] = useState(false)

  useEffect(() => {
    if (!running) return
    const id = window.setInterval(() => setRemaining(r => r - 1), 1000)
    return () => window.clearInterval(id)
  }, [running])

  useEffect(() => {
    if (running && remaining <= 0) {
      setRunning(false)
      setRemaining(minutes * 60)
      onComplete(minutes)
    }
  }, [remaining, running, minutes, onComplete])

  function pick(m: number) {
    setMinutes(m)
    setRemaining(m * 60)
    setRunning(false)
  }

  const mm = String(Math.floor(remaining / 60)).padStart(2, '0')
  const ss = String(remaining % 60).padStart(2, '0')
  const pct = 100 - (remaining / (minutes * 60)) * 100

  return (
    <div className={`${card} p-5 sm:p-6`}>
      <div className="mb-4 flex items-center justify-between">
        <h3 className={`flex items-center gap-2 font-bold ${heading}`}>
          <Timer size={18} className="text-indigo-600 dark:text-indigo-300" /> Focus Timer
        </h3>
        <div className="flex gap-1">
          {[15, 25, 50].map(m => (
            <button
              key={m}
              onClick={() => pick(m)}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                minutes === m
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
              }`}
            >
              {m}m
            </button>
          ))}
        </div>
      </div>
      <p className={`text-center font-mono text-5xl font-bold tabular-nums ${heading}`}>
        {mm}:{ss}
      </p>
      <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
        <div className="h-full rounded-full bg-indigo-600 transition-all" style={{ width: `${pct}%` }} />
      </div>
      <div className="mt-5 flex gap-3">
        <button onClick={() => setRunning(r => !r)} className={`${btnPrimary} flex-1 !py-2.5`}>
          {running ? <Pause size={17} /> : <Play size={17} />} {running ? 'Pause' : 'Start'}
        </button>
        <button
          onClick={() => { setRunning(false); setRemaining(minutes * 60) }}
          aria-label="Reset timer"
          className={`${btnGhost} !px-3.5 !py-2.5`}
        >
          <RotateCcw size={17} />
        </button>
      </div>
    </div>
  )
}

/* ---------- Audio / Video panel ---------- */

function VideoTile({
  stream, label, mirror, contain,
}: {
  stream: MediaStream
  label: string
  mirror?: boolean
  contain?: boolean
}) {
  return (
    <div className="relative aspect-video overflow-hidden rounded-xl bg-slate-900">
      <video
        autoPlay
        muted
        playsInline
        ref={el => {
          if (el && el.srcObject !== stream) el.srcObject = stream
        }}
        className={`h-full w-full ${contain ? 'object-contain' : 'object-cover'} ${mirror ? '-scale-x-100' : ''}`}
      />
      <span className="absolute bottom-2 left-2 rounded-md bg-black/60 px-2 py-0.5 text-xs font-medium text-white">
        {label}
      </span>
    </div>
  )
}

function MediaPanel({ userName }: { userName: string }) {
  const [mic, setMic] = useState<MediaStream | null>(null)
  const [cam, setCam] = useState<MediaStream | null>(null)
  const [screen, setScreen] = useState<MediaStream | null>(null)
  const [error, setError] = useState('')
  const barRef = useRef<HTMLDivElement>(null)
  const live = useRef<(MediaStream | null)[]>([])

  useEffect(() => {
    live.current = [mic, cam, screen]
  }, [mic, cam, screen])

  // Room se bahar jaate hi mic/camera/screen band
  useEffect(() => () => live.current.forEach(stopStream), [])

  // Mic level meter
  useEffect(() => {
    if (!mic) return
    const AC =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    if (!AC) return
    const ctx = new AC()
    const src = ctx.createMediaStreamSource(mic)
    const analyser = ctx.createAnalyser()
    analyser.fftSize = 256
    src.connect(analyser)
    const data = new Uint8Array(analyser.frequencyBinCount)
    let raf = 0
    const tick = () => {
      analyser.getByteFrequencyData(data)
      const avg = data.reduce((a, b) => a + b, 0) / data.length
      if (barRef.current) barRef.current.style.width = `${Math.min(100, avg * 1.6)}%`
      raf = requestAnimationFrame(tick)
    }
    tick()
    return () => {
      cancelAnimationFrame(raf)
      src.disconnect()
      void ctx.close()
    }
  }, [mic])

  async function toggle(kind: 'mic' | 'cam' | 'screen') {
    setError('')
    if (!navigator.mediaDevices) {
      setError('Is browser/connection par audio-video support nahi hai (https ya localhost chahiye).')
      return
    }
    try {
      if (kind === 'mic') {
        if (mic) { stopStream(mic); setMic(null) }
        else setMic(await navigator.mediaDevices.getUserMedia({ audio: true }))
      } else if (kind === 'cam') {
        if (cam) { stopStream(cam); setCam(null) }
        else setCam(await navigator.mediaDevices.getUserMedia({ video: true }))
      } else {
        if (screen) { stopStream(screen); setScreen(null) }
        else {
          const s = await navigator.mediaDevices.getDisplayMedia({ video: true })
          s.getVideoTracks()[0]?.addEventListener('ended', () => setScreen(null))
          setScreen(s)
        }
      }
    } catch {
      setError('Permission nahi mili ya device available nahi hai.')
    }
  }

  const ctrl = (on: boolean) =>
    `flex flex-1 flex-col items-center gap-1 rounded-xl px-2 py-2.5 text-xs font-semibold transition ${
      on
        ? 'bg-indigo-600 text-white hover:bg-indigo-700'
        : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
    }`

  return (
    <div className={`${card} p-5`}>
      <h3 className={`mb-3 font-bold ${heading}`}>Audio & Video</h3>

      <div className="space-y-3">
        {cam && <VideoTile stream={cam} label={`${userName} (You)`} mirror />}
        {screen && <VideoTile stream={screen} label="Your screen" contain />}
        {!cam && !screen && (
          <div className="flex aspect-video items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-indigo-100 text-xl font-bold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
              {userName.charAt(0).toUpperCase() || 'U'}
            </div>
          </div>
        )}
      </div>

      {mic && (
        <div className="mt-3 flex items-center gap-2">
          <Mic size={14} className="text-emerald-600" />
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div ref={barRef} className="h-full w-0 rounded-full bg-emerald-500 transition-[width] duration-75" />
          </div>
        </div>
      )}

      <div className="mt-4 flex gap-2">
        <button onClick={() => toggle('mic')} className={ctrl(!!mic)} aria-pressed={!!mic}>
          {mic ? <Mic size={18} /> : <MicOff size={18} />} {mic ? 'Mic on' : 'Mic off'}
        </button>
        <button onClick={() => toggle('cam')} className={ctrl(!!cam)} aria-pressed={!!cam}>
          {cam ? <Video size={18} /> : <VideoOff size={18} />} {cam ? 'Cam on' : 'Cam off'}
        </button>
        <button onClick={() => toggle('screen')} className={ctrl(!!screen)} aria-pressed={!!screen}>
          <MonitorUp size={18} /> {screen ? 'Stop' : 'Share'}
        </button>
      </div>

      {error && <p className="mt-3 text-xs text-red-600 dark:text-red-400">{error}</p>}
      <p className="mt-3 text-xs text-slate-400">
        Abhi sirf tumhe apna mic/camera/screen dikhta hai. Dusre members tak pahunchane ke liye WebRTC + server chahiye.
      </p>
    </div>
  )
}

/* ---------- Collaborative code editor ---------- */

function CodeEditor({ roomId, userName }: { roomId: number; userName: string }) {
  const storageKey = `sp_code_${roomId}`
  const [doc, setDoc] = useState<CodeDoc>(() => {
    try {
      const saved = localStorage.getItem(storageKey)
      if (saved) return JSON.parse(saved) as CodeDoc
    } catch {
      /* ignore */
    }
    return { code: starters.javascript, lang: 'javascript' }
  })
  const [peers, setPeers] = useState<string[]>([])
  const [typing, setTyping] = useState('')
  const [output, setOutput] = useState<{ text: string; error: boolean } | null>(null)

  const clientId = useRef(Math.random().toString(36).slice(2))
  const channel = useRef<BroadcastChannel | null>(null)
  const taRef = useRef<HTMLTextAreaElement>(null)
  const gutterRef = useRef<HTMLDivElement>(null)
  const restoreSel = useRef<{ s: number; e: number } | null>(null)
  const typingTimer = useRef<number | undefined>(undefined)
  const peersRef = useRef(new Map<string, { name: string; seen: number }>())

  // Persist
  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(doc))
    } catch {
      /* ignore */
    }
  }, [storageKey, doc])

  // Caret ko jagah par rakho (remote update / Tab key ke baad)
  useLayoutEffect(() => {
    const sel = restoreSel.current
    if (sel && taRef.current) {
      taRef.current.setSelectionRange(sel.s, sel.e)
      restoreSel.current = null
    }
  }, [doc.code])

  // Live sync + presence
  useEffect(() => {
    if (typeof BroadcastChannel === 'undefined') return
    const ch = new BroadcastChannel(`sp_room_${roomId}`)
    channel.current = ch
    const peerMap = peersRef.current

    const beat = () => ch.postMessage({ type: 'presence', from: clientId.current, name: userName })

    ch.onmessage = e => {
      const m = e.data
      if (!m || m.from === clientId.current) return
      if (m.type === 'presence') {
        peerMap.set(m.from, { name: m.name, seen: Date.now() })
      }
      if (m.type === 'code') {
        const ta = taRef.current
        if (ta && document.activeElement === ta) {
          restoreSel.current = { s: ta.selectionStart, e: ta.selectionEnd }
        }
        setDoc({ code: m.code, lang: m.lang })
        peerMap.set(m.from, { name: m.name, seen: Date.now() })
        setTyping(m.name)
        window.clearTimeout(typingTimer.current)
        typingTimer.current = window.setTimeout(() => setTyping(''), 1500)
      }
    }

    beat()
    const id = window.setInterval(() => {
      beat()
      const now = Date.now()
      peerMap.forEach((v, k) => {
        if (now - v.seen > 5000) peerMap.delete(k)
      })
      const next = Array.from(peerMap.values()).map(v => v.name)
      setPeers(prev => (prev.join('|') === next.join('|') ? prev : next))
    }, 2000)

    return () => {
      window.clearInterval(id)
      window.clearTimeout(typingTimer.current)
      peerMap.clear()
      ch.close()
      channel.current = null
    }
  }, [roomId, userName])

  function update(next: Partial<CodeDoc>) {
    const d = { ...doc, ...next }
    setDoc(d)
    channel.current?.postMessage({ type: 'code', from: clientId.current, name: userName, ...d })
  }

  function changeLang(lang: Lang) {
    const untouched = Object.values(starters).includes(doc.code)
    update({ lang, code: untouched ? starters[lang] : doc.code })
    setOutput(null)
  }

  function runCode() {
    if (doc.lang !== 'javascript') {
      setOutput({ text: 'Run abhi sirf JavaScript ke liye available hai.', error: true })
      return
    }
    const logs: string[] = []
    const fmt = (v: unknown) => (typeof v === 'string' ? v : (JSON.stringify(v) ?? String(v)))
    const log = (...a: unknown[]) => { logs.push(a.map(fmt).join(' ')) }
    try {
      new Function('console', doc.code)({ log, info: log, warn: log, error: log })
      setOutput({ text: logs.join('\n') || '(koi output nahi)', error: false })
    } catch (err) {
      setOutput({ text: String(err), error: true })
    }
  }

  const lineCount = doc.code.split('\n').length
  const lineNumbers = Array.from({ length: lineCount }, (_, i) => i + 1).join('\n')
  const editorText = 'font-mono text-[13px] leading-6'

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-3 border-b border-slate-100 px-4 py-2.5 dark:border-slate-800">
        <select
          value={doc.lang}
          onChange={e => changeLang(e.target.value as Lang)}
          aria-label="Language"
          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium dark:border-slate-700 dark:bg-slate-800"
        >
          {langs.map(l => (
            <option key={l.id} value={l.id}>{l.label}</option>
          ))}
        </select>

        <span className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span className="relative flex h-2 w-2">
            <span className={`absolute inline-flex h-full w-full rounded-full bg-emerald-400 ${peers.length ? 'animate-ping' : 'hidden'}`} />
            <span className={`relative inline-flex h-2 w-2 rounded-full ${peers.length ? 'bg-emerald-500' : 'bg-slate-300'}`} />
          </span>
          {peers.length ? `You + ${peers.length} online` : 'Sirf tum'}
          {typing && <span className="font-medium text-indigo-600 dark:text-indigo-300">· {typing} likh raha hai…</span>}
        </span>

        <button onClick={runCode} className="ml-auto flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-1.5 text-sm font-semibold text-white hover:bg-emerald-700">
          <Play size={15} /> Run
        </button>
      </div>

      {/* Editor */}
      <div className="flex min-h-0 flex-1 bg-slate-950">
        <div
          ref={gutterRef}
          aria-hidden="true"
          className={`${editorText} w-12 shrink-0 select-none overflow-hidden whitespace-pre py-3 pr-3 text-right text-slate-600`}
        >
          {lineNumbers}
        </div>
        <textarea
          ref={taRef}
          value={doc.code}
          onChange={e => update({ code: e.target.value })}
          onScroll={e => {
            if (gutterRef.current) gutterRef.current.scrollTop = e.currentTarget.scrollTop
          }}
          onKeyDown={e => {
            if (e.key === 'Tab') {
              e.preventDefault()
              const t = e.currentTarget
              const s = t.selectionStart
              restoreSel.current = { s: s + 2, e: s + 2 }
              update({ code: t.value.slice(0, s) + '  ' + t.value.slice(t.selectionEnd) })
            }
          }}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          wrap="off"
          aria-label="Code editor"
          className={`${editorText} min-h-0 flex-1 resize-none overflow-auto whitespace-pre bg-transparent py-3 pr-4 text-slate-100 outline-none`}
        />
      </div>

      {/* Output */}
      <div className="max-h-40 min-h-[72px] overflow-auto border-t border-slate-800 bg-slate-900 px-4 py-3">
        <p className="mb-1 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
          <Terminal size={13} /> Output
        </p>
        <pre className={`whitespace-pre-wrap font-mono text-xs ${output?.error ? 'text-red-400' : 'text-emerald-300'}`}>
          {output ? output.text : 'Run dabao to output dekho.'}
        </pre>
      </div>

      <p className="border-t border-slate-100 px-4 py-2 text-[11px] text-slate-400 dark:border-slate-800">
        Live sync abhi isi browser ke tabs ke beech chalta hai. Alag devices par sync ke liye backend (WebSocket) chahiye.
      </p>
    </div>
  )
}

/* ---------- Views ---------- */

function RoomView({
  room, tasks, userName, copied, onBack, onSend, onLeave, onCopy, onToggleTask,
}: {
  room: Room
  tasks: Task[]
  userName: string
  copied: boolean
  onBack: () => void
  onSend: (text: string) => void
  onLeave: () => void
  onCopy: () => void
  onToggleTask: (id: number) => void
}) {
  const [text, setText] = useState('')
  const [tab, setTab] = useState<'chat' | 'code'>('chat')
  const endRef = useRef<HTMLDivElement>(null)
  const isCode = room.icon === 'code'

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }, [room.messages.length, tab])

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!text.trim()) return
    onSend(text.trim())
    setText('')
  }

  const tabBtn = (active: boolean) =>
    `flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-semibold transition ${
      active
        ? 'border-indigo-600 text-indigo-600 dark:border-indigo-300 dark:text-indigo-300'
        : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
    }`

  return (
    <div>
      <button onClick={onBack} className={`mb-5 flex items-center gap-2 text-sm font-medium ${muted} hover:text-indigo-600`}>
        <ArrowLeft size={17} /> Back to dashboard
      </button>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className={`${card} flex h-[75vh] min-h-[480px] flex-col overflow-hidden lg:col-span-2`}>
          <div className="flex items-center gap-3 border-b border-slate-100 p-4 dark:border-slate-800">
            <div className={`rounded-xl p-2.5 ${room.color}`}>
              {room.icon === 'code' ? <Code2 size={20} /> : <BookOpen size={20} />}
            </div>
            <div className="min-w-0">
              <h2 className={`truncate font-bold ${heading}`}>{room.name}</h2>
              <p className={`truncate text-xs ${muted}`}>{room.subject}</p>
            </div>
          </div>

          {isCode && (
            <div className="flex border-b border-slate-100 dark:border-slate-800">
              <button onClick={() => setTab('chat')} className={tabBtn(tab === 'chat')}>
                <MessageSquare size={16} /> Chat
              </button>
              <button onClick={() => setTab('code')} className={tabBtn(tab === 'code')}>
                <Code2 size={16} /> Code together
              </button>
            </div>
          )}

          {isCode && tab === 'code' ? (
            <CodeEditor roomId={room.id} userName={userName} />
          ) : (
            <>
              <div className="flex-1 space-y-3 overflow-y-auto p-4">
                {room.messages.length === 0 && (
                  <p className={`py-10 text-center text-sm ${muted}`}>
                    Abhi koi message nahi. Pehla message bhejo 👋
                  </p>
                )}
                {room.messages.map(m => {
                  const mine = m.author === userName
                  return (
                    <div key={m.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                      <div
                        className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm ${
                          mine
                            ? 'rounded-br-md bg-indigo-600 text-white'
                            : 'rounded-bl-md bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-100'
                        }`}
                      >
                        {!mine && <p className="mb-0.5 text-xs font-semibold text-indigo-600 dark:text-indigo-300">{m.author}</p>}
                        <p className="whitespace-pre-wrap break-words">{m.text}</p>
                        <p className={`mt-1 text-right text-[10px] ${mine ? 'text-indigo-200' : 'text-slate-400'}`}>{m.time}</p>
                      </div>
                    </div>
                  )
                })}
                <div ref={endRef} />
              </div>

              <form onSubmit={submit} className="flex gap-2 border-t border-slate-100 p-3 dark:border-slate-800">
                <input
                  value={text}
                  onChange={e => setText(e.target.value)}
                  placeholder="Type a message..."
                  aria-label="Message"
                  className={inputClass}
                />
                <button type="submit" aria-label="Send" className={`${btnPrimary} !px-4`}>
                  <Send size={18} />
                </button>
              </form>
            </>
          )}
        </section>

        <aside className="space-y-6">
          <MediaPanel userName={userName} />

          <div className={`${card} p-5`}>
            <h3 className={`mb-3 font-bold ${heading}`}>Room info</h3>
            <p className={`flex items-center gap-2 text-sm ${muted}`}>
              <Users size={16} /> {room.members} members
            </p>
            <p className={`mt-4 text-xs font-semibold uppercase tracking-wider text-slate-400`}>Invite code</p>
            <button
              onClick={onCopy}
              className="mt-1.5 flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2 font-mono text-sm font-semibold tracking-widest text-slate-700 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              {room.code} {copied ? <Check size={15} className="text-emerald-600" /> : <Copy size={15} />}
            </button>
            <button
              onClick={onLeave}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50 dark:border-red-500/30 dark:hover:bg-red-500/10"
            >
              <LogOut size={16} /> Leave room
            </button>
          </div>

          <div className={`${card} p-5`}>
            <h3 className={`mb-3 font-bold ${heading}`}>Room tasks</h3>
            {tasks.length === 0 ? (
              <p className={`text-sm ${muted}`}>Is room ke liye koi task nahi. Tasks page se add karo.</p>
            ) : (
              <ul className="space-y-2">
                {tasks.map(t => (
                  <li key={t.id}>
                    <label className="flex cursor-pointer items-center gap-3 text-sm">
                      <input type="checkbox" checked={t.done} onChange={() => onToggleTask(t.id)} className="h-4 w-4 accent-indigo-600" />
                      <span className={t.done ? 'text-slate-400 line-through' : heading}>{t.title}</span>
                    </label>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>
      </div>
    </div>
  )
}

function TasksView({
  tasks, rooms, onAdd, onToggle, onDelete,
}: {
  tasks: Task[]
  rooms: Room[]
  onAdd: (title: string, priority: Priority, roomId: number | null) => void
  onToggle: (id: number) => void
  onDelete: (id: number) => void
}) {
  const [title, setTitle] = useState('')
  const [priority, setPriority] = useState<Priority>('medium')
  const [roomId, setRoomId] = useState<string>('')
  const [filter, setFilter] = useState<'all' | 'active' | 'done'>('all')

  const done = tasks.filter(t => t.done).length
  const pct = tasks.length ? Math.round((done / tasks.length) * 100) : 0
  const shown = tasks.filter(t => (filter === 'all' ? true : filter === 'done' ? t.done : !t.done))

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!title.trim()) return
    onAdd(title.trim(), priority, roomId ? Number(roomId) : null)
    setTitle('')
  }

  return (
    <div className="space-y-6">
      <div className={`${card} p-5 sm:p-6`}>
        <div className="mb-3 flex items-center justify-between">
          <h3 className={`font-bold ${heading}`}>Your progress</h3>
          <span className={`text-sm ${muted}`}>{done}/{tasks.length} done · {pct}%</span>
        </div>
        <div className="h-2.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
          <div className="h-full rounded-full bg-emerald-500 transition-all" style={{ width: `${pct}%` }} />
        </div>
      </div>

      <form onSubmit={submit} className={`${card} flex flex-col gap-3 p-4 sm:flex-row sm:p-5`}>
        <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Add a new task..." aria-label="Task title" className={inputClass} />
        <select value={priority} onChange={e => setPriority(e.target.value as Priority)} aria-label="Priority" className={`${inputClass} sm:w-32`}>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
        <select value={roomId} onChange={e => setRoomId(e.target.value)} aria-label="Room" className={`${inputClass} sm:w-44`}>
          <option value="">No room</option>
          {rooms.map(r => (
            <option key={r.id} value={r.id}>{r.name}</option>
          ))}
        </select>
        <button type="submit" className={`${btnPrimary} !py-3`}>
          <Plus size={18} /> Add
        </button>
      </form>

      <div className="flex gap-2">
        {(['all', 'active', 'done'] as const).map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium capitalize transition ${
              filter === f
                ? 'bg-indigo-600 text-white'
                : 'bg-white text-slate-600 hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <EmptyState icon={<CheckSquare size={28} />} title="Koi task nahi" text="Upar se naya task add karo." />
      ) : (
        <ul className="space-y-3">
          {shown.map(t => {
            const room = rooms.find(r => r.id === t.roomId)
            return (
              <li key={t.id} className={`${card} flex items-center gap-3 p-4`}>
                <input
                  type="checkbox"
                  checked={t.done}
                  onChange={() => onToggle(t.id)}
                  aria-label={`Mark ${t.title} as done`}
                  className="h-5 w-5 shrink-0 accent-indigo-600"
                />
                <div className="min-w-0 flex-1">
                  <p className={`truncate text-sm font-medium ${t.done ? 'text-slate-400 line-through' : heading}`}>{t.title}</p>
                  {room && <p className="mt-0.5 truncate text-xs text-slate-400">{room.name}</p>}
                </div>
                <span className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${priorityStyle[t.priority]}`}>{t.priority}</span>
                <button onClick={() => onDelete(t.id)} aria-label="Delete task" className={`${iconBtn} !p-2 hover:!text-red-600`}>
                  <Trash2 size={17} />
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

function NotesView({
  notes, onNew, onEdit, onPin,
}: {
  notes: Note[]
  onNew: () => void
  onEdit: (n: Note) => void
  onPin: (id: number) => void
}) {
  const [q, setQ] = useState('')
  const list = notes
    .filter(n => `${n.title} ${n.body}`.toLowerCase().includes(q.trim().toLowerCase()))
    .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.updatedAt - a.updatedAt)

  return (
    <div>
      <div className="mb-5 flex items-center gap-3">
        <div className="relative flex-1 sm:max-w-xs">
          <Search size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search notes..." aria-label="Search notes" className={`${inputClass} py-2.5 pl-10`} />
        </div>
        <button onClick={onNew} className={`${btnPrimary} !py-2.5`}>
          <Plus size={18} /> New note
        </button>
      </div>

      {list.length === 0 ? (
        <EmptyState icon={<FileText size={28} />} title="Koi note nahi mila" text="Naya note banao ya search badlo." />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {list.map(n => (
            <article key={n.id} className={`${card} flex flex-col p-5 transition hover:-translate-y-1 hover:shadow-lg dark:hover:shadow-none`}>
              <div className="mb-2 flex items-start justify-between gap-2">
                <h4 className={`font-bold ${heading}`}>{n.title || 'Untitled'}</h4>
                <button
                  onClick={() => onPin(n.id)}
                  aria-label={n.pinned ? 'Unpin note' : 'Pin note'}
                  className={`rounded-lg p-1.5 ${n.pinned ? 'text-indigo-600 dark:text-indigo-300' : 'text-slate-300 hover:text-slate-500'}`}
                >
                  <Pin size={16} fill={n.pinned ? 'currentColor' : 'none'} />
                </button>
              </div>
              <p className={`line-clamp-4 flex-1 whitespace-pre-wrap text-sm ${muted}`}>{n.body}</p>
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
                <span className="text-xs text-slate-400">{shortDate(n.updatedAt)}</span>
                <button onClick={() => onEdit(n)} className="text-sm font-semibold text-indigo-600 hover:text-indigo-800 dark:text-indigo-300">
                  Edit
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}

function NoteEditor({
  note, onSave, onDelete, onClose,
}: {
  note: Note | null
  onSave: (title: string, body: string) => void
  onDelete: () => void
  onClose: () => void
}) {
  const [title, setTitle] = useState(note?.title ?? '')
  const [body, setBody] = useState(note?.body ?? '')

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!title.trim() && !body.trim()) return
    onSave(title.trim(), body.trim())
  }

  return (
    <Modal title={note ? 'Edit note' : 'New note'} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <input autoFocus value={title} onChange={e => setTitle(e.target.value)} placeholder="Title" aria-label="Note title" className={inputClass} />
        <textarea value={body} onChange={e => setBody(e.target.value)} placeholder="Write your note..." aria-label="Note body" rows={8} className={`${inputClass} resize-none`} />
        <div className="flex gap-3">
          {note && (
            <button type="button" onClick={onDelete} className="flex items-center gap-2 rounded-xl border border-red-200 px-4 py-3 text-sm font-semibold text-red-600 hover:bg-red-50 dark:border-red-500/30 dark:hover:bg-red-500/10">
              <Trash2 size={16} /> Delete
            </button>
          )}
          <button type="submit" className={`${btnPrimary} flex-1`}>Save note</button>
        </div>
      </form>
    </Modal>
  )
}

/* ---------- App ---------- */

const prefersDark =
  typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches

function App() {
  const [rooms, setRooms] = useLocalStorage<Room[]>(STORAGE.rooms, initialRooms)
  const [tasks, setTasks] = useLocalStorage<Task[]>(STORAGE.tasks, initialTasks)
  const [notes, setNotes] = useLocalStorage<Note[]>(STORAGE.notes, initialNotes)
  const [theme, setTheme] = useLocalStorage<Theme>(STORAGE.theme, prefersDark ? 'dark' : 'light')
  const [userName, setUserName] = useLocalStorage<string>(STORAGE.name, 'Student')
  const [focusMinutes, setFocusMinutes] = useLocalStorage<number>(STORAGE.focus, 0)
  const [activity, setActivity] = useLocalStorage<Activity[]>(STORAGE.activity, [])

  const [view, setView] = useState<View>('dashboard')
  const [activeRoomId, setActiveRoomId] = useState<number | null>(null)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [modal, setModal] = useState<'create' | 'join' | 'settings' | null>(null)
  const [noteEditor, setNoteEditor] = useState<Note | 'new' | null>(null)
  const [bellOpen, setBellOpen] = useState(false)
  const [unread, setUnread] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const toastTimer = useRef<number | undefined>(undefined)

  const [roomName, setRoomName] = useState('')
  const [subject, setSubject] = useState('')
  const [inviteCode, setInviteCode] = useState('')
  const [joinError, setJoinError] = useState('')
  const [query, setQuery] = useState('')
  const [copiedId, setCopiedId] = useState<number | null>(null)

  const notify = useCallback(
    (text: string) => {
      setToast(text)
      window.clearTimeout(toastTimer.current)
      toastTimer.current = window.setTimeout(() => setToast(null), 2500)
      setActivity(a => [{ id: uid(), text, time: clock() }, ...a].slice(0, 10))
      setUnread(true)
    },
    [setActivity],
  )

  // Theme
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
  }, [theme])

  // Escape closes everything
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setModal(null)
        setNoteEditor(null)
        setDrawerOpen(false)
        setBellOpen(false)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  // Lock scroll when overlay is open
  useEffect(() => {
    document.body.style.overflow = modal || drawerOpen || noteEditor ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [modal, drawerOpen, noteEditor])

  const filteredRooms = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return rooms
    return rooms.filter(r => r.name.toLowerCase().includes(q) || r.subject.toLowerCase().includes(q))
  }, [rooms, query])

  const activeRoom = rooms.find(r => r.id === activeRoomId) ?? null
  const totalMembers = rooms.reduce((sum, r) => sum + r.members, 0)
  const doneTasks = tasks.filter(t => t.done).length
  const upNext = tasks.filter(t => !t.done).slice(0, 4)

  const titles: Record<View, string> = {
    dashboard: 'Dashboard',
    discover: 'Discover',
    tasks: 'Tasks',
    notes: 'Notes',
    room: activeRoom?.name ?? 'Room',
  }

  /* --- actions --- */

  function selectView(v: Exclude<View, 'room'>) {
    setView(v)
    setDrawerOpen(false)
    setQuery('')
  }

  function openRoom(id: number) {
    setActiveRoomId(id)
    setView('room')
  }

  function closeModal() {
    setModal(null)
    setJoinError('')
  }

  function createRoom(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!roomName.trim() || !subject.trim()) return
    const room: Room = {
      id: uid(),
      name: roomName.trim(),
      subject: subject.trim(),
      members: 1,
      color: palette[rooms.length % palette.length],
      icon: rooms.length % 2 === 0 ? 'book' : 'code',
      code: generateCode(),
      messages: [],
    }
    setRooms(prev => [...prev, room])
    notify(`Room "${room.name}" created`)
    setRoomName('')
    setSubject('')
    closeModal()
  }

  function joinDiscover(d: Omit<Room, 'messages'>) {
    setRooms(prev => [...prev, { ...d, members: d.members + 1, messages: [] }])
    notify(`Joined "${d.name}"`)
  }

  function joinRoom(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const code = inviteCode.trim().toUpperCase()
    if (rooms.some(r => r.code === code)) {
      setJoinError('Tum is room mein pehle se ho.')
      return
    }
    const found = discoverRooms.find(r => r.code === code)
    if (!found) {
      setJoinError('Invalid invite code. Discover page se koi code try karo.')
      return
    }
    joinDiscover(found)
    setInviteCode('')
    closeModal()
  }

  function leaveRoom(id: number) {
    const room = rooms.find(r => r.id === id)
    if (!room || !window.confirm(`Leave "${room.name}"?`)) return
    setRooms(prev => prev.filter(r => r.id !== id))
    setTasks(prev => prev.map(t => (t.roomId === id ? { ...t, roomId: null } : t)))
    setView('dashboard')
    setActiveRoomId(null)
    notify(`Left "${room.name}"`)
  }

  function sendMessage(roomId: number, text: string) {
    setRooms(prev =>
      prev.map(r =>
        r.id === roomId
          ? { ...r, messages: [...r.messages, { id: uid(), author: userName, text, time: clock() }] }
          : r,
      ),
    )
  }

  async function copyCode(room: Room) {
    try {
      await navigator.clipboard.writeText(room.code)
      setCopiedId(room.id)
      window.setTimeout(() => setCopiedId(null), 1500)
    } catch {
      /* clipboard unavailable */
    }
  }

  function addTask(title: string, priority: Priority, roomId: number | null) {
    setTasks(prev => [{ id: uid(), title, done: false, priority, roomId }, ...prev])
  }

  function toggleTask(id: number) {
    const t = tasks.find(x => x.id === id)
    setTasks(prev => prev.map(x => (x.id === id ? { ...x, done: !x.done } : x)))
    if (t && !t.done) notify(`Task completed: ${t.title} 🎉`)
  }

  function deleteTask(id: number) {
    setTasks(prev => prev.filter(t => t.id !== id))
  }

  function saveNote(title: string, body: string) {
    if (noteEditor === 'new') {
      setNotes(prev => [{ id: uid(), title, body, pinned: false, updatedAt: Date.now() }, ...prev])
      notify('Note saved')
    } else if (noteEditor) {
      const id = noteEditor.id
      setNotes(prev => prev.map(n => (n.id === id ? { ...n, title, body, updatedAt: Date.now() } : n)))
      notify('Note updated')
    }
    setNoteEditor(null)
  }

  function deleteNote() {
    if (noteEditor && noteEditor !== 'new') {
      const id = noteEditor.id
      setNotes(prev => prev.filter(n => n.id !== id))
      notify('Note deleted')
    }
    setNoteEditor(null)
  }

  function pinNote(id: number) {
    setNotes(prev => prev.map(n => (n.id === id ? { ...n, pinned: !n.pinned } : n)))
  }

  const onFocusComplete = useCallback(
    (m: number) => {
      setFocusMinutes(f => f + m)
      notify(`Focus session complete: ${m} min 🔥`)
    },
    [setFocusMinutes, notify],
  )

  function resetAll() {
    if (!window.confirm('Saara data reset kar dein? Ye undo nahi hoga.')) return
    setRooms(initialRooms)
    setTasks(initialTasks)
    setNotes(initialNotes)
    setFocusMinutes(0)
    setActivity([])
    setUserName('Student')
    setActiveRoomId(null)
    setView('dashboard')
    closeModal()
  }

  /* --- render --- */

  const stats = [
    { label: 'Study Rooms', value: String(rooms.length), icon: Users, color: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300' },
    { label: 'Study Partners', value: String(totalMembers), icon: GraduationCap, color: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300' },
    { label: 'Tasks Done', value: `${doneTasks}/${tasks.length}`, icon: CheckSquare, color: 'bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-300' },
    { label: 'Focus Minutes', value: String(focusMinutes), icon: Timer, color: 'bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300' },
  ]

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 transition-colors dark:bg-slate-950 dark:text-slate-200">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 lg:block">
        <SidebarContent active={view} onSelect={selectView} onSettings={() => setModal('settings')} userName={userName} />
      </aside>

      {/* Mobile drawer */}
      <div className={`fixed inset-0 z-40 lg:hidden ${drawerOpen ? '' : 'pointer-events-none'}`} aria-hidden={!drawerOpen}>
        <div
          onClick={() => setDrawerOpen(false)}
          className={`absolute inset-0 bg-slate-950/50 transition-opacity duration-200 ${drawerOpen ? 'opacity-100' : 'opacity-0'}`}
        />
        <aside
          className={`absolute inset-y-0 left-0 w-72 max-w-[85%] bg-white p-6 shadow-2xl transition-transform duration-200 dark:bg-slate-900 ${
            drawerOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <button aria-label="Close menu" onClick={() => setDrawerOpen(false)} className={`${iconBtn} absolute right-3 top-3 !p-2`}>
            <X size={20} />
          </button>
          <SidebarContent
            active={view}
            onSelect={selectView}
            onSettings={() => { setDrawerOpen(false); setModal('settings') }}
            userName={userName}
          />
        </aside>
      </div>

      <main className="lg:ml-64">
        {/* Header */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur dark:border-slate-800 dark:bg-slate-900/90 sm:px-6 lg:px-10 lg:py-4">
          <div className="flex items-center gap-3">
            <button aria-label="Open menu" onClick={() => setDrawerOpen(true)} className={`${iconBtn} lg:hidden`}>
              <Menu size={22} />
            </button>
            <div className="min-w-0">
              <p className="hidden text-xs text-slate-400 sm:block">Workspace / {titles[view]}</p>
              <h1 className={`truncate text-base font-bold sm:text-lg ${heading}`}>{titles[view]}</h1>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              aria-label="Toggle theme"
              onClick={() => setTheme(t => (t === 'dark' ? 'light' : 'dark'))}
              className={iconBtn}
            >
              {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
            </button>

            <div className="relative">
              <button
                aria-label="Notifications"
                onClick={() => { setBellOpen(o => !o); setUnread(false) }}
                className={`${iconBtn} relative`}
              >
                <Bell size={20} />
                {unread && <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-red-500" />}
              </button>
              {bellOpen && (
                <>
                  <button aria-label="Close notifications" className="fixed inset-0 z-30 cursor-default" onClick={() => setBellOpen(false)} />
                  <div className={`${card} absolute right-0 top-12 z-40 w-72 p-4 shadow-xl sm:w-80`}>
                    <div className="mb-3 flex items-center justify-between">
                      <h4 className={`text-sm font-bold ${heading}`}>Recent activity</h4>
                      {activity.length > 0 && (
                        <button onClick={() => setActivity([])} className="text-xs font-semibold text-indigo-600 dark:text-indigo-300">
                          Clear
                        </button>
                      )}
                    </div>
                    {activity.length === 0 ? (
                      <p className={`py-4 text-center text-sm ${muted}`}>Abhi kuch nahi.</p>
                    ) : (
                      <ul className="max-h-72 space-y-3 overflow-y-auto">
                        {activity.map(a => (
                          <li key={a.id} className="text-sm">
                            <p className={heading}>{a.text}</p>
                            <p className="text-xs text-slate-400">{a.time}</p>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </>
              )}
            </div>

            <button
              onClick={() => setModal('settings')}
              aria-label="Profile settings"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-100 font-bold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300"
            >
              {userName.charAt(0).toUpperCase() || 'U'}
            </button>
          </div>
        </header>

        <div className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-10">
          {/* DASHBOARD */}
          {view === 'dashboard' && (
            <>
              <section className="mb-8 flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
                <div>
                  <p className="mb-2 text-xs font-semibold tracking-wider text-indigo-600 dark:text-indigo-300">YOUR LEARNING SPACE</p>
                  <h2 className={`text-2xl font-bold tracking-tight sm:text-3xl ${heading}`}>Hey {userName}, let's learn together! 👋</h2>
                  <p className={`mt-2 text-sm sm:text-base ${muted}`}>Collaborate, practice, and grow with your study partners.</p>
                </div>
                <div className="grid grid-cols-2 gap-3 sm:flex">
                  <button onClick={() => setModal('join')} className={btnGhost}>
                    <LogIn size={18} /> Join Room
                  </button>
                  <button onClick={() => setModal('create')} className={btnPrimary}>
                    <Plus size={19} /> Create Room
                  </button>
                </div>
              </section>

              <section className="mb-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
                {stats.map(s => (
                  <div key={s.label} className={`${card} p-4 sm:p-5`}>
                    <div className="flex items-center justify-between">
                      <span className={`text-xs sm:text-sm ${muted}`}>{s.label}</span>
                      <span className={`hidden rounded-xl p-2 sm:inline-flex ${s.color}`}>
                        <s.icon size={20} />
                      </span>
                    </div>
                    <p className={`mt-3 text-2xl font-bold sm:mt-4 sm:text-3xl ${heading}`}>{s.value}</p>
                  </div>
                ))}
              </section>

              <div className="grid gap-8 xl:grid-cols-3">
                {/* Your Study Rooms */}
                <section className="xl:col-span-2">
                  <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                      <h3 className={`text-xl font-bold ${heading}`}>Your Study Rooms</h3>
                      <p className={`mt-1 text-sm ${muted}`}>Pick up where your group left off.</p>
                    </div>
                    <div className="relative sm:w-60">
                      <Search size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        value={query}
                        onChange={e => setQuery(e.target.value)}
                        placeholder="Search rooms..."
                        aria-label="Search rooms"
                        className={`${inputClass} py-2.5 pl-10`}
                      />
                    </div>
                  </div>

                  {filteredRooms.length === 0 ? (
                    <EmptyState
                      icon={<BookOpen size={28} />}
                      title={query ? 'Koi room nahi mila' : 'Abhi koi study room nahi hai'}
                      text={query ? 'Kuch aur search karke dekho.' : 'Room banao ya Discover se join karo.'}
                    />
                  ) : (
                    <div className="grid gap-4 sm:grid-cols-2 sm:gap-5">
                      {filteredRooms.map(room => (
                        <RoomCard
                          key={room.id}
                          room={room}
                          copied={copiedId === room.id}
                          onOpen={() => openRoom(room.id)}
                          onCopy={() => copyCode(room)}
                        />
                      ))}
                    </div>
                  )}
                </section>

                <aside className="space-y-6">
                  <FocusTimer onComplete={onFocusComplete} />
                  <div className={`${card} p-5 sm:p-6`}>
                    <div className="mb-4 flex items-center justify-between">
                      <h3 className={`font-bold ${heading}`}>Up next</h3>
                      <button onClick={() => selectView('tasks')} className="text-sm font-semibold text-indigo-600 dark:text-indigo-300">
                        View all
                      </button>
                    </div>
                    {upNext.length === 0 ? (
                      <p className={`text-sm ${muted}`}>Sab tasks complete! 🎉</p>
                    ) : (
                      <ul className="space-y-3">
                        {upNext.map(t => (
                          <li key={t.id}>
                            <label className="flex cursor-pointer items-center gap-3 text-sm">
                              <input type="checkbox" checked={t.done} onChange={() => toggleTask(t.id)} className="h-4 w-4 accent-indigo-600" />
                              <span className={`flex-1 truncate ${heading}`}>{t.title}</span>
                              <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold capitalize ${priorityStyle[t.priority]}`}>{t.priority}</span>
                            </label>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </aside>
              </div>
            </>
          )}

          {/* DISCOVER */}
          {view === 'discover' && (
            <section>
              <div className="mb-5">
                <h3 className={`text-xl font-bold ${heading}`}>Discover public rooms</h3>
                <p className={`mt-1 text-sm ${muted}`}>Naye study partners dhundo aur ek click mein join karo.</p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-3">
                {discoverRooms.map(d => {
                  const joined = rooms.some(r => r.code === d.code)
                  return (
                    <article key={d.id} className={`${card} flex flex-col p-5 sm:p-6`}>
                      <div className={`mb-4 w-fit rounded-xl p-3 ${d.color}`}>
                        {d.icon === 'code' ? <Code2 size={23} /> : <BookOpen size={23} />}
                      </div>
                      <h4 className={`text-lg font-bold ${heading}`}>{d.name}</h4>
                      <p className={`mt-1 flex-1 text-sm ${muted}`}>{d.subject}</p>
                      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-800">
                        <span className={`flex items-center gap-2 text-sm ${muted}`}>
                          <Users size={16} /> {d.members} members
                        </span>
                        <button
                          disabled={joined}
                          onClick={() => joinDiscover(d)}
                          className="rounded-lg bg-indigo-600 px-4 py-1.5 text-sm font-semibold text-white hover:bg-indigo-700"
                        >
                          {joined ? 'Joined' : 'Join'}
                        </button>
                      </div>
                    </article>
                  )
                })}
              </div>
            </section>
          )}

          {/* TASKS */}
          {view === 'tasks' && (
            <TasksView tasks={tasks} rooms={rooms} onAdd={addTask} onToggle={toggleTask} onDelete={deleteTask} />
          )}

          {/* NOTES */}
          {view === 'notes' && (
            <NotesView notes={notes} onNew={() => setNoteEditor('new')} onEdit={n => setNoteEditor(n)} onPin={pinNote} />
          )}

          {/* ROOM DETAIL */}
          {view === 'room' && activeRoom && (
            <RoomView
              key={activeRoom.id}
              room={activeRoom}
              tasks={tasks.filter(t => t.roomId === activeRoom.id)}
              userName={userName}
              copied={copiedId === activeRoom.id}
              onBack={() => setView('dashboard')}
              onSend={text => sendMessage(activeRoom.id, text)}
              onLeave={() => leaveRoom(activeRoom.id)}
              onCopy={() => copyCode(activeRoom)}
              onToggleTask={toggleTask}
            />
          )}
        </div>
      </main>

      {/* Create / Join / Settings modals */}
      {modal === 'create' && (
        <Modal title="Create a Study Room" onClose={closeModal}>
          <form onSubmit={createRoom} className="space-y-4">
            <div>
              <label htmlFor="room-name" className="mb-2 block text-sm font-medium">Room Name</label>
              <input id="room-name" required autoFocus value={roomName} onChange={e => setRoomName(e.target.value)} placeholder="e.g. DSA Study Group" className={inputClass} />
            </div>
            <div>
              <label htmlFor="room-subject" className="mb-2 block text-sm font-medium">Subject</label>
              <input id="room-subject" required value={subject} onChange={e => setSubject(e.target.value)} placeholder="e.g. Data Structures" className={inputClass} />
            </div>
            <button type="submit" className={`${btnPrimary} w-full`}>Create Room</button>
          </form>
        </Modal>
      )}

      {modal === 'join' && (
        <Modal title="Join a Study Room" onClose={closeModal}>
          <form onSubmit={joinRoom} className="space-y-4">
            <div>
              <label htmlFor="invite-code" className="mb-2 block text-sm font-medium">Room Invite Code</label>
              <input
                id="invite-code"
                required
                autoFocus
                maxLength={6}
                value={inviteCode}
                onChange={e => { setInviteCode(e.target.value.toUpperCase()); setJoinError('') }}
                placeholder="e.g. PYT404"
                className={`${inputClass} font-mono uppercase tracking-widest`}
              />
              <p className="mt-2 text-xs text-slate-400">Try: PYT404, AIM505, MTH606, GAT707</p>
            </div>
            <button type="submit" className={`${btnPrimary} w-full`}>Join Room</button>
            {joinError && <p className="text-sm text-red-600 dark:text-red-400">{joinError}</p>}
          </form>
        </Modal>
      )}

      {modal === 'settings' && (
        <Modal title="Settings" onClose={closeModal}>
          <div className="space-y-5">
            <div>
              <label htmlFor="display-name" className="mb-2 block text-sm font-medium">Display name</label>
              <input id="display-name" value={userName} maxLength={24} onChange={e => setUserName(e.target.value || 'Student')} className={inputClass} />
            </div>
            <div className="flex items-center justify-between rounded-xl border border-slate-200 p-4 dark:border-slate-700">
              <div>
                <p className="text-sm font-medium">Dark mode</p>
                <p className="text-xs text-slate-400">Raat ko padhai ke liye</p>
              </div>
              <button
                onClick={() => setTheme(t => (t === 'dark' ? 'light' : 'dark'))}
                role="switch"
                aria-checked={theme === 'dark'}
                className={`relative h-6 w-11 rounded-full transition ${theme === 'dark' ? 'bg-indigo-600' : 'bg-slate-300'}`}
              >
                <span className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white transition-transform ${theme === 'dark' ? 'translate-x-5' : ''}`} />
              </button>
            </div>
            <button onClick={resetAll} className="w-full rounded-xl border border-red-200 py-3 text-sm font-semibold text-red-600 hover:bg-red-50 dark:border-red-500/30 dark:hover:bg-red-500/10">
              Reset all data
            </button>
          </div>
        </Modal>
      )}

      {noteEditor && (
        <NoteEditor
          key={noteEditor === 'new' ? 'new' : noteEditor.id}
          note={noteEditor === 'new' ? null : noteEditor}
          onSave={saveNote}
          onDelete={deleteNote}
          onClose={() => setNoteEditor(null)}
        />
      )}

      {/* Toast */}
      {toast && (
        <div className="pointer-events-none fixed inset-x-0 bottom-6 z-[60] flex justify-center px-4">
          <div className="toast-in rounded-xl bg-slate-900 px-5 py-3 text-sm font-medium text-white shadow-xl dark:bg-slate-100 dark:text-slate-900">
            {toast}
          </div>
        </div>
      )}
    </div>
  )
}

export default App