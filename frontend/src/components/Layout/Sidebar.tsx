import { NavLink } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'

function UserBlock() {
  const { user, logout } = useAuth()
  const initials = user?.full_name
    ? user.full_name.split(/\s+/).map((n) => n[0]).join('').slice(0, 2).toUpperCase()
    : '—'
  const roleLabel = user?.role === 'admin' ? 'Администратор' : user?.role === 'lawyer' ? 'Юрист-исполнитель' : user?.role === 'accountant' ? 'Бухгалтер' : user?.role === 'manager' ? 'Менеджер' : user?.role ?? ''

  return (
    <>
      <div className="w-[30px] h-[30px] rounded-full bg-primary-tint flex items-center justify-center text-[11px] font-medium text-primary flex-shrink-0">
        {initials}
      </div>
      <div className="min-w-0 flex-1">
        <div className="text-xs font-medium truncate">{user?.full_name ?? '…'}</div>
        <div className="text-[10px] text-[#aaa]">{roleLabel}</div>
      </div>
      <button
        type="button"
        onClick={logout}
        className="text-[10px] text-[#aaa] hover:text-[#666] px-1"
        title="Выйти"
      >
        Выход
      </button>
    </>
  )
}

const navSections = [
  {
    label: 'Основное',
    items: [
      { to: '/', label: 'Дашборд', icon: '▦' },
      { to: '/kanban', label: 'Канбан-доска', badge: 3, icon: '▤' },
      { to: '/registry', label: 'Реестр долгов', icon: '≡' },
      { to: '/deadlines', label: 'Дедлайны', badge: 2, icon: '◷' },
    ],
  },
  {
    label: 'Финансы',
    items: [{ to: '/upload', label: 'Загрузка из 1С', icon: '↑' }],
  },
  {
    label: 'Система',
    items: [{ to: '/settings', label: 'Настройки', icon: '⚙' }],
  },
]

export function Sidebar() {
  return (
    <aside className="w-[220px] min-w-[220px] bg-white border-r border-sidebar-border flex flex-col">
      <div className="p-5 pb-4 border-b border-sidebar-border">
        <div className="flex items-center gap-2 text-[15px] font-medium">
          <div className="w-7 h-7 rounded-md bg-primary flex items-center justify-center text-white text-xs font-medium">
            SD
          </div>
          SmartDebt
        </div>
        <div className="text-[11px] text-[#888] mt-0.5">Управление ДЗ</div>
      </div>
      <nav className="flex-1 py-3 px-2">
        {navSections.map((section) => (
          <div key={section.label}>
            <div className="text-[10px] text-[#aaa] uppercase tracking-wider py-2 px-2 pt-2 pb-1">
              {section.label}
            </div>
            {section.items.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 py-2 px-2 rounded-lg text-[13px] transition-all duration-150 mb-0.5 ${
                    isActive
                      ? 'bg-primary-tint text-primary font-medium [&_.nav-icon]:opacity-100'
                      : 'text-[#555] hover:bg-[#f0f0f0] hover:text-[#1a1a1a] [&_.nav-icon]:opacity-70'
                  }`
                }
              >
                <span className="w-4 h-4 flex-shrink-0 nav-icon">{item.icon}</span>
                {item.label}
                {item.badge != null && (
                  <span className="ml-auto bg-danger text-white text-[10px] px-1.5 py-0.5 rounded-full font-medium">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>
      <div className="py-3 px-4 border-t border-sidebar-border flex items-center gap-2.5">
        <UserBlock />
      </div>
    </aside>
  )
}
