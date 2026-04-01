import { visit } from 'unist-util-visit';

/**
 * A rehype plugin to transform style string to object.
 * react-markdown (via hast-to-react) requires style to be an object,
 * but rehype-raw passes style as a string.
 */
export default function rehypeStyleToObject() {
  return (tree: any) => {
    visit(tree, 'element', (node) => {
      if (node.properties && typeof node.properties.style === 'string') {
        const styleString = node.properties.style;
        const styleObject: Record<string, string> = {};

        styleString.split(';').forEach((declaration: string) => {
          const [property, value] = declaration.split(':');
          if (property && value) {
            const camelCaseProperty = property.trim().replace(/-([a-z])/g, (g) => g[1].toUpperCase());
            styleObject[camelCaseProperty] = value.trim();
          }
        });

        node.properties.style = styleObject;
      }
    });
  };
}
