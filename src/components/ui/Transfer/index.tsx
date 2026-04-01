import React, { useState, useMemo } from 'react';
import { cn } from '@/utils/cn';
import { Input } from '../Input';
import { Checkbox } from '../Checkbox';
import { Button } from '../Button';
import { ChevronLeft, ChevronRight } from 'lucide-react';

/**
 * 穿梭框选项接口
 */
export interface TransferItem {
  key: string;
  title: string;
  description?: string;
  disabled?: boolean;
}

/**
 * 穿梭框组件属性接口
 */
export interface TransferProps {
  dataSource: TransferItem[];
  targetKeys?: string[];
  onChange?: (targetKeys: string[], direction: 'left' | 'right', moveKeys: string[]) => void;
  titles?: [string, string];
  operations?: [string, string];
  showSearch?: boolean;
  filterOption?: (inputValue: string, item: TransferItem) => boolean;
  pagination?: boolean | { pageSize: number };
  render?: (item: TransferItem) => React.ReactNode;
  className?: string;
  leftFooter?: React.ReactNode;
  rightFooter?: React.ReactNode;
}

/**
 * 穿梭框列表组件属性接口
 */
interface TransferListProps {
  title: string;
  dataSource: TransferItem[];
  selectedKeys: string[];
  onSelect: (keys: string[]) => void;
  showSearch: boolean;
  searchValue: string;
  onSearch: (value: string) => void;
  render?: (item: TransferItem) => React.ReactNode;
  footer?: React.ReactNode;
}

/**
 * 穿梭框列表组件
 * 用于显示左侧和右侧的可选/已选列表
 */
const TransferList: React.FC<TransferListProps> = ({
  title,
  dataSource,
  selectedKeys,
  onSelect,
  showSearch,
  searchValue,
  onSearch,
  render,
  footer,
}) => {
  /**
   * 处理全选/反选
   */
  const handleToggleAll = (checked: boolean) => {
    if (checked) {
      const allKeys = dataSource.filter(item => !item.disabled).map(item => item.key);
      onSelect(allKeys);
    } else {
      onSelect([]);
    }
  };

  /**
   * 处理单个选项的选中/取消选中
   */
  const handleItemCheck = (item: TransferItem, checked: boolean | 'indeterminate') => {
    if (item.disabled) return;
    
    if (checked) {
      onSelect([...selectedKeys, item.key]);
    } else {
      onSelect(selectedKeys.filter(key => key !== item.key));
    }
  };

  // 计算全选状态
  const allChecked = dataSource.length > 0 && 
    dataSource.filter(item => !item.disabled).every(item => selectedKeys.includes(item.key));
  const someChecked = selectedKeys.length > 0 && !allChecked;

  return (
    <div className="w-64 border rounded-lg bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
      {/* 头部 */}
      <div className="p-3 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between">
          <Checkbox
            checked={allChecked ? true : someChecked ? 'indeterminate' : false}
            onCheckedChange={handleToggleAll}
          />
          <span className="text-sm font-medium text-gray-900 dark:text-gray-100">
            {title} ({selectedKeys.length}/{dataSource.length})
          </span>
        </div>
        {showSearch && (
          <Input
            value={searchValue}
            onChange={(e) => onSearch(e.target.value)}
            placeholder="搜索"
            className="mt-2"
          />
        )}
      </div>
      
      {/* 列表 */}
      <div className="h-80 overflow-auto p-2">
        {dataSource.length === 0 ? (
          <div className="flex items-center justify-center h-full text-gray-500 dark:text-gray-400 text-sm">
            暂无数据
          </div>
        ) : (
          dataSource.map(item => (
            <div 
              key={item.key} 
              className="py-1"
            >
              <Checkbox
                checked={selectedKeys.includes(item.key)}
                disabled={item.disabled}
                onCheckedChange={(checked) => handleItemCheck(item, checked)}
              >
                <div className="flex flex-col">
                  <span className="text-sm text-gray-900 dark:text-gray-100">
                    {render ? render(item) : item.title}
                  </span>
                  {item.description && (
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                      {item.description}
                    </span>
                  )}
                </div>
              </Checkbox>
            </div>
          ))
        )}
      </div>

      {/* 底部 */}
      {footer && (
        <div className="p-3 border-t border-gray-200 dark:border-gray-700">
          {footer}
        </div>
      )}
    </div>
  );
};

/**
 * 穿梭框组件
 * 用于权限分配、角色配置等双向选择场景
 */
export const Transfer: React.FC<TransferProps> = ({
  dataSource,
  targetKeys = [],
  onChange,
  titles = ['待选', '已选'],
  operations = ['移除', '添加'],
  showSearch = false,
  filterOption,
  render,
  className,
  leftFooter,
  rightFooter,
}) => {
  const [leftSelectedKeys, setLeftSelectedKeys] = useState<string[]>([]);
  const [rightSelectedKeys, setRightSelectedKeys] = useState<string[]>([]);
  const [leftSearchValue, setLeftSearchValue] = useState('');
  const [rightSearchValue, setRightSearchValue] = useState('');

  /**
   * 分离左右两侧数据
   */
  const { leftDataSource, rightDataSource } = useMemo(() => {
    const left: TransferItem[] = [];
    const right: TransferItem[] = [];
    
    dataSource.forEach(item => {
      if (targetKeys.includes(item.key)) {
        right.push(item);
      } else {
        left.push(item);
      }
    });
    
    return { leftDataSource: left, rightDataSource: right };
  }, [dataSource, targetKeys]);

  /**
   * 过滤数据（搜索）
   */
  const filterDataSource = (data: TransferItem[], searchValue: string) => {
    if (!searchValue) return data;
    return data.filter(item => {
      if (filterOption) {
        return filterOption(searchValue, item);
      }
      return item.title.toLowerCase().includes(searchValue.toLowerCase());
    });
  };

  /**
   * 移动选中项到右侧
   */
  const moveToRight = () => {
    if (leftSelectedKeys.length === 0) return;
    
    const newTargetKeys = [...targetKeys, ...leftSelectedKeys];
    onChange?.(newTargetKeys, 'right', leftSelectedKeys);
    setLeftSelectedKeys([]);
  };

  /**
   * 移动选中项到左侧
   */
  const moveToLeft = () => {
    if (rightSelectedKeys.length === 0) return;
    
    const newTargetKeys = targetKeys.filter(key => !rightSelectedKeys.includes(key));
    onChange?.(newTargetKeys, 'left', rightSelectedKeys);
    setRightSelectedKeys([]);
  };

  return (
    <div className={cn('flex items-center gap-4', className)}>
      {/* 左侧列表 */}
      <TransferList
        title={titles[0]}
        dataSource={filterDataSource(leftDataSource, leftSearchValue)}
        selectedKeys={leftSelectedKeys}
        onSelect={setLeftSelectedKeys}
        showSearch={showSearch}
        searchValue={leftSearchValue}
        onSearch={setLeftSearchValue}
        render={render}
        footer={leftFooter}
      />
      
      {/* 操作按钮 */}
      <div className="flex flex-col gap-2">
        <Button
          onClick={moveToRight}
          disabled={leftSelectedKeys.length === 0}
          size="sm"
        >
          {operations[1]}
          <ChevronRight className="ml-1 h-4 w-4" />
        </Button>
        <Button
          onClick={moveToLeft}
          disabled={rightSelectedKeys.length === 0}
          size="sm"
        >
          <ChevronLeft className="mr-1 h-4 w-4" />
          {operations[0]}
        </Button>
      </div>
      
      {/* 右侧列表 */}
      <TransferList
        title={titles[1]}
        dataSource={filterDataSource(rightDataSource, rightSearchValue)}
        selectedKeys={rightSelectedKeys}
        onSelect={setRightSelectedKeys}
        showSearch={showSearch}
        searchValue={rightSearchValue}
        onSearch={setRightSearchValue}
        render={render}
        footer={rightFooter}
      />
    </div>
  );
};
