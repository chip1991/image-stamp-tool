import React from 'react';
import * as AvatarPrimitive from '@radix-ui/react-avatar';
import { cn } from '@/utils/cn';

interface AvatarProps extends React.ComponentPropsWithoutRef<typeof AvatarPrimitive.Root> {
  src?: string;
  fallback?: React.ReactNode;
  alt?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  icon?: React.ReactNode;
}

export const Avatar: React.FC<AvatarProps> = ({ className, src, fallback, alt, size = 'md', icon, ...props }) => {
  const sizeClasses = {
    sm: 'h-8 w-8',
    md: 'h-10 w-10',
    lg: 'h-12 w-12',
    xl: 'h-16 w-16',
  };

  return (
    <AvatarPrimitive.Root
      className={cn('relative flex shrink-0 overflow-hidden rounded-full', sizeClasses[size], className)}
      {...props}
    >
      <AvatarPrimitive.Image className="aspect-square h-full w-full" src={src} alt={alt} />
      <AvatarPrimitive.Fallback
        className="flex h-full w-full items-center justify-center rounded-full bg-muted text-muted-foreground"
      >
        {icon || fallback}
      </AvatarPrimitive.Fallback>
    </AvatarPrimitive.Root>
  );
};
