import re, html, tempfile
import joblib, pandas as pd, gradio as gr

bundle = joblib.load('threattag_model.joblib')
model, TERMS = bundle['model'], bundle['terms']
# مصطلحات خاصة بتقرير Akira (يمكنك الإضافة عليها)
EXTRA = "Akira, Megazord, ESXi, Windows, Linux, VPN, MFA, CISA, FBI, Huntress, double extortion, Safe Mode"

# تصحيح يدوي من المحلل لأسماء يخطئ فيها النموذج (يظهر في عمود source)
KNOWN = {'akira': 'MALWARE', 'megazord': 'MALWARE', 'cisa': 'ORG', 'fbi': 'ORG',
         'mitre': 'ORG', 'huntress': 'ORG'}
IGNORE = {'mfa', 'vpn', 'esxi', 'windows', 'linux', 'version', 'distribution'}

def read_report(path):
    text = open(path, encoding='utf-8', errors='replace').read()
    if path.lower().endswith(('.html', '.htm')):
        text = re.sub(r'(?is)<(script|style).*?</\1>', ' ', text)
        text = html.unescape(re.sub(r'<[^>]+>', ' ', text))
    return re.sub(r'\s+', ' ', text).strip()

def analyze(file, pasted, extra):
    text = read_report(file) if file else (pasted or '').strip()
    if not text:
        raise gr.Error('ارفع التقرير أو الصق النص')
    terms = set(TERMS) | {t.strip() for t in extra.split(',') if t.strip()}
    pattern = r'(?<!\w)(' + '|'.join(map(re.escape, sorted(terms, key=len, reverse=True))) + r')(?!\w)'
    found = [m for m in re.finditer(pattern, text) if m.group().lower() not in IGNORE]
    if not found:
        return [(text, None)], pd.DataFrame(), None
    names = [m.group() for m in found]
    types = [KNOWN.get(n.lower(), str(t)) for n, t in zip(names, model.predict(names))]
    parts, last = [], 0
    for m, t in zip(found, types):
        parts += [(text[last:m.start()], None), (m.group(), t)]
        last = m.end()
    parts.append((text[last:], None))
    source = ['manual' if n.lower() in KNOWN else 'model' for n in names]
    table = (pd.DataFrame({'entity': names, 'type': types, 'source': source})
             .value_counts().reset_index(name='count'))
    out = tempfile.NamedTemporaryFile(delete=False, suffix='.csv').name
    table.to_csv(out, index=False, encoding='utf-8-sig')
    return parts, table, out

colors = {'MALWARE': 'red', 'GROUP': 'purple', 'TOOL': 'orange', 'TECHNIQUE': 'blue',
          'TACTIC': 'indigo', 'ORG': 'green', 'LOC': 'yellow', 'SECTOR': 'pink', 'CON': 'gray'}

with gr.Blocks(title='Akira Threat Intelligence Analyzer') as app:
    gr.Markdown('# 🛡️ Akira Ransomware: Threat Intelligence Analyzer\n'
                'ThreatTag · التصنيف آلي وقد يخطئ، فراجع النتائج يدوياً.')
    with gr.Row():
        file = gr.File(label='تقرير المشروع (HTML أو TXT)', file_types=['.html', '.htm', '.txt'], type='filepath')
        pasted = gr.Textbox(label='أو الصق النص (إنجليزي)', lines=6)
    extra = gr.Textbox(label='مصطلحات إضافية', value=EXTRA)
    btn = gr.Button('تحليل التقرير', variant='primary')
    marked = gr.HighlightedText(label='الكيانات داخل التقرير', color_map=colors, show_legend=True)
    table = gr.Dataframe(label='ملخص الكيانات')
    download = gr.File(label='تنزيل CSV')
    btn.click(analyze, [file, pasted, extra], [marked, table, download])

app.launch(share=True)
