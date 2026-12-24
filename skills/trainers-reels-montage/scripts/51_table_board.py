#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""ستوري بورد التصوير لستايل «طاولة الشرح»: صفحة واحدة تُفتح على الجوال، تقول للمدرب كيف يصوّر حركاته في البيت
حتى تتركّب داخل المشهد بتناسق (الكادر نفسه، خط الطاولة نفسه، مكان الشيء نفسه).
python3 scripts/51_table_board.py board.json -o ستوري-بورد.html
المثال: motion/examples/explain-table/board.json   ·   الدليل: references/table-style.md ← «ستوري بورد التصوير»
يفحص: كل كلمة في السكريبت موزّعة، ولا يد مطلوبة تحت خط الطاولة، ولكل حركة مدة."""
import argparse, base64, html, importlib.util, json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); SK = os.path.dirname(HERE)
sp = importlib.util.spec_from_file_location('sb', os.path.join(os.path.dirname(SK), 'trainers-storyboard', 'scripts', 'storyboard.py')); sb = importlib.util.module_from_spec(sp); sp.loader.exec_module(sb)
a = argparse.ArgumentParser(); a.add_argument('spec'); a.add_argument('-o', '--out', required=True); o = a.parse_args()
S = json.load(open(o.spec, encoding='utf8')); base = os.path.dirname(os.path.abspath(o.spec)); e = lambda t: html.escape(str(t)); B = S['brand']
HEAD, TABLE, FACE = 24, 78, 37      # الكادر الثابت: أعلى الرأس 24% · وسط الوجه 37% · خط الطاولة 78% من الارتفاع
pal = sb.build_theme({'bg': '#F8F7F4', 'accent': B['accent'], 'accent2': B.get('accent2', '#1F6F8B')}); ff = B.get('font', 'Cairo'); pal['page_font'] = pal['sketch_font'] = f"'{ff}',sans-serif"
issues = []
def draw(shot, i):
    f = shot.get('frame', {}); per = f.get('person', {}); fr = {'props': [{'type': 'table', 'y': TABLE}] + f.get('props', [{'type': 'cup', 'x': 50, 'y': TABLE + 6, 'w': 14}]), 'overlay': f.get('overlay', []), 'notes': [{'size': 17, **n} for n in f.get('notes', [])]}
    if per is not None: fr['person'] = {'x': 50, 'y': FACE, 'size': 25, **per}
    s, iss = sb.draw_shot({'title': shot['title'], 'frame': fr}, i, pal, 270, 480, S.get('character', {})); issues.extend(f'الحركة {i}: {x}' for x in iss); v = s.svg(shot['title'])
    return v
def img(p):
    if not p: return ''
    p = p if os.path.isabs(p) else os.path.join(base, p); t = 'png' if p.endswith('png') else 'jpeg'; return f'data:image/{t};base64,' + base64.b64encode(open(p, 'rb').read()).decode()
def font():
    for d, ex in ((os.path.join(SK, 'motion', 'engine', 'fonts'), 'ttf'),):
        r = ''
        for w, n in ((400, 'Regular'), (700, 'Bold'), (900, 'Black')):
            p = os.path.join(d, f'{ff}-{n}.{ex}')
            if os.path.exists(p): r += f"@font-face{{font-family:'{ff}';font-weight:{w};src:url(data:font/ttf;base64,{base64.b64encode(open(p,'rb').read()).decode()})}}"
        return r
norm = lambda t: re.sub(r'[^\w\s]', ' ', re.sub(r'[\u064B-\u0652\u0640]', '', t)).split()
said = [w for p in S['script'] for w in norm(p['text'])]
if S.get('source_script') and norm(S['source_script']) != said: issues.append('كلمات السكريبت الموزّعة لا تطابق النص الأصلي')
for i, s in enumerate(S['shots'], 1):
    if not s.get('seconds'): issues.append(f'الحركة {i} بلا مدة')
cards = ''
for i, s in enumerate(S['shots'], 1):
    line = ' … '.join(p['text'] for p in S['script'] if p.get('shot') == i); r = img(s.get('result'))
    cards += f'''<article class="card" id="m{i}"><header><b class="n">{i}</b><h3>{e(s["title"])}</h3><span class="sec">{e(s["seconds"])} ث</span></header>
<div class="pics{' one' if not r else ''}"><figure>{draw(s, i)}<figcaption>هكذا تصوّر</figcaption></figure>{f'<figure><img alt="" src="{r}"><figcaption>{e(s.get("result_note", "هكذا تظهر بعد التركيب"))}</figcaption></figure>' if r else ''}</div>
<ol>{"".join(f"<li>{e(d)}</li>" for d in s["do"])}</ol>{f'<p class="line"><span>صوتك فوق هذه الحركة</span>{e(line)}</p>' if line else ''}</article>'''
P = 640; hy, ty = HEAD / 100 * P, TABLE / 100 * P
guide = f'''<svg viewBox="0 0 360 {P}" role="img" aria-label="الكادر الثابت"><rect width="360" height="{P}" rx="20" fill="#E9E4DA"/><path d="M62 {P} V{ty} H298 V{P}Z" fill="none"/><rect x="0" y="{ty}" width="360" height="{P-ty}" fill="#B98A5C"/>
<ellipse cx="180" cy="{hy+82}" rx="54" ry="76" fill="#8995AD"/><path d="M58 {ty} v-104 q4 -82 86 -96 h72 q82 14 86 96 v104z" fill="#5B6A8A"/><rect x="154" y="{ty-46}" width="52" height="70" rx="8" fill="#FFF" stroke="{B['bg']}" stroke-width="3"/>
<g stroke="{B['accent']}" stroke-width="3" stroke-dasharray="9 7"><path d="M0 {hy} H360"/><path d="M0 {ty} H360"/></g>
<g font-family="'{ff}'" font-weight="700" font-size="19" fill="{B['bg']}" text-anchor="middle"><text x="180" y="{hy/2+2}" stroke="#E9E4DA" stroke-width="10" paint-order="stroke">فراغ للعنوان: ربع الشاشة</text><text x="180" y="{ty+58}" fill="#fff">حافة الطاولة: الربع الأخير</text><text x="180" y="{ty+86}" fill="#fff">الكوب في الوسط أمامك</text></g></svg>'''
mine = ''.join(f'<li><b>{e(p["scene"])}</b><span>{e(p["text"])}</span></li>' for p in S['script'] if not p.get('shot'))
chk = ''.join(f'<li><label><input type="checkbox"><span>{e(c)}</span></label></li>' for c in S['checks']); setup = ''.join(f'<li><b>{e(k)}</b> {e(v)}</li>' for k, v in S['setup'])
tot = sum(float(s['seconds']) for s in S['shots']); full = ''.join(f'<p>{e(p["text"])}</p>' for p in S['script'])
doc = f'''<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{e(S["title"])}</title><style>{font()}
:root{{--bg:{B['bg']};--ac:{B['accent']};--cr:#F8F7F4;--mut:#5C6577;--ln:#DDD7CB}}*{{box-sizing:border-box}}body{{margin:0;background:var(--cr);color:var(--bg);font:400 18px/1.75 '{ff}',sans-serif}}main{{max-width:760px;margin:auto;padding:0 18px 64px}}
.top{{background:var(--bg);color:var(--cr);padding:34px 18px 30px;margin:0 0 30px}}.top div{{max-width:724px;margin:auto}}h1{{font-weight:900;font-size:clamp(30px,8vw,44px);line-height:1.25;margin:0 0 10px;text-wrap:balance}}.top p{{margin:0;font-size:19px;color:#D5DAE5;max-width:34em}}
h2{{font-weight:900;font-size:27px;margin:46px 0 6px}}h2+p{{margin:0 0 16px;color:var(--mut)}}.setup{{display:grid;grid-template-columns:minmax(0,230px) 1fr;gap:24px;align-items:start}}.setup svg{{width:100%;display:block}}.setup ul{{margin:0;padding:0;list-style:none}}.setup li{{padding:9px 0;border-bottom:1px solid var(--ln)}}.setup li b{{color:#B4530F}}
.card{{background:#fff;border:1px solid var(--ln);border-radius:16px;padding:18px;margin:0 0 20px}}.card header{{display:flex;align-items:center;gap:12px;margin-bottom:14px}}.n{{flex:none;width:40px;height:40px;border-radius:50%;background:var(--bg);color:#fff;display:grid;place-items:center;font-size:20px}}h3{{margin:0;font-weight:900;font-size:21px;line-height:1.4;flex:1}}.sec{{font-weight:700;color:#B4530F;white-space:nowrap}}
.pics{{display:grid;grid-template-columns:1fr 1fr;gap:12px}}.pics.one{{grid-template-columns:minmax(0,270px)}}figure{{margin:0}}figure svg,figure img{{width:100%;height:auto;aspect-ratio:9/16;border-radius:12px;display:block;border:1px solid var(--ln);object-fit:cover}}figcaption{{font-size:15px;color:var(--mut);text-align:center;padding-top:5px}}
ol{{margin:14px 0 0;padding-inline-start:24px}}ol li{{padding:3px 0}}.line{{margin:14px 0 0;padding:12px 14px;background:#F3EFE7;border-radius:10px}}.line span{{display:block;font-size:15px;color:var(--mut)}}.mine{{list-style:none;margin:0;padding:0}}.mine li{{padding:12px 0;border-bottom:1px solid var(--ln)}}.mine b{{display:block}}.mine span{{color:var(--mut)}}
.chk{{list-style:none;margin:0;padding:0}}.chk label{{display:flex;gap:12px;align-items:flex-start;padding:11px 0;border-bottom:1px solid var(--ln);cursor:pointer}}.chk input{{width:24px;height:24px;margin:4px 0 0;flex:none;accent-color:var(--ac)}}.chk input:checked+span{{color:var(--mut);text-decoration:line-through}}.voice{{background:#fff;border:1px solid var(--ln);border-radius:16px;padding:8px 18px;font-size:20px}}.voice p{{margin:12px 0}}
@media(max-width:560px){{.setup{{grid-template-columns:1fr}}.setup svg{{max-width:240px;margin:auto}}.card{{padding:14px}}}}@media print{{.card{{break-inside:avoid}}}}</style></head><body>
<div class="top"><div><h1>{e(S["title"])}</h1><p>{e(S["intro"])}</p></div></div><main>
<h2>قبل أن تضغط تسجيل</h2><p>علّم كل بند حين تنتهي منه.</p><ul class="chk">{chk}</ul>
<h2>الكادر الثابت</h2><p>هو نفسه في كل حركة وفي كل ريل قادم.</p><div class="setup">{guide}<ul>{setup}</ul></div>
<h2>الحركات بالترتيب</h2><p>{e(S["take"])}</p>{cards}
{f'<h2>مشاهد نرسمها نحن</h2><p>لا تصوّر لها شيئاً، يكفي صوتك.</p><ul class="mine">{mine}</ul>' if mine else ''}
<h2>الصوت وحده</h2><p>{e(S["voice"])}</p><div class="voice">{full}</div></main></body></html>'''
open(o.out, 'w', encoding='utf8').write(doc); print(f"{'✅ الفحص نظيف' if not issues else '⚠️ ' + chr(10).join(issues)} · {len(S['shots'])} حركات · نحو {tot:.0f} ث تصوير · {os.path.getsize(o.out)//1024} ك.ب"); sys.exit(1 if issues else 0)
