import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useLocation } from 'wouter';
import { 
  ChevronDown, 
  LogOut, 
  User as UserIcon, 
  Settings, 
  ChevronsUpDown,
  Moon,
  Sun,
  Monitor
} from 'lucide-react';
import { cn } from '@/utils/cn';
import { menuItems, MenuItem } from '@/config/menu';

import { Avatar } from '@/components/ui/Avatar';
import { HeaderSearch } from '@/components/layouts/GlobalHeader/HeaderSearch';
import { users } from '@/mocks/userData';

const currentUser = users[0];
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/DropdownMenu';

interface SidebarItemProps {
  item: MenuItem;
  depth?: number;
}

/**
 * 侧边栏菜单项组件
 * 支持嵌套菜单和自动展开激活项
 */
const SidebarItem: React.FC<SidebarItemProps> = ({ item, depth = 0 }) => {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [location] = useLocation();
  const hasChildren = item.children && item.children.length > 0;
  
  // Check if any child is active to auto-expand
  /**
   * 检查是否有子菜单激活，用于自动展开
   */
  const isChildActive = React.useMemo(() => {
    if (!hasChildren) return false;
    const checkActive = (items: MenuItem[]): boolean => {
      return items.some(child => {
        if (location === child.path || location.startsWith(child.path + '/')) return true;
        if (child.children) return checkActive(child.children);
        return false;
      });
    };
    return checkActive(item.children!);
  }, [location, item.children, hasChildren]);

  useEffect(() => {
    if (isChildActive) {
      setIsOpen(true);
    }
  }, [isChildActive]);

  const isActive = !hasChildren && (location === item.path || location.startsWith(item.path + '/'));
  const Icon = item.icon;

  const paddingLeft = depth * 12 + 12; // 12px base + depth indent

  if (hasChildren) {
    return (
      <div className="space-y-1">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className={cn(
            "flex w-full items-center justify-between px-3 py-2 rounded-lg text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground",
            isChildActive ? "text-foreground" : "text-muted-foreground"
          )}
          style={{ paddingLeft: `${paddingLeft}px` }}
        >
          <div className="flex items-center gap-3">
            {Icon && <Icon className="w-4 h-4 shrink-0" />}
            <span className="truncate">{t(item.label)}</span>
          </div>
          <ChevronDown 
            className={cn(
              "w-4 h-4 text-muted-foreground transition-transform duration-200 shrink-0",
              isOpen && "rotate-180"
            )} 
          />
        </button>
        
        {isOpen && (
          <div className="space-y-1">
            {item.children!.map((child, index) => (
              <SidebarItem 
                key={`${child.path}-${index}`} 
                item={child} 
                depth={depth + 1} 
              />
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <Link 
      href={item.path}
      className={cn(
        "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors w-full",
        isActive 
          ? "bg-primary/10 text-primary" 
          : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
      )}
      style={{ paddingLeft: `${paddingLeft}px` }}
    >
      {Icon && <Icon className="w-4 h-4 shrink-0" />}
      <span className="truncate">{t(item.label)}</span>
    </Link>
  );
};

/**
 * 侧边栏组件
 * 包含Logo、搜索框、导航菜单和用户信息区域
 */
export const Sidebar: React.FC = () => {
  const { t } = useTranslation();
  const { user, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  
  /**
   * 获取显示用户信息，优先使用真实用户，否则使用模拟数据
   */
  const displayUser = React.useMemo(() => {
    // If we have a real user from AuthContext, use it
    if (user) return user;
    
    // Fallback to mock data with consistent fields
    // We construct a User object that matches the interface expected by AuthContext/Sidebar
    return {
      ...currentUser,
      // Map mock data fields to User interface if needed
      // currentUser in mock/dashboardData has: name, role, roles, avatar
      // User interface in types/user has: id, name, email, role, status, etc.
      
      // Ensure we have a valid ID for keys
      id: 'mock-user-id',
      email: 'mock@example.com',
      status: 'active',
      role: currentUser.role, // '绠＄悊鍛?
      // Use the first role from the roles array if available, or just the single role
      // In Profile page: currentUser.roles?.join(' / ') || currentUser.role
      // Here we might want to show the main role or join them?
      // The Sidebar design shows a single line for role.
      // Let's keep it simple and consistent with Profile page logic for display
    } as any; 
  }, [user]);

  /**
   * 获取显示的用户角色
   */
  const displayRole = React.useMemo(() => {
     if (displayUser.roles && displayUser.roles.length > 0) {
       return displayUser.roles.join(' / ');
     }
     return displayUser.role;
  }, [displayUser]);

  return (
    <aside 
      className="fixed z-20 hidden h-full w-64 flex-col border-r border-border bg-background md:flex"
      data-tour="sidebar"
    >
      <Link href="/" className="flex h-16 items-center gap-3 border-b border-border px-6 cursor-pointer hover:bg-accent/50 transition-colors">
        <img src="/logo.svg" alt="Logo" className="h-8 w-8" />
        <h1 className="text-xl font-bold text-foreground">盈绰人力服务</h1>
      </Link>
      
      <div className="p-4 border-b border-border">
        <HeaderSearch />
      </div>
      
      <nav className="flex-1 overflow-y-auto p-4 space-y-1">
        {menuItems.map((item, index) => (
          <SidebarItem key={`${item.path}-${index}`} item={item} />
        ))}
      </nav>

      <div className="border-t border-border p-4 space-y-2">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <div className="flex cursor-pointer items-center gap-3 rounded-lg px-2 py-2 hover:bg-accent mb-2 transition-colors group" data-tour="user-profile">
              <Avatar 
                className="h-9 w-9 bg-primary/10 text-primary shrink-0" 
                src={displayUser.avatar} 
                alt={displayUser.name}
                icon={<UserIcon className="h-5 w-5" />}
              />
              <div className="flex flex-col min-w-0 flex-1">
                  <span className="text-sm font-medium text-foreground truncate">{displayUser.name}</span>
                  <span className="text-xs text-muted-foreground truncate" title={displayRole}>{displayRole}</span>
              </div>
              <ChevronsUpDown className="h-4 w-4 text-muted-foreground opacity-50 group-hover:opacity-100" />
            </div>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-56" align="start" side="right" sideOffset={12}>
            <DropdownMenuLabel className="font-normal">
              <div className="flex flex-col space-y-1">
                <p className="text-sm font-medium leading-none">{displayUser.name}</p>
                <p className="text-xs leading-none text-muted-foreground truncate" title={displayRole}>
                  {displayRole}
                </p>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem asChild>
                  <Link href="/profile" className="w-full cursor-pointer flex items-center">
                      <UserIcon className="mr-2 h-4 w-4" />
                      <span>{t('profile.title') || 'Profile'}</span>
                  </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                  <Link href="/settings" className="w-full cursor-pointer flex items-center">
                      <Settings className="mr-2 h-4 w-4" />
                      <span>{t('settings.title') || 'Settings'}</span>
                  </Link>
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem onClick={() => setTheme('light')}>
                  <Sun className="mr-2 h-4 w-4" />
                  <span>{t('theme.mode.light')}</span>
                  {theme === 'light' && <span className="ml-auto text-xs">✓</span>}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setTheme('dark')}>
                  <Moon className="mr-2 h-4 w-4" />
                  <span>{t('theme.mode.dark')}</span>
                  {theme === 'dark' && <span className="ml-auto text-xs">✓</span>}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setTheme('system')}>
                  <Monitor className="mr-2 h-4 w-4" />
                  <span>{t('theme.mode.system')}</span>
                  {theme === 'system' && <span className="ml-auto text-xs">✓</span>}
              </DropdownMenuItem>
            </DropdownMenuGroup>

            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-destructive focus:text-destructive cursor-pointer" onClick={() => logout()}>
              <LogOut className="mr-2 h-4 w-4" />
              <span>{t('menu.signout')}</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>


      </div>
    </aside>
  );
};

