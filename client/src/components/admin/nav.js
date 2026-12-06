import {
  Activity,
  CalendarDays,
  ClipboardList,
  FileText,
  LayoutDashboard,
  Mail,
  Settings,
  Star,
  Users,
} from 'lucide-react';

const ALL = ['superadmin', 'admin', 'technician'];
const MANAGERS = ['superadmin', 'admin'];

export const ADMIN_NAV = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true, roles: ALL },
  { to: '/admin/requests', label: 'Requests', icon: ClipboardList, roles: ALL },
  { to: '/admin/technicians', label: 'Technicians', icon: Users, roles: MANAGERS },
  { to: '/admin/appointments', label: 'Appointments', icon: CalendarDays, roles: ALL },
  { to: '/admin/invoices', label: 'Invoices', icon: FileText, roles: MANAGERS },
  { to: '/admin/reviews', label: 'Reviews', icon: Star, roles: MANAGERS },
  { to: '/admin/enquiries', label: 'Enquiries', icon: Mail, roles: MANAGERS },
  { to: '/admin/activity', label: 'Activity log', icon: Activity, roles: MANAGERS },
  { to: '/admin/settings', label: 'Settings', icon: Settings, roles: ALL },
];

export const MANAGER_ROLES = MANAGERS;
