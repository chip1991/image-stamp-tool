import React, { useState, useMemo, useEffect } from 'react';
import { cn } from '@/utils/cn';
import { Input } from '../Input';
import { Button } from '../Button';
import { ChevronDown, Search, X, Check, Folder, File } from 'lucide-react';

/**
 * 树形选择节点接口
 */
export interface TreeSelectNode {
  value: string;
  label: string;
  children?: TreeSelectNode[];
  disabled?: boolean;
  [key: string]: any;
}

/**
 * 树形选择组件属性接口
 */
export interface TreeSelectProps {
  treeData: TreeSelectNode[];
  value?: string | string[];
  defaultValue?: string | string[];
  onChange?: (value: string | string[]) => void;
  placeholder?: string;
  disabled?: boolean;
  multiple?: boolean;
  showSearch?: boolean;
  searchPlaceholder?: string;
  filterTreeNode?: (inputValue: string, node: TreeSelectNode) => boolean;
  allowClear?: boolean;
  className?: string;
  treeDefaultExpandAll?: boolean;
  treeDefaultExpandedKeys?: string[];
}

/**
 * 树形选择组件
 * 用于组织架构、部门选择等树形结构选择场景
 */
export const TreeSelect: React.FC<TreeSelectProps> = ({
  treeData,
  value,
  defaultValue,
  onChange,
  placeholder = '请选择',
  disabled = false,
  multiple = false,
  showSearch = false,
  searchPlaceholder = '搜索...',
  filterTreeNode,
  allowClear = true,
  className,
  treeDefaultExpandAll = false,
  treeDefaultExpandedKeys = [],
}) => {
  const [open, setOpen] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const [expandedKeys, setExpandedKeys] = useState<string[]>(
    treeDefaultExpandAll ? getAllKeys(treeData) : treeDefaultExpandedKeys
  );
  const [internalValue, setInternalValue] = useState<string | string[]>(
    value !== undefined ? value : defaultValue !== undefined ? defaultValue : multiple ? [] : ''
  );

  /**
   * 同步受控值
   */
  useEffect(() => {
    if (value !== undefined) {
      setInternalValue(value);
    }
  }, [value]);

  /**
   * 获取所有节点的key
   */
  function getAllKeys(nodes: TreeSelectNode[]): string[] {
    let keys: string[] = [];
    nodes.forEach(node => {
      keys.push(node.value);
      if (node.children) {
        keys = [...keys, ...getAllKeys(node.children)];
      }
    });
    return keys;
  }

  /**
   * 扁平化树形数据用于查找
   */
  const flattenTree = useMemo(() => {
    const result: TreeSelectNode[] = [];
    
    function traverse(nodes: TreeSelectNode[]) {
      nodes.forEach(node => {
        result.push(node);
        if (node.children && node.children.length > 0) {
          traverse(node.children);
        }
      });
    }
    
    traverse(treeData);
    return result;
  }, [treeData]);

  /**
   * 过滤树形数据
   */
  const filteredTreeData = useMemo(() => {
    if (!searchValue) return treeData;

    function filterNodes(nodes: TreeSelectNode[]): TreeSelectNode[] {
      const result: TreeSelectNode[] = [];
      
      nodes.forEach(node => {
        const isMatch = filterTreeNode 
          ? filterTreeNode(searchValue, node)
          : node.label.toLowerCase().includes(searchValue.toLowerCase());
        
        const filteredChildren = node.children ? filterNodes(node.children) : [];
        
        if (isMatch || filteredChildren.length > 0) {
          result.push({
            ...node,
            children: filteredChildren.length > 0 ? filteredChildren : node.children,
          });
        }
      });
      
      return result;
    }

    return filterNodes(treeData);
  }, [treeData, searchValue, filterTreeNode]);

  /**
   * 获取显示的标签
   */
  const displayLabel = useMemo(() => {
    if (multiple) {
      const values = Array.isArray(internalValue) ? internalValue : [];
      if (values.length === 0) return '';
      const selectedNodes = flattenTree.filter(node => values.includes(node.value));
      return selectedNodes.map(node => node.label).join(', ');
    } else {
      const singleValue = typeof internalValue === 'string' ? internalValue : '';
      const selectedNode = flattenTree.find(node => node.value === singleValue);
      return selectedNode ? selectedNode.label : '';
    }
  }, [internalValue, multiple, flattenTree]);

  /**
   * 处理节点选择
   */
  const handleNodeSelect = (node: TreeSelectNode) => {
    if (node.disabled) return;

    let newValue: string | string[];
    
    if (multiple) {
      const currentValues = Array.isArray(internalValue) ? [...internalValue] : [];
      if (currentValues.includes(node.value)) {
        newValue = currentValues.filter(v => v !== node.value);
      } else {
        newValue = [...currentValues, node.value];
      }
    } else {
      newValue = node.value;
      setOpen(false);
    }

    if (value === undefined) {
      setInternalValue(newValue);
    }
    onChange?.(newValue);
  };

  /**
   * 处理清空
   */
  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    const newValue = multiple ? [] : '';
    if (value === undefined) {
      setInternalValue(newValue);
    }
    onChange?.(newValue);
    setSearchValue('');
  };

  /**
   * 检查节点是否选中
   */
  const isNodeSelected = (node: TreeSelectNode) => {
    if (multiple) {
      const values = Array.isArray(internalValue) ? internalValue : [];
      return values.includes(node.value);
    } else {
      return internalValue === node.value;
    }
  };

  /**
   * 切换节点展开状态
   */
  const toggleExpand = (nodeValue: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setExpandedKeys(prev => {
      if (prev.includes(nodeValue)) {
        return prev.filter(k => k !== nodeValue);
      } else {
        return [...prev, nodeValue];
      }
    });
  };

  /**
   * 渲染树节点
   */
  const renderTreeNode = (nodes: TreeSelectNode[], level: number = 0) => {
    return nodes.map(node => {
      const hasChildren = node.children && node.children.length > 0;
      const isExpanded = expandedKeys.includes(node.value);
      const isSelected = isNodeSelected(node);

      return (
        <div key={node.value}>
          <div
            className={cn(
              'flex items-center px-2 py-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer rounded-md transition-colors',
              isSelected && 'bg-blue-50 dark:bg-blue-900/30',
              node.disabled && 'opacity-50 cursor-not-allowed',
              level > 0 && 'ml-4'
            )}
            onClick={() => handleNodeSelect(node)}
          >
            <span
              className={cn(
                'mr-1 w-5 h-5 flex items-center justify-center text-gray-400 hover:text-gray-600 transition-colors cursor-pointer',
                !hasChildren && 'invisible'
              )}
              onClick={(e) => toggleExpand(node.value, e)}
            >
              {isExpanded ? (
                <ChevronDown className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4 -rotate-90" />
              )}
            </span>
            
            <span className="mr-2 text-gray-500">
              {hasChildren ? <Folder className="w-4 h-4" /> : <File className="w-4 h-4" />}
            </span>
            
            <span className="flex-1 text-sm text-gray-700 dark:text-gray-300">
              {node.label}
            </span>
            
            {isSelected && (
              <Check className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            )}
          </div>
          
          {hasChildren && isExpanded && (
            <div>
              {renderTreeNode(node.children!, level + 1)}
            </div>
          )}
        </div>
      );
    });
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
            !displayLabel && 'text-gray-400 dark:text-gray-500'
          )}>
            {displayLabel || placeholder}
          </span>
          <div className="flex items-center gap-1">
            {allowClear && displayLabel && !disabled && (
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
        <div className="absolute z-50 w-full mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-md shadow-lg">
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
          
          <div className="max-h-80 overflow-auto p-2">
            {filteredTreeData.length === 0 ? (
              <div className="flex items-center justify-center py-8 text-gray-500 dark:text-gray-400 text-sm">
                暂无数据
              </div>
            ) : (
              renderTreeNode(filteredTreeData)
            )}
          </div>
        </div>
      )}
    </div>
  );
};
