
import { useState, useEffect } from "react";
import "./App.css";

const starterProjects = [
  { id: 1, name: "Website Redesign", category: "Design", progress: 78, color: "purple", status: "In Progress" },
  { id: 2, name: "Mobile Application", category: "Development", progress: 45, color: "blue", status: "In Progress" },
  { id: 3, name: "Marketing Campaign", category: "Marketing", progress: 92, color: "cyan", status: "Review" },
];

const starterTasks = [
  { id: 1, title: "Complete dashboard UI", project: "Website Redesign", done: true },
  { id: 2, title: "Review development progress", project: "Mobile Application", done: false },
  { id: 3, title: "Prepare campaign report", project: "Marketing Campaign", done: false },
  { id: 4, title: "Update project documentation", project: "Website Redesign", done: false },
];

const starterMembers = [
  { id: 1, name: "Alex Morgan", role: "Project Manager", initials: "AM", color: "purple", status: "Online" },
  { id: 2, name: "Sarah Chen", role: "UI/UX Designer", initials: "SC", color: "blue", status: "Online" },
  { id: 3, name: "James Wilson", role: "Frontend Developer", initials: "JW", color: "orange", status: "Away" },
  { id: 4, name: "Olivia Smith", role: "Backend Developer", initials: "OS", color: "green", status: "Online" },
];

function readStorage(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
}

function useSavedState(key, initialValue) {
  const [value, setValue] = useState(() =>
    readStorage(key, initialValue)
  );

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);

  return [value, setValue];
}

function App() {
  const [active, setActive] = useState("Dashboard");
  const [projects, setProjects] = useSavedState("syntra-projects", starterProjects);
  const [tasks, setTasks] = useSavedState("syntra-tasks", starterTasks);
  const [members, setMembers] = useSavedState("syntra-members", starterMembers);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [projectForm, setProjectForm] = useState({
    name: "",
    category: "Design",
    progress: 0,
    color: "purple",
  });

  const navigation = [
    { name: "Dashboard", icon: "◫" },
    { name: "Projects", icon: "▦" },
    { name: "Tasks", icon: "✓" },
    { name: "Team", icon: "♧" },
    { name: "Calendar", icon: "▣" },
    { name: "Analytics", icon: "▥" },
    { name: "Settings", icon: "⚙" },
  ];

  function saveProjects(updated) {
    setProjects(updated);
  }

  function saveTasks(updated) {
    setTasks(updated);
  }

  function openNewProject() {
    setEditingId(null);
    setProjectForm({
      name: "",
      category: "Design",
      progress: 0,
      color: "purple",
    });
    setShowForm(true);
  }

  function openEditProject(project) {
    setEditingId(project.id);
    setProjectForm({
      name: project.name,
      category: project.category,
      progress: project.progress,
      color: project.color,
    });
    setShowForm(true);
  }

  function submitProject(e) {
    e.preventDefault();
    if (!projectForm.name.trim()) return;

    const progress = Number(projectForm.progress);

    const updatedProject = {
      id: editingId ?? Date.now(),
      name: projectForm.name.trim(),
      category: projectForm.category,
      progress,
      color: projectForm.color,
      status: progress === 100 ? "Completed" : "In Progress",
    };

    if (editingId !== null) {
      saveProjects(
        projects.map((project) =>
          project.id === editingId ? updatedProject : project
        )
      );
    } else {
      saveProjects([...projects, updatedProject]);
    }

    setShowForm(false);
    setEditingId(null);
  }

  function deleteProject(id) {
    const project = projects.find((item) => item.id === id);
    if (!project) return;

    if (window.confirm(`Delete "${project.name}"?`)) {
      saveProjects(projects.filter((item) => item.id !== id));
    }
  }

  function toggleTask(id) {
    saveTasks(
      tasks.map((task) =>
        task.id === id ? { ...task, done: !task.done } : task
      )
    );
  }

  function addTask() {
    const title = window.prompt("Enter your new task:");
    if (!title?.trim()) return;

    saveTasks([
      ...tasks,
      {
        id: Date.now(),
        title: title.trim(),
        project: "Personal",
        done: false,
      },
    ]);
  }

  function addMember(e) {
    e.preventDefault();

    const form = e.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("memberName") || "").trim();
    const role = String(data.get("memberRole") || "").trim();

    if (!name || !role) return;

    const initials = name
      .split(/\s+/)
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

    setMembers([
      ...members,
      {
        id: Date.now(),
        name,
        role,
        initials,
        color: "purple",
        status: "Online",
      },
    ]);

    setShowForm(false);
  }

  function deleteMember(id) {
    setMembers(members.filter((member) => member.id !== id));
  }

  const completed = tasks.filter((task) => task.done).length;
  const pending = tasks.length - completed;
  const completionRate = tasks.length
    ? Math.round((completed / tasks.length) * 100)
    : 0;

  const filteredProjects = projects.filter((project) =>
    `${project.name} ${project.category}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">S</div>
          <div>
            <h2>SYNTRA<span>.</span></h2>
            <small>WORKSPACE</small>
          </div>
        </div>

        <div className="workspace-label">WORKSPACE</div>

        <nav className="navigation">
          {navigation.map((item) => (
            <button
              key={item.name}
              className={`nav-item ${active === item.name ? "active" : ""}`}
              onClick={() => {
                setActive(item.name);
                setSearch("");
                setShowForm(false);
              }}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.name}
              {item.name === "Tasks" && (
                <span className="nav-count">{pending}</span>
              )}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="upgrade-card">
            <div className="upgrade-icon">✦</div>
            <h3>Work smarter.</h3>
            <p>Everything you need, in one place.</p>
            <button onClick={() => setActive("Analytics")}>
              Explore insights ↗
            </button>
          </div>

          <div className="profile">
            <div className="avatar">ZF</div>
            <div className="profile-info">
              <strong>Workspace Owner</strong>
              <small>Personal account</small>
            </div>
            <span>•••</span>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumb">
            <span>Workspace</span>
            <b>/</b>
            <strong>{active}</strong>
          </div>

          <div className="top-actions">
            <div className="search-box">
              <span>⌕</span>
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search projects..."
              />
              <kbd>⌘ K</kbd>
            </div>

            <button
              className="notification"
              onClick={() => setActive("Tasks")}
            >
              ♧<i />
            </button>

            <div className="top-avatar">ZF</div>
          </div>
        </header>

        {active === "Dashboard" && (
          <div className="page-content">
            <section className="welcome-row">
              <div>
                <div className="eyebrow">
                  <span /> YOUR WORKSPACE
                </div>
                <h1>
                  Good things happen
                  <br />
                  when work <span>flows.</span>
                </h1>
                <p>Here's what's happening across your workspace today.</p>
              </div>

              <button
                className="primary-button"
                onClick={() => {
                  setActive("Projects");
                  openNewProject();
                }}
              >
                ＋ New project
              </button>
            </section>

            <section className="stats-grid">
              <StatCard label="Total projects" value={projects.length} change="Your workspace" icon="▦" color="purple" />
              <StatCard label="Active tasks" value={pending} change="Across all projects" icon="◈" color="blue" />
              <StatCard label="Completed tasks" value={completed} change="Great progress!" icon="✓" color="green" />
              <StatCard label="Completion rate" value={`${completionRate}%`} change="Task completion" icon="↗" color="orange" />
            </section>

            <section className="dashboard-grid">
              <div className="panel projects-panel">
                <div className="panel-heading">
                  <div>
                    <h2>Active projects</h2>
                    <p>Track your latest work</p>
                  </div>
                  <button className="text-button" onClick={() => setActive("Projects")}>View all ↗</button>
                </div>

                <div className="project-list">
                  {projects.slice(0, 4).map((project) => (
                    <ProjectRow key={project.id} project={project} />
                  ))}
                  {projects.length === 0 && (
                    <p className="empty-state">No projects yet. Create your first project!</p>
                  )}
                </div>
              </div>

              <div className="panel activity-panel">
                <div className="panel-heading">
                  <div>
                    <h2>Weekly activity</h2>
                    <p>Your productivity overview</p>
                  </div>
                  <span className="live-label">● LIVE</span>
                </div>

                <div className="chart-total">
                  <strong>{completionRate}%</strong>
                  <span>Task completion</span>
                </div>

                <div className="chart">
                  {[38, 55, 44, 75, 60, 88, 68, 96, 72, 84, 64, 92].map((height, index) => (
                    <div className="chart-column" key={index}>
                      <div
                        style={{ height: `${height}%` }}
                        className={index === 7 ? "highlight-bar" : ""}
                      />
                    </div>
                  ))}
                </div>

                <div className="chart-days">
                  {["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"].map((day) => (
                    <span key={day}>{day}</span>
                  ))}
                </div>
              </div>
            </section>

            <section className="panel tasks-panel">
              <div className="panel-heading">
                <div>
                  <h2>My tasks</h2>
                  <p>Stay focused on what matters</p>
                </div>
                <button className="text-button" onClick={() => setActive("Tasks")}>All tasks ↗</button>
              </div>
              <TaskList tasks={tasks.slice(0, 4)} onToggle={toggleTask} />
            </section>
          </div>
        )}

        {active === "Projects" && (
          <div className="page-content">
            <PageHeading
              title="Your projects"
              subtitle="Create, edit and manage your work."
              action="＋ New project"
              onAction={openNewProject}
            />

            {showForm && (
              <form className="new-project-form project-editor" onSubmit={submitProject}>
                <div className="editor-heading">
                  <div>
                    <h3>{editingId !== null ? "Edit project" : "Create a project"}</h3>
                    <p>Set up your project details.</p>
                  </div>
                  <button type="button" className="close-editor" onClick={() => setShowForm(false)}>✕</button>
                </div>

                <label>Project name</label>
                <input
                  required
                  autoFocus
                  value={projectForm.name}
                  onChange={(e) => setProjectForm({ ...projectForm, name: e.target.value })}
                  placeholder="e.g. Website Redesign"
                />

                <label>Category</label>
                <select
                  value={projectForm.category}
                  onChange={(e) => setProjectForm({ ...projectForm, category: e.target.value })}
                >
                  <option>Design</option>
                  <option>Development</option>
                  <option>Marketing</option>
                  <option>Research</option>
                  <option>Business</option>
                  <option>General</option>
                </select>

                <label>Progress: {projectForm.progress}%</label>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={projectForm.progress}
                  onChange={(e) => setProjectForm({ ...projectForm, progress: e.target.value })}
                />

                <label>Project color</label>
                <div className="color-choices">
                  {["purple", "blue", "cyan"].map((color) => (
                    <button
                      type="button"
                      key={color}
                      className={`color-choice ${color} ${projectForm.color === color ? "selected" : ""}`}
                      onClick={() => setProjectForm({ ...projectForm, color })}
                    >
                      {projectForm.color === color ? "✓" : ""}
                    </button>
                  ))}
                </div>

                <div className="editor-actions">
                  <button type="button" className="cancel-button" onClick={() => setShowForm(false)}>Cancel</button>
                  <button className="primary-button">
                    {editingId !== null ? "Save changes" : "Create project"}
                  </button>
                </div>
              </form>
            )}

            <div className="projects-toolbar">
              <div>
                <strong>{filteredProjects.length} projects</strong>
                <span> in your workspace</span>
              </div>
              <button className="text-button" onClick={() => setSearch("")}>Clear search</button>
            </div>

            <div className="project-cards">
              {filteredProjects.map((project) => (
                <div className="project-card" key={project.id}>
                  <div className={`project-symbol ${project.color}`}>✳</div>
                  <span className={`status-pill ${project.progress === 100 ? "completed-pill" : ""}`}>
                    {project.progress === 100 ? "Completed" : project.status}
                  </span>
                  <h3>{project.name}</h3>
                  <p>{project.category} · Workspace project</p>

                  <div className="progress-label">
                    <span>Progress</span>
                    <strong>{project.progress}%</strong>
                  </div>
                  <div className="progress-track">
                    <div className={`progress-fill ${project.color}`} style={{ width: `${project.progress}%` }} />
                  </div>

                  <div className="project-actions">
                    <button onClick={() => openEditProject(project)}>✎ Edit</button>
                    <button className="delete-button" onClick={() => deleteProject(project.id)}>⌫ Delete</button>
                  </div>
                </div>
              ))}

              <button className="add-project-card" onClick={openNewProject}>
                <span>＋</span>
                <strong>Create a new project</strong>
                <small>Start something great.</small>
              </button>
            </div>

            {filteredProjects.length === 0 && (
              <div className="empty-state">No matching projects. Try another search.</div>
            )}
          </div>
        )}

        {active === "Tasks" && (
          <div className="page-content">
            <PageHeading title="Task manager" subtitle="A clear mind starts with a clear list." />

            <div className="panel full-panel">
              <div className="panel-heading">
                <div>
                  <h2>All tasks</h2>
                  <p>{completed} completed out of {tasks.length}</p>
                </div>
                <span className="live-label">● UPDATED</span>
              </div>

              <TaskList tasks={tasks} onToggle={toggleTask} />
              <button className="add-task-button" onClick={addTask}>＋ Add a task</button>
            </div>
          </div>
        )}

        {active === "Team" && (
          <TeamPage members={members} setMembers={setMembers} />
        )}

        {active === "Calendar" && (
          <CalendarPage tasks={tasks} projects={projects} />
        )}

        {active === "Analytics" && (
          <AnalyticsPage
            projects={projects}
            tasks={tasks}
            completed={completed}
            pending={pending}
            completionRate={completionRate}
          />
        )}

        {active === "Settings" && (
          <SettingsPage />
        )}
      </main>
    </div>
  );
}

function TeamPage({ members, setMembers }) {
  const [showForm, setShowForm] = useState(false);

  function addMember(e) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const name = String(data.get("memberName") || "").trim();
    const role = String(data.get("memberRole") || "").trim();

    if (!name || !role) return;

    const initials = name.split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase();

    setMembers((current) => [
      ...current,
      {
        id: Date.now(),
        name,
        role,
        initials,
        color: "purple",
        status: "Online",
      },
    ]);

    setShowForm(false);
  }

  return (
    <div className="page-content">
      <PageHeading
        title="Team Members"
        subtitle="Manage your team and collaborate together."
      />

      <div className="team-overview">
        <div className="team-stat">
          <span>Total Members</span>
          <strong>{members.length}</strong>
        </div>
        <div className="team-stat">
          <span>Online Now</span>
          <strong>{members.filter((member) => member.status === "Online").length}</strong>
        </div>
        <div className="team-stat">
          <span>Departments</span>
          <strong>04</strong>
        </div>
      </div>

      <div className="team-toolbar">
        <div>
          <h2>Our Team</h2>
          <p>People making great things happen.</p>
        </div>
        <button className="primary-button" onClick={() => setShowForm(!showForm)}>
          + Add Member
        </button>
      </div>

      {showForm && (
        <form className="member-form" onSubmit={addMember}>
          <input name="memberName" placeholder="Member full name" required />
          <input name="memberRole" placeholder="Job role" required />
          <button className="primary-button" type="submit">Save Member</button>
        </form>
      )}

      <div className="team-grid">
        {members.map((member) => (
          <div className="team-card" key={member.id}>
            <div className={`member-avatar ${member.color}`}>{member.initials}</div>
            <h3>{member.name}</h3>
            <p>{member.role}</p>
            <span className={`member-status ${member.status.toLowerCase()}`}>
              <i />{member.status}
            </span>
            <button
              className="remove-member"
              onClick={() => setMembers((current) => current.filter((item) => item.id !== member.id))}
            >
              Remove Member
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function CalendarPage({ tasks, projects }) {
  const today = new Date();
  const [month, setMonth] = useState(today.getMonth());
  const [year, setYear] = useState(today.getFullYear());

  const monthName = new Date(year, month).toLocaleString("en", { month: "long" });
  const firstDay = new Date(year, month, 1).getDay();
  const days = new Date(year, month + 1, 0).getDate();

  return (
    <div className="page-content">
      <PageHeading title="Calendar" subtitle="Your workspace schedule at a glance." />

      <div className="panel calendar-panel">
        <div className="calendar-toolbar">
          <button className="secondary-button" onClick={() => {
            const date = new Date(year, month - 1, 1);
            setMonth(date.getMonth());
            setYear(date.getFullYear());
          }}>←</button>
          <h2>{monthName} {year}</h2>
          <button className="secondary-button" onClick={() => {
            const date = new Date(year, month + 1, 1);
            setMonth(date.getMonth());
            setYear(date.getFullYear());
          }}>→</button>
        </div>

        <div className="calendar-grid">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
            <strong key={day}>{day}</strong>
          ))}
          {Array.from({ length: firstDay }, (_, index) => (
            <span className="calendar-empty" key={`empty-${index}`} />
          ))}
          {Array.from({ length: days }, (_, index) => {
            const day = index + 1;
            const isToday = day === today.getDate() && month === today.getMonth() && year === today.getFullYear();
            return (
              <span className={`calendar-day ${isToday ? "today" : ""}`} key={day}>
                {day}
              </span>
            );
          })}
        </div>
      </div>

      <div className="panel calendar-summary">
        <h2>Workspace overview</h2>
        <p>{projects.length} projects · {tasks.length} tasks · {tasks.filter((task) => !task.done).length} pending tasks</p>
      </div>
    </div>
  );
}

function AnalyticsPage({ projects, tasks, completed, pending, completionRate }) {
  const bars = [
    { label: "Projects", value: projects.length },
    { label: "Tasks", value: tasks.length },
    { label: "Completed", value: completed },
    { label: "Pending", value: pending },
  ];
  const max = Math.max(...bars.map((item) => item.value), 1);

  return (
    <div className="page-content">
      <PageHeading title="Workspace insights" subtitle="Turn progress into perspective." />

      <div className="stats-grid">
        <StatCard label="Total projects" value={projects.length} change="All projects" icon="▦" color="purple" />
        <StatCard label="Total tasks" value={tasks.length} change="Your task list" icon="◈" color="blue" />
        <StatCard label="Completed" value={completed} change="Finished tasks" icon="✓" color="green" />
        <StatCard label="Completion rate" value={`${completionRate}%`} change="Overall progress" icon="↗" color="orange" />
      </div>

      <div className="panel analytics-panel">
        <div className="panel-heading">
          <div>
            <h2>Productivity overview</h2>
            <p>Current workspace activity</p>
          </div>
        </div>

        <div className="analytics-bars">
          {bars.map((item) => (
            <div className="analytics-row" key={item.label}>
              <span>{item.label}</span>
              <div className="analytics-track">
                <div className="analytics-fill" style={{ width: `${(item.value / max) * 100}%` }} />
              </div>
              <strong>{item.value}</strong>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function SettingsPage() {
  const [workspaceName, setWorkspaceName] = useState(() =>
    readStorage("syntra-workspace-name", "SYNTRA Workspace")
  );
  const [compact, setCompact] = useState(() =>
    readStorage("syntra-compact-mode", false)
  );

  useEffect(() => {
    localStorage.setItem("syntra-workspace-name", JSON.stringify(workspaceName));
  }, [workspaceName]);

  useEffect(() => {
    localStorage.setItem("syntra-compact-mode", JSON.stringify(compact));
  }, [compact]);

  return (
    <div className="page-content">
      <PageHeading title="Settings" subtitle="Make SYNTRA work your way." />

      <div className="panel settings-panel">
        <h2>Workspace preferences</h2>
        <label>Workspace name</label>
        <input
          value={workspaceName}
          onChange={(e) => setWorkspaceName(e.target.value)}
          placeholder="Workspace name"
        />

        <label className="setting-toggle">
          <span>
            <strong>Compact mode</strong>
            <small>Save space in your workspace.</small>
          </span>
          <input
            type="checkbox"
            checked={compact}
            onChange={(e) => setCompact(e.target.checked)}
          />
        </label>

        <p className="settings-note">Your preferences are saved in this browser.</p>
      </div>
    </div>
  );
}

function StatCard({ label, value, change, icon, color }) {
  return (
    <div className="stat-card">
      <div className={`stat-icon ${color}`}>{icon}</div>
      <p>{label}</p>
      <div className="stat-value">{value}</div>
      <small>{change}</small>
    </div>
  );
}

function ProjectRow({ project }) {
  return (
    <div className="project-row">
      <div className={`project-symbol ${project.color}`}>✳</div>
      <div className="project-row-info">
        <strong>{project.name}</strong>
        <small>{project.category}</small>
      </div>
      <div className="mini-progress">
        <div className={`progress-fill ${project.color}`} style={{ width: `${project.progress}%` }} />
      </div>
      <strong className="progress-number">{project.progress}%</strong>
    </div>
  );
}

function TaskList({ tasks, onToggle }) {
  return (
    <div className="task-list">
      {tasks.map((task) => (
        <div className={`task-row ${task.done ? "task-done" : ""}`} key={task.id}>
          <button
            className={`task-check ${task.done ? "checked" : ""}`}
            onClick={() => onToggle(task.id)}
          >
            {task.done ? "✓" : ""}
          </button>
          <span className="task-title">{task.title}</span>
          <small>{task.project}</small>
          <span className={`task-status ${task.done ? "finished" : ""}`}>
            {task.done ? "Completed" : "In progress"}
          </span>
        </div>
      ))}
    </div>
  );
}

function PageHeading({ title, subtitle, action, onAction }) {
  return (
    <section className="page-heading">
      <div>
        <div className="eyebrow">
          <span /> SYNTRA WORKSPACE
        </div>
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
      {action && (
        <button className="primary-button" onClick={onAction}>
          {action}
        </button>
      )}
    </section>
  );
}

export default App;

