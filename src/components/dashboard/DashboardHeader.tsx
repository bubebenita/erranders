import { useEffect, useRef, useState } from 'react'
import { Bell, CheckCheck } from 'lucide-react'
import ThemeToggle from '../ThemeToggle'
import { useAuth } from '../../context/AuthContext'

interface DashboardHeaderProps {
  title: string
  description?: string
}

interface DemoNotification {
  id: string
  title: string
  message: string
  time: string
  read: boolean
}

const initialNotifications: DemoNotification[] = [
  {
    id: 'demo-task-update',
    title: 'Your errand is ready for updates',
    message: 'Task status changes and tasker responses will appear here.',
    time: 'Demo',
    read: false,
  },
  {
    id: 'demo-message',
    title: 'Stay on top of messages',
    message: 'New messages about your errands will show up in this panel.',
    time: 'Demo',
    read: false,
  },
  {
    id: 'demo-account',
    title: 'Welcome to Errandas',
    message: 'This is a preview of where your account notifications will appear.',
    time: 'Demo',
    read: true,
  },
]

export default function DashboardHeader({
  title,
  description,
}: DashboardHeaderProps) {
  const { user } = useAuth()
  const isAdmin = user?.role === 'admin'
  const notificationKey = `errandas-demo-notifications-${user?.id ?? user?.role ?? 'guest'}`
  const notificationRef = useRef<HTMLDivElement>(null)
  const [notifications, setNotifications] = useState<DemoNotification[]>(() => {
    try {
      const saved = window.localStorage.getItem(notificationKey)
      if (saved) {
        const parsed: unknown = JSON.parse(saved)
        if (Array.isArray(parsed)) return parsed as DemoNotification[]
      }
    } catch {
      // Fall back to the demo notifications if storage is unavailable or invalid.
    }
    return initialNotifications
  })
  const unreadCount = notifications.filter((notification) => !notification.read).length
  const [notificationsOpen, setNotificationsOpen] = useState(false)

  useEffect(() => {
    try {
      window.localStorage.setItem(notificationKey, JSON.stringify(notifications))
    } catch {
      // The panel remains usable for this session if local storage is unavailable.
    }
  }, [notificationKey, notifications])

  useEffect(() => {
    if (!notificationsOpen) return

    const handlePointerDown = (event: PointerEvent) => {
      if (!notificationRef.current?.contains(event.target as Node)) {
        setNotificationsOpen(false)
      }
    }
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setNotificationsOpen(false)
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleEscape)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [notificationsOpen])

  const markAsRead = (id: string) => {
    setNotifications((current) =>
      current.map((notification) =>
        notification.id === id ? { ...notification, read: true } : notification,
      ),
    )
  }

  const markAllAsRead = () => {
    setNotifications((current) =>
      current.map((notification) => ({ ...notification, read: true })),
    )
  }

  const theme = isAdmin
    ? {
        header: 'border-[#DCE5F2] bg-[#F4F7FC]/95',
        title: 'text-[#102A56]',
        description: 'text-[#64748B]',
        notification: 'border-[#DCE5F2] text-[#315E9B] hover:bg-[#EDF3FB]',
        indicator: 'bg-[#4F8FE8]',
        avatar: 'bg-[#315E9B]',
        role: 'text-[#64748B]',
        panel: 'border-[#DCE5F2] bg-white',
        panelTitle: 'text-[#102A56]',
        panelMuted: 'text-[#64748B]',
        unread: 'bg-[#EDF3FB]',
        itemTitle: 'text-[#182D4C]',
        itemText: 'text-[#64748B]',
      }
    : {
        header: 'border-[#E3E5DE] bg-[#F5F5F0]/95',
        title: 'text-[#252925]',
        description: 'text-[#737B73]',
        notification: 'border-[#DFE2D9] text-[#31545A] hover:bg-[#E8EBE2]',
        indicator: 'bg-[#B6C98A]',
        avatar: 'bg-[#31545A]',
        role: 'text-[#858C83]',
        panel: 'border-[#DFE2D9] bg-white',
        panelTitle: 'text-[#252925]',
        panelMuted: 'text-[#858C83]',
        unread: 'bg-[#F3F6EF]',
        itemTitle: 'text-[#252925]',
        itemText: 'text-[#737B73]',
      }

  return (
    <header
      className={`sticky top-0 z-30 border-b backdrop-blur-xl ${theme.header}`}
    >
      <div className="flex min-h-[80px] items-center justify-between gap-3 px-5 pl-16 sm:px-8 sm:pl-20 md:pl-8 lg:px-10">
        {/* Page heading */}
        <div className="min-w-0">
          <h1 className={`truncate text-xl font-bold tracking-[-0.6px] sm:text-2xl ${theme.title}`}>
            {title}
          </h1>

          {description && (
            <p className={`mt-1 hidden text-[13px] leading-relaxed sm:block ${theme.description}`}>
              {description}
            </p>
          )}
        </div>

        {/* Header actions */}
        <div className="flex shrink-0 items-center gap-3 sm:gap-4">
          <ThemeToggle admin={isAdmin} />

          {/* Interactive demo notification panel */}
          <div ref={notificationRef} className="relative">
            <button
              type="button"
              aria-label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : 'Notifications'}
              aria-expanded={notificationsOpen}
              aria-controls="dashboard-notifications"
              onClick={() => setNotificationsOpen((open) => !open)}
              className={`relative flex h-10 w-10 items-center justify-center rounded-xl border bg-white transition-colors ${theme.notification}`}
            >
              <Bell size={19} strokeWidth={1.8} />
              {unreadCount > 0 && (
                <span
                  aria-hidden="true"
                  className={`absolute -right-1 -top-1 z-10 flex h-4 min-w-4 items-center justify-center rounded-full border-2 border-white px-0.5 text-[9px] font-bold leading-none text-white shadow-sm ${theme.indicator}`}
                >
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>

            {notificationsOpen && (
              <section
                id="dashboard-notifications"
                aria-label="Notifications"
                className={`fixed right-3 top-[88px] z-[70] w-[min(340px,calc(100vw-1.5rem))] overflow-hidden rounded-xl border shadow-[0_12px_36px_rgba(20,35,28,0.14)] sm:absolute sm:right-0 sm:top-[calc(100%+10px)] sm:w-[340px] ${theme.panel}`}
              >
                <div className="flex items-center justify-between gap-3 border-b border-black/5 px-4 py-3.5">
                  <div>
                    <h2 className={`text-sm font-semibold ${theme.panelTitle}`}>Notifications</h2>
                    <p className={`mt-0.5 text-xs ${theme.panelMuted}`}>
                      {unreadCount ? `${unreadCount} unread` : 'You’re all caught up'}
                    </p>
                  </div>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={markAllAsRead}
                      className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-semibold text-[#31545A] hover:bg-[#E8EBE2]"
                    >
                      <CheckCheck size={14} />
                      Mark all read
                    </button>
                  )}
                </div>

                <div className="max-h-[min(360px,60vh)] overflow-y-auto">
                  {notifications.length > 0 ? (
                    <ul className="divide-y divide-black/5">
                      {notifications.map((notification) => (
                        <li key={notification.id}>
                          <button
                            type="button"
                            onClick={() => markAsRead(notification.id)}
                            className={`flex w-full gap-3 px-4 py-4 text-left transition-colors hover:bg-[#F5F5F0] ${notification.read ? '' : theme.unread}`}
                          >
                            <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${notification.read ? 'bg-transparent' : theme.indicator}`} />
                            <span className="min-w-0 flex-1">
                              <span className={`block text-sm font-semibold ${theme.itemTitle}`}>
                                {notification.title}
                              </span>
                              <span className={`mt-1 block text-xs leading-5 ${theme.itemText}`}>
                                {notification.message}
                              </span>
                              <span className={`mt-2 block text-[10px] ${theme.panelMuted}`}>
                                {notification.time}
                              </span>
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className={`px-5 py-10 text-center text-sm ${theme.panelMuted}`}>
                      No notifications yet.
                    </p>
                  )}
                </div>
                <p className="border-t border-black/5 px-4 py-2.5 text-center text-[10px] text-[#858C83]">
                  Demo notifications · Live updates will connect with the backend
                </p>
              </section>
            )}
          </div>

          {/* User information */}
          <div className="hidden text-right sm:block">
            <p className={`max-w-[160px] truncate text-sm font-semibold ${theme.title}`}>
              {user?.name}
            </p>
            <p className={`mt-0.5 text-xs capitalize ${theme.role}`}>
              {user?.role} account
            </p>
          </div>

          {/* Avatar */}
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-bold text-white shadow-sm ${theme.avatar}`}
            aria-label={`${user?.name}'s profile`}
          >
            {user?.name.charAt(0).toUpperCase()}
          </div>
        </div>
      </div>
    </header>
  )
}
