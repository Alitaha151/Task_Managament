import { useEffect, useState } from 'react'
import { apiRequest, apiUrl } from './api.js'
import './App.css'

const navItems = [
  { label: 'Overview', icon: 'grid' },
  { label: 'My tasks', icon: 'check' },
  { label: 'Board', icon: 'board' },
  { label: 'Calendar', icon: 'calendar' },
  { label: 'Gantt', icon: 'chart' },
  { label: 'Reports', icon: 'chart' },
]

function getInitials(name = '') {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0].toUpperCase()).join('') || 'U'
}

function dateToLocalISO(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function addDaysToISO(dateKey, days) {
  const date = new Date(`${dateKey}T12:00:00`)
  date.setDate(date.getDate() + days)
  return dateToLocalISO(date)
}

function taskDateToISO(value) {
  if (!value) return ''
  if (typeof value === 'string') return value.slice(0, 10)
  return dateToLocalISO(new Date(value))
}

function toTaskView(task) {
  const assignee = typeof task.assignee === 'object' && task.assignee ? task.assignee : {}
  const assigneeId = assignee._id?.toString() || assignee.id || task.assignee
  const createdBy = typeof task.createdBy === 'object' && task.createdBy ? task.createdBy._id?.toString() || task.createdBy.id : task.createdBy
  const subtaskItems = (task.subtasks || []).map((item) => ({ text: item.text, done: item.done }))
  const completedSubtasks = subtaskItems.filter((item) => item.done).length
  const dueDate = taskDateToISO(task.dueDate)
  const startDate = taskDateToISO(task.startDate)
  const today = dateToLocalISO(new Date())
  const due = dueDate
    ? dueDate === today
      ? 'Today'
      : new Date(`${dueDate}T00:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    : 'No date'
  const status = task.status !== 'Completed' && dueDate && dueDate < today ? 'Overdue' : task.status
  const colorNames = ['purple', 'orange', 'blue', 'pink']
  const colorIndex = assigneeId
    ? String(assigneeId).charCodeAt(String(assigneeId).length - 1) % colorNames.length
    : 0

  return {
    id: task._id || task.id,
    title: task.title,
    description: task.description || '',
    project: task.project,
    priority: task.priority,
    status,
    storedStatus: task.status,
    due,
    dueDate,
    startDate,
    createdBy,
    updatedAt: task.updatedAt,
    owner: assignee.name || 'Unassigned',
    assigneeId,
    initials: getInitials(assignee.name),
    color: colorNames[colorIndex],
    subtasks: `${completedSubtasks}/${subtaskItems.length}`,
    subtaskItems,
    comments: task.comments || [],
    commentCount: (task.comments || []).length,
    attachments: (task.attachments || []).map((attachment) => ({
      id: attachment._id,
      name: attachment.name,
      size: attachment.size,
      contentType: attachment.contentType,
      uploadedAt: attachment.createdAt,
    })),
  }
}

function Icon({ name, size = 18 }) {
  const paths = {
    grid: <><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></>,
    check: <><circle cx="12" cy="12" r="9" /><path d="m8 12 2.5 2.5L16 9" /></>,
    board: <><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M9 4v16M15 4v16" /></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></>,
    chart: <><path d="M3 3v18h18M8 16v-4M13 16V7M18 16v-7" /></>,
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" /></>,
    plus: <><path d="M12 5v14M5 12h14" /></>,
    arrow: <><path d="M7 17 17 7M7 7h10v10" /></>,
    more: <><circle cx="5" cy="12" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /></>,
    chevron: <path d="m9 18 6-6-6-6" />,
    filter: <><path d="M4 7h16M7 12h10M10 17h4" /></>,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    message: <><path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8z" /></>,
    attachment: <><path d="m21.4 11.1-8.5 8.5a5.5 5.5 0 0 1-7.8-7.8l9.2-9.2a3.7 3.7 0 0 1 5.2 5.2l-9.2 9.2a1.8 1.8 0 0 1-2.6-2.6l8.5-8.5" /></>,
    download: <><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" /></>,
    close: <><path d="m18 6-12 12M6 6l12 12" /></>,
    logout: <><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" /></>,
    moon: <path d="M20.2 15.3A8.5 8.5 0 0 1 8.7 3.8 8.5 8.5 0 1 0 20.2 15.3Z" />,
    sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" /></>,
    trash: <><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v5M14 11v5" /></>,
  }

  return <svg className="icon" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>
}

function Avatar({ initials, color = 'purple', small = false }) {
  return <span className={`avatar avatar-${color}${small ? ' avatar-small' : ''}`}>{initials}</span>
}

function AuthScreen({ onAuthenticate, initialError }) {
  const [mode, setMode] = useState('login')
  const [lampOn, setLampOn] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const isRegister = mode === 'register'

  async function submit(event) {
    event.preventDefault()
    setError('')
    setLoading(true)
    try {
      await onAuthenticate(mode, { name, email, password })
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-brand-panel">
        <a className="brand auth-brand" href="#" aria-label="Stride home"><span className="brand-mark"><span /><span /><span /></span><span>stride</span></a>
        <div className="auth-pitch">
          <span className="auth-kicker">WORK, IN STEP</span>
          <h1>Make good work<br />flow together.</h1>
          <p>Bring your tasks, team, and momentum into one clear workspace.</p>
          <div className="auth-preview">
            <div className="auth-preview-top"><span>THIS WEEK</span><strong>Team progress <b>↗ 18%</b></strong></div>
            <div className="auth-preview-bars"><i /><i /><i /><i /><i /><i /><i /></div>
            <div className="auth-preview-days"><span>MON</span><span>TUE</span><span>WED</span><span>THU</span><span>FRI</span><span>SAT</span><span>SUN</span></div>
          </div>
        </div>
        <span className="auth-brand-foot">A little more focus. A lot more flow.</span>
      </section>
      <section className={`auth-form-panel${lampOn ? ' auth-light-on' : ''}`}>
        <div className={`auth-lamp${lampOn ? ' is-on' : ''}`}>
          <span className="auth-lamp-cord" />
          <button className="auth-lamp-toggle" type="button" aria-label={lampOn ? 'Turn off lamp' : `Turn on lamp to show ${isRegister ? 'registration' : 'sign-in'} form`} aria-pressed={lampOn} onClick={() => setLampOn((current) => !current)}>
            <span className="auth-lamp-shade" />
            <span className="auth-lamp-bulb" />
          </button>
        </div>
        {lampOn ? <div className="auth-form-wrap">
          <div className="auth-mobile-brand"><a className="brand" href="#"><span className="brand-mark"><span /><span /><span /></span><span>stride</span></a></div>
          <span className="auth-kicker">{isRegister ? 'GET STARTED' : 'WELCOME BACK'}</span>
          <h2>{isRegister ? 'Create your account' : 'Sign in to Stride'}</h2>
          <p className="auth-subtitle">{isRegister ? 'Set up your workspace profile to get started.' : 'Enter your details to pick up where you left off.'}</p>
          {initialError && <p className="auth-error" role="alert">{initialError}</p>}
          {error && <p className="auth-error" role="alert">{error}</p>}
          <form className="auth-form" onSubmit={submit}>
            {isRegister && <label className="form-field">Full name<input autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} placeholder="Your name" minLength="2" maxLength="80" required /></label>}
            <label className="form-field">Email address<input type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@company.com" maxLength="254" required /></label>
            <label className="form-field">Password<input type="password" autoComplete={isRegister ? 'new-password' : 'current-password'} value={password} onChange={(event) => setPassword(event.target.value)} placeholder={isRegister ? '8 or more characters' : 'Enter your password'} minLength="8" maxLength="72" required /></label>
            {isRegister && <p className="auth-role-note"><span className="live-dot" />New accounts join as Employees. Managers are provisioned by a workspace administrator.</p>}
            <button type="submit" className="button button-primary auth-submit" disabled={loading}>{loading ? 'Please wait...' : isRegister ? 'Create account' : 'Sign in'}<Icon name="chevron" size={16} /></button>
          </form>
          <p className="auth-switch">{isRegister ? 'Already have an account?' : 'New to Stride?'} <button onClick={() => { setMode(isRegister ? 'login' : 'register'); setError('') }}>{isRegister ? 'Sign in' : 'Create an account'}</button></p>
          <p className="auth-legal">By continuing, you agree to keep your team’s work secure and respectful.</p>
        </div> : <div className="auth-lamp-prompt" role="status"><span>LIGHT IS OFF</span><strong>{isRegister ? 'Turn on the lamp to reveal your account form.' : 'Turn on the lamp to reveal your sign-in form.'}</strong>{initialError && <p className="auth-error" role="alert">{initialError}</p>}</div>}
      </section>
    </main>
  )
}

function Header({ user, onLogout, onCreate, search, setSearch, tasks, onTaskSelect, theme, onToggleTheme }) {
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [today, setToday] = useState('')
  useEffect(() => {
    function refreshToday() {
      const currentDay = dateToLocalISO(new Date())
      setToday((previousDay) => previousDay === currentDay ? previousDay : currentDay)
    }
    refreshToday()
    const timer = setInterval(refreshToday, 60_000)
    return () => clearInterval(timer)
  }, [])
  const upcoming = tasks.filter((task) => today && task.status !== 'Completed' && task.dueDate && task.dueDate <= addDaysToISO(today, 7))
  const notifications = upcoming.sort((first, second) => first.dueDate.localeCompare(second.dueDate))
  return (
    <header className="topbar">
      <label className="search-box">
        <Icon name="search" size={17} />
        <input aria-label="Search tasks" placeholder="Search anything..." value={search} onChange={(event) => setSearch(event.target.value)} />
        <kbd>⌘ K</kbd>
      </label>
      <div className="topbar-actions">
        <span className="role-badge">{user.role}</span>
        <button className="icon-button theme-toggle" onClick={onToggleTheme} aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'} title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}><Icon name={theme === 'dark' ? 'sun' : 'moon'} size={18} /></button>
        <div className="notification-wrap">
          <button className="icon-button notification-button" aria-label={`Deadline notifications: ${notifications.length}`} aria-expanded={notificationsOpen} onClick={() => setNotificationsOpen((open) => !open)}><Icon name="bell" size={19} />{notifications.length > 0 && <i />}</button>
          {notificationsOpen && <section className="notification-popover" aria-label="Upcoming task deadlines"><strong>Deadlines</strong>{notifications.length === 0 ? <p>You’re all caught up for the next 7 days.</p> : notifications.map((task) => <button key={task.id} onClick={() => { onTaskSelect(task); setNotificationsOpen(false) }}><span className={task.status === 'Overdue' ? 'notification-overdue' : ''}>{task.status === 'Overdue' ? 'Overdue' : task.due === 'Today' ? 'Due today' : `Due ${task.due}`}</span><strong>{task.title}</strong></button>)}</section>}
        </div>
        {user.role === 'Manager' && <button className="button button-primary top-create" onClick={onCreate}><Icon name="plus" size={17} /> New task</button>}
        <button className="icon-button top-logout" onClick={onLogout} aria-label="Sign out" title="Sign out"><Icon name="logout" size={17} /></button>
      </div>
    </header>
  )
}

function Sidebar({ page, setPage, user, tasks, onLogout }) {
  const activeTaskCount = tasks.filter((task) => task.assigneeId === user.id && task.status !== 'Completed').length
  return (
    <aside className="sidebar">
      <a className="brand" href="#" aria-label="Stride home"><span className="brand-mark"><span /><span /><span /></span><span>stride</span></a>
      <div className="workspace-switch"><span className="workspace-icon">S</span><span className="workspace-copy"><strong>Studio North</strong><small>Workspace</small></span><span className="workspace-caret">⌄</span></div>
      <div className="nav-section-label">WORKSPACE</div>
      <nav className="main-nav" aria-label="Main navigation">
        {navItems.map((item) => <button key={item.label} aria-label={item.label} title={item.label} className={`nav-item${page === item.label ? ' active' : ''}`} onClick={() => setPage(item.label)}><Icon name={item.icon} size={18} /><span>{item.label}</span>{item.label === 'My tasks' && <span className="nav-count">{activeTaskCount}</span>}</button>)}
      </nav>
      <div className="nav-section-label projects-label">YOUR PROJECTS <button aria-label="Add project">+</button></div>
      <button className="project-link"><span className="project-dot dot-violet" />Website redesign</button>
      <button className="project-link"><span className="project-dot dot-blue" />Product planning</button>
      <button className="project-link"><span className="project-dot dot-orange" />Customer success</button>
      <div className="sidebar-bottom">
        <div className="upgrade-card"><span className="upgrade-spark">✳</span><strong>Make work flow.</strong><p>Bring your team together and get more done.</p><button>Explore workspace <Icon name="arrow" size={14} /></button></div>
        <button className="profile-button" onClick={onLogout} title="Sign out"><Avatar initials={getInitials(user.name)} color="purple" /><span><strong>{user.name}</strong><small>{user.role} · Sign out</small></span><Icon name="logout" size={17} /></button>
      </div>
    </aside>
  )
}

function MetricCard({ label, value, change, context = 'vs. last week', tone, children }) {
  return <article className="metric-card"><div className="metric-top"><span>{label}</span><span className={`metric-icon ${tone}`}>{children}</span></div><div className="metric-value">{value}</div><div className="metric-foot"><span className="metric-change">{change}</span><span>{context}</span></div></article>
}

function ProgressChart({ tasks }) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today)
    date.setDate(today.getDate() + index)
    const dateKey = dateToLocalISO(date)
    return {
      dateKey,
      label: date.toLocaleDateString('en-US', { weekday: 'short' }),
      count: tasks.filter((task) => task.dueDate === dateKey && task.status !== 'Completed').length,
    }
  })
  const maxCount = Math.max(1, ...days.map((day) => day.count))
  const labels = [maxCount, Math.ceil(maxCount * .75), Math.ceil(maxCount * .5), Math.ceil(maxCount * .25), 0]

  return (
    <div className="chart-wrap">
      <div className="chart-y-labels">{labels.map((label, index) => <span key={`${label}-${index}`}>{label}</span>)}</div>
      <div className="chart-area">
        <div className="chart-grid"><i /><i /><i /><i /><i /></div>
        <svg viewBox="0 0 620 180" preserveAspectRatio="none" role="img" aria-label="Open tasks due on each of the next seven days">
          {days.map((day, index) => {
            const height = day.count ? Math.max(4, (day.count / maxCount) * 150) : 0
            return <rect key={day.dateKey} x={16 + index * 87} y={160 - height} width="38" height={height} rx="5" fill={index === 0 ? '#0f766e' : '#6db8ae'} opacity={index === 0 ? '.95' : '.82'}><title>{`${day.count} task${day.count === 1 ? '' : 's'} due ${day.label}`}</title></rect>
          })}
        </svg>
        <div className="chart-x-labels">{days.map((day) => <span key={day.dateKey}>{day.label}</span>)}</div>
      </div>
    </div>
  )
}

function TaskTable({ tasks, onStatusChange, onTaskSelect, onDeleteTask, canDeleteTask }) {
  return (
    <div className="task-table-scroll">
      <table className="task-table">
        <thead><tr><th>Task name</th><th>Priority</th><th>Status</th><th>Due date</th><th>Assignee</th><th /></tr></thead>
        <tbody>{tasks.map((task) => <tr key={task.id}>
          <td><button className="task-name-button" onClick={() => onTaskSelect(task)}><span className="task-checkbox" /><span className="task-name-copy"><strong>{task.title}</strong><small><span className="mini-project-dot" />{task.project}<span className="subtask-count">◉ {task.subtasks}</span>{task.commentCount > 0 && <span className="comment-count"><Icon name="message" size={12} />{task.commentCount}</span>}</small></span></button></td>
          <td><span className={`priority priority-${task.priority.toLowerCase()}`}><i />{task.priority}</span></td>
          <td><div className="status-cell">{task.status === 'Overdue' && <span className="status-select status-overdue">Overdue</span>}<select className={`status-select status-${task.storedStatus.toLowerCase().replaceAll(' ', '-')}`} aria-label={`Status for ${task.title}`} value={task.storedStatus} onChange={(event) => onStatusChange(task.id, event.target.value)}><option>Pending</option><option>In Progress</option><option>Completed</option></select></div></td>
          <td><span className={`due-date${task.due === 'Today' ? ' due-today' : ''}`}><Icon name="clock" size={14} />{task.due}</span></td>
          <td><span className="assignee"><Avatar initials={task.initials} color={task.color} small /><span>{task.owner}</span></span></td>
          <td>{canDeleteTask(task) && <button className="icon-button row-more" onClick={() => onDeleteTask(task)} aria-label={`Delete ${task.title}`} title="Delete task"><Icon name="trash" size={16} /></button>}</td>
        </tr>)}</tbody>
      </table>
      {tasks.length === 0 && <div className="empty-state">No tasks match your search.</div>}
    </div>
  )
}

function ManagerDashboard({ tasks, users, user, onCreate, onStatusChange, onTaskSelect, onDeleteTask, search }) {
  const completed = tasks.filter((task) => task.status === 'Completed').length
  const inProgress = tasks.filter((task) => task.storedStatus === 'In Progress').length
  const overdue = tasks.filter((task) => task.status === 'Overdue').length
  const attentionTasks = tasks.filter((task) => task.status === 'Overdue' || (task.priority === 'Urgent' && task.status !== 'Completed'))
    .sort((first, second) => Number(second.status === 'Overdue') - Number(first.status === 'Overdue'))
    .slice(0, 5)
  const statusSummary = [
    { label: 'Pending', count: tasks.filter((task) => task.storedStatus === 'Pending' && task.status !== 'Overdue').length, tone: 'pending' },
    { label: 'In Progress', count: inProgress, tone: 'active' },
    { label: 'Completed', count: completed, tone: 'complete' },
    { label: 'Overdue', count: overdue, tone: 'overdue' },
  ]
  const filteredTasks = tasks
    .filter((task) => `${task.title} ${task.project} ${task.owner}`.toLowerCase().includes(search.toLowerCase()))
    .sort((first, second) => (first.dueDate || '9999').localeCompare(second.dueDate || '9999'))
  const team = users.filter((person) => person.role === 'Employee').map((person) => ({
    ...person,
    assigned: tasks.filter((task) => task.assigneeId === person.id),
  })).sort((first, second) => second.assigned.length - first.assigned.length)
  const maxTeamTasks = Math.max(1, ...team.map((person) => person.assigned.length))

  return <div className="role-dashboard manager-dashboard">
    <section className="role-dashboard-hero manager-dashboard-hero"><div><div className="eyebrow"><span className="live-dot" />MANAGER CONTROL CENTER</div><h1>Welcome back, {user.name.split(' ')[0]}</h1><p>Keep the team aligned and unblock the work that matters.</p></div><button className="button button-primary" onClick={onCreate}><Icon name="plus" size={17} /> Create task</button></section>
    <section className="metrics-grid manager-metrics" aria-label="Workspace task statistics">
      <MetricCard label="Workspace tasks" value={tasks.length} change="All projects" context={`${users.filter((person) => person.role === 'Employee').length} employees`} tone="lavender"><Icon name="board" size={17} /></MetricCard>
      <MetricCard label="In progress" value={inProgress} change="Active work" context="across the team" tone="mint"><Icon name="clock" size={17} /></MetricCard>
      <MetricCard label="Overdue" value={overdue} change={overdue ? 'Needs action' : 'On track'} context="past due date" tone="rose"><Icon name="bell" size={17} /></MetricCard>
      <MetricCard label="Completed" value={completed} change={`${tasks.length ? Math.round(completed / tasks.length * 100) : 0}%`} context="workspace completion" tone="amber"><Icon name="check" size={17} /></MetricCard>
    </section>
    <section className="manager-dashboard-grid">
      <article className="panel manager-team-panel"><div className="panel-heading"><div><h2>Employee workload</h2><p>Current tasks assigned by employee</p></div><span className="heading-count">{team.length}</span></div>{team.map((person) => <div className="manager-workload-row" key={person.id}><Avatar initials={getInitials(person.name)} small /><div className="manager-workload-person"><strong>{person.name}</strong><small>{person.email} · {person.assigned.filter((task) => task.status !== 'Completed').length} active</small><span className="workload-track"><i style={{ width: `${person.assigned.length / maxTeamTasks * 100}%` }} /></span></div><b>{person.assigned.length}</b></div>)}{team.length === 0 && <p className="activity-empty">Register Employees to see workload by person.</p>}</article>
      <article className="panel manager-status-panel"><div className="panel-heading"><div><h2>Task status</h2><p>Workspace delivery snapshot</p></div></div>{statusSummary.map((item) => <div className="status-summary-row" key={item.label}><span>{item.label}</span><strong>{item.count}</strong><div><i className={`summary-${item.tone}`} style={{ width: `${tasks.length ? item.count / tasks.length * 100 : 0}%` }} /></div></div>)}</article>
      <article className="panel manager-attention-panel"><div className="panel-heading"><div><h2>Needs attention</h2><p>Overdue and urgent tasks</p></div><span className="heading-count">{attentionTasks.length}</span></div>{attentionTasks.map((task) => <button className="attention-task" key={task.id} onClick={() => onTaskSelect(task)}><span className={task.status === 'Overdue' ? 'attention-overdue' : 'attention-urgent'}>{task.status === 'Overdue' ? 'OVERDUE' : 'URGENT'}</span><strong>{task.title}</strong><small>{task.owner} · {task.due}</small></button>)}{attentionTasks.length === 0 && <p className="activity-empty">No urgent or overdue tasks. Great work.</p>}</article>
    </section>
    <section className="panel manager-queue"><div className="panel-heading task-panel-heading"><div><h2>Workspace task queue <span className="heading-count">{filteredTasks.length}</span></h2><p>Review and update the team’s tasks</p></div></div><TaskTable tasks={filteredTasks} onStatusChange={onStatusChange} onTaskSelect={onTaskSelect} onDeleteTask={onDeleteTask} canDeleteTask={() => true} /></section>
  </div>
}

function EmployeeDashboard({ tasks, user, onStatusChange, onTaskSelect, onDeleteTask, canDeleteTask, search }) {
  const completed = tasks.filter((task) => task.status === 'Completed').length
  const inProgress = tasks.filter((task) => task.storedStatus === 'In Progress').length
  const overdue = tasks.filter((task) => task.status === 'Overdue').length
  const activeTasks = tasks.filter((task) => task.status !== 'Completed')
  const taskProgress = tasks.length ? Math.round(completed / tasks.length * 100) : 0
  const allSubtasks = tasks.flatMap((task) => task.subtaskItems)
  const completedSubtasks = allSubtasks.filter((subtask) => subtask.done).length
  const upcoming = [...activeTasks].sort((first, second) => (first.dueDate || '9999').localeCompare(second.dueDate || '9999')).slice(0, 4)
  const filteredTasks = tasks.filter((task) => `${task.title} ${task.project} ${task.owner}`.toLowerCase().includes(search.toLowerCase()))

  return <div className="role-dashboard employee-dashboard">
    <section className="role-dashboard-hero employee-dashboard-hero"><div><div className="eyebrow"><span className="live-dot" />YOUR PERSONAL WORKSPACE</div><h1>Your work, {user.name.split(' ')[0]}</h1><p>Focus on your next step. Your team’s progress starts here.</p></div><span className="employee-hero-mark"><Icon name="check" size={23} /></span></section>
    <section className="metrics-grid employee-metrics" aria-label="My task statistics">
      <MetricCard label="Assigned to me" value={tasks.length} change="My workload" context="tasks in your queue" tone="lavender"><Icon name="board" size={17} /></MetricCard>
      <MetricCard label="In progress" value={inProgress} change="Keep going" context="currently active" tone="mint"><Icon name="clock" size={17} /></MetricCard>
      <MetricCard label="Completed" value={completed} change={`${taskProgress}%`} context="of your tasks" tone="amber"><Icon name="check" size={17} /></MetricCard>
      <MetricCard label="Overdue" value={overdue} change={overdue ? 'Prioritize' : 'All clear'} context="need attention" tone="rose"><Icon name="bell" size={17} /></MetricCard>
    </section>
    <section className="employee-dashboard-grid">
      <article className="panel employee-progress-panel"><div className="panel-heading"><div><h2>My progress</h2><p>Small steps add up</p></div><strong className="employee-progress-percent">{taskProgress}%</strong></div><div className="employee-progress-track"><i style={{ width: `${taskProgress}%` }} /></div><div className="employee-progress-foot"><span>{completed} of {tasks.length} tasks completed</span><span>{completedSubtasks} of {allSubtasks.length} subtasks done</span></div></article>
      <article className="panel employee-focus-panel"><div className="panel-heading"><div><h2>Up next</h2><p>Your nearest active deadlines</p></div><Icon name="calendar" size={18} /></div>{upcoming.map((task) => <button className="employee-focus-task" key={task.id} onClick={() => onTaskSelect(task)}><span className={`priority priority-${task.priority.toLowerCase()}`}><i />{task.priority}</span><strong>{task.title}</strong><small><Icon name="clock" size={13} />{task.status === 'Overdue' ? 'Overdue' : task.due}</small></button>)}{upcoming.length === 0 && <p className="activity-empty">You’re all caught up. New assignments will appear here.</p>}</article>
    </section>
    <section className="panel employee-task-queue"><div className="panel-heading task-panel-heading"><div><h2>My task list <span className="heading-count">{filteredTasks.length}</span></h2><p>Update status and open a task to collaborate</p></div></div><TaskTable tasks={filteredTasks} onStatusChange={onStatusChange} onTaskSelect={onTaskSelect} onDeleteTask={onDeleteTask} canDeleteTask={canDeleteTask} /></section>
  </div>
}

function BoardView({ tasks, onStatusChange, onTaskSelect, onCreate, canCreate }) {
  const columns = ['Pending', 'In Progress', 'Completed', 'Overdue']
  return <section className="board-view">{columns.map((column) => {
    const columnTasks = tasks.filter((task) => column === 'Overdue' ? task.status === 'Overdue' : task.status !== 'Overdue' && task.storedStatus === column)
    return <div className="board-column" key={column}><div className="board-column-title"><span className={`column-dot column-${column.toLowerCase().replaceAll(' ', '-')}`} />{column}<span>{columnTasks.length}</span>{canCreate && <button aria-label={`Add task to ${column}`} onClick={onCreate}><Icon name="plus" size={15} /></button>}</div>{columnTasks.map((task) => <article className="board-card" key={task.id}><span className={`priority priority-${task.priority.toLowerCase()}`}><i />{task.priority}</span><button className="board-card-title" onClick={() => onTaskSelect(task)}><strong>{task.title}</strong></button><small>{task.project}{task.status === 'Overdue' ? ' · Overdue' : ''}</small><div className="board-card-foot"><span><Icon name="clock" size={13} />{task.due}</span><span><Avatar initials={task.initials} color={task.color} small /></span></div><select aria-label={`Move ${task.title} to a different status`} value={task.storedStatus} onChange={(event) => onStatusChange(task.id, event.target.value)}><option>Pending</option><option>In Progress</option><option>Completed</option></select></article>)}</div>
  })}</section>
}

function CalendarView({ tasks }) {
  const [month, setMonth] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1))
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  const firstDay = new Date(month.getFullYear(), month.getMonth(), 1)
  const gridStart = new Date(firstDay)
  gridStart.setDate(1 - ((firstDay.getDay() + 6) % 7))
  const dates = Array.from({ length: 42 }, (_, index) => {
    const date = new Date(gridStart)
    date.setDate(gridStart.getDate() + index)
    return date
  })
  const todayKey = dateToLocalISO(new Date())

  return <section className="panel calendar-panel"><div className="calendar-toolbar"><div><h2>{month.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</h2><p>Task start dates and deadlines</p></div><div><button className="button button-light" onClick={() => setMonth(new Date(new Date().getFullYear(), new Date().getMonth(), 1))}>Today</button><button className="icon-button calendar-arrow" aria-label="Previous month" onClick={() => setMonth((current) => new Date(current.getFullYear(), current.getMonth() - 1, 1))}>‹</button><button className="icon-button calendar-arrow" aria-label="Next month" onClick={() => setMonth((current) => new Date(current.getFullYear(), current.getMonth() + 1, 1))}>›</button></div></div><div className="calendar-grid">{days.map((day) => <div className="calendar-day-name" key={day}>{day}</div>)}{dates.map((date) => { const dateKey = dateToLocalISO(date); const dayTasks = tasks.filter((task) => task.dueDate === dateKey || task.startDate === dateKey); const currentMonth = date.getMonth() === month.getMonth(); return <div key={dateKey} className={`calendar-cell${currentMonth ? '' : ' outside-month'}`}><span className={dateKey === todayKey ? 'calendar-today' : ''}>{date.getDate()}</span>{dayTasks.slice(0, 2).map((task) => { const isStart = task.startDate === dateKey; return <small className={`calendar-task ${isStart ? 'task-blue' : 'task-purple'}`} key={task.id} title={`${isStart ? 'Starts' : 'Due'}: ${task.title}`}>{isStart ? 'Starts: ' : 'Due: '}{task.title}</small> })}{dayTasks.length > 2 && <small className="calendar-more">+{dayTasks.length - 2} more</small>}</div> })}</div></section>
}

function GanttView({ tasks, onTaskSelect }) {
  const [month, setMonth] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1))
  const year = month.getFullYear()
  const monthIndex = month.getMonth()
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate()
  const monthStart = Date.UTC(year, monthIndex, 1)
  const dayWidth = 34
  const scheduledTasks = tasks.map((task) => {
    const startDate = task.startDate || task.dueDate
    const endDate = task.dueDate || startDate
    if (!startDate || !endDate) return null
    const start = Math.floor((Date.parse(`${startDate}T00:00:00Z`) - monthStart) / 86400000)
    const end = Math.floor((Date.parse(`${endDate}T00:00:00Z`) - monthStart) / 86400000)
    if (end < 0 || start >= daysInMonth) return null
    return { task, start: Math.max(0, start), end: Math.min(daysInMonth - 1, end) }
  }).filter(Boolean)

  return <section className="panel gantt-panel"><div className="calendar-toolbar"><div><h2>{month.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</h2><p>Task durations across the month</p></div><div><button className="icon-button calendar-arrow" aria-label="Previous month" onClick={() => setMonth(new Date(year, monthIndex - 1, 1))}>‹</button><button className="icon-button calendar-arrow" aria-label="Next month" onClick={() => setMonth(new Date(year, monthIndex + 1, 1))}>›</button></div></div>{scheduledTasks.length === 0 ? <p className="empty-state">Add task start or due dates to see them on the Gantt chart.</p> : <div className="gantt-scroll"><div className="gantt-row gantt-header" style={{ '--gantt-days': daysInMonth, '--gantt-day-width': `${dayWidth}px` }}><strong>Task</strong><div>{Array.from({ length: daysInMonth }, (_, index) => <span key={index}>{index === 0 || (index + 1) % 5 === 0 ? index + 1 : ''}</span>)}</div></div>{scheduledTasks.map(({ task, start, end }) => <div className="gantt-row" key={task.id} style={{ '--gantt-days': daysInMonth, '--gantt-day-width': `${dayWidth}px` }}><button className="gantt-task-label" onClick={() => onTaskSelect(task)}><strong>{task.title}</strong><small>{task.owner}</small></button><div className="gantt-track"><button className={`gantt-bar${task.status === 'Overdue' ? ' gantt-bar-overdue' : task.status === 'Completed' ? ' gantt-bar-complete' : ''}`} style={{ gridColumnStart: start + 1, gridColumnEnd: end + 2 }} onClick={() => onTaskSelect(task)} title={`${task.title}: ${task.startDate || task.dueDate} to ${task.dueDate || task.startDate}`} aria-label={`Open ${task.title}`}>{task.priority}</button></div></div>)}</div>}</section>
}

function ReportsView({ tasks, users, isManager, onPromote }) {
  const completed = tasks.filter((task) => task.status === 'Completed').length
  const inProgress = tasks.filter((task) => task.storedStatus === 'In Progress').length
  const open = tasks.filter((task) => task.status !== 'Completed').length
  const projects = new Set(tasks.map((task) => task.project).filter(Boolean)).size
  const workloadMap = tasks.reduce((result, task) => {
    const current = result.get(task.owner) || { name: task.owner, initials: task.initials, color: task.color, count: 0 }
    current.count += 1
    result.set(task.owner, current)
    return result
  }, new Map())
  const workload = [...workloadMap.values()].sort((first, second) => second.count - first.count)
  const maxWorkload = Math.max(1, ...workload.map((person) => person.count))

  return <><section className="metrics-grid report-metrics"><MetricCard label="Tasks completed" value={completed} change={`${completed}/${tasks.length}`} context="tasks completed" tone="mint"><Icon name="check" size={17} /></MetricCard><MetricCard label="In progress" value={inProgress} change="Active" context="currently moving" tone="lavender"><Icon name="clock" size={17} /></MetricCard><MetricCard label="Open tasks" value={open} change="Remaining" context="not yet complete" tone="amber"><Icon name="chart" size={17} /></MetricCard><MetricCard label="Active projects" value={projects} change={`${tasks.length}`} context="tasks in workspace" tone="rose"><Icon name="board" size={17} /></MetricCard></section><section className="middle-grid report-content"><article className="panel progress-panel"><div className="panel-heading"><div><h2>Upcoming deadlines</h2><p>Open tasks due over the next seven days</p></div></div><div className="chart-legend"><span><i className="legend-purple" />Open tasks</span></div><ProgressChart tasks={tasks} /></article><article className="panel report-team"><div className="panel-heading"><div><h2>Workload by teammate</h2><p>Tasks currently assigned</p></div></div>{workload.map((person) => <div className="workload-row" key={person.name}><div><Avatar initials={person.initials} color={person.color} small /><span>{person.name}</span><small>{person.count} {person.count === 1 ? 'task' : 'tasks'}</small></div><div className="workload-track"><i style={{ width: `${(person.count / maxWorkload) * 100}%` }} /></div></div>)}{workload.length === 0 && <p className="activity-empty">Reports will appear as tasks are added.</p>}</article></section>{isManager && <section className="panel team-management"><div className="panel-heading"><div><h2>Team management & performance</h2><p>Review task completion and promote employees</p></div></div><div className="team-list">{users.map((person) => { const assigned = tasks.filter((task) => task.assigneeId === person.id); const done = assigned.filter((task) => task.status === 'Completed').length; const completionRate = assigned.length ? Math.round(done / assigned.length * 100) : 0; const overdueCount = assigned.filter((task) => task.status === 'Overdue').length; return <div className="team-member" key={person.id}><Avatar initials={getInitials(person.name)} small /><span><strong>{person.name}</strong><small>{person.email} · {completionRate}% complete · {overdueCount} overdue</small></span><span className="team-role">{person.role}</span>{person.role === 'Employee' && <button className="button button-light" onClick={() => onPromote(person)} type="button">Promote</button>}</div> })}</div></section>}</>
}

function TasksView({ tasks, onStatusChange, onTaskSelect, onDeleteTask, canDeleteTask, search }) {
  const filteredTasks = tasks.filter((task) => `${task.title} ${task.project} ${task.owner}`.toLowerCase().includes(search.toLowerCase()))
  return <section className="panel tasks-page-panel"><div className="panel-heading task-panel-heading"><div><h2>All tasks <span className="heading-count">{filteredTasks.length}</span></h2><p>Manage your tasks, priorities, and deadlines</p></div><button className="button button-light filter-button"><Icon name="filter" size={16} /> Filter</button></div><TaskTable tasks={filteredTasks} onStatusChange={onStatusChange} onTaskSelect={onTaskSelect} onDeleteTask={onDeleteTask} canDeleteTask={canDeleteTask} /></section>
}

function TaskModal({ onClose, onSave, user, users }) {
  const employees = users.filter((person) => person.role === 'Employee')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [priority, setPriority] = useState('Medium')
  const [startDate, setStartDate] = useState('')
  const [due, setDue] = useState('')
  const [subtasks, setSubtasks] = useState('')
  const [assigneeId, setAssigneeId] = useState(employees[0]?.id || '')
  const [project, setProject] = useState('Website redesign')
  const [saveError, setSaveError] = useState('')
  const [saving, setSaving] = useState(false)

  async function submit(event) {
    event.preventDefault()
    setSaveError('')
    setSaving(true)
    const subtaskItems = subtasks.split('\n').map((item) => item.trim()).filter(Boolean).map((text) => ({ text, done: false }))
    try {
      await onSave({
        title: title.trim(),
        description: description.trim(),
        priority,
        startDate: startDate || null,
        dueDate: due || null,
        subtasks: subtaskItems,
        assigneeId: user.role === 'Manager' ? assigneeId : user.id,
        project,
      })
    } catch (error) {
      setSaveError(error.message)
    } finally {
      setSaving(false)
    }
  }

  return <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget && !saving) onClose() }}><section className="task-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title"><div className="modal-heading"><div><span className="modal-kicker">NEW TASK</span><h2 id="modal-title">Create a task</h2></div><button className="icon-button" onClick={onClose} aria-label="Close"><Icon name="close" /></button></div><form onSubmit={submit}><label className="form-field">Task title<input autoFocus placeholder="What needs to get done?" value={title} onChange={(event) => setTitle(event.target.value)} maxLength="200" required /></label><label className="form-field">Description<textarea placeholder="Add a few details about this task..." rows="3" value={description} onChange={(event) => setDescription(event.target.value)} maxLength="10000" /></label><div className="form-two-col"><label className="form-field">Priority<select value={priority} onChange={(event) => setPriority(event.target.value)}><option>Low</option><option>Medium</option><option>High</option><option>Urgent</option></select></label><label className="form-field">Project<select value={project} onChange={(event) => setProject(event.target.value)}><option>Website redesign</option><option>Product planning</option><option>Customer success</option></select></label></div><div className="form-two-col"><label className="form-field">Start date<input type="date" value={startDate} onChange={(event) => setStartDate(event.target.value)} /></label><label className="form-field">Due date<input type="date" value={due} onChange={(event) => setDue(event.target.value)} /></label>  </div><label className="form-field">Assignee<select aria-label="Assignee" required value={assigneeId} onChange={(event) => setAssigneeId(event.target.value)}><option value="" disabled>{employees.length ? 'Select an employee' : 'No employees available'}</option>{employees.map((person) => <option value={person.id} key={person.id}>{person.name}</option>)}</select>{employees.length === 0 && <span className="field-hint">No employees are available to assign.</span>}</label><label className="form-field">Subtasks <span className="field-hint">One per line</span><textarea placeholder={'e.g. Draft wireframes\\nReview with the team'} rows="2" value={subtasks} onChange={(event) => setSubtasks(event.target.value)} /></label>{saveError && <p className="form-error" role="alert">{saveError}</p>}<div className="modal-footer"><span className="attachment-unavailable" title="Add attachments after creating the task"><Icon name="attachment" size={16} /> Attach files in task details</span><button type="button" className="button button-light" onClick={onClose}>Cancel</button><button type="submit" className="button button-primary" disabled={saving || employees.length === 0}><Icon name="plus" size={16} /> {saving ? 'Creating...' : 'Create task'}</button></div></form></section></div>
}

function TaskDetails({ task, onClose, onStatusChange, onUpdateTask, onAddComment, onUploadAttachment, onDeleteTask, user, users, canDelete }) {
  const taskSubtasks = task.subtaskItems
  const [showSubtaskInput, setShowSubtaskInput] = useState(false)
  const [newSubtask, setNewSubtask] = useState('')
  const [commentText, setCommentText] = useState('')
  const [actionError, setActionError] = useState('')
  const [editing, setEditing] = useState(false)
  const [editTitle, setEditTitle] = useState(task.title)
  const [editDescription, setEditDescription] = useState(task.description)
  const [editPriority, setEditPriority] = useState(task.priority)
  const [editStartDate, setEditStartDate] = useState(task.startDate)
  const [editDueDate, setEditDueDate] = useState(task.dueDate)
  const [editAssigneeId, setEditAssigneeId] = useState(task.assigneeId)
  const [uploading, setUploading] = useState(false)
  const completedSubtasks = taskSubtasks.filter((item) => item.done).length

  async function saveTask(event) {
    event.preventDefault()
    setActionError('')
    const updated = await onUpdateTask(task.id, {
      title: editTitle.trim(),
      description: editDescription.trim(),
      priority: editPriority,
      startDate: editStartDate || null,
      dueDate: editDueDate || null,
      ...(user.role === 'Manager' ? { assigneeId: editAssigneeId } : {}),
    })
    if (updated) setEditing(false)
    else setActionError('Could not update this task. Check the dates and try again.')
  }

  function toggleEditing() {
    if (!editing) {
      setEditTitle(task.title)
      setEditDescription(task.description)
      setEditPriority(task.priority)
      setEditStartDate(task.startDate)
      setEditDueDate(task.dueDate)
      setEditAssigneeId(task.assigneeId)
    }
    setEditing((current) => !current)
  }

  async function addSubtask(event) {
    event.preventDefault()
    if (!newSubtask.trim()) return
    setActionError('')
    const updated = await onUpdateTask(task.id, { subtasks: [...taskSubtasks, { text: newSubtask.trim(), done: false }] })
    if (updated) {
      setNewSubtask('')
      setShowSubtaskInput(false)
    } else {
      setActionError('Could not save this subtask. Please try again.')
    }
  }

  async function addComment(event) {
    event.preventDefault()
    if (!commentText.trim()) return
    setActionError('')
    const added = await onAddComment(task.id, commentText.trim())
    if (added) setCommentText('')
    else setActionError('Could not post your comment. Please try again.')
  }

  async function toggleSubtask(index, done) {
    setActionError('')
    const subtasks = taskSubtasks.map((item, subtaskIndex) => subtaskIndex === index ? { ...item, done } : item)
    const updated = await onUpdateTask(task.id, { subtasks })
    if (!updated) setActionError('Could not update this subtask. Please try again.')
  }

  async function uploadAttachment(event) {
    const file = event.target.files?.[0]
    if (!file) return
    setActionError('')
    setUploading(true)
    try {
      const fileDataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => resolve(reader.result)
        reader.onerror = () => reject(new Error('Could not read the selected file.'))
        reader.readAsDataURL(file)
      })
      const base64Data = String(fileDataUrl).split(',')[1]
      const updated = await onUploadAttachment(task.id, { name: file.name, contentType: file.type, data: base64Data })
      if (!updated) setActionError('Could not upload this file. Use PDF, image, plain text, or CSV files up to 2 MB.')
    } catch (error) {
      setActionError(error.message)
    } finally {
      setUploading(false)
      event.target.value = ''
    }
  }

  return (
    <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <section className="task-modal details-modal" role="dialog" aria-modal="true" aria-labelledby="details-title">
        <div className="modal-heading">
          <div><span className="modal-kicker">{task.project}</span><h2 id="details-title">{task.title}</h2></div>
          <div className="detail-heading-actions"><button className="button button-light" onClick={toggleEditing} type="button">{editing ? 'Cancel edit' : 'Edit task'}</button>{canDelete && <button className="button button-danger" onClick={() => onDeleteTask(task.id)} type="button">Delete</button>}<button className="icon-button" onClick={onClose} aria-label="Close"><Icon name="close" /></button></div>
        </div>
        <div className="detail-meta">
          <span className={`priority priority-${task.priority.toLowerCase()}`}><i />{task.priority}</span>
          <div className="status-cell">{task.status === 'Overdue' && <span className="status-select status-overdue">Overdue</span>}<select className={`status-select status-${task.storedStatus.toLowerCase().replaceAll(' ', '-')}`} value={task.storedStatus} aria-label="Task status" onChange={(event) => onStatusChange(task.id, event.target.value)}><option>Pending</option><option>In Progress</option><option>Completed</option></select></div>
          <span className="due-date"><Icon name="clock" size={14} />{task.due}</span>
        </div>
        {editing && <form className="task-edit-form" onSubmit={saveTask}><label className="form-field">Title<input value={editTitle} onChange={(event) => setEditTitle(event.target.value)} maxLength="200" required /></label><label className="form-field">Description<textarea value={editDescription} onChange={(event) => setEditDescription(event.target.value)} maxLength="10000" rows="3" /></label><div className="form-two-col"><label className="form-field">Priority<select value={editPriority} onChange={(event) => setEditPriority(event.target.value)}><option>Low</option><option>Medium</option><option>High</option><option>Urgent</option></select></label><label className="form-field">Assignee<select disabled={user.role !== 'Manager'} value={user.role === 'Manager' ? editAssigneeId : user.id} onChange={(event) => setEditAssigneeId(event.target.value)}>{users.map((person) => <option value={person.id} key={person.id}>{person.name}</option>)}</select></label></div><div className="form-two-col"><label className="form-field">Start date<input type="date" value={editStartDate} onChange={(event) => setEditStartDate(event.target.value)} /></label><label className="form-field">Due date<input type="date" value={editDueDate} onChange={(event) => setEditDueDate(event.target.value)} /></label></div><button className="button button-primary" type="submit">Save changes</button></form>}
        <div className="detail-section"><h3>Description</h3><p>{task.description || 'No description provided.'}</p></div>
        <div className="detail-info-grid">
          <div><span>ASSIGNEE</span><p><Avatar initials={task.initials} color={task.color} small />{task.owner}</p></div>
          <div><span>SUBTASKS</span><p><Icon name="check" size={16} />{completedSubtasks}/{taskSubtasks.length} completed</p></div>
          <div><span>START DATE</span><p>{task.startDate || 'Not set'}</p></div>
          <div><span>DUE DATE</span><p>{task.dueDate || 'Not set'}</p></div>
        </div>
        <div className="detail-section">
          <h3>Subtasks <button onClick={() => setShowSubtaskInput((current) => !current)}>+ Add subtask</button></h3>
          {taskSubtasks.map((item, index) => <label className="subtask-row" key={item._id || `${item.text}-${index}`}><input type="checkbox" checked={item.done} onChange={(event) => toggleSubtask(index, event.target.checked)} />{item.text}</label>)}
          {showSubtaskInput && <form className="subtask-compose" onSubmit={addSubtask}><input autoFocus aria-label="New subtask" placeholder="Add a subtask..." value={newSubtask} onChange={(event) => setNewSubtask(event.target.value)} /><button type="submit">Add</button></form>}
        </div>
        <div className="detail-section">
          <h3>Attachments <label className={`attachment-upload${uploading ? ' is-uploading' : ''}`}>{uploading ? 'Uploading...' : '+ Add file'}<input type="file" accept=".pdf,.png,.jpg,.jpeg,.gif,.webp,.txt,.csv" disabled={uploading} onChange={uploadAttachment} /></label></h3>
          {task.attachments.map((attachment) => <a className="attachment-card" href={apiUrl(`/tasks/${task.id}/attachments/${attachment.id}`)} download key={attachment.id}><span><Icon name="attachment" size={15} /></span><div><strong>{attachment.name}</strong><small>{(attachment.size / 1024).toFixed(1)} KB · {new Date(attachment.uploadedAt).toLocaleDateString()}</small></div><Icon name="download" size={16} /></a>)}
          {task.attachments.length === 0 && <p className="attachment-empty">Share a PDF, image, text file, or CSV (maximum 2 MB per file).</p>}
        </div>
        <div className="detail-section comments-section">
          <h3>Comments <span>{task.commentCount}</span></h3>
          {task.comments.map((comment) => <div className="comment-item" key={comment._id}><Avatar initials={getInitials(comment.user?.name)} color="purple" small /><p><strong>{comment.user?.name || 'Team member'}</strong><span>{comment.message}</span><small>{new Date(comment.createdAt).toLocaleString()}</small></p></div>)}
          {actionError && <p className="form-error" role="alert">{actionError}</p>}
          <form className="comment-compose" onSubmit={addComment}><Avatar initials={task.initials} color={task.color} small /><input aria-label="Write a comment" placeholder="Write a comment..." value={commentText} onChange={(event) => setCommentText(event.target.value)} maxLength="3000" /><button type="submit" aria-label="Send comment">↑</button></form>
        </div>
      </section>
    </div>
  )
}

function App() {
  const [page, setPage] = useState('Overview')
  const [theme, setTheme] = useState(() => localStorage.getItem('stride-theme') === 'dark' ? 'dark' : 'light')
  const [user, setUser] = useState(null)
  const [users, setUsers] = useState([])
  const [tasks, setTasks] = useState([])
  const [search, setSearch] = useState('')
  const [showCreate, setShowCreate] = useState(false)
  const [selectedTask, setSelectedTask] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [loadedUserId, setLoadedUserId] = useState(null)
  const [initialError, setInitialError] = useState('')
  const [appError, setAppError] = useState('')
  const visibleTitle = page === 'Overview' ? '' : page

  useEffect(() => {
    localStorage.setItem('stride-theme', theme)
  }, [theme])

  useEffect(() => {
    let active = true
    apiRequest('/auth/me')
      .then(({ user: currentUser }) => {
        if (active) setUser(currentUser)
      })
      .catch((error) => {
        if (active && error.status !== 401) setInitialError(error.message)
      })
      .finally(() => {
        if (active) setAuthLoading(false)
      })
    return () => { active = false }
  }, [])

  useEffect(() => {
    if (!user) return undefined

    let active = true
    Promise.all([apiRequest('/tasks'), apiRequest('/users')])
      .then(([taskResult, userResult]) => {
        if (!active) return
        setTasks(taskResult.tasks.map(toTaskView))
        setUsers(userResult.users)
        setLoadedUserId(user.id)
      })
      .catch((error) => {
        if (active) {
          if (error.status === 401) setUser(null)
          else setAppError(error.message)
          setLoadedUserId(user.id)
        }
      })
    return () => { active = false }
  }, [user])

  async function authenticate(mode, credentials) {
    const result = await apiRequest(`/auth/${mode}`, { method: 'POST', body: credentials })
    setInitialError('')
    setAppError('')
    setShowCreate(false)
    setUser(result.user)
  }

  async function logout() {
    try {
      await apiRequest('/auth/logout', { method: 'POST' })
      setUser(null)
      setTasks([])
      setUsers([])
      setLoadedUserId(null)
      setPage('Overview')
      setShowCreate(false)
      setSelectedTask(null)
    } catch (error) {
      setAppError(error.message)
    }
  }

  async function addTask(task) {
    if (user.role !== 'Manager') {
      const error = new Error('Only Managers can create tasks.')
      setAppError(error.message)
      throw error
    }
    setAppError('')
    try {
      const result = await apiRequest('/tasks', { method: 'POST', body: task })
      setTasks((current) => [toTaskView(result.task), ...current])
      setShowCreate(false)
    } catch (error) {
      if (error.status === 401) setUser(null)
      else setAppError(error.message)
      throw error
    }
  }

  async function openCreateTask() {
    setAppError('')
    try {
      const result = await apiRequest('/users')
      setUsers(result.users)
      setShowCreate(true)
    } catch (error) {
      if (error.status === 401) setUser(null)
      else setAppError(error.message)
    }
  }

  async function updateTask(id, changes) {
    setAppError('')
    try {
      const result = await apiRequest(`/tasks/${id}`, { method: 'PATCH', body: changes })
      const updatedTask = toTaskView(result.task)
      setTasks((current) => current.map((task) => task.id === id ? updatedTask : task))
      setSelectedTask((current) => current?.id === id ? updatedTask : current)
      return updatedTask
    } catch (error) {
      if (error.status === 401) setUser(null)
      else setAppError(error.message)
      return null
    }
  }

  async function addComment(taskId, message) {
    setAppError('')
    try {
      const result = await apiRequest(`/tasks/${taskId}/comments`, { method: 'POST', body: { message } })
      const updatedTask = toTaskView(result.task)
      setTasks((current) => current.map((task) => task.id === taskId ? updatedTask : task))
      setSelectedTask((current) => current?.id === taskId ? updatedTask : current)
      return true
    } catch (error) {
      if (error.status === 401) setUser(null)
      else setAppError(error.message)
      return false
    }
  }

  async function uploadAttachment(taskId, attachment) {
    setAppError('')
    try {
      const result = await apiRequest(`/tasks/${taskId}/attachments`, { method: 'POST', body: attachment })
      const updatedTask = toTaskView(result.task)
      setTasks((current) => current.map((task) => task.id === taskId ? updatedTask : task))
      setSelectedTask((current) => current?.id === taskId ? updatedTask : current)
      return updatedTask
    } catch (error) {
      if (error.status === 401) setUser(null)
      else setAppError(error.message)
      return null
    }
  }

  async function deleteTask(taskOrId) {
    const task = typeof taskOrId === 'object' ? taskOrId : tasks.find((item) => item.id === taskOrId)
    const taskId = typeof taskOrId === 'object' ? taskOrId.id : taskOrId
    if (!task || !window.confirm(`Delete "${task.title}"? This cannot be undone.`)) return false
    setAppError('')
    try {
      await apiRequest(`/tasks/${taskId}`, { method: 'DELETE' })
      setTasks((current) => current.filter((item) => item.id !== taskId))
      setSelectedTask((current) => current?.id === taskId ? null : current)
      return true
    } catch (error) {
      if (error.status === 401) setUser(null)
      else setAppError(error.message)
      return false
    }
  }

  async function promoteUser(person) {
    setAppError('')
    try {
      const result = await apiRequest(`/users/${person.id}/promote`, { method: 'POST' })
      setUsers((current) => current.map((userItem) => userItem.id === person.id ? result.user : userItem))
    } catch (error) {
      if (error.status === 401) setUser(null)
      else setAppError(error.message)
    }
  }

  function canDeleteTask(task) {
    return user.role === 'Manager' || task.createdBy === user.id
  }

  if (authLoading) {
    return <main className="auth-loading"><span className="brand-mark"><span /><span /><span /></span><p>Connecting to your workspace...</p></main>
  }
  if (!user) return <AuthScreen onAuthenticate={authenticate} initialError={initialError} />

  if (user && loadedUserId !== user.id) {
    return <main className="auth-loading"><span className="brand-mark"><span /><span /><span /></span><p>Loading your workspace...</p></main>
  }

  return <div className={`app-shell${theme === 'dark' ? ' app-shell-dark' : ''}`}><Sidebar page={page} setPage={setPage} user={user} tasks={tasks} onLogout={logout} /><main className="main-area"><Header user={user} onLogout={logout} onCreate={openCreateTask} search={search} setSearch={setSearch} tasks={tasks} onTaskSelect={setSelectedTask} theme={theme} onToggleTheme={() => setTheme((current) => current === 'dark' ? 'light' : 'dark')} /><div className="page-content">{visibleTitle && <section className="page-title-row"><div><div className="eyebrow"><span className="live-dot" />{user.role.toUpperCase()} WORKSPACE</div><h1>{page}</h1><p>{page === 'Reports' ? 'A clear picture of how your team is doing.' : page === 'Calendar' ? 'Stay on top of upcoming deadlines and milestones.' : page === 'Gantt' ? 'Plan task timing and track progress across the month.' : `Here’s what’s happening across your ${page.toLowerCase()}.`}</p></div>{user.role === 'Manager' && <button className="button button-primary" onClick={openCreateTask}><Icon name="plus" size={17} /> New task</button>}</section>}
    {appError && <p className="app-error" role="alert">{appError}</p>}
    {page === 'Overview' && (user.role === 'Manager' ? <ManagerDashboard tasks={tasks} users={users} user={user} onCreate={openCreateTask} onStatusChange={(id, status) => updateTask(id, { status })} onTaskSelect={setSelectedTask} onDeleteTask={deleteTask} search={search} /> : <EmployeeDashboard tasks={tasks} user={user} onStatusChange={(id, status) => updateTask(id, { status })} onTaskSelect={setSelectedTask} onDeleteTask={deleteTask} canDeleteTask={canDeleteTask} search={search} />)}
    {page === 'My tasks' && <TasksView tasks={tasks} onStatusChange={(id, status) => updateTask(id, { status })} onTaskSelect={setSelectedTask} onDeleteTask={deleteTask} canDeleteTask={canDeleteTask} search={search} />}
    {page === 'Board' && <BoardView tasks={tasks} onStatusChange={(id, status) => updateTask(id, { status })} onTaskSelect={setSelectedTask} onCreate={openCreateTask} canCreate={user.role === 'Manager'} />}
    {page === 'Calendar' && <CalendarView tasks={tasks} />}
    {page === 'Gantt' && <GanttView tasks={tasks} onTaskSelect={setSelectedTask} />}
    {page === 'Reports' && <ReportsView tasks={tasks} users={users} isManager={user.role === 'Manager'} onPromote={promoteUser} />}
    <footer className="page-footer"><span>© 2026 Stride workspace</span><span>Made for better work <span className="footer-heart">✳</span></span></footer>
    </div></main>{user.role === 'Manager' && showCreate && <TaskModal onClose={() => setShowCreate(false)} onSave={addTask} user={user} users={users} />}{selectedTask && <TaskDetails key={selectedTask.id} task={tasks.find((task) => task.id === selectedTask.id) || selectedTask} onClose={() => setSelectedTask(null)} onStatusChange={(id, status) => updateTask(id, { status })} onUpdateTask={updateTask} onAddComment={addComment} onUploadAttachment={uploadAttachment} onDeleteTask={deleteTask} user={user} users={users} canDelete={canDeleteTask(selectedTask)} />}</div>
}

export default App
