import { Settings, User, ImagePlus } from 'lucide-react';

export interface MenuItem {
  path: string;
  label: string;
  icon?: any;
  children?: MenuItem[];
}

export const menuItems: MenuItem[] = [
  { path: '/image-stamp-tool', label: 'menu.imageStampTool', icon: ImagePlus },
  { path: '/settings', label: 'menu.settings', icon: Settings },
  { path: '/profile', label: 'menu.profile', icon: User },
  
  // System Settings
  {
    path: '/system',
    label: 'menu.systemSettings',
    icon: Settings,
    children: [
      { path: '/platform/users', label: 'menu.users' },
      { path: '/platform/organization', label: 'menu.organization' },
      { path: '/platform/roles', label: 'menu.platformRoles' },
      { path: '/platform/model-config', label: 'menu.modelConfig' },
      { path: '/platform/model-call-logs', label: 'menu.modelCallLogs' },
      { path: '/platform/agent-config', label: 'menu.agentConfig' },
      { path: '/platform/security', label: 'menu.securitySettings' },
    ]
  },
];

