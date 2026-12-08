
import { useState } from 'react'
import {
  LayoutDashboard, Users, CheckSquare, FileText, Settings,
  Search, Bell, Plus, ArrowRight, Clock, BookOpen,
  Code2, X, LogIn, GraduationCap,
} from 'lucide-react'

type Room = {
  id: number
  name: string
  subject: string
  members: number
  color: string
  icon: 'code' | 'book'
}

const initialRooms: Room[] = [
  { id: 1, name: 'DSA Warriors', subject: 'Data Structures & Algorithms', members: 5, color: 'bg-violet-100 text-violet-600', icon: 'code' },
  { id: 2, name: 'Web Dev Squad', subject: 'Full Stack Development', members: 3, color: 'bg-blue-100 text-blue-600', icon: 'code' },
  { id: 3, name: 'Exam Prep', subject: 'Computer Science Fundamentals', members: 4, color: 'bg-amber-100 text-amber-600', icon: 'book' },
]

function App() {
  const [rooms, setRooms] = useState(initialRooms)
  const [modal, setModal] = useState<'create' | 'join' | null>(null)
  const [roomName, setRoomName] = useState('')
  const [subject, setSubject] = useState('')
  const [inviteCode, setInviteCode] = useState('')
  const [message, setMessage] = useState('')

  function createRoom(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!roomName.trim() || !subject.trim()) return

    setRooms([...rooms, {
      id: Date.now(),
      name: roomName,
      subject,
      members: 1,
      color: 'bg-emerald-100 text-emerald-600',
      icon: 'book',
    }])
    setRoomName('')
    setSubject('')
    setModal(null)
    setMessage('')
  }

  function joinRoom(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setMessage(`Invite code "${inviteCode}" will be validated when backend room joining is implemented.`)
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-slate-200 bg-white p-6 md:block">
        <div className="mb-10 flex items-center gap-3">
          <div className="rounded-xl bg-indigo-600 p-2 text-white">
            <GraduationCap size={25} />
          </div>
          <span className="text-xl font-bold tracking-tight">SaathPadho</span>
        </div>

        <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">Workspace</p>
        <nav className="space-y-2">
          {[
            { name: 'Dashboard', icon: LayoutDashboard, active: true },
            { name: 'My Rooms', icon: Users, active: false },
            { name: 'Tasks', icon: CheckSquare, active: false },
            { name: 'Notes', icon: FileText, active: false },
          ].map(item => (
            <button key={item.name} className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium ${item.active ? 'bg-indigo-50 text-indigo-700' : 'text-slate-500 hover:bg-slate-50'}`}>
              <item.icon size={19} /> {item.name}
            </button>
          ))}
        </nav>

        <div className="absolute bottom-6 left-6 right-6">
          <button className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-slate-500 hover:bg-slate-50">
            <Settings size={19} /> Settings
          </button>
          <div className="mt-4 flex items-center gap-3 border-t border-slate-100 pt-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 font-bold text-indigo-700">U</div>
            <div>
              <p className="text-sm font-semibold">Your Profile</p>
              <p className="text-xs text-slate-400">Student account</p>
            </div>
          </div>
        </div>
      </aside>

      <main className="md:ml-64">
        <header className="flex items-center justify-between border-b border-slate-200 bg-white px-5 py-4 md:px-10">
          <div>
            <p className="text-sm text-slate-400">Workspace / Dashboard</p>
            <h1 className="text-lg font-bold">Dashboard</h1>
          </div>
          <div className="flex items-center gap-3">
            <button aria-label="Search" className="rounded-xl p-2.5 text-slate-500 hover:bg-slate-100"><Search size={20} /></button>
            <button aria-label="Notifications" className="relative rounded-xl p-2.5 text-slate-500 hover:bg-slate-100">
              <Bell size={20} />
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500" />
            </button>
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-100 font-bold text-indigo-700">U</div>
          </div>
        </header>

        <div className="mx-auto max-w-7xl p-5 md:p-10">
          <section className="mb-9 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div>
              <p className="mb-2 text-sm font-medium text-indigo-600">YOUR LEARNING SPACE</p>
              <h2 className="text-3xl font-bold tracking-tight text-slate-900">Let's learn together! 👋</h2>
              <p className="mt-2 text-slate-500">Collaborate, practice, and grow with your study partners.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <button onClick={() => { setModal('join'); setMessage('') }} className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold hover:bg-slate-50">
                <LogIn size={18} /> Join Room
              </button>
              <button onClick={() => setModal('create')} className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-200 hover:bg-indigo-700">
                <Plus size={19} /> Create Room
              </button>
            </div>
          </section>

          <section className="mb-9 grid gap-4 sm:grid-cols-3">
            {[
              { label: 'Study Rooms', value: rooms.length, icon: Users, color: 'bg-indigo-50 text-indigo-600' },
              { label: 'Study Partners', value: rooms.reduce((sum, room) => sum + room.members, 0), icon: GraduationCap, color: 'bg-emerald-50 text-emerald-600' },
              { label: 'Tasks Completed', value: 0, icon: CheckSquare, color: 'bg-amber-50 text-amber-600' },
            ].map(stat => (
              <div key={stat.label} className="rounded-2xl border border-slate-200 bg-white p-5">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-500">{stat.label}</span>
                  <span className={`rounded-xl p-2 ${stat.color}`}><stat.icon size={20} /></span>
                </div>
                <p className="mt-4 text-3xl font-bold">{stat.value}</p>
              </div>
            ))}
          </section>

          <section>
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h3 className="text-xl font-bold text-slate-900">Your Study Rooms</h3>
                <p className="mt-1 text-sm text-slate-500">Pick up where your group left off.</p>
              </div>
              <span className="text-sm font-medium text-slate-400">{rooms.length} rooms</span>
            </div>

            <div className="grid gap-5 lg:grid-cols-2 xl:grid-cols-3">
              {rooms.map(room => (
                <article key={room.id} className="rounded-2xl border border-slate-200 bg-white p-6 transition hover:-translate-y-1 hover:shadow-lg">
                  <div className="mb-5 flex items-start justify-between">
                    <div className={`rounded-xl p-3 ${room.color}`}>
                      {room.icon === 'code' ? <Code2 size={23} /> : <BookOpen size={23} />}
                    </div>
                    <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">Active</span>
                  </div>
                  <h4 className="text-lg font-bold">{room.name}</h4>
                  <p className="mt-1 min-h-10 text-sm text-slate-500">{room.subject}</p>
                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                    <span className="flex items-center gap-2 text-sm text-slate-500"><Users size={16} /> {room.members} members</span>
                    <button className="flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:text-indigo-800">
                      Open Room <ArrowRight size={16} />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section className="mt-9 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 p-7 text-white md:p-9">
            <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
              <div>
                <p className="mb-2 text-sm font-medium text-indigo-200">COMING UP IN SAATHPADHO</p>
                <h3 className="text-2xl font-bold">Better together, every day.</h3>
                <p className="mt-2 max-w-lg text-sm text-indigo-100">Collaborative coding, shared notes, and live study sessions are part of our journey.</p>
              </div>
              <div className="hidden rounded-2xl bg-white/10 p-5 sm:block"><Clock size={42} /></div>
            </div>
          </section>
        </div>
      </main>

      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-6 flex items-center justify-between">
              <h3 className="text-xl font-bold">{modal === 'create' ? 'Create a Study Room' : 'Join a Study Room'}</h3>
              <button aria-label="Close" onClick={() => setModal(null)} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"><X size={20} /></button>
            </div>

            {modal === 'create' ? (
              <form onSubmit={createRoom} className="space-y-4">
                <div>
                  <label className="mb-2 block text-sm font-medium">Room Name</label>
                  <input required value={roomName} onChange={e => setRoomName(e.target.value)} placeholder="e.g. DSA Study Group" className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100" />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium">Subject</label>
                  <input required value={subject} onChange={e => setSubject(e.target.value)} placeholder="e.g. Data Structures" className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100" />
                </div>
                <button type="submit" className="w-full rounded-xl bg-indigo-600 py-3 font-semibold text-white hover:bg-indigo-700">Create Room</button>
              </form>
            ) : (
              <form onSubmit={joinRoom} className="space-y-4">
                <div>
                  <label className="mb-2 block text-sm font-medium">Room Invite Code</label>
                  <input required value={inviteCode} onChange={e => setInviteCode(e.target.value)} placeholder="Enter your invite code" className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100" />
                </div>
                <button type="submit" className="w-full rounded-xl bg-indigo-600 py-3 font-semibold text-white hover:bg-indigo-700">Join Room</button>
                {message && <p className="text-sm text-amber-700">{message}</p>}
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default App
