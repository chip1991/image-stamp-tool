import React from 'react';
import { Search } from 'lucide-react';
import { cn } from '@/utils/cn';
import { useTranslation } from 'react-i18next';

interface HeaderSearchProps {
  className?: string;
}

/**
 * 头部搜索组件
 * 点击后触发 Command Menu 命令面板的打开
 */
export const HeaderSearch: React.FC<HeaderSearchProps> = ({ className }) => {
  const { t } = useTranslation();

  /**
   * 处理搜索框点击事件
   * 模拟发送 Cmd+K 或 Ctrl+K 键盘事件来打开 Command Menu
   */
  const handleFocus = () => {
    const event = new KeyboardEvent('keydown', {
      key: 'k',
      metaKey: true,
      ctrlKey: true,
      bubbles: true
    });
    document.dispatchEvent(event);
  };

  return (
    <div 
      className={cn("relative w-full transition-all duration-300", className)}
      onClick={handleFocus}
    >
      <div className="relative flex items-center">
        <Search className="absolute left-3 h-4 w-4 text-muted-foreground" />
        <div className="flex h-9 w-full items-center rounded-md border border-input bg-transparent px-3 pl-9 text-sm text-muted-foreground shadow-sm hover:bg-accent hover:text-accent-foreground cursor-pointer">
          <span className="flex-1 text-left">{t('common.searchPlaceholder') || "Search..."}</span>
          <kbd className="pointer-events-none inline-flex h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground opacity-100">
            <span className="text-xs">⌘</span>K
          </kbd>
        </div>
      </div>
    </div>
  );
};
