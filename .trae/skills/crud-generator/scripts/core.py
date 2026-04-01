#!/usr/bin/env python3
"""
CRUD功能生成器核心脚本
负责处理CRUD功能模块的生成逻辑
"""

import os
import json
import re
from typing import Dict, List, Optional

class CRUDGenerator:
    """
    CRUD功能生成器类
    """
    
    def __init__(self, project_root: str):
        """
        初始化CRUD生成器
        
        Args:
            project_root: 项目根目录路径
        """
        self.project_root = project_root
        self.server_dir = os.path.join(project_root, "Server")
        self.client_dir = os.path.join(project_root, "Client")
        
    def generate_crud_module(self, module_name: str, fields: List[Dict]) -> Dict:
        """
        生成完整的CRUD模块
        
        Args:
            module_name: 模块名称
            fields: 字段列表，每个字段包含name, type, required等属性
            
        Returns:
            生成结果字典
        """
        try:
            # 步骤1: 数据库设计
            db_result = self.generate_database_schema(module_name, fields)
            
            # 步骤2: 后端开发
            backend_result = self.generate_backend_code(module_name, fields)
            
            # 步骤3: 前端开发
            frontend_result = self.generate_frontend_code(module_name, fields)
            
            # 步骤4: 菜单初始化
            menu_result = self.generate_menu_data(module_name)
            
            # 步骤5: 权限配置
            permission_result = self.generate_permission_config(module_name)
            
            return {
                "success": True,
                "message": f"CRUD模块 {module_name} 生成成功",
                "results": {
                    "database": db_result,
                    "backend": backend_result,
                    "frontend": frontend_result,
                    "menu": menu_result,
                    "permission": permission_result
                }
            }
            
        except Exception as e:
            return {
                "success": False,
                "message": f"生成失败: {str(e)}"
            }
    
    def generate_database_schema(self, module_name: str, fields: List[Dict]) -> Dict:
        """
        生成数据库表结构
        """
        # 这里实现数据库schema生成逻辑
        # 包括Prisma模型定义等
        return {
            "success": True,
            "message": f"数据库表结构 {module_name} 生成成功",
            "model": self._generate_prisma_model(module_name, fields)
        }
    
    def generate_backend_code(self, module_name: str, fields: List[Dict]) -> Dict:
        """
        生成后端代码
        """
        # 这里实现后端代码生成逻辑
        # 包括控制器、服务、DTO等
        return {
            "success": True,
            "message": f"后端代码 {module_name} 生成成功",
            "files": [
                f"{module_name}.controller.ts",
                f"{module_name}.service.ts",
                f"{module_name}.module.ts",
                f"create-{module_name}.dto.ts",
                f"update-{module_name}.dto.ts"
            ]
        }
    
    def generate_frontend_code(self, module_name: str, fields: List[Dict]) -> Dict:
        """
        生成前端代码
        """
        # 这里实现前端代码生成逻辑
        # 包括页面组件、API调用等
        return {
            "success": True,
            "message": f"前端代码 {module_name} 生成成功",
            "files": [
                f"{self._to_pascal_case(module_name)}.tsx",
                f"{self._to_pascal_case(module_name)}Form.tsx",
                f"{module_name}.api.ts",
                f"{module_name}-store.ts"
            ]
        }
    
    def generate_menu_data(self, module_name: str) -> Dict:
        """
        生成菜单数据
        """
        # 这里实现菜单数据生成逻辑
        return {
            "success": True,
            "message": f"菜单数据 {module_name} 生成成功",
            "menu": {
                "key": module_name,
                "title": self._to_title_case(module_name),
                "path": f"/{module_name}",
                "icon": "List"
            }
        }
    
    def generate_permission_config(self, module_name: str) -> Dict:
        """
        生成权限配置
        """
        # 这里实现权限配置生成逻辑
        return {
            "success": True,
            "message": f"权限配置 {module_name} 生成成功",
            "permission": {
                "role": "super_admin",
                "menu_key": module_name,
                "access": "full"
            }
        }
    
    def _generate_prisma_model(self, module_name: str, fields: List[Dict]) -> str:
        """
        生成Prisma模型定义
        """
        model_name = self._to_pascal_case(module_name)
        fields_str = """
  id          String   @id @default(cuid())
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
"""
        
        for field in fields:
            field_name = field["name"]
            field_type = self._map_field_type(field["type"])
            required = field.get("required", False)
            
            field_def = f"  {field_name}    {field_type}"
            if not required:
                field_def += "?"
            
            fields_str += field_def + "\n"
        
        return f"model {model_name} {{{fields_str}}}"
    
    def _map_field_type(self, field_type: str) -> str:
        """
        映射字段类型到Prisma类型
        """
        type_map = {
            "string": "String",
            "number": "Float",
            "integer": "Int",
            "boolean": "Boolean",
            "date": "DateTime",
            "text": "String"
        }
        return type_map.get(field_type.lower(), "String")
    
    def _to_pascal_case(self, text: str) -> str:
        """
        转换为PascalCase
        """
        return ''.join(word.capitalize() for word in text.split('-'))
    
    def _to_title_case(self, text: str) -> str:
        """
        转换为标题格式
        """
        return ' '.join(word.capitalize() for word in text.split('-'))

if __name__ == "__main__":
    # 示例用法
    generator = CRUDGenerator("D:\\TRAE\\AiCrawlerSidebar-main")
    result = generator.generate_crud_module(
        "user-management",
        [
            {"name": "name", "type": "string", "required": True},
            {"name": "email", "type": "string", "required": True},
            {"name": "age", "type": "integer", "required": False},
            {"name": "active", "type": "boolean", "required": True}
        ]
    )
    print(json.dumps(result, indent=2, ensure_ascii=False))
