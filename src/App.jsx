import { useState } from 'react'
import './App.css'

const initialTasks = [
  { id: 1, title: 'Redesign onboarding flow', project: 'Website redesign', priority: 'High', status: 'In progress', due: 'Today', owner: 'Olivia Chen', initials: 'OC', color: 'purple', subtasks: '3/5', comments: 4 },
  { id: 2, title: 'Prepare Q4 product roadmap', project: 'Product planning', priority: 'Urgent', status: 'In review', due: 'Today', owner: 'Marcus Lee', initials: 'ML', color: 'orange', subtasks: '6/6', comments: 8 },
  { id: 3, title: 'Update customer help center', project: 'Customer success', priority: 'Medium', status: 'In progress', due: 'Dec 23', owner: 'You', initials: 'JD', color: 'blue', subtasks: '2/4', comments: 2 },
  { id: 4, title: 'Review analytics dashboard', project: 'Product planning', priority: 'Low', status: 'To do', due: 'Dec 27', owner: 'Ava Patel', initials: 'AP', color: 'pink', subtasks: '0/3', comments: 0 },
]

const navItems = [
  { label: 'Overview', icon: 'grid' },
  { label: 'My tasks', icon: 'check' },
  { label: 'Board', icon: 'board' },
  { label: 'Calendar', icon: 'calendar' },
  { label: 'Reports', icon: 'chart' },
]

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
  }

  return <svg className="icon" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>
}

function Avatar({ initials, color = 'purple', small = false }) {
  return <span className={`avatar avatar-${color}${small ? ' avatar-small' : ''}`}>{initials}</span>
}

function Header({ role, setRole, onCreate, search, setSearch }) {
  return (
    <header className="topbar">
      <label className="search-box">
        <Icon name="search" size={17} />
        <input aria-label="Search tasks" placeholder="Search anything..." value={search} onChange={(event) => setSearch(event.target.value)} />
        <kbd>⌘ K</kbd>
      </label>
      <div className="topbar-actions">
        <label className="role-picker">
          <span>Viewing as</span>
          <select aria-label="Switch user role" value={role} onChange={(event) => setRole(event.target.value)}>
            <option>Employee</option>
            <option>Manager</option>
          </select>
        </label>
        <button className="icon-button notification-button" aria-label="Notifications"><Icon name="bell" size={19} /><i /></button>
        <button className="button button-primary top-create" onClick={onCreate}><Icon name="plus" size={17} /> New task</button>
      </div>
    </header>
  )
}

function Sidebar({ page, setPage, role }) {
  return (
    <aside className="sidebar">
      <a className="brand" href="#" aria-label="Stride home"><span className="brand-mark"><span /><span /><span /></span><span>stride</span></a>
      <div className="workspace-switch"><span className="workspace-icon">S</span><span className="workspace-copy"><strong>Studio North</strong><small>Workspace</small></span><span className="workspace-caret">⌄</span></div>
      <div className="nav-section-label">WORKSPACE</div>
      <nav className="main-nav" aria-label="Main navigation">
        {navItems.map((item) => <button key={item.label} aria-label={item.label} title={item.label} className={`nav-item${page === item.label ? ' active' : ''}`} onClick={() => setPage(item.label)}><Icon name={item.icon} size={18} /><span>{item.label}</span>{item.label === 'My tasks' && <span className="nav-count">8</span>}</button>)}
      </nav>
      <div className="nav-section-label projects-label">YOUR PROJECTS <button aria-label="Add project">+</button></div>
      <button className="project-link"><span className="project-dot dot-violet" />Website redesign</button>
      <button className="project-link"><span className="project-dot dot-blue" />Product planning</button>
      <button className="project-link"><span className="project-dot dot-orange" />Customer success</button>
      <div className="sidebar-bottom">
        <div className="upgrade-card"><span className="upgrade-spark">✳</span><strong>Make work flow.</strong><p>Bring your team together and get more done.</p><button>Explore workspace <Icon name="arrow" size={14} /></button></div>
        <button className="profile-button"><Avatar initials={role === 'Manager' ? 'SL' : 'JD'} color="purple" /><span><strong>{role === 'Manager' ? 'Sam Lewis' : 'Jordan Davis'}</strong><small>{role}</small></span><Icon name="more" size={17} /></button>
      </div>
    </aside>
  )
}

function MetricCard({ label, value, change, tone, children }) {
  return <article className="metric-card"><div className="metric-top"><span>{label}</span><span className={`metric-icon ${tone}`}>{children}</span></div><div className="metric-value">{value}</div><div className="metric-foot"><span className="metric-change">{change}</span><span>vs. last week</span></div></article>
}

function ProgressChart() {
  return (
    <div className="chart-wrap">
      <div className="chart-y-labels"><span>100</span><span>75</span><span>50</span><span>25</span><span>0</span></div>
      <div className="chart-area">
        <div className="chart-grid"><i /><i /><i /><i /><i /></div>
        <svg viewBox="0 0 620 180" preserveAspectRatio="none" role="img" aria-label="Tasks completed trend rising from Monday to Friday">
          <defs><linearGradient id="chartFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#7462df" stopOpacity=".19" /><stop offset="100%" stopColor="#7462df" stopOpacity="0" /></linearGradient></defs>
          <path d="M0 139 C38 130 48 143 84 119 S134 126 168 104 S213 117 252 92 S294 105 336 71 S387 87 420 63 S470 76 504 43 S554 59 584 32 S605 38 620 19 L620 180 L0 180Z" fill="url(#chartFill)" />
          <path d="M0 139 C38 130 48 143 84 119 S134 126 168 104 S213 117 252 92 S294 105 336 71 S387 87 420 63 S470 76 504 43 S554 59 584 32 S605 38 620 19" fill="none" stroke="#7665df" strokeWidth="3" vectorEffect="non-scaling-stroke" />
          <circle cx="620" cy="19" r="5" fill="#7665df" vectorEffect="non-scaling-stroke" />
        </svg>
        <div className="chart-x-labels"><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span></div>
      </div>
    </div>
  )
}

function TaskTable({ tasks, onStatusChange, onTaskSelect }) {
  return (
    <div className="task-table-scroll">
      <table className="task-table">
        <thead><tr><th>Task name</th><th>Priority</th><th>Status</th><th>Due date</th><th>Assignee</th><th /></tr></thead>
        <tbody>{tasks.map((task) => <tr key={task.id}>
          <td><button className="task-name-button" onClick={() => onTaskSelect(task)}><span className="task-checkbox" /><span className="task-name-copy"><strong>{task.title}</strong><small><span className="mini-project-dot" />{task.project}<span className="subtask-count">◉ {task.subtasks}</span>{task.comments > 0 && <span className="comment-count"><Icon name="message" size={12} />{task.comments}</span>}</small></span></button></td>
          <td><span className={`priority priority-${task.priority.toLowerCase()}`}><i />{task.priority}</span></td>
          <td><select className={`status-select status-${task.status.toLowerCase().replaceAll(' ', '-')}`} aria-label={`Status for ${task.title}`} value={task.status} onChange={(event) => onStatusChange(task.id, event.target.value)}><option>To do</option><option>In progress</option><option>In review</option><option>Done</option></select></td>
          <td><span className={`due-date${task.due === 'Today' ? ' due-today' : ''}`}><Icon name="clock" size={14} />{task.due}</span></td>
          <td><span className="assignee"><Avatar initials={task.initials} color={task.color} small /><span>{task.owner}</span></span></td>
          <td><button className="icon-button row-more" aria-label={`More options for ${task.title}`}><Icon name="more" size={17} /></button></td>
        </tr>)}</tbody>
      </table>
      {tasks.length === 0 && <div className="empty-state">No tasks match your search.</div>}
    </div>
  )
}

function Overview({ tasks, setTasks, onTaskSelect, search, role }) {
  const filteredTasks = tasks.filter((task) => `${task.title} ${task.project} ${task.owner}`.toLowerCase().includes(search.toLowerCase()))
  return (
    <>
      <section className="welcome-row"><div><div className="eyebrow"><span className="live-dot" />MONDAY, DECEMBER 21, 2026</div><h1>Good morning, {role === 'Manager' ? 'Sam' : 'Jordan'} <span className="wave">✦</span></h1><p>Here’s what’s happening with your projects today.</p></div><button className="button button-light"><Icon name="calendar" size={16} /> This week <span className="select-caret">⌄</span></button></section>
      <section className="metrics-grid" aria-label="Task summary">
        <MetricCard label="Tasks completed" value="24" change="+12.5%" tone="mint"><Icon name="check" size={17} /></MetricCard>
        <MetricCard label="In progress" value="12" change="+2.4%" tone="lavender"><Icon name="clock" size={17} /></MetricCard>
        <MetricCard label="Overdue tasks" value="03" change="−2.1%" tone="rose"><Icon name="bell" size={17} /></MetricCard>
        <MetricCard label="Team productivity" value="86%" change="+8.3%" tone="amber"><Icon name="chart" size={17} /></MetricCard>
      </section>
      <section className="middle-grid">
        <article className="panel progress-panel"><div className="panel-heading"><div><h2>Task progress</h2><p>Keep an eye on your team’s momentum</p></div><button className="text-select">This week <span>⌄</span></button></div><div className="chart-legend"><span><i className="legend-purple" />Tasks completed</span><span><i className="legend-gray" />Tasks created</span></div><ProgressChart /></article>
        <article className="panel priority-panel"><div className="panel-heading"><div><h2>Priority overview</h2><p>Tasks by priority level</p></div><button className="icon-button"><Icon name="more" /></button></div><div className="priority-summary"><div className="donut"><div><strong>24</strong><span>total tasks</span></div></div><div className="priority-legend"><div><span><i className="p-urgent" />Urgent</span><strong>3</strong></div><div><span><i className="p-high" />High</span><strong>8</strong></div><div><span><i className="p-medium" />Medium</span><strong>9</strong></div><div><span><i className="p-low" />Low</span><strong>4</strong></div></div></div><div className="priority-note"><span>↗</span> You’re on top of <strong>75%</strong> of high-priority work</div></article>
      </section>
      <section className="bottom-grid">
        <article className="panel tasks-panel"><div className="panel-heading task-panel-heading"><div><h2>My tasks <span className="heading-count">{filteredTasks.length}</span></h2><p>Your focus, all in one place</p></div><div className="task-actions"><button className="button button-light filter-button"><Icon name="filter" size={16} /> Filter</button><button className="button button-light view-button">View all <Icon name="chevron" size={15} /></button></div></div><TaskTable tasks={filteredTasks} onStatusChange={(id, status) => setTasks((current) => current.map((task) => task.id === id ? { ...task, status } : task))} onTaskSelect={onTaskSelect} /></article>
        <ActivityPanel />
      </section>
    </>
  )
}

function ActivityPanel() {
  return <aside className="panel activity-panel"><div className="panel-heading"><div><h2>Team activity</h2><p>What your team is up to</p></div><button className="icon-button"><Icon name="more" /></button></div><div className="activity-list">
    <div className="activity-item"><Avatar initials="OC" color="purple" small /><div><p><strong>Olivia Chen</strong> completed a task</p><span>Finished “Update brand guidelines”</span><small>12 min ago</small></div></div>
    <div className="activity-item"><Avatar initials="ML" color="orange" small /><div><p><strong>Marcus Lee</strong> added a comment</p><span>On “Prepare Q4 product roadmap”</span><small>38 min ago</small></div></div>
    <div className="activity-item"><Avatar initials="AP" color="pink" small /><div><p><strong>Ava Patel</strong> shared a file</p><span><Icon name="attachment" size={12} /> research-insights.pdf</span><small>1 hour ago</small></div></div>
    <div className="activity-item"><Avatar initials="SL" color="blue" small /><div><p><strong>Sam Lewis</strong> assigned you a task</p><span>“Update customer help center”</span><small>2 hours ago</small></div></div>
  </div><button className="activity-link">View all activity <Icon name="arrow" size={14} /></button></aside>
}

function BoardView({ tasks, onStatusChange, onTaskSelect }) {
  const columns = ['To do', 'In progress', 'In review', 'Done']
  return <section className="board-view">{columns.map((column) => <div className="board-column" key={column}><div className="board-column-title"><span className={`column-dot column-${column.toLowerCase().replaceAll(' ', '-')}`} />{column}<span>{tasks.filter((task) => task.status === column).length}</span><button aria-label={`Add task to ${column}`}><Icon name="plus" size={15} /></button></div>{tasks.filter((task) => task.status === column).map((task) => <button className="board-card" key={task.id} onClick={() => onTaskSelect(task)}><span className={`priority priority-${task.priority.toLowerCase()}`}><i />{task.priority}</span><strong>{task.title}</strong><small>{task.project}</small><div className="board-card-foot"><span><Icon name="clock" size={13} />{task.due}</span><span><Avatar initials={task.initials} color={task.color} small /></span></div><select aria-label={`Move ${task.title} to a different status`} value={task.status} onClick={(event) => event.stopPropagation()} onChange={(event) => onStatusChange(task.id, event.target.value)}><option>To do</option><option>In progress</option><option>In review</option><option>Done</option></select></button>)}</div>)}</section>
}

function CalendarView() {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  const dates = Array.from({ length: 35 }, (_, index) => index - 5)
  return <section className="panel calendar-panel"><div className="calendar-toolbar"><div><h2>December 2026</h2><p>Your team’s deadlines and milestones</p></div><div><button className="button button-light">Today</button><button className="icon-button calendar-arrow" aria-label="Previous month">‹</button><button className="icon-button calendar-arrow" aria-label="Next month">›</button></div></div><div className="calendar-grid">{days.map((day) => <div className="calendar-day-name" key={day}>{day}</div>)}{dates.map((date, index) => { const day = date > 0 ? date : 30 + date; const current = date > 0 && date <= 31; return <div key={index} className={`calendar-cell${current ? '' : ' outside-month'}`}><span className={day === 21 && current ? 'calendar-today' : ''}>{day}</span>{current && day === 21 && <small className="calendar-task task-purple">Onboarding review</small>}{current && day === 23 && <small className="calendar-task task-blue">Help center update</small>}{current && day === 27 && <small className="calendar-task task-orange">Roadmap review</small>}</div> })}</div></section>
}

function ReportsView() {
  return <><section className="metrics-grid report-metrics"><MetricCard label="Tasks completed" value="128" change="+18.2%" tone="mint"><Icon name="check" size={17} /></MetricCard><MetricCard label="On-time delivery" value="94%" change="+4.6%" tone="lavender"><Icon name="clock" size={17} /></MetricCard><MetricCard label="Team workload" value="76%" change="Healthy" tone="amber"><Icon name="chart" size={17} /></MetricCard><MetricCard label="Active projects" value="08" change="Across 3 teams" tone="rose"><Icon name="board" size={17} /></MetricCard></section><section className="middle-grid report-content"><article className="panel progress-panel"><div className="panel-heading"><div><h2>Team performance</h2><p>Completed tasks over the past week</p></div><button className="text-select">This week <span>⌄</span></button></div><div className="chart-legend"><span><i className="legend-purple" />Completed</span><span><i className="legend-gray" />Created</span></div><ProgressChart /></article><article className="panel report-team"><div className="panel-heading"><div><h2>Workload by teammate</h2><p>Tasks currently assigned</p></div></div>{[['Olivia Chen', 'OC', 'purple', 82, '12 tasks'], ['Marcus Lee', 'ML', 'orange', 64, '9 tasks'], ['Ava Patel', 'AP', 'pink', 48, '7 tasks'], ['Jordan Davis', 'JD', 'blue', 72, '10 tasks']].map(([name, initials, color, width, count]) => <div className="workload-row" key={name}><div><Avatar initials={initials} color={color} small /><span>{name}</span><small>{count}</small></div><div className="workload-track"><i style={{ width: `${width}%` }} /></div></div>)}</article></section></>
}

function TasksView({ tasks, setTasks, onTaskSelect, search }) {
  const filteredTasks = tasks.filter((task) => `${task.title} ${task.project} ${task.owner}`.toLowerCase().includes(search.toLowerCase()))
  return <section className="panel tasks-page-panel"><div className="panel-heading task-panel-heading"><div><h2>All tasks <span className="heading-count">{filteredTasks.length}</span></h2><p>Manage your tasks, priorities, and deadlines</p></div><button className="button button-light filter-button"><Icon name="filter" size={16} /> Filter</button></div><TaskTable tasks={filteredTasks} onStatusChange={(id, status) => setTasks((current) => current.map((task) => task.id === id ? { ...task, status } : task))} onTaskSelect={onTaskSelect} /></section>
}

function TaskModal({ onClose, onSave }) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [priority, setPriority] = useState('Medium')
  const [due, setDue] = useState('')
  const [subtasks, setSubtasks] = useState('')
  const [assignee, setAssignee] = useState('You')
  const [project, setProject] = useState('Website redesign')

  function submit(event) {
    event.preventDefault()
    if (!title.trim()) return
    const subtaskItems = subtasks.split('\n').map((item) => item.trim()).filter(Boolean).map((text) => ({ text, done: false }))
    const ownerProfiles = {
      You: { initials: 'JD', color: 'blue' },
      'Olivia Chen': { initials: 'OC', color: 'purple' },
      'Marcus Lee': { initials: 'ML', color: 'orange' },
      'Ava Patel': { initials: 'AP', color: 'pink' },
    }
    const formattedDue = due
      ? new Date(`${due}T00:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
      : 'Dec 30'
    onSave({
      title: title.trim(),
      description: description.trim(),
      priority,
      due: formattedDue,
      subtaskItems,
      subtasks: `0/${subtaskItems.length}`,
      owner: assignee,
      ...ownerProfiles[assignee],
      project,
    })
  }

  return <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}><section className="task-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title"><div className="modal-heading"><div><span className="modal-kicker">NEW TASK</span><h2 id="modal-title">Create a task</h2></div><button className="icon-button" onClick={onClose} aria-label="Close"><Icon name="close" /></button></div><form onSubmit={submit}><label className="form-field">Task title<input autoFocus placeholder="What needs to get done?" value={title} onChange={(event) => setTitle(event.target.value)} required /></label><label className="form-field">Description<textarea placeholder="Add a few details about this task..." rows="3" value={description} onChange={(event) => setDescription(event.target.value)} /></label><div className="form-two-col"><label className="form-field">Priority<select value={priority} onChange={(event) => setPriority(event.target.value)}><option>Low</option><option>Medium</option><option>High</option><option>Urgent</option></select></label><label className="form-field">Due date<input type="date" value={due} onChange={(event) => setDue(event.target.value)} /></label></div><div className="form-two-col"><label className="form-field">Assignee<select value={assignee} onChange={(event) => setAssignee(event.target.value)}><option>You</option><option>Olivia Chen</option><option>Marcus Lee</option><option>Ava Patel</option></select></label><label className="form-field">Project<select value={project} onChange={(event) => setProject(event.target.value)}><option>Website redesign</option><option>Product planning</option><option>Customer success</option></select></label></div><label className="form-field">Subtasks <span className="field-hint">One per line</span><textarea placeholder={'e.g. Draft wireframes\\nReview with the team'} rows="2" value={subtasks} onChange={(event) => setSubtasks(event.target.value)} /></label><div className="modal-footer"><span><Icon name="attachment" size={16} /> Attach files <input type="file" aria-label="Attach files" /></span><button type="button" className="button button-light" onClick={onClose}>Cancel</button><button type="submit" className="button button-primary"><Icon name="plus" size={16} /> Create task</button></div></form></section></div>
}

function TaskDetails({ task, onClose, onStatusChange }) {
  const [taskSubtasks, setTaskSubtasks] = useState(() => {
    if (task.subtaskItems) return task.subtaskItems
    const [completed, total] = task.subtasks.split('/').map(Number)
    const labels = ['Review initial requirements', 'Share progress with team', 'Collect feedback', 'Prepare final update', 'Close the task', 'Confirm delivery']
    return Array.from({ length: total }, (_, index) => ({
      text: labels[index] || `Subtask ${index + 1}`,
      done: index < completed,
    }))
  })
  const [showSubtaskInput, setShowSubtaskInput] = useState(false)
  const [newSubtask, setNewSubtask] = useState('')
  const [commentText, setCommentText] = useState('')
  const [comments, setComments] = useState([])
  const completedSubtasks = taskSubtasks.filter((item) => item.done).length

  function addSubtask(event) {
    event.preventDefault()
    if (!newSubtask.trim()) return
    setTaskSubtasks((current) => [...current, { text: newSubtask.trim(), done: false }])
    setNewSubtask('')
    setShowSubtaskInput(false)
  }

  function addComment(event) {
    event.preventDefault()
    if (!commentText.trim()) return
    setComments((current) => [...current, commentText.trim()])
    setCommentText('')
  }

  return (
    <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <section className="task-modal details-modal" role="dialog" aria-modal="true" aria-labelledby="details-title">
        <div className="modal-heading">
          <div><span className="modal-kicker">{task.project}</span><h2 id="details-title">{task.title}</h2></div>
          <button className="icon-button" onClick={onClose} aria-label="Close"><Icon name="close" /></button>
        </div>
        <div className="detail-meta">
          <span className={`priority priority-${task.priority.toLowerCase()}`}><i />{task.priority}</span>
          <select className={`status-select status-${task.status.toLowerCase().replaceAll(' ', '-')}`} value={task.status} aria-label="Task status" onChange={(event) => onStatusChange(task.id, event.target.value)}><option>To do</option><option>In progress</option><option>In review</option><option>Done</option></select>
          <span className="due-date"><Icon name="clock" size={14} />{task.due}</span>
        </div>
        <div className="detail-section"><h3>Description</h3><p>{task.description || 'Plan, collaborate, and keep the team moving forward on this project. Add task details, share files, and keep everyone up to date.'}</p></div>
        <div className="detail-info-grid">
          <div><span>ASSIGNEE</span><p><Avatar initials={task.initials} color={task.color} small />{task.owner}</p></div>
          <div><span>SUBTASKS</span><p><Icon name="check" size={16} />{completedSubtasks}/{taskSubtasks.length} completed</p></div>
        </div>
        <div className="detail-section">
          <h3>Subtasks <button onClick={() => setShowSubtaskInput((current) => !current)}>+ Add subtask</button></h3>
          {taskSubtasks.map((item, index) => <label className="subtask-row" key={`${item.text}-${index}`}><input type="checkbox" checked={item.done} onChange={(event) => setTaskSubtasks((current) => current.map((subtask, subtaskIndex) => subtaskIndex === index ? { ...subtask, done: event.target.checked } : subtask))} />{item.text}</label>)}
          {showSubtaskInput && <form className="subtask-compose" onSubmit={addSubtask}><input autoFocus aria-label="New subtask" placeholder="Add a subtask..." value={newSubtask} onChange={(event) => setNewSubtask(event.target.value)} /><button type="submit">Add</button></form>}
        </div>
        <div className="detail-section">
          <h3>Attachments <button>+ Add file</button></h3>
          <div className="attachment-card"><span><Icon name="attachment" size={16} /></span><div><strong>project-brief.pdf</strong><small>2.4 MB · Added yesterday</small></div><button className="icon-button" aria-label="Download attachment"><Icon name="download" size={16} /></button></div>
        </div>
        <div className="detail-section comments-section">
          <h3>Comments <span>{task.comments + comments.length}</span></h3>
          {task.comments > 0 && <div className="comment-item"><Avatar initials="OC" color="purple" small /><p><strong>Olivia Chen</strong><span>Looks good! I’ve added the latest feedback to the brief.</span><small>34 min ago</small></p></div>}
          {comments.map((comment, index) => <div className="comment-item" key={`${comment}-${index}`}><Avatar initials={task.initials} color={task.color} small /><p><strong>{task.owner}</strong><span>{comment}</span><small>Just now</small></p></div>)}
          <form className="comment-compose" onSubmit={addComment}><Avatar initials="JD" color="blue" small /><input aria-label="Write a comment" placeholder="Write a comment..." value={commentText} onChange={(event) => setCommentText(event.target.value)} /><button type="submit" aria-label="Send comment">↑</button></form>
        </div>
      </section>
    </div>
  )
}

function App() {
  const [page, setPage] = useState('Overview')
  const [role, setRole] = useState('Employee')
  const [tasks, setTasks] = useState(initialTasks)
  const [search, setSearch] = useState('')
  const [showCreate, setShowCreate] = useState(false)
  const [selectedTask, setSelectedTask] = useState(null)
  const visibleTitle = page === 'Overview' ? '' : page

  function addTask(task) {
    const newTask = { ...task, id: Date.now(), status: 'To do', comments: 0 }
    setTasks((current) => [newTask, ...current])
    setShowCreate(false)
  }

  function updateTaskStatus(id, status) {
    setTasks((current) => current.map((task) => task.id === id ? { ...task, status } : task))
    setSelectedTask((current) => current?.id === id ? { ...current, status } : current)
  }

  return <div className="app-shell"><Sidebar page={page} setPage={setPage} role={role} /><main className="main-area"><Header role={role} setRole={setRole} onCreate={() => setShowCreate(true)} search={search} setSearch={setSearch} /><div className="page-content">{visibleTitle && <section className="page-title-row"><div><div className="eyebrow"><span className="live-dot" />STUDIO NORTH WORKSPACE</div><h1>{page}</h1><p>{page === 'Reports' ? 'A clear picture of how your team is doing.' : page === 'Calendar' ? 'Stay on top of upcoming deadlines and milestones.' : `Here’s what’s happening across your ${page.toLowerCase()}.`}</p></div><button className="button button-primary" onClick={() => setShowCreate(true)}><Icon name="plus" size={17} /> New task</button></section>}
    {page === 'Overview' && <Overview tasks={tasks} setTasks={setTasks} onTaskSelect={setSelectedTask} search={search} role={role} />}
    {page === 'My tasks' && <TasksView tasks={tasks} setTasks={setTasks} onTaskSelect={setSelectedTask} search={search} />}
    {page === 'Board' && <BoardView tasks={tasks} onStatusChange={updateTaskStatus} onTaskSelect={setSelectedTask} />}
    {page === 'Calendar' && <CalendarView />}
    {page === 'Reports' && <ReportsView />}
    <footer className="page-footer"><span>© 2026 Stride workspace</span><span>Made for better work <span className="footer-heart">✳</span></span></footer>
    </div></main>{showCreate && <TaskModal onClose={() => setShowCreate(false)} onSave={addTask} />}{selectedTask && <TaskDetails task={tasks.find((task) => task.id === selectedTask.id) || selectedTask} onClose={() => setSelectedTask(null)} onStatusChange={updateTaskStatus} />}</div>
}

export default App
