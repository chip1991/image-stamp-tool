import { useEffect, useRef, useState, useMemo } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import rehypeRaw from 'rehype-raw';
import rehypeSlug from 'rehype-slug';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import mermaid from 'mermaid';
import GithubSlugger from 'github-slugger';
import 'katex/dist/katex.min.css';
// mhchem is loaded dynamically for chemical equations support
import { cn } from '@/utils/cn';
import { TOC } from './TOC';
import { useTranslation } from 'react-i18next';
import { Check, Copy, AlertCircle } from 'lucide-react';
import { encode } from 'plantuml-encoder';
import remarkRuby from './plugins/remarkRuby';
import remarkDirective from 'remark-directive';
import remarkDirectiveRehype from './plugins/remarkDirectiveRehype';
import remarkBreaks from './plugins/remarkBreaks';
import rehypeStyleToObject from './plugins/rehypeStyleToObject';

import { Slideshow } from './Slideshow';
import * as Tooltip from '@radix-ui/react-tooltip';

// Initialize mermaid
mermaid.initialize({
  startOnLoad: false,
  theme: 'default',
  securityLevel: 'loose',
});

const CodeBlock = ({ language, children, ...props }: any) => {
  const [copied, setCopied] = useState(false);

  const onCopy = () => {
    navigator.clipboard.writeText(String(children));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="relative my-6 rounded-lg overflow-hidden border border-border bg-[#1e1e1e]">
      <div className="flex items-center justify-between px-4 py-2 bg-[#2d2d2d] border-b border-[#3e3e3e]">
        <span className="text-xs font-medium text-gray-400 uppercase">{language}</span>
        <button
          onClick={onCopy}
          className="p-1 hover:bg-[#3e3e3e] rounded transition-colors text-gray-400 hover:text-white"
          aria-label="Copy code"
        >
          {copied ? <Check size={14} /> : <Copy size={14} />}
        </button>
      </div>
      <SyntaxHighlighter
        style={vscDarkPlus}
        language={language}
        PreTag="div"
        customStyle={{ margin: 0, padding: '1.5rem', background: 'transparent', fontSize: '0.9rem', lineHeight: '1.5' }}
        {...props}
      >
        {String(children).replace(/\n$/, '')}
      </SyntaxHighlighter>
    </div>
  );
};

const Mermaid = ({ chart }: { chart: string }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [svg, setSvg] = useState('');

  useEffect(() => {
    if (ref.current) {
        const id = `mermaid-${Math.random().toString(36).substr(2, 9)}`;
        try {
            mermaid.render(id, chart).then(({ svg }) => {
                setSvg(svg);
            }).catch((error) => {
                console.error('Mermaid rendering failed:', error);
                setSvg('<div class="text-destructive text-sm">Failed to render diagram</div>');
            });
        } catch (e) {
             console.error('Mermaid rendering error:', e);
        }
    }
  }, [chart]);

  return <div ref={ref} dangerouslySetInnerHTML={{ __html: svg }} className="flex justify-center my-6 overflow-x-auto bg-card/50 p-4 rounded-lg" />;
};

const PlantUML = ({ code }: { code: string }) => {
    const [url, setUrl] = useState('');
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        try {
            const encoded = encode(code);
            setUrl(`https://www.plantuml.com/plantuml/svg/${encoded}`);
            setError(null);
        } catch (e) {
            console.error('PlantUML encoding error:', e);
            setError('Failed to encode PlantUML diagram');
        }
    }, [code]);

    if (error) {
        return (
            <div className="flex items-center gap-2 p-4 my-4 text-red-500 bg-red-50/10 border border-red-500/20 rounded-lg">
                <AlertCircle size={20} />
                <span>{error}</span>
            </div>
        );
    }

    if (!url) return null;

    return (
        <div className="flex justify-center my-6 overflow-x-auto bg-card/50 p-4 rounded-lg">
            <img 
                src={url} 
                alt="PlantUML Diagram" 
                className="max-w-none"
                onError={() => setError('Failed to load PlantUML image')} 
            />
        </div>
    );
};

interface MarkdownViewerProps {
  content: string;
  className?: string;
  showTOC?: boolean;
}

export const MarkdownViewer = ({ content, className, showTOC = false }: MarkdownViewerProps) => {
  const [tocItems, setTocItems] = useState<any[]>([]);
  const [activeId, setActiveId] = useState<string>('');
  const { t } = useTranslation();

  const processedContent = useMemo(() => {
    let newContent = content;

    // 1. Image Resize: ![](url =50%x) -> ![](url "50%")
    newContent = newContent.replace(/!\[(.*?)\]\((.*?)\s+=(\d+%?)x?\)/g, '![$1]($2 "$3")');

    // 2. Column Width: ::: column-left 30% -> ::: column-left{width="30%"}
    newContent = newContent.replace(/::: (column-(?:left|right)) (\d+%)/g, '::: $1{width="$2"}');

    // 3. Fix spaces in directives: ::: block-1 -> :::block-1
    // remark-directive requires no space between colons and name
    const supportedDirectives = ['block-1', 'block-2', 'block-3', 'column', 'column-left', 'column-right'];
    newContent = newContent.replace(new RegExp(`(^|\\n)(:{3,}) +(${supportedDirectives.join('|')})`, 'g'), '$1$2$3');

    // 4. Slideshow: <![alt](url),...> -> <slideshow slides='JSON' />
    newContent = newContent.replace(/<!((?:!\[.*?\]\(.*?\)(?:,\s*)?)+)>/g, (match, inner) => {
        // Parse inner: ![alt](url), ![alt](url)
        const slides = [];
        const regex = /!\[(.*?)\]\((.*?)\)/g;
        let m;
        while ((m = regex.exec(inner)) !== null) {
            slides.push({ alt: m[1], src: m[2] });
        }
        if (slides.length === 0) return match;
        return `<div class="md-slideshow" data-slides='${JSON.stringify(slides)}'></div>`;
    });

    // 5. Remove [TOC] literal as we have a sidebar TOC
    newContent = newContent.replace(/^\[TOC\]$/gm, '');

    return newContent;
  }, [content]);

  useEffect(() => {
    if (showTOC) {
        const slugger = new GithubSlugger();
        const lines = content.split('\n');
        // Simple regex to parse headings from raw markdown
        // This avoids parsing AST manually, though less robust for edge cases
        const items = lines
            .map(line => {
                const match = line.match(/^(#{1,6})\s+(.+)$/);
                if (match) {
                    const level = match[1].length;
                    const title = match[2].trim();
                    const id = slugger.slug(title);
                    return { level, title, id };
                }
                return null;
            })
            .filter(Boolean);
        setTocItems(items as any[]);
    }
  }, [content, showTOC]);

  // Scroll spy
  useEffect(() => {
    if (!showTOC) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        });
      },
      { rootMargin: '-20% 0px -35% 0px' }
    );

    const headings = document.querySelectorAll('h1[id], h2[id], h3[id], h4[id]');
    headings.forEach((heading) => observer.observe(heading));

    return () => {
      headings.forEach((heading) => observer.unobserve(heading));
    };
  }, [tocItems, showTOC]);

  return (
    <div className="flex gap-12 relative items-start">
       <div className={cn(
        "flex-1 min-w-0",
        "prose prose-slate dark:prose-invert max-w-none",
        "prose-headings:scroll-mt-24 prose-headings:text-foreground",
        "prose-p:text-muted-foreground",
        "prose-strong:text-primary prose-strong:font-semibold",
        "prose-a:text-primary hover:prose-a:text-primary/80 prose-a:no-underline hover:prose-a:underline",
        "prose-code:text-primary prose-code:bg-primary/10 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded-md prose-code:before:content-none prose-code:after:content-none",
        "prose-pre:bg-transparent prose-pre:border-0 prose-pre:p-0 prose-pre:text-foreground",
        // Reset styles for code inside pre to avoid double styling
        "[&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_pre_code]:text-inherit [&_pre_code]:font-inherit",
        "prose-blockquote:border-l-primary prose-blockquote:bg-muted/30 prose-blockquote:py-1 prose-blockquote:px-4 prose-blockquote:rounded-r-lg",
        "prose-th:bg-muted/50 prose-th:text-foreground prose-th:p-3",
        "prose-td:p-3",
        className
      )}>
         <ReactMarkdown
            remarkPlugins={[remarkGfm, remarkMath, remarkRuby, remarkDirective, remarkDirectiveRehype, remarkBreaks]}
            rehypePlugins={[rehypeKatex, rehypeRaw, rehypeStyleToObject, rehypeSlug]}
            components={{
                img: ({ node, ...props }) => {
                    const { title, style } = props;
                    const widthMatch = title?.match(/^(\d+%?)$/);
                    let newStyle = style;
                    let newTitle = title;
                    if (widthMatch) {
                        newStyle = { ...style, width: widthMatch[1] };
                        newTitle = undefined;
                    }
                    return <img {...props} title={newTitle} style={newStyle} className={cn("max-w-full h-auto", props.className)} />;
                },
                div: ({ node, className, ...props }: any) => {
                    if (className === 'md-slideshow') {
                        try {
                            const slides = JSON.parse(props['data-slides'] || '[]');
                            return <Slideshow slides={slides} />;
                        } catch (e) {
                            return null;
                        }
                    }
                    return <div className={className} {...props} />;
                },
                a: ({ node, href, title, children, ...props }) => {
                    const isUrl = href?.startsWith('http') || href?.startsWith('/') || href?.startsWith('#');
                    
                    if (!isUrl && href) {
                        return (
                            <Tooltip.Provider delayDuration={0}>
                                <Tooltip.Root>
                                    <Tooltip.Trigger asChild>
                                        <span className="cursor-help text-primary border-b border-dotted border-primary/50 hover:border-primary transition-colors">{children}</span>
                                    </Tooltip.Trigger>
                                    <Tooltip.Portal>
                                        <Tooltip.Content className="z-50 bg-popover text-popover-foreground px-3 py-2 text-sm rounded-md shadow-md border animate-in fade-in-0 zoom-in-95 max-w-xs" sideOffset={5}>
                                            {title && <div className="font-semibold mb-1 border-b pb-1 border-border/50">{title}</div>}
                                            <div className="text-muted-foreground">{href}</div>
                                            <Tooltip.Arrow className="fill-popover" />
                                        </Tooltip.Content>
                                    </Tooltip.Portal>
                                </Tooltip.Root>
                            </Tooltip.Provider>
                        );
                    }
                    
                    return <a href={href} title={title} className="text-primary hover:underline" {...props}>{children}</a>;
                },
                pre: ({ node, children, ...props }: any) => {
                    const codeNode = node?.children?.[0];
                    const isCodeBlock = codeNode?.tagName === 'code';

                    if (isCodeBlock) {
                        const properties = codeNode.properties || {};
                        const className = properties.className || [];
                        const classNames = Array.isArray(className) ? className.join(' ') : String(className);
                        const match = /language-(\w+)/.exec(classNames || '');
                        const language = match ? match[1] : 'text';
                        const isMermaid = language === 'mermaid';
                        const isPlantUML = language === 'plantuml';
                        const content = codeNode.children?.map((child: any) => child.value).join('') || '';

                        if (isMermaid) {
                            return <Mermaid chart={content.replace(/\n$/, '')} />;
                        }

                        if (isPlantUML) {
                            return <PlantUML code={content.replace(/\n$/, '')} />;
                        }

                        return (
                            <CodeBlock language={language} {...props}>
                                {content}
                            </CodeBlock>
                        );
                    }

                    return <pre {...props}>{children}</pre>;
                },
                // Customize table to match ProTable style roughly
                table: ({node, ...props}) => <div className="overflow-x-auto my-6 rounded-lg"><table className="w-full text-sm text-left" {...props} /></div>,
                thead: ({node, ...props}) => <thead className="bg-muted/50 text-muted-foreground font-medium" {...props} />,
                tbody: ({node, ...props}) => <tbody className="divide-y" {...props} />,
                tr: ({node, ...props}) => <tr className="hover:bg-muted/30 transition-colors" {...props} />,
            }}
         >
            {processedContent}
         </ReactMarkdown>
       </div>
       {showTOC && tocItems.length > 0 && (
         <div className="hidden xl:block w-64 sticky top-24 shrink-0">
            <h4 className="mb-4 text-sm font-semibold text-foreground">{t('common.toc', 'On this page')}</h4>
            <TOC items={tocItems} activeId={activeId} />
         </div>
       )}
    </div>
  );
};
