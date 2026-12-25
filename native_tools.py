"""Convert the four self-contained tool documents to isolated DOM workspaces."""
import re, html
from pathlib import Path

def remove_unavailable_import(body, logic):
    """The purchase calculator is fully manual until document import works."""
    body, panels = re.subn(r'<section\b[^>]*\bid=["\']purchase-import-panel["\'][^>]*>.*?</section>', '', body, flags=re.S|re.I)
    logic, handlers = re.subn(r"\(\(\)=>\{const input=document\.getElementById\('document'\),zone=document\.getElementById\('purchaseUpload'\).*?update\(\)\}\)\(\);", '', logic, flags=re.S)
    if panels != handlers or panels > 1:
        raise ValueError('Inconsistent retired purchase import panel/handler')
    return body, logic

def integrate_native_tools(page, expected=3):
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
        body, logic = remove_unavailable_import(body, logic)
        import json
        js='''(()=>{const realDocument=window.document,host=realDocument.currentScript.previousElementSibling;
const root=host.attachShadow({mode:'open'});const style=realDocument.createElement('style');style.textContent=CSS;root.append(style);
const htmlNode=realDocument.createElement('html');htmlNode.className='fl-embedded';const bodyNode=realDocument.createElement('body');bodyNode.className='fl-embedded';htmlNode.append(bodyNode);root.append(htmlNode);bodyNode.innerHTML=BODY;
const document={body:bodyNode,documentElement:htmlNode,getElementById:id=>root.getElementById(id),querySelector:s=>root.querySelector(s),querySelectorAll:s=>root.querySelectorAll(s),createElement:(...args)=>realDocument.createElement(...args)};
UPLOADS
REPORT
LOGIC
})();'''.replace('CSS;',json.dumps(css,ensure_ascii=False)+';').replace('BODY;',json.dumps(body,ensure_ascii=False)+';').replace('UPLOADS','(()=>{for(const [id,title,formats] of [[\'inv-file\',\'Ladda upp en Excel- eller CSV-fil\',\'Excel (.xlsx) · CSV · TSV · TXT\'],[\'offerCsv\',\'Ladda upp en Excel- eller CSV-fil\',\'Excel (.xlsx) · CSV\']]){const input=document.getElementById(id);if(!input)continue;const label=document.createElement(\'label\');label.htmlFor=id;label.className=\'fl-quality-drop fl-native-upload\';label.tabIndex=0;label.innerHTML=\'<strong>\'+title+\'</strong><small>\'+formats+\' · Högst 1 fil · 1 MB</small><span class="fl-upload-action" aria-hidden="true">Välj fil</span>\';input.before(label);input.hidden=true;if(id===\'offerCsv\')input.parentElement.classList.add(\'fl-native-offer-import\');label.addEventListener(\'keydown\',e=>{if(e.key===\'Enter\'||e.key===\' \'){e.preventDefault();input.click()}});for(const type of [\'dragenter\',\'dragover\'])label.addEventListener(type,e=>{e.preventDefault();label.classList.add(\'is-dragging\')});label.addEventListener(\'dragleave\',()=>label.classList.remove(\'is-dragging\'));label.addEventListener(\'drop\',e=>{e.preventDefault();label.classList.remove(\'is-dragging\');const files=e.dataTransfer.files,status=document.getElementById(id===\'inv-file\'?\'inv-import-error\':\'offerCsvStatus\');if(files.length!==1){status.textContent=\'Välj en fil i taget.\';return}const valid=id===\'inv-file\'?/\\.(xlsx|csv|tsv|txt)$/i:/\\.(xlsx|csv)$/i;if(!valid.test(files[0].name)||files[0].size>1024*1024){status.textContent=\'Välj en fil med rätt format på högst 1 MB.\';return}input.files=files;input.dispatchEvent(new Event(\'change\',{bubbles:true}))})}})();').replace('REPORT\n',report+'\n').replace('LOGIC\n',logic+'\n')
        js=js.replace('</script','<\\/script')
        return '<style>'+reportcss+'</style><div class="fl-native-workspace" style="display:block;min-width:0;width:100%;overflow:visible"></div><script>'+js+'</script>'
    page,n=re.subn(r'<iframe\b(?=[^>]*\bdata-srcdoc=)[^>]*>\s*</iframe>',convert,page,flags=re.S|re.I)
    if n!=expected: raise ValueError(f'Expected {expected} workspaces, got {n}')
    return page
