
import { cn } from '@/utils/cn';

interface TOCItem {
  level: number;
  title: string;
  id: string;
}

interface TOCProps {
  items: TOCItem[];
  activeId?: string;
  className?: string;
}

export const TOC = ({ items, activeId, className }: TOCProps) => {
  return (
    <nav className={cn("space-y-1 text-sm", className)}>
      {items.map((item) => (
        <a
          key={item.id}
          href={`#${item.id}`}
          className={cn(
            "block py-1 transition-colors hover:text-primary truncate",
            item.level === 1 && "font-medium text-foreground",
            item.level === 2 && "pl-4 text-muted-foreground",
            item.level === 3 && "pl-8 text-muted-foreground",
            item.level > 3 && "pl-12 text-muted-foreground",
            activeId === item.id && "text-primary font-medium"
          )}
          onClick={(e) => {
            e.preventDefault();
            const element = document.getElementById(item.id);
            if (element) {
              const offset = 80; // Fixed header height + spacing
              const bodyRect = document.body.getBoundingClientRect().top;
              const elementRect = element.getBoundingClientRect().top;
              const elementPosition = elementRect - bodyRect;
              const offsetPosition = elementPosition - offset;

              window.scrollTo({
                top: offsetPosition,
                behavior: 'smooth'
              });
            }
          }}
        >
          {item.title}
        </a>
      ))}
    </nav>
  );
};
