#!/usr/bin/env python3
"""把 rules/ 下所有规则 JSON 合并成规则对象数组，输出仓库根目录 manifest.json。

- 每个 rules/*.json 必须是一个海阔视界规则对象（dict）
- 输出 manifest.json 为 dict 数组，海阔视界「合集规则订阅」可识别
- 排序按文件名，保证结果稳定可复现
"""
import json
import os
import sys
import re

ROOT = os.path.dirname(os.path.abspath(__file__))
RULES_DIR = os.path.join(ROOT, 'rules')
OUT = os.path.join(ROOT, 'manifest.json')

# 海阔合集订阅要求 js: 规则串为单行分号写法；新增规则即便写成多行也在此统一规范化。
JS_FIELDS = ('find_rule', 'searchFind', 'detail_find_rule', 'sdetail_find_rule')
# 兼容两种写法：多行 `js:\neval(fetch(...))\n入口()` 与已规范化的单行 `js:eval(fetch(...));入口()`
EVAL_FETCH_RE = re.compile(
    r'^js:\s*eval\s*\(\s*fetch\s*\(\s*["\']([^"\']+)["\']\s*\)\s*\)\s*;?\s*'
    r'([A-Za-z_$][\w$]*\s*\(\s*\))\s*$',
    re.S,
)


def normalize_js_fields(obj):
    """把 4 个 js: 字段的 `js:\\neval(fetch(...))\\n入口()` 统一成 `js:eval(fetch(...));入口()`。"""
    for f in JS_FIELDS:
        s = obj.get(f)
        if not (isinstance(s, str) and s.startswith('js:')):
            continue
        m = EVAL_FETCH_RE.match(s)
        if m:
            fn = re.sub(r'\s+', '', m.group(2))
            obj[f] = 'js:eval(fetch("%s"));%s' % (m.group(1), fn)
        else:
            print('警告 %s: 字段 %s 未匹配 js:eval(fetch(...)) 模式，保留原样' % (obj.get('title', '?'), f), file=sys.stderr)


def main():
    if not os.path.isdir(RULES_DIR):
        print('rules/ 目录不存在，输出空数组')
        rules = []
    else:
        rules = []
        for name in sorted(os.listdir(RULES_DIR)):
            if not name.lower().endswith('.json'):
                continue
            path = os.path.join(RULES_DIR, name)
            try:
                with open(path, encoding='utf-8') as f:
                    obj = json.load(f)
            except Exception as e:
                print('跳过 %s：JSON 解析失败 %s' % (name, e), file=sys.stderr)
                continue
            if not isinstance(obj, dict):
                print('跳过 %s：非规则对象（需为单条 JSON 对象）' % name, file=sys.stderr)
                continue
            if 'title' not in obj or 'find_rule' not in obj:
                print('警告 %s：缺少 title/find_rule 字段' % name, file=sys.stderr)
            normalize_js_fields(obj)
            rules.append(obj)
            print('已合并 %s -> %s' % (name, obj.get('title', '?')))

    with open(OUT, 'w', encoding='utf-8', newline='\n') as f:
        json.dump(rules, f, ensure_ascii=False, indent=2)
        f.write('\n')
    print('生成 %s，共 %d 条规则' % (OUT, len(rules)))


if __name__ == '__main__':
    main()
