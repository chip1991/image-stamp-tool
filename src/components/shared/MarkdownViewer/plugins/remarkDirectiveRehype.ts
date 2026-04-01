import { visit } from 'unist-util-visit';

export default function remarkDirectiveRehype() {
  return (tree: any) => {
    visit(tree, (node) => {
      if (
        node.type === 'containerDirective' ||
        node.type === 'leafDirective' ||
        node.type === 'textDirective'
      ) {
        const data = node.data || (node.data = {});
        const attributes = node.attributes || {};
        const name = node.name;

        if (name === 'block-1') {
          data.hName = 'div';
          data.hProperties = {
            className: ['border', 'rounded-lg', 'p-6', 'shadow-sm', 'my-6', 'bg-card', 'prose-img:my-0'],
            ...attributes,
          };
        } else if (name === 'block-2') {
          data.hName = 'div';
          data.hProperties = {
            className: ['text-center', 'p-6', 'my-6', 'bg-primary/5', 'rounded-lg'],
            ...attributes,
          };
        } else if (name === 'block-3') {
          data.hName = 'div';
          data.hProperties = {
            className: ['grid', 'grid-cols-1', 'md:grid-cols-2', 'gap-4', 'my-6'],
            ...attributes,
          };
        } else if (name === 'column') {
          data.hName = 'div';
          data.hProperties = {
            className: ['flex', 'flex-col', 'md:flex-row', 'gap-6', 'my-6', 'items-start'],
            ...attributes,
          };
        } else if (name === 'column-left' || name === 'column-right') {
          const { width, ...restAttributes } = attributes;
          const style = width ? { flex: `0 0 ${width}`, maxWidth: width } : {};
          
          data.hName = 'div';
          data.hProperties = {
            className: ['w-full'],
            style,
            ...restAttributes,
          };
        }
      }
    });
  };
}
