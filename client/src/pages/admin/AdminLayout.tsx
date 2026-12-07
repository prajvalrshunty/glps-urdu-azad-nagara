import {
  BarChart3,
  Calendar,
  ExternalLink,
  FileText,
  Images,
  Inbox,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Settings,
  Users,
} from 'lucide-react';
import { Link, Navigate, NavLink, Outlet } from 'react-router-dom';
import { SeoHead } from '../../components/SeoHead';
import { useAdminAuth } from '../../context/AdminAuthContext';

export default function AdminLayout() {
  const { user, loading, logout } = useAdminAuth();

  if (loading) {
    return <div className="p-10 text-center">Loading admin session...</div>;
  }

  if (!user) {
    return <Navigate to="/admin/login" replace />;
  }

  if (user.mustChangePassword) {
    return <Navigate to="/admin/change-password" replace />;
  }

  const links = [
    { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/admin/school-stats', label: 'School & Stats', icon: BarChart3 },
    { to: '/admin/notices', label: 'Notices', icon: Megaphone },
    { to: '/admin/events', label: 'Events', icon: Calendar },
    { to: '/admin/gallery', label: 'Gallery', icon: Images },
    { to: '/admin/staff-pages', label: 'Staff & Pages', icon: FileText },
    { to: '/admin/inbox', label: 'Enquiries & Inbox', icon: Inbox },
    { to: '/admin/settings', label: 'Settings & Audit', icon: Settings },
  ];

  if (user.role === 'SUPER_ADMIN') {
    links.push({ to: '/admin/users', label: 'Users', icon: Users });
  }

  return (
    <>
      <SeoHead title="Admin Panel" noIndex />
      <div dir="ltr" className="min-h-screen bg-surface-light dark:bg-surface-dark lg:flex">
        <aside className="w-full border-b border-gray-200 bg-primary-950 text-white lg:min-h-screen lg:w-64 lg:shrink-0 lg:border-b-0 lg:border-r">
          <div className="flex items-center justify-between border-b border-primary-800 px-5 py-4">
            <div>
              <p className="text-sm font-bold text-gold-300">GLPS Admin Panel</p>
              <p className="text-xs text-primary-200">
                {user.name} ({user.role})
              </p>
            </div>
            <Link
              to="/"
              title="Public Site"
              className="rounded-lg p-1.5 text-primary-200 hover:bg-primary-900 hover:text-white"
            >
              <ExternalLink className="h-4 w-4" />
            </Link>
          </div>

          <nav className="flex flex-wrap gap-1 p-3 lg:flex-col">
            {links.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium transition ${
                      isActive
                        ? 'bg-gold-500 font-semibold text-primary-950'
                        : 'text-primary-100 hover:bg-primary-900'
                    }`
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}

            <button
              type="button"
              onClick={() => void logout()}
              className="mt-2 flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-red-200 hover:bg-red-900/40"
            >
              <LogOut className="h-4 w-4" />
              <span>Sign Out</span>
            </button>
          </nav>
        </aside>

        <main className="flex-1 p-4 sm:p-8">
          <Outlet />
        </main>
      </div>
    </>
  );
}
