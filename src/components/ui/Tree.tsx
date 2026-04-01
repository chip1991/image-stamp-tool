import React, { useState } from 'react';
import { cn } from '@/utils/cn';
import { ChevronRight, ChevronDown, Folder, File } from 'lucide-react';
import { Checkbox } from '@/components/ui/Checkbox';

export interface TreeNode {
  id: string;
  name: string;
  children?: TreeNode[];
  [key: string]: any;
}

export interface TreeProps {
  treeData: TreeNode[];
  checkable?: boolean;
  checkedKeys?: string[];
  onCheck?: (checkedKeys: string[]) => void;
  selectedKeys?: string[];
  onSelect?: (selectedKeys: string[], info: { node: TreeNode, selected: boolean }) => void;
  titleRender?: (node: TreeNode) => React.ReactNode;
  className?: string;
}

const TreeNodeItem: React.FC<{
  node: TreeNode;
  level: number;
  checkable?: boolean;
  checkedKeys: string[];
  onCheck: (node: TreeNode, checked: boolean) => void;
  selectedKeys: string[];
  onSelect: (node: TreeNode, selected: boolean) => void;
  titleRender?: (node: TreeNode) => React.ReactNode;
}> = ({ node, level, checkable, checkedKeys, onCheck, selectedKeys, onSelect, titleRender }) => {
  const [expanded, setExpanded] = useState(true);
  const hasChildren = node.children && node.children.length > 0;
  const isChecked = checkedKeys.includes(node.id);
  const isSelected = selectedKeys.includes(node.id);

  const handleCheck = (checked: boolean) => {
    onCheck(node, checked);
  };

  const handleSelect = (e: React.MouseEvent) => {
    e.stopPropagation();
    onSelect(node, !isSelected);
  };

  const handleExpand = (e: React.MouseEvent) => {
    e.stopPropagation();
    setExpanded(!expanded);
  };

  return (
    <div className="select-none">
      <div 
        className={cn(
          "flex items-center py-1.5 px-2 hover:bg-gray-100 rounded-md cursor-pointer transition-colors group",
          isSelected && "bg-blue-50 hover:bg-blue-100",
          level > 0 && "ml-6"
        )}
        onClick={handleSelect}
      >
        <span 
          className={cn(
            "mr-1 w-5 h-5 flex items-center justify-center text-gray-400 hover:text-gray-600 transition-colors cursor-pointer",
            !hasChildren && "invisible"
          )}
          onClick={handleExpand}
        >
          {expanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
        </span>
        
        {checkable && (
          <div className="mr-2" onClick={(e) => e.stopPropagation()}>
            <Checkbox 
              checked={isChecked} 
              onCheckedChange={handleCheck}
            />
          </div>
        )}

        <span className={cn("mr-2", isSelected ? "text-blue-600" : "text-blue-500")}>
          {hasChildren ? <Folder className="w-4 h-4" /> : <File className="w-4 h-4" />}
        </span>
        
        <div className="flex-1">
          {titleRender ? titleRender(node) : (
            <span className={cn(
              "text-sm font-medium",
              isSelected ? "text-blue-700" : "text-gray-700"
            )}>{node.name}</span>
          )}
        </div>
      </div>

      {hasChildren && expanded && (
        <div className="animate-in fade-in-50 slide-in-from-top-1 duration-200">
          {node.children!.map(child => (
            <TreeNodeItem 
              key={child.id} 
              node={child} 
              level={level + 1} 
              checkable={checkable}
              checkedKeys={checkedKeys}
              onCheck={onCheck}
              selectedKeys={selectedKeys}
              onSelect={onSelect}
              titleRender={titleRender}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export const Tree: React.FC<TreeProps> = ({ 
  treeData, 
  checkable = false, 
  checkedKeys = [], 
  onCheck,
  selectedKeys = [],
  onSelect,
  titleRender,
  className 
}) => {
  
  // Helper to get all descendant IDs
  const getDescendantIds = (node: TreeNode): string[] => {
    let ids: string[] = [];
    if (node.children) {
      node.children.forEach(child => {
        ids.push(child.id);
        ids = [...ids, ...getDescendantIds(child)];
      });
    }
    return ids;
  };

  const handleNodeCheck = (node: TreeNode, checked: boolean) => {
    if (!onCheck) return;
    
    const newCheckedKeys = new Set(checkedKeys);
    const descendantIds = getDescendantIds(node);

    if (checked) {
      // Check node and all descendants
      newCheckedKeys.add(node.id);
      descendantIds.forEach(id => newCheckedKeys.add(id));
    } else {
      // Uncheck node and all descendants
      newCheckedKeys.delete(node.id);
      descendantIds.forEach(id => newCheckedKeys.delete(id));
    }

    onCheck(Array.from(newCheckedKeys));
  };

  const handleNodeSelect = (node: TreeNode, selected: boolean) => {
    if (!onSelect) return;
    
    const newSelectedKeys = new Set(selectedKeys);
    // Default to single select behavior if not specified, but here we just toggle
    // Actually, usually tree selection is single by default unless multiple mode
    // Let's assume the parent controls it via selectedKeys, so we just calculate the new state
    // But commonly, clicking a node selects it (and deselects others if single mode).
    // Let's implement multi-select logic here for flexibility, or maybe just pass the node?
    // Let's stick to the prop definition: (selectedKeys, info)
    
    // Simple toggle logic for now
    if (selected) {
      // If we want single select by default, we should clear others. 
      // But let's support multiple selection if the parent wants, 
      // usually parent will set selectedKeys to [node.id] if single select.
      // So here we just add/remove.
      newSelectedKeys.add(node.id);
    } else {
      newSelectedKeys.delete(node.id);
    }

    onSelect(Array.from(newSelectedKeys), { node, selected });
  };

  return (
    <div className={cn("p-2 border rounded-md bg-white", className)}>
      {treeData.map(node => (
        <TreeNodeItem 
          key={node.id} 
          node={node} 
          level={0} 
          checkable={checkable}
          checkedKeys={checkedKeys}
          onCheck={handleNodeCheck}
          selectedKeys={selectedKeys}
          onSelect={handleNodeSelect}
          titleRender={titleRender}
        />
      ))}
    </div>
  );
};
