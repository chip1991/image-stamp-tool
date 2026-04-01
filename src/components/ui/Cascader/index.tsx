import React, { useState, useMemo, useEffect } from 'react';
import { cn } from '@/utils/cn';
import { Input } from '../Input';
import { Button } from '../Button';
import { ChevronDown, Search, X, ChevronRight } from 'lucide-react';

/**
 * 级联选择节点接口
 */
export interface CascaderOption {
  value: string;
  label: string;
  children?: CascaderOption[];
  disabled?: boolean;
  [key: string]: any;
}

/**
 * 级联选择组件属性接口
 */
export interface CascaderProps {
  options: CascaderOption[];
  value?: string[];
  defaultValue?: string[];
  onChange?: (value: string[]) => void;
  placeholder?: string;
  disabled?: boolean;
  showSearch?: boolean;
  searchPlaceholder?: string;
  filterOption?: (inputValue: string, path: CascaderOption[]) => boolean;
  allowClear?: boolean;
  changeOnSelect?: boolean;
  expandTrigger?: 'click' | 'hover';
  dropdownClassName?: string;
  className?: string;
  displayRender?: (labels: string[]) => React.ReactNode;
}

/**
 * 级联选择组件
 * 用于省市区选择、商品分类选择等多级级联选择场景
 */
export const Cascader: React.FC<CascaderProps> = ({
  options,
  value,
  defaultValue,
  onChange,
  placeholder = '请选择',
  disabled = false,
  showSearch = false,
  searchPlaceholder = '搜索...',
  filterOption,
  allowClear = true,
  changeOnSelect = false,
  expandTrigger = 'click',
  dropdownClassName,
  className,
  displayRender,
}) => {
  const [open, setOpen] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const [activePath, setActivePath] = useState<string[]>([]);
  const [internalValue, setInternalValue] = useState<string[]>(
    value !== undefined ? value : defaultValue !== undefined ? defaultValue : []
  );

  /**
   * 同步受控值
   */
  useEffect(() => {
    if (value !== undefined) {
      setInternalValue(value);
      if (value.length > 0) {
        setActivePath(value);
      }
    }
  }, [value]);

  /**
   * 根据值路径获取节点路径
   */
  const getPathByValue = useMemo(() => {
    return (targetValue: string[]): CascaderOption[] => {
      const path: CascaderOption[] = [];
      
      function findPath(nodes: CascaderOption[], level: number = 0): boolean {
        if (level >= targetValue.length) return true;
        
        for (const node of nodes) {
          if (node.value === targetValue[level]) {
            path.push(node);
            if (node.children && findPath(node.children, level + 1)) {
              return true;
            }
            if (level === targetValue.length - 1) {
              return true;
            }
            path.pop();
          }
        }
        return false;
      }
      
      findPath(options);
      return path;
    };
  }, [options]);

  /**
   * 获取显示的标签
   */
  const displayLabels = useMemo(() => {
    const path = getPathByValue(internalValue);
    return path.map(node => node.label);
  }, [internalValue, getPathByValue]);

  /**
   * 获取显示的内容
   */
  const displayContent = useMemo(() => {
    if (displayLabels.length === 0) return null;
    if (displayRender) {
      return displayRender(displayLabels);
    }
    return displayLabels.join(' / ');
  }, [displayLabels, displayRender]);

  /**
   * 过滤选项（搜索）
   */
  const filteredOptions = useMemo(() => {
    if (!searchValue) return null;

    const matchedPaths: CascaderOption[][] = [];

    function traverse(nodes: CascaderOption[], currentPath: CascaderOption[] = []) {
      for (const node of nodes) {
        const newPath = [...currentPath, node];
        
        const isMatch = filterOption
          ? filterOption(searchValue, newPath)
          : newPath.some(n => n.label.toLowerCase().includes(searchValue.toLowerCase()));
        
        if (isMatch) {
          matchedPaths.push(newPath);
        }
        
        if (node.children) {
          traverse(node.children, newPath);
        }
      }
    }

    traverse(options);

    return matchedPaths;
  }, [options, searchValue, filterOption]);

  /**
   * 处理选项选择
   */
  const handleOptionSelect = (node: CascaderOption, level: number) => {
    if (node.disabled) return;

    const newValue = [...activePath.slice(0, level), node.value];
    
    if (node.children && node.children.length > 0 && !changeOnSelect) {
      setActivePath(newValue);
      return;
    }

    const finalValue = newValue;
    if (value === undefined) {
      setInternalValue(finalValue);
    }
    onChange?.(finalValue);
    setOpen(false);
    setSearchValue('');
  };

  /**
   * 处理搜索结果选择
   */
  const handleSearchResultSelect = (path: CascaderOption[]) => {
    const newValue = path.map(node => node.value);
    if (value === undefined) {
      setInternalValue(newValue);
    }
    onChange?.(newValue);
    setOpen(false);
    setSearchValue('');
  };

  /**
   * 处理清空
   */
  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    const newValue: string[] = [];
    if (value === undefined) {
      setInternalValue(newValue);
    }
    onChange?.(newValue);
    setActivePath([]);
    setSearchValue('');
  };

  /**
   * 处理鼠标悬停
   */
  const handleOptionHover = (node: CascaderOption, level: number) => {
    if (expandTrigger === 'hover' && !node.disabled && node.children && node.children.length > 0) {
      setActivePath([...activePath.slice(0, level), node.value]);
    }
  };

  /**
   * 获取某一级别的选项
   */
  const getOptionsAtLevel = (level: number): CascaderOption[] => {
    let currentOptions = options;
    for (let i = 0; i < level; i++) {
      const value = activePath[i];
      const node = currentOptions.find(n => n.value === value);
      if (!node || !node.children) return [];
      currentOptions = node.children;
    }
    return currentOptions;
  };

  /**
   * 获取当前的级别数量
   */
  const getLevelCount = (): number => {
    let count = 1;
    let currentOptions = options;
    
    for (const value of activePath) {
      const node = currentOptions.find(n => n.value === value);
      if (node && node.children && node.children.length > 0) {
        count++;
        currentOptions = node.children;
      } else {
        break;
      }
    }
    
    return count;
  };

  /**
   * 渲染选项列
   */
  const renderOptionColumn = (level: number) => {
    const optionsAtLevel = getOptionsAtLevel(level);
    const activeValue = activePath[level];

    return (
      <div key={level} className="w-48 border-r border-gray-200 dark:border-gray-700 last:border-r-0">
        <div className="max-h-80 overflow-auto">
          {optionsAtLevel.map(node => {
            const isSelected = activeValue === node.value;
            const hasChildren = node.children && node.children.length > 0;

            return (
              <div
                key={node.value}
                className={cn(
                  'flex items-center justify-between px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer transition-colors',
                  isSelected && 'bg-blue-50 dark:bg-blue-900/30',
                  node.disabled && 'opacity-50 cursor-not-allowed'
                )}
                onClick={() => handleOptionSelect(node, level)}
                onMouseEnter={() => handleOptionHover(node, level)}
              >
                <span className="text-sm text-gray-700 dark:text-gray-300">
                  {node.label}
                </span>
                {hasChildren && (
                  <ChevronRight className="w-4 h-4 text-gray-400" />
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  /**
   * 渲染搜索结果
   */
  const renderSearchResults = () => {
    if (!filteredOptions) return null;

    return (
      <div className="max-h-80 overflow-auto">
        {filteredOptions.length === 0 ? (
          <div className="flex items-center justify-center py-8 text-gray-500 dark:text-gray-400 text-sm">
            无匹配结果
          </div>
        ) : (
          filteredOptions.map((path, index) => (
            <div
              key={index}
              className="px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer transition-colors"
              onClick={() => handleSearchResultSelect(path)}
            >
              <div className="flex items-center gap-1">
                {path.map((node, nodeIndex) => (
                  <React.Fragment key={node.value}>
                    <span className="text-sm text-gray-700 dark:text-gray-300">
                      {node.label}
                    </span>
                    {nodeIndex < path.length - 1 && (
                      <span className="text-gray-400">/</span>
                    )}
                  </React.Fragment>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    );
  };

  return (
    <div className={cn('relative', className)}>
      <div className="relative">
        <Button
          variant="outline"
          className="w-full justify-between bg-white dark:bg-gray-800"
          disabled={disabled}
          onClick={() => setOpen(!open)}
        >
          <span className={cn(
            'truncate',
            !displayContent && 'text-gray-400 dark:text-gray-500'
          )}>
            {displayContent || placeholder}
          </span>
          <div className="flex items-center gap-1">
            {allowClear && displayContent && !disabled && (
              <span
                className="h-4 w-4 text-gray-400 hover:text-gray-600"
                onClick={handleClear}
              >
                <X className="h-4 w-4" />
              </span>
            )}
            <ChevronDown className="h-4 w-4 shrink-0 opacity-50" />
          </div>
        </Button>
      </div>
      
      {open && (
        <div className={cn('absolute z-50 w-full mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-md shadow-lg p-0', dropdownClassName)}>
          {showSearch && (
            <div className="p-2 border-b border-gray-200 dark:border-gray-700">
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-gray-400" />
                <Input
                  placeholder={searchPlaceholder}
                  value={searchValue}
                  onChange={(e) => setSearchValue(e.target.value)}
                  className="pl-8"
                />
              </div>
            </div>
          )}
          
          {searchValue ? (
            renderSearchResults()
          ) : (
            <div className="flex">
              {Array.from({ length: getLevelCount() }, (_, i) => renderOptionColumn(i))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
