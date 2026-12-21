"""Convert the four self-contained tool documents to isolated DOM workspaces."""
import re, html
from pathlib import Path

def integrate_native_tools(page):
    def convert(m):
        tag=m.group(0)
        if 'fl-workframe' not in tag: return tag
        raw=html.unescape(re.search(r'data-srcdoc="([^"]*)"',tag)[1])
        styles=re.findall(r'<style\b[^>]*>(.*?)</style>',raw,re.S|re.I)
        scripts=re.findall(r'<script\b[^>]*>(.*?)</script>',raw,re.S|re.I)
        body=re.search(r'<body\b[^>]*>(.*?)</body>',raw,re.S|re.I)[1]
        body=re.sub(r'<script\b[^>]*>.*?</script>','',body,flags=re.S|re.I)
        body=re.sub(r'<style\b[^>]*>.*?</style>','',body,flags=re.S|re.I)
        report=next(s for s in scripts if 'window.FLReport=' in s)
        report=report.replace('window.FLReport=','const FLReport=').replace("document.body.append(root)","realDocument.body.append(root)").replace("document.getElementById('fl-report')","realDocument.getElementById('fl-native-report')").replace("root.id='fl-report'","root.id='fl-native-report'").replace("document.body.classList.add('fl-printing')","realDocument.body.classList.add('fl-native-printing')").replace("document.body.classList.remove('fl-printing')","realDocument.body.classList.remove('fl-native-printing')")
        reportcss=next(s for s in styles if '#fl-report{display:none}' in s).replace('#fl-report','#fl-native-report').replace('fl-printing','fl-native-printing')
        css='\n'.join(s for s in styles if '#fl-report{display:none}' not in s).replace(':root','html') + '\n@media screen{html.fl-embedded,html.fl-embedded body{overflow:visible!important;display:block!important;min-width:0!important}}'
        css += '\n' + (Path(__file__).resolve().parent / 'assets/free-tools-profile.css').read_text(encoding='utf-8')
        logic='\n'.join(s.replace('window.FLReport','FLReport') for s in scripts if s!=next(x for x in scripts if 'window.FLReport=' in x) and 'FL_STANDALONE_OVERFLOW' not in s and 'fl-task-height' not in s and 'fl-task-wheel' not in s and "document.documentElement.classList.add('fl-embedded')" not in s)
        import json
        js='''(()=>{const realDocument=window.document,host=realDocument.currentScript.previousElementSibling;
const root=host.attachShadow({mode:'open'});const style=realDocument.createElement('style');style.textContent=CSS;root.append(style);
const htmlNode=realDocument.createElement('html');htmlNode.className='fl-embedded';const bodyNode=realDocument.createElement('body');bodyNode.className='fl-embedded';htmlNode.append(bodyNode);root.append(htmlNode);bodyNode.innerHTML=BODY;
const document={body:bodyNode,documentElement:htmlNode,getElementById:id=>root.getElementById(id),querySelector:s=>root.querySelector(s),querySelectorAll:s=>root.querySelectorAll(s),createElement:(...args)=>realDocument.createElement(...args)};
REPORT
LOGIC
})();'''.replace('CSS;',json.dumps(css,ensure_ascii=False)+';').replace('BODY;',json.dumps(body,ensure_ascii=False)+';').replace('REPORT\n',report+'\n').replace('LOGIC\n',logic+'\n')
        js=js.replace('</script','<\\/script')
        return '<style>'+reportcss+'</style><div class="fl-native-workspace" style="display:block;min-width:0;width:100%;overflow:visible"></div><script>'+js+'</script>'
    page,n=re.subn(r'<iframe\b(?=[^>]*\bdata-srcdoc=)[^>]*>\s*</iframe>',convert,page,flags=re.S|re.I)
    if n!=3: raise ValueError(f'Expected three workspaces, got {n}')
    return page
