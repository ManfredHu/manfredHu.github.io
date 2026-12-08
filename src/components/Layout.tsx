import { useCallback, useEffect, useRef, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Sidebar from './Sidebar'
import MobileTopBar from './MobileTopBar'
import './Layout.css'

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const sidebarToggleRef = useRef<HTMLButtonElement>(null)
  const location = useLocation()

  const closeSidebar = useCallback(() => setSidebarOpen(false), [])
  const toggleSidebar = useCallback(() => setSidebarOpen((v) => !v), [])

  // Close drawer + scroll to top on route change
  useEffect(() => {
    setSidebarOpen(false)
    window.scrollTo(0, 0)
    // Remember current article hash so we can restore after giscus OAuth callback.
    if (location.pathname && location.pathname !== '/') {
      sessionStorage.setItem('lastArticleHash', '#' + location.pathname)
    }
  }, [location.pathname])

  // Close on Escape
  useEffect(() => {
    if (!sidebarOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSidebarOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [sidebarOpen])

  // Lock body scroll while drawer open
  useEffect(() => {
    if (!sidebarOpen) return
    const original = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = original
    }
  }, [sidebarOpen])

  const sidebarToggle = (
    <button
      ref={sidebarToggleRef}
      type="button"
      className="sidebar-toggle"
      aria-label={sidebarCollapsed ? '展开左侧菜单' : '收起左侧菜单'}
      title={sidebarCollapsed ? '展开左侧菜单' : '收起左侧菜单'}
      aria-expanded={!sidebarCollapsed}
      aria-controls="site-sidebar"
      onClick={() => {
        setSidebarCollapsed((collapsed) => !collapsed)
        requestAnimationFrame(() => sidebarToggleRef.current?.focus())
      }}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <rect x="3" y="3" width="18" height="18" rx="3" />
        <path d="M9 3v18" />
      </svg>
    </button>
  )

  return (
    <div
      className={`layout${sidebarOpen ? ' layout--drawer-open' : ''}${sidebarCollapsed ? ' layout--sidebar-collapsed' : ''}`}
    >
      <MobileTopBar open={sidebarOpen} onToggle={toggleSidebar} />
      {sidebarCollapsed && sidebarToggle}
      <Sidebar
        open={sidebarOpen}
        onClose={closeSidebar}
        toggle={sidebarCollapsed ? undefined : sidebarToggle}
      />
      {sidebarOpen && (
        <div
          className="sidebar-backdrop"
          onClick={closeSidebar}
          aria-hidden="true"
        />
      )}
      <main className="layout-content">
        <Outlet />
      </main>
    </div>
  )
}
