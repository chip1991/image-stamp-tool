/**
 * 无障碍优化工具函数
 * 用于移动端组件库的无障碍支持
 */

import { useRef, useEffect, useCallback } from 'react';

/**
 * ARIA 角色常量
 */
export const AriaRoles = {
  alert: 'alert',
  alertdialog: 'alertdialog',
  button: 'button',
  checkbox: 'checkbox',
  dialog: 'dialog',
  list: 'list',
  listitem: 'listitem',
  menu: 'menu',
  menuitem: 'menuitem',
  progressbar: 'progressbar',
  radio: 'radio',
  radiogroup: 'radiogroup',
  search: 'search',
  slider: 'slider',
  switch: 'switch',
  tab: 'tab',
  tablist: 'tablist',
  tabpanel: 'tabpanel',
  textbox: 'textbox',
  timer: 'timer',
  tooltip: 'tooltip',
  tree: 'tree',
  treeitem: 'treeitem',
} as const;

/**
 * ARIA 状态常量
 */
export const AriaStates = {
  expanded: 'aria-expanded',
  hidden: 'aria-hidden',
  invalid: 'aria-invalid',
  pressed: 'aria-pressed',
  selected: 'aria-selected',
  disabled: 'aria-disabled',
  checked: 'aria-checked',
  readonly: 'aria-readonly',
  required: 'aria-required',
  busy: 'aria-busy',
  live: 'aria-live',
  atomic: 'aria-atomic',
  relevant: 'aria-relevant',
} as const;

/**
 * 焦点管理钩子
 * 用于管理组件内部的焦点状态
 */
export function useFocusManagement() {
  const lastFocusedElement = useRef<HTMLElement | null>(null);

  /**
   * 保存当前焦点
   */
  const saveFocus = useCallback(() => {
    lastFocusedElement.current = document.activeElement as HTMLElement;
  }, []);

  /**
   * 恢复焦点
   */
  const restoreFocus = useCallback(() => {
    if (lastFocusedElement.current) {
      lastFocusedElement.current.focus();
    }
  }, []);

  /**
   * 聚焦到指定元素
   */
  const focusElement = useCallback((element: HTMLElement | null) => {
    if (element) {
      element.focus();
    }
  }, []);

  /**
   * 聚焦到第一个可聚焦元素
   */
  const focusFirst = useCallback((container: HTMLElement | null) => {
    if (!container) return;
    
    const focusableElements = container.querySelectorAll<HTMLElement>(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    
    if (focusableElements.length > 0) {
      focusableElements[0].focus();
    }
  }, []);

  /**
   * 聚焦到最后一个可聚焦元素
   */
  const focusLast = useCallback((container: HTMLElement | null) => {
    if (!container) return;
    
    const focusableElements = container.querySelectorAll<HTMLElement>(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    
    if (focusableElements.length > 0) {
      focusableElements[focusableElements.length - 1].focus();
    }
  }, []);

  return {
    saveFocus,
    restoreFocus,
    focusElement,
    focusFirst,
    focusLast,
  };
}

/**
 * 键盘导航钩子
 * 用于处理键盘事件
 */
export function useKeyboardNavigation() {
  /**
   * 处理 Tab 键导航
   */
  const handleTabKey = useCallback((
    event: React.KeyboardEvent,
    container: HTMLElement | null,
    onFocusFirst?: () => void,
    onFocusLast?: () => void
  ) => {
    if (!container) return;
    
    const focusableElements = container.querySelectorAll<HTMLElement>(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    
    if (focusableElements.length === 0) return;

    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];
    const activeElement = document.activeElement as HTMLElement;

    if (event.shiftKey && activeElement === firstElement) {
      event.preventDefault();
      if (onFocusLast) {
        onFocusLast();
      } else {
        lastElement.focus();
      }
    } else if (!event.shiftKey && activeElement === lastElement) {
      event.preventDefault();
      if (onFocusFirst) {
        onFocusFirst();
      } else {
        firstElement.focus();
      }
    }
  }, []);

  /**
   * 处理方向键导航
   */
  const handleArrowKeys = useCallback((
    event: React.KeyboardEvent,
    items: HTMLElement[],
    currentIndex: number,
    onIndexChange: (index: number) => void
  ) => {
    let newIndex = currentIndex;

    switch (event.key) {
      case 'ArrowUp':
      case 'ArrowLeft':
        event.preventDefault();
        newIndex = Math.max(0, currentIndex - 1);
        break;
      case 'ArrowDown':
      case 'ArrowRight':
        event.preventDefault();
        newIndex = Math.min(items.length - 1, currentIndex + 1);
        break;
      case 'Home':
        event.preventDefault();
        newIndex = 0;
        break;
      case 'End':
        event.preventDefault();
        newIndex = items.length - 1;
        break;
    }

    if (newIndex !== currentIndex) {
      onIndexChange(newIndex);
      items[newIndex]?.focus();
    }
  }, []);

  /**
   * 处理 Escape 键
   */
  const handleEscapeKey = useCallback((
    event: React.KeyboardEvent,
    onEscape: () => void
  ) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      onEscape();
    }
  }, []);

  /**
   * 处理 Enter/Space 键
   */
  const handleActivationKeys = useCallback((
    event: React.KeyboardEvent,
    onActivate: () => void
  ) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onActivate();
    }
  }, []);

  return {
    handleTabKey,
    handleArrowKeys,
    handleEscapeKey,
    handleActivationKeys,
  };
}

/**
 * 实时区域钩子
 * 用于向屏幕阅读器宣布内容变化
 */
export function useLiveRegion() {
  const liveRegionRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const div = document.createElement('div');
    div.setAttribute('role', 'status');
    div.setAttribute('aria-live', 'polite');
    div.setAttribute('aria-atomic', 'true');
    div.className = 'sr-only';
    div.style.position = 'absolute';
    div.style.width = '1px';
    div.style.height = '1px';
    div.style.padding = '0';
    div.style.margin = '-1px';
    div.style.overflow = 'hidden';
    div.style.clip = 'rect(0, 0, 0, 0)';
    div.style.whiteSpace = 'nowrap';
    div.style.border = '0';
    
    document.body.appendChild(div);
    liveRegionRef.current = div;

    return () => {
      if (liveRegionRef.current) {
        document.body.removeChild(liveRegionRef.current);
      }
    };
  }, []);

  /**
   * 宣布消息
   */
  const announce = useCallback((message: string) => {
    if (liveRegionRef.current) {
      liveRegionRef.current.textContent = message;
      setTimeout(() => {
        if (liveRegionRef.current) {
          liveRegionRef.current.textContent = '';
        }
      }, 1000);
    }
  }, []);

  return { announce };
}

/**
 * 获取无障碍属性
 */
export function getA11yProps(options: {
  role?: string;
  label?: string;
  labelledby?: string;
  describedby?: string;
  expanded?: boolean;
  hidden?: boolean;
  invalid?: boolean;
  pressed?: boolean;
  selected?: boolean;
  disabled?: boolean;
  checked?: boolean | 'mixed';
  readonly?: boolean;
  required?: boolean;
  busy?: boolean;
  live?: 'off' | 'polite' | 'assertive';
  atomic?: boolean;
  relevant?: string;
  modal?: boolean;
}) {
  const props: Record<string, any> = {};

  if (options.role) props.role = options.role;
  if (options.label) props['aria-label'] = options.label;
  if (options.labelledby) props['aria-labelledby'] = options.labelledby;
  if (options.describedby) props['aria-describedby'] = options.describedby;
  if (options.expanded !== undefined) props['aria-expanded'] = options.expanded;
  if (options.hidden !== undefined) props['aria-hidden'] = options.hidden;
  if (options.invalid !== undefined) props['aria-invalid'] = options.invalid;
  if (options.pressed !== undefined) props['aria-pressed'] = options.pressed;
  if (options.selected !== undefined) props['aria-selected'] = options.selected;
  if (options.disabled !== undefined) props['aria-disabled'] = options.disabled;
  if (options.checked !== undefined) props['aria-checked'] = options.checked;
  if (options.readonly !== undefined) props['aria-readonly'] = options.readonly;
  if (options.required !== undefined) props['aria-required'] = options.required;
  if (options.busy !== undefined) props['aria-busy'] = options.busy;
  if (options.live) props['aria-live'] = options.live;
  if (options.atomic !== undefined) props['aria-atomic'] = options.atomic;
  if (options.relevant) props['aria-relevant'] = options.relevant;
  if (options.modal) props['aria-modal'] = true;

  return props;
}

// SkipLink组件已移除，建议在组件文件中实现

export default {
  AriaRoles,
  AriaStates,
  useFocusManagement,
  useKeyboardNavigation,
  useLiveRegion,
  getA11yProps,
};
