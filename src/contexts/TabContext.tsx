import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useLocation } from 'wouter';
import { useTranslation } from 'react-i18next';
import { menuItems } from '@/config/menu';

/**
 * 标签页接口定义
 */
export interface Tab {
  /** 标签唯一标识 */
  id: string;
  /** 标签对应的路由路径 */
  path: string;
  /** 标签显示的标题 */
  title: string;
}

/**
 * TabContext 类型定义
 */
interface TabContextType {
  /** 已打开的标签列表 */
  tabs: Tab[];
  /** 当前活动的标签id */
  activeTabId: string | null;
  /** 添加标签 */
  addTab: (path: string, title?: string) => void;
  /** 关闭标签 */
  closeTab: (tabId: string) => void;
  /** 切换标签 */
  switchTab: (tabId: string) => void;
  /** 关闭其他标签 */
  closeOtherTabs: (tabId: string) => void;
  /** 关闭全部标签 */
  closeAllTabs: () => void;
  /** 关闭左侧标签 */
  closeLeftTabs: (tabId: string) => void;
  /** 关闭右侧标签 */
  closeRightTabs: (tabId: string) => void;
}

const TabContext = createContext<TabContextType | undefined>(undefined);



/**
 * 生成标签唯一id
 * @param path 路由路径
 * @returns 唯一id
 */
const generateTabId = (path: string): string => {
  return `tab-${path}`;
};

export const TabProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [tabs, setTabs] = useState<Tab[]>([]);
  const [activeTabId, setActiveTabId] = useState<string | null>(null);
  const [location, setLocation] = useLocation();
  const { t, i18n } = useTranslation();

  /**
   * 根据路径获取页面标题（支持多语言）
   * @param path 路由路径
   * @returns 翻译后的页面标题
   */
  const getTranslatedTitleFromPath = useCallback((path: string): string => {
    const findTitle = (items: any[], targetPath: string): string | null => {
      for (const item of items) {
        if (item.path === targetPath) {
          // 尝试翻译标题
          if (item.label.startsWith('menu.')) {
            return t(item.label);
          }
          return item.label;
        }
        if (item.children) {
          const found = findTitle(item.children, targetPath);
          if (found) return found;
        }
      }
      return null;
    };

    const title = findTitle(menuItems, path);
    return title || path.split('/').pop() || path;
  }, [t]);

  /**
   * 添加标签
   * @param path 路由路径
   * @param title 可选的标签标题，如果不传则根据路径自动获取
   */
  const addTab = useCallback((path: string, title?: string) => {
    const tabId = generateTabId(path);
    const tabTitle = title || getTranslatedTitleFromPath(path);

    setTabs(prevTabs => {
      const existingTab = prevTabs.find(tab => tab.path === path);
      if (existingTab) {
        return prevTabs;
      }
      return [...prevTabs, { id: tabId, path, title: tabTitle }];
    });

    setActiveTabId(tabId);
  }, [getTranslatedTitleFromPath]);

  /**
   * 关闭标签
   * @param tabId 要关闭的标签id
   */
  const closeTab = useCallback((tabId: string) => {
    setTabs(prevTabs => {
      const index = prevTabs.findIndex(tab => tab.id === tabId);
      if (index === -1) return prevTabs;

      const newTabs = [...prevTabs];
      const closingTab = newTabs[index];
      newTabs.splice(index, 1);

      if (newTabs.length > 0) {
        const newActiveIndex = Math.min(index, newTabs.length - 1);
        const newActiveTab = newTabs[newActiveIndex];
        setActiveTabId(newActiveTab.id);
        
        // 如果关闭的是当前活动标签，导航到新的活动标签
        if (closingTab.id === activeTabId) {
          setLocation(newActiveTab.path);
        }
      } else {
        setActiveTabId(null);
      }

      return newTabs;
    });
  }, [activeTabId, setLocation]);

  /**
   * 切换标签
   * @param tabId 要切换到的标签id
   */
  const switchTab = useCallback((tabId: string) => {
    const tabToSwitch = tabs.find(tab => tab.id === tabId);
    if (tabToSwitch) {
      setActiveTabId(tabId);
      setLocation(tabToSwitch.path);
    }
  }, [tabs, setLocation]);

  /**
   * 关闭其他标签
   * @param tabId 要保留的标签id
   */
  const closeOtherTabs = useCallback((tabId: string) => {
    setTabs(prevTabs => {
      const tabToKeep = prevTabs.find(tab => tab.id === tabId);
      if (!tabToKeep) return prevTabs;

      const newTabs = [tabToKeep];
      setActiveTabId(tabId);
      
      // 如果当前活动标签不是要保留的标签，导航到保留的标签
      if (activeTabId !== tabId) {
        setLocation(tabToKeep.path);
      }

      return newTabs;
    });
  }, [activeTabId, setLocation]);

  /**
   * 关闭全部标签
   */
  const closeAllTabs = useCallback(() => {
    setTabs([]);
    setActiveTabId(null);
  }, []);

  /**
   * 关闭左侧标签
   * @param tabId 参考标签id
   */
  const closeLeftTabs = useCallback((tabId: string) => {
    setTabs(prevTabs => {
      const index = prevTabs.findIndex(tab => tab.id === tabId);
      if (index === -1) return prevTabs;

      const newTabs = prevTabs.slice(index);
      const newActiveTab = newTabs[0];
      setActiveTabId(newActiveTab.id);
      
      // 如果当前活动标签在左侧被关闭，导航到新的活动标签
      if (!newTabs.some(tab => tab.id === activeTabId)) {
        setLocation(newActiveTab.path);
      }

      return newTabs;
    });
  }, [activeTabId, setLocation]);

  /**
   * 关闭右侧标签
   * @param tabId 参考标签id
   */
  const closeRightTabs = useCallback((tabId: string) => {
    setTabs(prevTabs => {
      const index = prevTabs.findIndex(tab => tab.id === tabId);
      if (index === -1) return prevTabs;

      const newTabs = prevTabs.slice(0, index + 1);
      const newActiveTab = newTabs[newTabs.length - 1];
      setActiveTabId(newActiveTab.id);
      
      // 如果当前活动标签在右侧被关闭，导航到新的活动标签
      if (!newTabs.some(tab => tab.id === activeTabId)) {
        setLocation(newActiveTab.path);
      }

      return newTabs;
    });
  }, [activeTabId, setLocation]);

  /**
   * 监听路由变化自动添加标签
   */
  useEffect(() => {
    addTab(location);
  }, [location, addTab]);

  /**
   * 监听语言变化，更新所有标签的标题
   */
  useEffect(() => {
    setTabs(prevTabs => {
      return prevTabs.map(tab => ({
        ...tab,
        title: getTranslatedTitleFromPath(tab.path)
      }));
    });
  }, [i18n.language, getTranslatedTitleFromPath]);

  const value = {
    tabs,
    activeTabId,
    addTab,
    closeTab,
    switchTab,
    closeOtherTabs,
    closeAllTabs,
    closeLeftTabs,
    closeRightTabs,
  };

  return (
    <TabContext.Provider value={value}>
      {children}
    </TabContext.Provider>
  );
};

/**
 * 使用标签页状态管理的钩子
 * @returns TabContext 状态和方法
 */
export const useTab = () => {
  const context = useContext(TabContext);
  if (context === undefined) {
    throw new Error('useTab must be used within a TabProvider');
  }
  return context;
};
