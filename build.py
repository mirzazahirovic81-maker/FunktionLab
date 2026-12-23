from pathlib import Path
import json, re, shutil, html as html_lib

root = Path(__file__).resolve().parent
entries = []
for folder in (root / 'verktyg').iterdir():
    if not folder.is_dir() or not (folder / 'meta.json').is_file():
        continue
    meta = json.loads((folder / 'meta.json').read_text(encoding='utf-8'))
    if meta.get('id') != folder.name or not all(meta.get(k) for k in ('name','category','description','icon')) or not (folder/'view.html').is_file():
        raise ValueError(f'Felaktig verktygsmodul: {folder}')
    entries.append((meta, folder))
order = ['savings','period','anomaly','chart','peak','scenario','invest','workflow','aterbruk','forandringar','energy']
entries.sort(key=lambda x: (order.index(x[0]['id']) if x[0]['id'] in order else len(order), x[0]['id']))
html = (root/'verktygslada-template.html').read_text(encoding='utf-8')
# Source styles and scripts are stored independently; keep their original order.
def include_source(match):
    path = root / match.group(1)
    if not path.is_file() or not path.resolve().is_relative_to((root / "src/site").resolve()):
        raise ValueError(f"Ogiltig källfil: {path}")
    return path.read_text(encoding="utf-8")
html = re.sub(r"<!-- FL_INCLUDE (src/site/[a-zA-Z0-9_./-]+) -->", include_source, html)
if "<!-- FL_INCLUDE " in html:
    raise ValueError("Oupplöst källfilsmarkör")

def replace(marker, value):
    global html
    if html.count(marker) != 1:
        raise ValueError(f'Förväntade en markör: {marker}')
    html = html.replace(marker, value, 1)
core = (root/'core.js').read_text(encoding='utf-8')
registry = 'const tools='+json.dumps([m for m,d in entries],ensure_ascii=False,separators=(',',':'))+';'
core,n = re.subn(r'const tools=\[.*?\];',lambda _:registry,core,count=1,flags=re.S)
if n != 1: raise ValueError('Saknar verktygsregister')
replace('<!-- FL_CORE -->',core)
replace('<!-- FL_SHARED_CSS -->',(root/'style.css').read_text(encoding='utf-8'))
replace('<!-- FL_TOOL_PROFILE -->',(root/'assets/free-tools-profile.css').read_text(encoding='utf-8'))
for kind, filename, tag in [('VIEW','view.html',''),('STYLE','style.css','style'),('SCRIPT','logic.js','script')]:
    extra=[]
    for meta,folder in entries:
        marker=f'<!-- FL_{kind}_{meta["id"]} -->'
        p=folder/filename
        value=p.read_text(encoding='utf-8') if p.is_file() else ''
        # Native workspaces already include their own active logic.
        if kind == 'SCRIPT' and meta['id'] in {'invest', 'aterbruk'}:
            value = ''
        if kind == 'VIEW' and value:
            def embed_frame(match):
                url = match.group(1)
                page = (root / url.split('?')[0]).read_text(encoding='utf-8')
                def asset(path):
                    return (root / path.split('?')[0]).read_text(encoding='utf-8')
                page = re.sub(r'<link\b[^>]*href="(assets/[^"]+)"[^>]*>', lambda m: '<style>'+asset(m[1])+'</style>', page)
                page = re.sub(r'<script src="(assets/[^"]+)"></script>', lambda m: '<script>'+asset(m[1]).replace('</script', '<\\/script')+'</script>', page)
                page = page.replace("location.protocol==='file:'?'*':location.origin", "window.origin==='null'?'*':window.origin").replace("location.protocol==='file:'?'null':location.origin", "window.origin")
                return match.group(0) + ' data-srcdoc="' + html_lib.escape(page, quote=True) + '"'
            value = re.sub(r'data-src="([^"]+)"', embed_frame, value)
            value, count = re.subn(r'</section>\s*$', '<nav class="fl-end-nav" aria-label="Fortsätt navigera"><a data-go="verktyg" href="#verktyg">← Till alla kostnadsfria verktyg</a><a data-go="hem" href="#hem">Till startsidan →</a></nav></section>', value, count=1)
            if count != 1: raise ValueError(f'Saknar avslutande verktygssektion: {folder}')
        if marker in html: replace(marker,value)
        elif value: extra.append(f'<{tag}>\n{value}\n</{tag}>' if tag else value)
    replace(f'<!-- FL_NEW_{kind} -->\n','\n'.join(extra)+ ('\n' if extra else ''))
if re.search(r'<!-- FL_(?:VIEW|STYLE|SCRIPT)_',html): raise ValueError('Oanvänd modulmarkör')
from native_tools import integrate_native_tools
(root/'index.html').write_text(integrate_native_tools(html),encoding='utf-8')
(root/'verktygslada.html').write_text('<!doctype html><html lang="sv"><meta charset="utf-8"><title>FunktionLab</title><script>location.replace("index.html"+location.search+location.hash)</script><a href="index.html">Till FunktionLab</a></html>',encoding='utf-8')
print(f'Byggde index.html och verktygslada.html: {len(entries)} verktyg')
