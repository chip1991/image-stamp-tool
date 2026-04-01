/**
 * 动效系统 Token
 */

// 动画时长
export const durations = {
  fast: '150ms',
  normal: '200ms',
  slow: '300ms',
  slower: '500ms',
};

// 缓动函数
export const easings = {
  default: 'cubic-bezier(0.4, 0, 0.2, 1)',
  linear: 'linear',
  easeIn: 'cubic-bezier(0.4, 0, 1, 1)',
  easeOut: 'cubic-bezier(0, 0, 0.2, 1)',
  easeInOut: 'cubic-bezier(0.4, 0, 0.2, 1)',
  bounce: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
};

// 移动端动效预设
export const mobileMotion = {
  // 页面切换
  page: {
    duration: durations.slow,
    easing: easings.easeInOut,
  },
  // 模态框
  modal: {
    duration: durations.normal,
    easing: easings.easeOut,
  },
  // 底部抽屉
  sheet: {
    duration: durations.slow,
    easing: easings.easeOut,
  },
  // 按钮点击
  button: {
    duration: durations.fast,
    easing: easings.easeInOut,
  },
  // 列表项
  listItem: {
    duration: durations.fast,
    easing: easings.easeOut,
  },
};
