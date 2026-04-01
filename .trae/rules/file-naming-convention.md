## 文件命名规范

### 前端开发文件命名规范
- 文件命名规则：
  - 组件文件：PascalCase（如：BankruptcyInfoCard.tsx）
  - 页面文件：PascalCase（如：ClaimDeclarationPage.tsx）
  - 工具函数文件：camelCase（如：apiService.ts）
  - 状态管理文件：kebab-case（如：claim-store.ts）
  - 路由配置文件：kebab-case（如：index.tsx）
- 使用ESLint和Prettier进行代码检查和格式化
- 组件设计遵循单一职责原则

### 后端开发文件命名规范（Java/Spring Boot）
- 文件命名规则：
  - 控制器文件：PascalCase + Controller.java（如：UserController.java）
  - 服务文件：PascalCase + Service.java（如：UserService.java）
  - 实体文件：PascalCase.java（如：User.java）
  - DTO文件：PascalCase + Dto.java（如：CreateUserDto.java）
  - Repository文件：PascalCase + Repository.java（如：UserRepository.java）
  - 配置文件：PascalCase + Config.java（如：SecurityConfig.java）
  - 异常处理文件：PascalCase + Exception.java 或 PascalCase + Handler.java（如：BusinessException.java、GlobalExceptionHandler.java）
  - 安全相关文件：PascalCase + .java（如：JwtUtil.java、JwtAuthFilter.java）
  - 工具类文件：PascalCase + .java（如：PasswordValidator.java）
- 目录结构遵循标准的Maven项目布局：
  - src/main/java/com/example/ - Java源代码
  - src/main/resources/ - 资源文件
  - src/test/java/ - 测试代码
- 配置文件使用application.yml或application.properties格式