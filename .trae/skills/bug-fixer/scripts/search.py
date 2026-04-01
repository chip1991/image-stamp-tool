#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Bug Fixer Search - 错误搜索和分析工具
"""

import argparse
import sys
from pathlib import Path

# 添加当前目录到路径
sys.path.insert(0, str(Path(__file__).parent))

from core import BugAnalyzer, analyze_code_file, format_analysis_report


def main():
    parser = argparse.ArgumentParser(description="Bug Fixer - 智能Bug分析工具")
    parser.add_argument("query", nargs="*", help="错误信息或要分析的内容")
    parser.add_argument("--file", "-f", help="要分析的代码文件路径")
    parser.add_argument("--analyze", "-a", action="store_true", help="分析错误日志")

    args = parser.parse_args()

    if args.file:
        print(f"\n正在分析文件: {args.file}\n")
        result = analyze_code_file(args.file)
        if "error" in result:
            print(f"错误: {result['error']}")
        else:
            print(f"文件: {result['file']}")
            print(f"发现 {result['issues_count']} 个问题:\n")
            for issue in result['issues']:
                print(f"  行 {issue['line']}: [{issue['type']}] {issue['message']}")
        return

    if args.query:
        error_log = " ".join(args.query)
        print(f"\n正在分析错误...\n")
        analyzer = BugAnalyzer()
        analysis = analyzer.analyze_error_log(error_log)
        print(format_analysis_report(analysis))
        return

    print("使用方法:")
    print("  python search.py \"错误信息\"          # 分析错误日志")
    print("  python search.py -f file.ts           # 分析代码文件")
    print("  python search.py --help               # 显示帮助信息")


if __name__ == "__main__":
    main()
