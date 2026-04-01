import React, { useState } from 'react';
import { Input } from './Input';
import { Eye, EyeOff } from 'lucide-react';

export type InputPasswordProps = Omit<React.ComponentProps<typeof Input>, 'type'> & {
  /**
   * 是否显示密码切换按钮
   * @default true
   */
  showToggle?: boolean;
};

export const InputPassword: React.FC<InputPasswordProps> = ({ showToggle = true, ...props }) => {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <Input
      type={showPassword ? 'text' : 'password'}
      rightIcon={showToggle ? (
        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          className="focus:outline-none"
        >
          {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      ) : undefined}
      {...props}
    />
  );
};
