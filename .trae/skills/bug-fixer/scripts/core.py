#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Bug Fixer Core - 智能Bug分析和修复工具
"""

import re
from pathlib import Path
from typing import Dict, List, Optional, Tuple


# ============ 常见错误模式 ============
ERROR_PATTERNS = {
    "javascript": [
        (r"Cannot read property '.*' of (undefined|null)", "访问undefined或null的属性"),
        (r"(undefined|null) is not (a function|an object|iterable)", "类型错误"),
        (r"Unexpected token", "语法错误"),
        (r"Module not found", "模块未找到"),
        (r"Maximum call stack size exceeded", "栈溢出"),
        (r"Uncaught (in promise)", "Promise未捕获错误"),
        (r"fetch failed|NetworkError", "网络请求失败"),
        (r"CORS policy", "CORS跨域问题"),
    ],
    "typescript": [
        (r"Type '.*' is not assignable to type '.*'", "类型不匹配"),
        (r"Property '.*' does not exist on type", "属性不存在"),
        (r"Cannot find name '.*'", "名称未找到"),
        (r"Argument of type '.*' is not assignable to parameter", "参数类型错误"),
        (r"Module '.*' has no exported member", "模块导出错误"),
    ],
    "react": [
        (r"Invalid hook call", "Hook调用错误"),
        (r"Rendered more hooks than during the previous render", "Hook数量不一致"),
        (r"Cannot update a component while rendering a different component", "渲染时更新状态"),
        (r"useEffect has a missing dependency", "useEffect依赖缺失"),
        (r"React.createElement: type is invalid", "组件类型无效"),
    ],
    "nestjs": [
        (r"Nest can't resolve dependencies", "依赖注入失败"),
        (r"Module not found", "模块未找到"),
        (r"RepositoryNotFoundError", "Repository未找到"),
        (r"Validation failed", "验证失败"),
        (r"Unauthorized|Forbidden", "认证授权错误"),
    ],
    "prisma": [
        (r"PrismaClientInitializationError", "Prisma初始化错误"),
        (r"PrismaClientKnownRequestError", "Prisma请求错误"),
        (r"Unique constraint failed", "唯一约束冲突"),
        (r"Record not found", "记录未找到"),
        (r"Foreign key constraint failed", "外键约束失败"),
    ],
    "build": [
        (r"Failed to compile", "编译失败"),
        (r"Module parse failed", "模块解析失败"),
        (r"SyntaxError", "语法错误"),
        (r"Error: Could not find a declaration file", "类型声明缺失"),
    ],
}


class BugAnalyzer:
    """Bug分析器"""

    def __init__(self):
        self.error_patterns = ERROR_PATTERNS

    def analyze_error_log(self, error_log: str) -> Dict:
        """分析错误日志"""
        result = {
            "error_type": "unknown",
            "category": "unknown",
            "description": "无法识别的错误",
            "suggestions": [],
        }

        for category, patterns in self.error_patterns.items():
            for pattern, description in patterns:
                if re.search(pattern, error_log, re.IGNORECASE):
                    result["category"] = category
                    result["description"] = description
                    result["error_type"] = self._extract_error_type(error_log, pattern)
                    result["suggestions"] = self._get_suggestions(category, description)
                    return result

        return result

    def _extract_error_type(self, error_log: str, pattern: str) -> str:
        """提取具体的错误类型"""
        match = re.search(pattern, error_log, re.IGNORECASE)
        if match:
            return match.group(0)
        return "unknown"

    def _get_suggestions(self, category: str, description: str) -> List[str]:
        """获取修复建议"""
        suggestions = {
            "javascript": [
                "检查变量是否正确初始化",
                "添加null/undefined检查",
                "使用可选链操作符(?.)",
            ],
            "typescript": [
                "检查类型定义是否正确",
                "添加类型断言或类型守卫",
                "检查接口定义是否匹配",
            ],
            "react": [
                "确保Hook在组件顶层调用",
                "检查依赖数组是否正确",
                "确保组件正确导入和导出",
            ],
            "nestjs": [
                "检查模块依赖关系",
                "确认Provider是否正确注册",
                "检查装饰器使用是否正确",
            ],
            "prisma": [
                "检查数据库连接配置",
                "确认Schema是否同步",
                "检查数据完整性约束",
            ],
            "build": [
                "清理node_modules并重新安装依赖",
                "检查TypeScript配置",
                "确认所有依赖版本兼容",
            ],
        }
        return suggestions.get(category, ["仔细检查代码逻辑"])


def analyze_code_file(file_path: str) -> Dict:
    """分析代码文件中的潜在问题"""
    path = Path(file_path)
    if not path.exists():
        return {"error": "文件不存在"}

    content = path.read_text(encoding="utf-8")
    issues = []

    if file_path.endswith((".ts", ".tsx")):
        issues.extend(_check_typescript_file(content))
    elif file_path.endswith((".js", ".jsx")):
        issues.extend(_check_javascript_file(content))

    return {
        "file": file_path,
        "issues_count": len(issues),
        "issues": issues,
    }


def _check_typescript_file(content: str) -> List[Dict]:
    """检查TypeScript文件"""
    issues = []
    lines = content.split("\n")

    for i, line in enumerate(lines, 1):
        if "console.log" in line and not line.strip().startswith("//"):
            issues.append({
                "line": i,
                "type": "warning",
                "message": "发现console.log，建议在生产环境移除",
            })
        if "any" in line and not line.strip().startswith("//"):
            if ": any" in line or "<any>" in line:
                issues.append({
                    "line": i,
                    "type": "warning",
                    "message": "使用了any类型，建议使用更具体的类型",
                })

    return issues


def _check_javascript_file(content: str) -> List[Dict]:
    """检查JavaScript文件"""
    issues = []
    lines = content.split("\n")

    for i, line in enumerate(lines, 1):
        if "console.log" in line and not line.strip().startswith("//"):
            issues.append({
                "line": i,
                "type": "warning",
                "message": "发现console.log，建议在生产环境移除",
            })

    return issues


def format_analysis_report(analysis: Dict) -> str:
    """格式化分析报告"""
    report = []
    report.append("=" * 60)
    report.append("Bug 分析报告")
    report.append("=" * 60)

    if "error" in analysis:
        report.append(f"错误: {analysis['error']}")
    else:
        report.append(f"错误类型: {analysis.get('error_type', 'unknown')}")
        report.append(f"问题分类: {analysis.get('category', 'unknown')}")
        report.append(f"问题描述: {analysis.get('description', '')}")
        report.append("")
        report.append("修复建议:")
        for i, suggestion in enumerate(analysis.get('suggestions', []), 1):
            report.append(f"  {i}. {suggestion}")

    report.append("=" * 60)
    return "\n".join(report)


if __name__ == "__main__":
    import sys

    if len(sys.argv) > 1:
        error_log = " ".join(sys.argv[1:])
        analyzer = BugAnalyzer()
        analysis = analyzer.analyze_error_log(error_log)
        print(format_analysis_report(analysis))
