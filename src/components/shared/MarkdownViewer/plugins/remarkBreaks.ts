import { visit } from 'unist-util-visit';

/**
 * A simple remark plugin to convert newlines to breaks.
 * This mimics GitHub's behavior where newlines in paragraphs are treated as hard breaks.
 */
export default function remarkBreaks() {
  return (tree: any) => {
    visit(tree, 'text', (node, index, parent) => {
      if (parent.type === 'paragraph' && node.value && node.value.includes('\n')) {
        const parts = node.value.split('\n');
        const newNodes = [];
        
        for (let i = 0; i < parts.length; i++) {
          if (parts[i]) {
            newNodes.push({ type: 'text', value: parts[i] });
          }
          if (i < parts.length - 1) {
            newNodes.push({ type: 'break' });
          }
        }
        
        if (newNodes.length > 0 && index !== undefined) {
          parent.children.splice(index, 1, ...newNodes);
          return index + newNodes.length;
        }
      }
    });
  };
}
