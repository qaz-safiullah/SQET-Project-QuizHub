import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

const teacherLinks = [
  { to: '/', label: 'Dashboard', icon: '📊' },
  { to: '/create', label: 'Create Quiz', icon: '✏️' },
  { to: '/submissions', label: 'Submissions', icon: '📋' },
];

const studentLinks = [
  { to: '/', label: 'Available Quizzes', icon: '📝' },
  { to: '/my-results', label: 'My Results', icon: '📈' },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) setMobileOpen(false);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  if (!user) return null;

  const links = user.role === 'teacher' ? teacherLinks : studentLinks;

  const linkClass = (path: string) =>
    `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
      location.pathname === path
        ? 'bg-primary-600/20 text-primary-400 border border-primary-500/30 shadow-lg shadow-primary-500/5'
        : 'text-gray-400 hover:text-white hover:bg-white/5 border border-transparent'
    }${collapsed ? ' justify-center' : ''}`;

  const sidebarContent = (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between p-4 border-b border-primary-500/10">
        {!collapsed && (
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm group-hover:scale-110 transition-transform">
              Q
            </div>
            <span className="text-lg font-bold text-gradient">QuizHub</span>
          </Link>
        )}
        {collapsed && (
          <Link to="/" className="mx-auto">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm">
              Q
            </div>
          </Link>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="hidden md:flex w-8 h-8 items-center justify-center rounded-lg text-gray-400 hover:text-white hover:bg-white/5 transition-all"
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? '→' : '←'}
        </button>
      </div>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {links.map((link) => (
          <Link key={link.to} to={link.to} className={linkClass(link.to)} title={collapsed ? link.label : undefined}>
            <span className="text-lg">{link.icon}</span>
            {!collapsed && <span>{link.label}</span>}
          </Link>
        ))}
      </nav>

      <div className={`p-4 border-t border-primary-500/10 ${collapsed ? 'text-center' : ''}`}>
        {collapsed ? (
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center text-white text-sm font-bold mx-auto mb-2">
            {user.name.charAt(0).toUpperCase()}
          </div>
        ) : (
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center text-white text-sm font-bold">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">{user.name}</p>
              <p className="text-xs text-primary-400 capitalize">{user.role}</p>
            </div>
          </div>
        )}
        <button
          onClick={logout}
          className={`w-full px-3 py-2 text-xs font-medium text-red-400 hover:text-red-300 border border-red-500/20 hover:border-red-500/40 rounded-lg transition-all ${collapsed ? '' : ''}`}
        >
          {collapsed ? '🚪' : 'Logout'}
        </button>
      </div>
    </div>
  );

  return (
    <>
      <button
        onClick={() => setMobileOpen(true)}
        className="md:hidden fixed top-4 left-4 z-50 w-10 h-10 rounded-xl bg-gray-900/80 backdrop-blur-xl border border-primary-500/20 flex items-center justify-center text-white"
        aria-label="Open menu"
      >
        ☰
      </button>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 md:hidden" onClick={() => setMobileOpen(false)}>
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
        </div>
      )}

      <aside
        className={`fixed top-0 left-0 z-50 h-full bg-gray-900/95 backdrop-blur-xl border-r border-primary-500/10 transition-all duration-300 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        } md:translate-x-0 ${collapsed ? 'w-20' : 'w-64'}`}
      >
        {sidebarContent}
      </aside>

      <div className={`hidden md:block transition-all duration-300 ${collapsed ? 'w-20' : 'w-64'}`} />
    </>
  );
}
