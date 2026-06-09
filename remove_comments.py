from pathlib import Path
import re

root = Path('c:/PortofolioDaffa')
files = list(root.rglob('*.html')) + list(root.rglob('*.js')) + list(root.rglob('*.css'))
print('Processing', len(files), 'files')

def strip_html_comments(text):
    return re.sub(r'<!--.*?-->', '', text, flags=re.S)


def strip_css_comments(text):
    return re.sub(r'/\*.*?\*/', '', text, flags=re.S)


def strip_js_comments(text):
    out = []
    i = 0
    n = len(text)
    state = 'normal'
    while i < n:
        ch = text[i]
        nxt = text[i+1] if i + 1 < n else ''
        if state == 'normal':
            if ch == '/' and nxt == '/':
                state = 'comment_line'
                i += 2
                continue
            if ch == '/' and nxt == '*':
                state = 'comment_block'
                i += 2
                continue
            if ch == '"':
                out.append(ch); state = 'double'; i += 1; continue
            if ch == "'":
                out.append(ch); state = 'single'; i += 1; continue
            if ch == '`':
                out.append(ch); state = 'template'; i += 1; continue
            out.append(ch); i += 1
        elif state == 'comment_line':
            if ch == '\n':
                out.append(ch)
                state = 'normal'
            i += 1
        elif state == 'comment_block':
            if ch == '*' and nxt == '/':
                state = 'normal'
                i += 2
            else:
                i += 1
        elif state == 'double':
            out.append(ch)
            if ch == '\\':
                if i + 1 < n:
                    out.append(text[i+1]); i += 2; continue
            elif ch == '"':
                state = 'normal'
            i += 1
        elif state == 'single':
            out.append(ch)
            if ch == '\\':
                if i + 1 < n:
                    out.append(text[i+1]); i += 2; continue
            elif ch == "'":
                state = 'normal'
            i += 1
        elif state == 'template':
            out.append(ch)
            if ch == '\\':
                if i + 1 < n:
                    out.append(text[i+1]); i += 2; continue
            elif ch == '`':
                state = 'normal'
            i += 1
        else:
            out.append(ch); i += 1
    return ''.join(out)

for p in files:
    text = p.read_text(encoding='utf-8')
    if p.suffix == '.html':
        new = strip_html_comments(text)
    elif p.suffix == '.css':
        new = strip_css_comments(text)
    elif p.suffix == '.js':
        new = strip_js_comments(text)
    else:
        continue
    if new != text:
        p.write_text(new, encoding='utf-8')
        print('updated', p)
