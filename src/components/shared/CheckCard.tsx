import { createContext, useContext, useState } from 'react';
import { cn } from '@/utils/cn';
import { Check } from 'lucide-react';

// --- CheckCardGroup Context ---

interface CheckCardGroupContextValue {
  value?: any[];
  multiple?: boolean;
  toggleOption?: (optionValue: any) => void;
  disabled?: boolean;
}

const CheckCardGroupContext = createContext<CheckCardGroupContextValue | null>(null);

// --- CheckCardGroup Component ---

export interface CheckCardGroupProps {
  children?: React.ReactNode;
  multiple?: boolean;
  value?: any[];
  defaultValue?: any[];
  onChange?: (value: any[]) => void;
  disabled?: boolean;
  className?: string;
}

const CheckCardGroup: React.FC<CheckCardGroupProps> = ({
  children,
  multiple = false,
  value: propValue,
  defaultValue,
  onChange,
  disabled,
  className,
}) => {
  const [innerValue, setInnerValue] = useState<any[]>(defaultValue || (multiple ? [] : []));

  const value = propValue !== undefined ? propValue : innerValue;

  const toggleOption = (optionValue: any) => {
    if (disabled) return;

    let newValue: any[];
    if (multiple) {
      if (value.includes(optionValue)) {
        newValue = value.filter((v) => v !== optionValue);
      } else {
        newValue = [...value, optionValue];
      }
    } else {
      newValue = [optionValue];
    }

    if (propValue === undefined) {
      setInnerValue(newValue);
    }

    onChange?.(newValue);
  };

  return (
    <CheckCardGroupContext.Provider value={{ value, multiple, toggleOption, disabled }}>
      <div className={cn('flex flex-wrap gap-4', className)}>{children}</div>
    </CheckCardGroupContext.Provider>
  );
};

// --- CheckCard Component ---

export interface CheckCardProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange' | 'title'> {
  value?: any;
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: (checked: boolean) => void;
  disabled?: boolean;
  title?: React.ReactNode;
  description?: React.ReactNode;
  avatar?: React.ReactNode;
  cover?: React.ReactNode;
  bordered?: boolean;
}

const CheckCard: React.FC<CheckCardProps> & { Group: typeof CheckCardGroup } = ({
  className,
  value,
  checked: propChecked,
  defaultChecked = false,
  onChange,
  disabled: propDisabled,
  title,
  description,
  avatar,
  cover,
  bordered = true,
  children,
  ...props
}) => {
  const groupContext = useContext(CheckCardGroupContext);
  const [innerChecked, setInnerChecked] = useState(defaultChecked);

  const isControlled = propChecked !== undefined;
  const isGroupControlled = groupContext !== null;

  const disabled = propDisabled || groupContext?.disabled;

  const isChecked = isGroupControlled
    ? groupContext.value?.includes(value)
    : isControlled
    ? propChecked
    : innerChecked;

  const handleClick = () => {
    if (disabled) return;

    if (isGroupControlled) {
      groupContext.toggleOption?.(value);
    } else {
      const newChecked = !isChecked;
      if (!isControlled) {
        setInnerChecked(newChecked);
      }
      onChange?.(newChecked);
    }
  };

  return (
    <div
      className={cn(
        'relative cursor-pointer rounded-lg bg-white transition-all duration-200',
        bordered ? 'border' : '',
        isChecked
          ? 'border-blue-600 bg-blue-50/30 ring-1 ring-blue-600'
          : 'border-gray-200 hover:border-blue-400',
        disabled ? 'cursor-not-allowed opacity-60 hover:border-gray-200' : '',
        className
      )}
      onClick={handleClick}
      {...props}
    >
      {/* Check Mark */}
      {isChecked && (
        <div className="absolute -right-[1px] -top-[1px] h-0 w-0 border-[14px] border-blue-600 border-b-transparent border-l-transparent text-white">
           <Check className="absolute -right-[13px] -top-[14px] h-3.5 w-3.5 text-white" />
        </div>
      )}

      <div className="flex p-4">
        {avatar && <div className="mr-3 shrink-0">{avatar}</div>}
        <div className="flex-1 overflow-hidden">
          <div className="flex items-center justify-between">
            {title && <div className="font-semibold text-gray-900">{title}</div>}
          </div>
          {description && <div className="mt-1 text-sm text-gray-500">{description}</div>}
          {children && <div className="mt-2">{children}</div>}
        </div>
      </div>
      {cover && <div className="overflow-hidden rounded-b-lg">{cover}</div>}
    </div>
  );
};

CheckCard.Group = CheckCardGroup;

export default CheckCard;
