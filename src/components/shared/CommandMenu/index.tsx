import { useState, useEffect } from 'react';
import { Command } from 'cmdk';
import { useLocation } from 'wouter';
import { useTheme } from '@/contexts/ThemeContext';
import { useTranslation } from 'react-i18next';
import { 
  Settings, 
  User,
  LayoutDashboard,
  Moon,
  Sun,
  Laptop,
  Search,
  LogOut,
  FileText
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

export const CommandMenu = () => {
  const [open, setOpen] = useState(false);
  const [, setLocation] = useLocation();
  const { setTheme } = useTheme();
  const { t } = useTranslation();
  const { logout } = useAuth();

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((open) => !open);
      }
    };

    document.addEventListener('keydown', down);
    return () => document.removeEventListener('keydown', down);
  }, []);

  const runCommand = (command: () => void) => {
    setOpen(false);
    command();
  };

  return (
    <Command.Dialog
      open={open}
      onOpenChange={setOpen}
      label={t('command.dialogLabel')}
      className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 max-w-[640px] w-full bg-white dark:bg-gray-900 rounded-xl shadow-2xl border border-gray-200 dark:border-gray-800 overflow-hidden z-50 p-0"
      overlayClassName="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
    >
      <div className="flex items-center border-b border-gray-100 dark:border-gray-800 px-3" cmdk-input-wrapper="">
        <Search className="mr-2 h-4 w-4 shrink-0 opacity-50" />
        <Command.Input 
          placeholder={t('common.searchPlaceholder')}
          className="flex h-12 w-full rounded-md bg-transparent py-3 text-sm outline-none placeholder:text-gray-400 disabled:cursor-not-allowed disabled:opacity-50 dark:text-gray-100"
        />
      </div>
      
      <Command.List className="max-h-[300px] overflow-y-auto overflow-x-hidden p-2">
        <Command.Empty className="py-6 text-center text-sm text-gray-500">
          {t('command.empty')}
        </Command.Empty>

        <Command.Group heading={t('command.suggestions')} className="text-xs font-medium text-gray-500 dark:text-gray-400 px-2 py-1.5 mb-2">
          <Command.Item
            onSelect={() => runCommand(() => setLocation('/dashboard'))}
            className="flex items-center px-2 py-2 rounded-md text-sm text-gray-700 dark:text-gray-200 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 aria-selected:bg-gray-100 dark:aria-selected:bg-gray-800"
          >
            <LayoutDashboard className="mr-2 h-4 w-4" />
            <span>{t('command.dashboard')}</span>
          </Command.Item>
          <Command.Item
            onSelect={() => runCommand(() => setLocation('/gallery'))}
            className="flex items-center px-2 py-2 rounded-md text-sm text-gray-700 dark:text-gray-200 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 aria-selected:bg-gray-100 dark:aria-selected:bg-gray-800"
          >
            <FileText className="mr-2 h-4 w-4" />
            <span>{t('command.componentLibrary')}</span>
          </Command.Item>
          <Command.Item
            onSelect={() => runCommand(() => setLocation('/settings'))}
            className="flex items-center px-2 py-2 rounded-md text-sm text-gray-700 dark:text-gray-200 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 aria-selected:bg-gray-100 dark:aria-selected:bg-gray-800"
          >
            <Settings className="mr-2 h-4 w-4" />
            <span>{t('command.settings')}</span>
          </Command.Item>
        </Command.Group>

        <Command.Separator className="h-px bg-gray-100 dark:bg-gray-800 mx-2 my-2" />

        <Command.Group heading={t('command.theme')} className="text-xs font-medium text-gray-500 dark:text-gray-400 px-2 py-1.5 mb-2">
          <Command.Item
            onSelect={() => runCommand(() => setTheme('light'))}
            className="flex items-center px-2 py-2 rounded-md text-sm text-gray-700 dark:text-gray-200 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 aria-selected:bg-gray-100 dark:aria-selected:bg-gray-800"
          >
            <Sun className="mr-2 h-4 w-4" />
            <span>{t('command.light')}</span>
          </Command.Item>
          <Command.Item
            onSelect={() => runCommand(() => setTheme('dark'))}
            className="flex items-center px-2 py-2 rounded-md text-sm text-gray-700 dark:text-gray-200 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 aria-selected:bg-gray-100 dark:aria-selected:bg-gray-800"
          >
            <Moon className="mr-2 h-4 w-4" />
            <span>{t('command.dark')}</span>
          </Command.Item>
          <Command.Item
            onSelect={() => runCommand(() => setTheme('system'))}
            className="flex items-center px-2 py-2 rounded-md text-sm text-gray-700 dark:text-gray-200 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 aria-selected:bg-gray-100 dark:aria-selected:bg-gray-800"
          >
            <Laptop className="mr-2 h-4 w-4" />
            <span>{t('command.system')}</span>
          </Command.Item>
        </Command.Group>

        <Command.Group heading={t('command.account')} className="text-xs font-medium text-gray-500 dark:text-gray-400 px-2 py-1.5 mb-2">
          <Command.Item
            onSelect={() => runCommand(() => setLocation('/profile'))}
            className="flex items-center px-2 py-2 rounded-md text-sm text-gray-700 dark:text-gray-200 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 aria-selected:bg-gray-100 dark:aria-selected:bg-gray-800"
          >
            <User className="mr-2 h-4 w-4" />
            <span>{t('command.profile')}</span>
          </Command.Item>
          <Command.Item
            onSelect={() => runCommand(() => logout())}
            className="flex items-center px-2 py-2 rounded-md text-sm text-red-600 dark:text-red-400 cursor-pointer hover:bg-red-50 dark:hover:bg-red-900/10 aria-selected:bg-red-50 dark:aria-selected:bg-red-900/10"
          >
            <LogOut className="mr-2 h-4 w-4" />
            <span>{t('command.logout')}</span>
          </Command.Item>
        </Command.Group>
      </Command.List>

      <div className="border-t border-gray-100 dark:border-gray-800 px-4 py-2 text-xs text-gray-400 flex items-center justify-between">
         <span>{t('command.footer.navigate')}</span>
         <div className="flex gap-2">
            <kbd className="bg-gray-100 dark:bg-gray-800 px-1.5 py-0.5 rounded border border-gray-200 dark:border-gray-700 font-mono">↵</kbd>
            <span>{t('command.footer.select')}</span>
         </div>
      </div>
    </Command.Dialog>
  );
};
