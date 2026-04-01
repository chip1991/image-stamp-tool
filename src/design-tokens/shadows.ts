/**
 * 阴影系统设计Token
 * 提供多层次的阴影值，用于营造视觉层次感
 */
export const shadows = {
  /**
   * 无阴影
   */
  none: 'none',

  /**
   * 小阴影 - 用于卡片轻微悬浮
   */
  sm: '0 1px 2px 0 rgb(0 0 0 / 0.05)',

  /**
   * 中阴影 - 用于普通卡片
   */
  md: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',

  /**
   * 大阴影 - 用于重要卡片
   */
  lg: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',

  /**
   * 超大阴影 - 用于模态框
   */
  xl: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)',

  /**
   * 最大阴影 - 用于重要的模态框或悬浮元素
   */
  '2xl': '0 25px 50px -12px rgb(0 0 0 / 0.25)',
};

export type ShadowKey = keyof typeof shadows;
