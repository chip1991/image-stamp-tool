import React, { useEffect, useRef, useState } from 'react';
import { useTab } from '@/contexts/TabContext';
import { X } from 'lucide-react';

/**
 * 页面标签栏组件
 * 显示历史打开过的页面标签，支持切换和关闭标签
 * 当标签数量很多时，自动滚动到活动标签位置，使其位于中间
 */
export const TabBar: React.FC = () => {
  const { tabs, activeTabId, switchTab, closeTab, closeOtherTabs, closeAllTabs, closeLeftTabs, closeRightTabs } = useTab();
  const tabBarRef = useRef<HTMLDivElement>(null);
  
  // 右键菜单状态
  const [contextMenu, setContextMenu] = useState<{
    isOpen: boolean;
    x: number;
    y: number;
    tabId: string;
  }>({ isOpen: false, x: 0, y: 0, tabId: '' });
  
  // 处理右键点击事件
  const handleContextMenu = (e: React.MouseEvent, tabId: string) => {
    e.preventDefault();
    setContextMenu({
      isOpen: true,
      x: e.clientX,
      y: e.clientY,
      tabId,
    });
  };
  
  // 关闭右键菜单
  const closeContextMenu = () => {
    setContextMenu({ isOpen: false, x: 0, y: 0, tabId: '' });
  };
  
  // 点击其他区域关闭右键菜单
  useEffect(() => {
    const handleClickOutside = () => {
      closeContextMenu();
    };
    
    document.addEventListener('click', handleClickOutside);
    
    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  }, []);
  
  // 处理菜单项点击
  const handleMenuItemClick = (action: string) => {
    const { tabId } = contextMenu;
    
    switch (action) {
      case 'close':
        closeTab(tabId);
        break;
      case 'closeOther':
        closeOtherTabs(tabId);
        break;
      case 'closeAll':
        closeAllTabs();
        break;
      case 'closeLeft':
        closeLeftTabs(tabId);
        break;
      case 'closeRight':
        closeRightTabs(tabId);
        break;
    }
    
    closeContextMenu();
  };

  // 当活动标签变化时，自动滚动到中间位置
  useEffect(() => {
    if (activeTabId && tabBarRef.current) {
      const activeTab = tabBarRef.current.querySelector(`[data-tab-id="${activeTabId}"]`);
      if (activeTab) {
        const tabBarElement = tabBarRef.current;
        const tabElement = activeTab as HTMLElement;
        
        // 计算滚动位置，使活动标签位于中间
        const tabBarWidth = tabBarElement.clientWidth;
        const tabLeft = tabElement.offsetLeft;
        const tabWidth = tabElement.offsetWidth;
        const scrollPosition = tabLeft - (tabBarWidth / 2) + (tabWidth / 2);
        
        tabBarElement.scrollTo({
          left: scrollPosition,
          behavior: 'smooth'
        });
      }
    }
  }, [activeTabId]);

  if (tabs.length === 0) {
    return null;
  }

  return (
    <div className="border-b border-muted bg-background px-4 w-full">
      <div className="flex items-center h-12 gap-1 overflow-x-auto scrollbar-hide w-full" ref={tabBarRef}>
        {tabs.map((tab) => (
          <div
            key={tab.id}
            data-tab-id={tab.id}
            className={`flex items-center gap-2 px-3 py-2 rounded-t-md cursor-pointer transition-colors whitespace-nowrap ${
              activeTabId === tab.id
                ? 'bg-primary/10 text-primary'
                : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
            }`}
            onClick={() => switchTab(tab.id)}
            onContextMenu={(e) => handleContextMenu(e, tab.id)}
          >
            <span className="text-sm font-medium">{tab.title}</span>
            <button
              className={`p-1 rounded-full transition-colors ${
                activeTabId === tab.id 
                  ? 'hover:bg-primary/20 hover:text-primary'
                  : 'hover:bg-accent hover:text-accent-foreground'
              }`}
              onClick={(e) => {
                e.stopPropagation();
                closeTab(tab.id);
              }}
              aria-label={`关闭 ${tab.title}`}
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        ))}
      </div>
      
      {/* 右键菜单 */}
      {contextMenu.isOpen && (
        <div
          className="fixed z-50 w-48 bg-background border border-border rounded-md shadow-lg py-1"
          style={{
            left: `${contextMenu.x}px`,
            top: `${contextMenu.y}px`,
          }}
        >
          <button
            className="w-full text-left px-3 py-1.5 hover:bg-accent transition-colors text-sm"
            onClick={() => handleMenuItemClick('close')}
          >
            关闭
          </button>
          <button
            className="w-full text-left px-3 py-1.5 hover:bg-accent transition-colors text-sm"
            onClick={() => handleMenuItemClick('closeOther')}
          >
            关闭其他
          </button>
          <button
            className="w-full text-left px-3 py-1.5 hover:bg-accent transition-colors text-sm"
            onClick={() => handleMenuItemClick('closeAll')}
          >
            关闭全部
          </button>
          <div className="h-px bg-border my-1"></div>
          <button
            className="w-full text-left px-3 py-1.5 hover:bg-accent transition-colors text-sm"
            onClick={() => handleMenuItemClick('closeLeft')}
          >
            关闭左侧
          </button>
          <button
            className="w-full text-left px-3 py-1.5 hover:bg-accent transition-colors text-sm"
            onClick={() => handleMenuItemClick('closeRight')}
          >
            关闭右侧
          </button>
        </div>
      )}
      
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
