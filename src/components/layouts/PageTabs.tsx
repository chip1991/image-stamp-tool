import React, { useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { X } from 'lucide-react';
import { useTab } from '@/contexts/TabContext';
import { cn } from '@/utils/cn';

/**
 * 页面标签组件
 * 功能：显示已打开的标签页，支持标签切换和关闭
 */
export const PageTabs: React.FC = () => {
  const { t } = useTranslation();
  const { tabs, activeTabId, closeTab, switchTab } = useTab();
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  /**
   * 处理标签点击事件
   * @param tabId 标签ID
   */
  const handleTabClick = (tabId: string) => {
    switchTab(tabId);
  };

  /**
   * 处理标签关闭事件
   * @param e 鼠标事件
   * @param tabId 标签ID
   */
  const handleCloseTab = (e: React.MouseEvent, tabId: string) => {
    e.stopPropagation();
    closeTab(tabId);
  };

  /**
   * 监听活动标签变化，自动滚动到可视区域
   */
  useEffect(() => {
    if (scrollContainerRef.current) {
      const activeTabElement = scrollContainerRef.current.querySelector(
        '[data-active="true"]'
      );
      if (activeTabElement) {
        activeTabElement.scrollIntoView({
          behavior: 'smooth',
          block: 'nearest',
          inline: 'center',
        });
      }
    }
  }, [activeTabId]);

  /**
   * 获取翻译后的标签标题
   * @param title 原始标题
   * @returns 翻译后的标题
   */
  const getTranslatedTitle = (title: string): string => {
    // 尝试从i18n获取翻译，如果没有则使用原始标题
    const translated = t(title, title);
    return translated;
  };

  /**
   * 阻止滚动事件冒泡
   * @param e 滚动事件
   */
  const handleScroll = (e: React.WheelEvent<HTMLDivElement>) => {
    e.stopPropagation();
  };

  /**
   * 阻止触摸滑动事件冒泡
   * @param e 触摸事件
   */
  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    e.stopPropagation();
  };

  return (
    <div className="flex min-w-0 flex-1 items-center overflow-hidden">
      {/* 标签滚动容器 */}
      <div
        ref={scrollContainerRef}
        className="flex min-w-0 overflow-x-auto scrollbar-hide"
        style={{
          scrollBehavior: 'smooth',
          overscrollBehaviorX: 'contain',
          width: '100%',
        }}
        onWheel={handleScroll}
        onTouchMove={handleTouchMove}
      >
        {tabs.map((tab) => {
          const isActive = tab.id === activeTabId;
          
          return (
            <div
              key={tab.id}
              data-active={isActive}
              onClick={() => handleTabClick(tab.id)}
              className={cn(
                'group flex items-center gap-2 px-3 py-1.5 max-w-[180px] cursor-pointer select-none transition-all rounded-md mx-0.5',
                isActive
                  ? 'bg-primary/10 text-primary'
                  : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
              )}
            >
              {/* 标签标题 */}
              <span className="truncate text-sm font-medium">
                {getTranslatedTitle(tab.title)}
              </span>
              
              {/* 关闭按钮 */}
              <button
                onClick={(e) => handleCloseTab(e, tab.id)}
                className={cn(
                  'flex-shrink-0 p-0.5 rounded-sm opacity-0 group-hover:opacity-100 transition-opacity hover:bg-destructive/10 hover:text-destructive',
                  isActive && 'opacity-70 hover:opacity-100'
                )}
                aria-label="关闭标签"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          );
        })}
      </div>
      
      {/* 隐藏滚动条样式 */}
      <style>{`
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </div>
  );
};
