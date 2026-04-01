/**
 * 组件Props适配器工具
 * 用于支持新旧两套Props命名，保持向后兼容性
 */

import React from 'react';

/**
 * 尺寸映射：旧命名 → 新命名
 */
const sizeMap: Record<string, string> = {
  small: 'sm',
  medium: 'md',
  large: 'lg',
};

/**
 * 适配Button Props（旧→新）
 * 
 * @param props - 旧Props对象
 * @returns 适配后的新Props对象
 */
export function adaptButtonProps(props: any) {
  const result: any = {};
  
  // variant
  if (props.variant !== undefined) {
    result.variant = props.variant;
  } else if (props.type !== undefined) {
    if (process.env.NODE_ENV === 'development') {
      console.warn('[adapters] Button: `type` is deprecated, use `variant` instead');
    }
    result.variant = props.type;
  }
  
  // size
  if (props.size !== undefined) {
    result.size = props.size;
  } else if (props.buttonSize !== undefined) {
    if (process.env.NODE_ENV === 'development') {
      console.warn('[adapters] Button: `buttonSize` is deprecated, use `size` instead');
    }
    result.size = sizeMap[props.buttonSize] || props.buttonSize;
  }
  
  // disabled
  if (props.disabled !== undefined) {
    result.disabled = props.disabled;
  } else if (props.isDisabled !== undefined) {
    if (process.env.NODE_ENV === 'development') {
      console.warn('[adapters] Button: `isDisabled` is deprecated, use `disabled` instead');
    }
    result.disabled = props.isDisabled;
  }
  
  // loading
  if (props.loading !== undefined) {
    result.loading = props.loading;
  } else if (props.isLoading !== undefined) {
    if (process.env.NODE_ENV === 'development') {
      console.warn('[adapters] Button: `isLoading` is deprecated, use `loading` instead');
    }
    result.loading = props.isLoading;
  }
  
  // 其他Props透传
  return { ...props, ...result };
}

/**
 * 适配Input Props（旧→新）
 * 
 * @param props - 旧Props对象
 * @returns 适配后的新Props对象
 */
export function adaptInputProps(props: any) {
  const result: any = {};
  
  // error
  if (props.error !== undefined) {
    result.error = props.error;
  } else if (props.hasError !== undefined) {
    if (process.env.NODE_ENV === 'development') {
      console.warn('[adapters] Input: `hasError` is deprecated, use `error` instead');
    }
    result.error = props.hasError;
  }
  
  // leftIcon
  if (props.leftIcon !== undefined) {
    result.leftIcon = props.leftIcon;
  } else if (props.prefixIcon !== undefined) {
    if (process.env.NODE_ENV === 'development') {
      console.warn('[adapters] Input: `prefixIcon` is deprecated, use `leftIcon` instead');
    }
    result.leftIcon = props.prefixIcon;
  }
  
  // rightIcon
  if (props.rightIcon !== undefined) {
    result.rightIcon = props.rightIcon;
  } else if (props.suffixIcon !== undefined) {
    if (process.env.NODE_ENV === 'development') {
      console.warn('[adapters] Input: `suffixIcon` is deprecated, use `rightIcon` instead');
    }
    result.rightIcon = props.suffixIcon;
  }
  
  // onChange
  if (props.onChange !== undefined) {
    result.onChange = props.onChange;
  } else if (props.onValueChange !== undefined) {
    if (process.env.NODE_ENV === 'development') {
      console.warn('[adapters] Input: `onValueChange` is deprecated, use `onChange` instead');
    }
    result.onChange = props.onValueChange;
  }
  
  // 其他Props透传
  return { ...props, ...result };
}

/**
 * 适配Select Props（旧→新）
 * 
 * @param props - 旧Props对象
 * @returns 适配后的新Props对象
 */
export function adaptSelectProps(props: any) {
  const result: any = {};
  
  // 使用Input适配器
  const inputAdapted = adaptInputProps(props);
  
  // 其他Select特定的适配
  
  return { ...props, ...inputAdapted, ...result };
}

/**
 * 通用Props适配器
 * 适用于大多数表单组件
 * 
 * @param props - 旧Props对象
 * @param mappings - 自定义映射规则
 * @returns 适配后的新Props对象
 */
export function adaptProps(
  props: any,
  mappings: Record<string, string> = {}
) {
  const result: any = {};
  
  for (const [oldName, newName] of Object.entries(mappings)) {
    if (props[oldName] !== undefined) {
      if (process.env.NODE_ENV === 'development') {
        console.warn(`[adapters] \`${oldName}\` is deprecated, use \`${newName}\` instead`);
      }
      result[newName] = props[oldName];
    }
  }
  
  return { ...props, ...result };
}

/**
 * 向后兼容高阶组件
 * 为组件添加新旧Props兼容支持
 * 
 * @param Component - 原组件
 * @param adapter - Props适配器函数
 * @returns 包装后的兼容组件
 */
export function withBackwardCompatibility<P extends object>(
  Component: React.ComponentType<P>,
  adapter: (props: any) => P
) {
  const WrappedComponent: React.FC<any> = (props) => {
    const adaptedProps = adapter(props);
    return <Component {...adaptedProps} />;
  };
  
  WrappedComponent.displayName = `withBackwardCompatibility(${
    Component.displayName || Component.name
  })`;
  
  return WrappedComponent;
}

/**
 * Props转换器类
 * 用于批量转换和警告收集
 */
export class PropsConverter {
  private warnings: string[] = [];
  
  /**
   * 转换Button Props
   */
  convertButton(props: any) {
    return this.convert(props, adaptButtonProps, 'Button');
  }
  
  /**
   * 转换Input Props
   */
  convertInput(props: any) {
    return this.convert(props, adaptInputProps, 'Input');
  }
  
  /**
   * 转换Select Props
   */
  convertSelect(props: any) {
    return this.convert(props, adaptSelectProps, 'Select');
  }
  
  /**
   * 通用转换方法
   */
  private convert(
    props: any,
    adapter: (props: any) => any,
    componentName: string
  ) {
    const originalWarn = console.warn;
    const collectedWarnings: string[] = [];
    
    console.warn = (message: string) => {
      collectedWarnings.push(message);
      this.warnings.push(`[${componentName}] ${message}`);
    };
    
    try {
      return adapter(props);
    } finally {
      console.warn = originalWarn;
    }
  }
  
  /**
   * 获取所有警告
   */
  getWarnings() {
    return [...this.warnings];
  }
  
  /**
   * 清除警告
   */
  clearWarnings() {
    this.warnings = [];
  }
  
  /**
   * 打印所有警告
   */
  printWarnings() {
    if (this.warnings.length > 0 && process.env.NODE_ENV === 'development') {
      console.group('Props Deprecation Warnings');
      this.warnings.forEach(warn => console.warn(warn));
      console.groupEnd();
    }
  }
}
