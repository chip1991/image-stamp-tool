# 图片印章工具 v2 - 产品需求文档

## Overview
- **Summary**: 图片印章工具 v2 版本，新增单图处理模式，支持多水印配置和文字水印功能，保持原有批量处理功能的同时扩展单图处理能力。
- **Purpose**: 提供更灵活的图片水印处理能力，满足用户对单张图片进行多水印配置的需求。
- **Target Users**: 需要对图片添加水印的个人用户和企业用户。

## Goals
- 添加"单图处理/批量处理"模式切换功能
- 实现单图处理模式，支持上传单张图片
- 实现多图片水印功能，每个水印可单独配置
- 实现多文字水印功能，每个文字水印可单独配置
- 保持现有批量处理功能的完整性

## Non-Goals (Out of Scope)
- 不修改现有的批量处理核心逻辑
- 不支持视频水印处理
- 不支持复杂的水印动画效果
- 不支持水印模板保存和加载

## Background & Context
- 现有系统是一个基于 React + TypeScript + Vite 的图片印章批量处理工具
- 采用 iOS 风格设计，遵循 Apple Human Interface Guidelines
- 现有功能包括批量图片上传、印章配置、批量处理和下载
- 技术栈包括 React 19.2.0、TypeScript 5.9.3、Vite 7.2.4、Tailwind CSS 4.1.18

## Functional Requirements
- **FR-1**: 模式切换功能 - 在页面顶部添加"单图处理/批量处理"胶囊式切换
- **FR-2**: 单图处理模式 - 支持上传单张图片
- **FR-3**: 多图片水印 - 支持上传多张图片水印，每个水印可单独配置位置、大小、透明度等
- **FR-4**: 多文字水印 - 支持配置多个文字水印，每个文字水印可单独配置内容、字体、大小、颜色、位置等
- **FR-5**: 实时预览 - 在单图处理模式下实时预览水印效果
- **FR-6**: 保持批量处理 - 维持现有批量处理功能不变

## Non-Functional Requirements
- **NFR-1**: 性能 - 单图处理模式下的水印预览应保持流畅，响应时间不超过 200ms
- **NFR-2**: 兼容性 - 支持主流现代浏览器（Chrome、Firefox、Safari、Edge）
- **NFR-3**: 可维护性 - 代码结构清晰，遵循现有代码规范和命名约定
- **NFR-4**: 用户体验 - 保持 iOS 风格设计一致性，操作流程直观

## Constraints
- **Technical**: 基于现有技术栈，不引入新的依赖库
- **Business**: 保持现有功能完整性，确保向后兼容
- **Dependencies**: 依赖现有的 canvas API 进行图片处理

## Assumptions
- 用户熟悉基本的图片处理操作
- 浏览器支持 HTML5 Canvas API
- 用户设备具有足够的内存处理图片操作

## Acceptance Criteria

### AC-1: 模式切换功能
- **Given**: 用户打开图片印章工具页面
- **When**: 用户点击模式切换按钮
- **Then**: 页面应在"单图处理"和"批量处理"模式之间切换，保持各自的状态
- **Verification**: `human-judgment`

### AC-2: 单图处理模式
- **Given**: 用户切换到单图处理模式
- **When**: 用户上传一张图片
- **Then**: 图片应正确显示在预览区域
- **Verification**: `human-judgment`

### AC-3: 多图片水印功能
- **Given**: 用户在单图处理模式下
- **When**: 用户上传多张图片水印并配置每个水印的参数
- **Then**: 所有水印应在预览区域正确显示，且配置参数生效
- **Verification**: `human-judgment`

### AC-4: 多文字水印功能
- **Given**: 用户在单图处理模式下
- **When**: 用户添加多个文字水印并配置每个水印的参数
- **Then**: 所有文字水印应在预览区域正确显示，且配置参数生效
- **Verification**: `human-judgment`

### AC-5: 实时预览功能
- **Given**: 用户在单图处理模式下
- **When**: 用户修改水印配置参数
- **Then**: 预览区域应实时更新显示效果
- **Verification**: `human-judgment`

### AC-6: 批量处理功能保持
- **Given**: 用户切换到批量处理模式
- **When**: 用户使用现有功能
- **Then**: 所有现有功能应正常工作，与之前版本一致
- **Verification**: `human-judgment`

## Open Questions
- [ ] 是否需要支持水印层级调整？
- [ ] 是否需要支持水印复制功能？
- [ ] 是否需要支持水印删除功能？