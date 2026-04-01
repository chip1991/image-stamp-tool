# 图片印章工具 v2 - 实施计划

## [x] Task 1: 扩展类型定义
- **Priority**: P0
- **Depends On**: None
- **Description**: 
  - 扩展 `image-stamp.ts` 类型定义，添加单图处理相关的类型
  - 添加 `WatermarkType` 枚举（image/text）
  - 添加 `ImageWatermark` 接口
  - 添加 `TextWatermark` 接口
  - 添加 `SingleImageState` 接口
- **Acceptance Criteria Addressed**: AC-3, AC-4
- **Test Requirements**:
  - `programmatic` TR-1.1: 类型定义正确，无TypeScript错误
  - `human-judgement` TR-1.2: 类型结构清晰，命名规范
- **Notes**: 确保类型定义与现有代码兼容

## [x] Task 2: 添加模式切换组件
- **Priority**: P0
- **Depends On**: Task 1
- **Description**: 
  - 在 `ImageStampTool` 组件顶部添加胶囊式模式切换
  - 实现模式状态管理
  - 保持模式切换时的状态隔离
- **Acceptance Criteria Addressed**: AC-1
- **Test Requirements**:
  - `human-judgement` TR-2.1: 模式切换按钮样式符合iOS设计风格
  - `human-judgement` TR-2.2: 模式切换功能正常，状态保持正确
- **Notes**: 使用Radix UI Tabs或自定义胶囊按钮

## [x] Task 3: 实现单图处理核心逻辑
- **Priority**: P0
- **Depends On**: Task 2
- **Description**: 
  - 实现单张图片上传功能
  - 实现单图状态管理
  - 实现图片预览功能
- **Acceptance Criteria Addressed**: AC-2
- **Test Requirements**:
  - `human-judgement` TR-3.1: 单张图片上传功能正常
  - `human-judgement` TR-3.2: 图片预览显示正确
- **Notes**: 复用现有的图片上传逻辑

## [x] Task 4: 实现多图片水印功能
- **Priority**: P0
- **Depends On**: Task 3
- **Description**: 
  - 实现图片水印上传功能
  - 实现多水印配置管理
  - 实现每个水印的独立配置界面
- **Acceptance Criteria Addressed**: AC-3
- **Test Requirements**:
  - `human-judgement` TR-4.1: 多张图片水印上传功能正常
  - `human-judgement` TR-4.2: 每个水印可单独配置
- **Notes**: 支持添加/删除图片水印

## [x] Task 5: 实现多文字水印功能
- **Priority**: P0
- **Depends On**: Task 3
- **Description**: 
  - 实现文字水印添加功能
  - 实现文字水印配置界面
  - 支持文字内容、字体、大小、颜色等配置
- **Acceptance Criteria Addressed**: AC-4
- **Test Requirements**:
  - `human-judgement` TR-5.1: 文字水印添加功能正常
  - `human-judgement` TR-5.2: 文字水印配置参数生效
- **Notes**: 支持添加/删除文字水印

## [x] Task 6: 实现实时预览功能
- **Priority**: P0
- **Depends On**: Task 4, Task 5
- **Description**: 
  - 实现Canvas实时预览
  - 支持多水印叠加效果
  - 响应水印配置变化
- **Acceptance Criteria Addressed**: AC-5
- **Test Requirements**:
  - `human-judgement` TR-6.1: 预览效果实时更新
  - `human-judgement` TR-6.2: 多水印叠加显示正确
- **Notes**: 优化Canvas渲染性能

## [x] Task 7: 保持批量处理功能
- **Priority**: P1
- **Depends On**: Task 2
- **Description**: 
  - 确保批量处理模式下所有现有功能正常
  - 验证批量处理逻辑不受影响
- **Acceptance Criteria Addressed**: AC-6
- **Test Requirements**:
  - `human-judgement` TR-7.1: 批量处理功能正常工作
  - `human-judgement` TR-7.2: 与之前版本功能一致
- **Notes**: 避免修改现有批量处理逻辑

## [x] Task 8: 优化用户界面
- **Priority**: P1
- **Depends On**: Task 6, Task 7
- **Description**: 
  - 优化iOS风格设计
  - 调整布局以适应两种模式
  - 改善用户交互体验
- **Acceptance Criteria Addressed**: AC-1, AC-2, AC-3, AC-4, AC-5, AC-6
- **Test Requirements**:
  - `human-judgement` TR-8.1: UI设计符合iOS风格
  - `human-judgement` TR-8.2: 操作流程直观易用
- **Notes**: 保持设计一致性

## [x] Task 9: 测试和构建验证
- **Priority**: P0
- **Depends On**: Task 8
- **Description**: 
  - 运行 `npm run build` 验证构建
  - 测试所有功能场景
  - 确保无TypeScript错误
- **Acceptance Criteria Addressed**: AC-1, AC-2, AC-3, AC-4, AC-5, AC-6
- **Test Requirements**:
  - `programmatic` TR-9.1: 构建成功，无错误
  - `human-judgement` TR-9.2: 所有功能测试通过
- **Notes**: 确保代码质量和功能完整性