# 图片印章工具 - 批量文字水印功能 - 实现计划

## [x] 任务 1: 扩展类型定义
- **Priority**: P0
- **Depends On**: None
- **Description**:
  - 扩展 TextWatermark 接口，添加 isBatch 和 batchTexts 属性
  - 添加批量文字相关的常量定义
- **Acceptance Criteria Addressed**: AC-2, AC-3, AC-4
- **Test Requirements**:
  - `programmatic` TR-1.1: 类型定义正确，支持批量文字水印
  - `programmatic` TR-1.2: 批量文字数量限制为2000个
- **Notes**: 保持向后兼容性，确保现有功能不受影响

## [x] 任务 2: 修改状态管理
- **Priority**: P0
- **Depends On**: 任务 1
- **Description**:
  - 在 SingleImageState 中添加批量文字水印的状态跟踪
  - 添加批量文字水印的相关状态变量
- **Acceptance Criteria Addressed**: AC-4, AC-5
- **Test Requirements**:
  - `programmatic` TR-2.1: 状态管理正确，支持批量文字水印的添加和删除
  - `programmatic` TR-2.2: 批量文字水印唯一性检查
- **Notes**: 确保状态更新逻辑正确，避免状态冲突

## [x] 任务 3: 实现UI组件
- **Priority**: P0
- **Depends On**: 任务 1, 任务 2
- **Description**:
  - 在单图处理模式下添加"添加批量文字"按钮
  - 实现批量文字输入界面，支持分号分隔的文字输入
  - 添加批量文字配置面板
- **Acceptance Criteria Addressed**: AC-1, AC-2, AC-3, AC-4
- **Test Requirements**:
  - `human-judgment` TR-3.1: UI界面符合iOS风格设计
  - `programmatic` TR-3.2: 批量文字输入和解析功能正常
  - `programmatic` TR-3.3: 批量文字数量限制检查
- **Notes**: 保持UI设计与现有风格一致，提供良好的用户体验

## [x] 任务 4: 修改图片处理逻辑
- **Priority**: P0
- **Depends On**: 任务 1
- **Description**:
  - 扩展 processSingleImage 函数，支持处理批量文字水印
  - 实现批量文字处理的函数 processBatchTextWatermark
  - 添加分批处理和性能优化
- **Acceptance Criteria Addressed**: AC-6, AC-7
- **Test Requirements**:
  - `programmatic` TR-4.1: 批量文字处理功能正常
  - `programmatic` TR-4.2: 处理500个批量文字时响应时间不超过30秒
  - `programmatic` TR-4.3: 内存使用合理，避免浏览器崩溃
- **Notes**: 实现分批处理和休息机制，确保处理大量文字时的稳定性

## [x] 任务 5: 添加预计处理数量显示
- **Priority**: P1
- **Depends On**: 任务 2, 任务 3
- **Description**:
  - 在下载按钮左侧添加预计处理数量的显示
  - 实时更新预计处理数量
- **Acceptance Criteria Addressed**: AC-5
- **Test Requirements**:
  - `human-judgment` TR-5.1: 预计处理数量显示位置正确
  - `programmatic` TR-5.2: 预计处理数量计算准确
- **Notes**: 确保显示位置和样式与现有UI一致

## [x] 任务 6: 实现批量下载功能
- **Priority**: P0
- **Depends On**: 任务 4
- **Description**:
  - 实现批量文字水印的下载功能
  - 使用 JSZip 创建压缩包，包含所有处理后的图片
  - 添加处理进度显示
- **Acceptance Criteria Addressed**: AC-6
- **Test Requirements**:
  - `programmatic` TR-6.1: 批量下载功能正常
  - `programmatic` TR-6.2: 生成的图片包含正确的文字
  - `human-judgment` TR-6.3: 下载过程有清晰的进度反馈
- **Notes**: 确保下载过程稳定，避免浏览器崩溃

## [x] 任务 7: 测试和优化
- **Priority**: P1
- **Depends On**: 任务 3, 任务 4, 任务 5, 任务 6
- **Description**:
  - 测试批量文字水印的各项功能
  - 优化性能和用户体验
  - 修复可能的bug和问题
- **Acceptance Criteria Addressed**: 所有验收标准
- **Test Requirements**:
  - `programmatic` TR-7.1: 所有功能测试通过
  - `human-judgment` TR-7.2: 用户体验良好，操作流畅
- **Notes**: 确保在不同浏览器和设备上的兼容性