# -*- coding: utf-8 -*-
"""قاموس صاحب الحساب (2.18) — كلمات لا يقولها المدرب، وبديل كل واحدة.
   الفكرة من majed-script 1.3.1 (MIT © 2026 Majed Alzaabi)، والأداة مكتوبة لخطّنا.

   الملف: ~/.trainers-reels/words.md (على جهاز المدرب فقط، لا يدخل أي مستودع). سطر لكل كلمة:
       - رسله => أرسله
       - وش => واش            (وما بعد # تعليق)
   python3 a23_words.py add "رسله" "أرسله" [--why "سبب"]   ← كل كلمة يصححها المدرب تُضاف فوراً
   python3 a23_words.py list
   python3 a23_words.py check <ملف>…   ← سكريبت .txt · post.txt · caps.json · captions.srt
                                          يطبع كل كلمة من القاموس وُجدت ومكانها وبديلها، وينتهي بـ1 إن وجد شيئاً.
   ⚠️ الكابشن يتبع ما نطقه المدرب فعلاً: إن قالها فعلاً في التسجيل فلا تُصحَّح في الكابشن، بل في السكريبت القادم."""
import os, re, sys, json

F = os.path.expanduser(os.environ.get('TRAINERS_WORDS', '~/.trainers-reels/words.md'))
HEAD = '# قاموس صاحب الحساب — كلمات لا أقولها، وبديل كل واحدة (يقرؤه الوكيل قبل كتابة أي سكريبت أو منشور)\n\n'
AR = re.compile(r'[ً-ْـ]')            # التشكيل والتطويل لا يمنعان المطابقة
norm = lambda s: AR.sub('', s).strip()

def load():
    out = []
    if not os.path.exists(F): return out
    for ln in open(F, encoding='utf-8'):
        ln = ln.split('#', 1)[0].strip().lstrip('-*• ').strip()
        if '=>' in ln:
            a, b = [x.strip() for x in ln.split('=>', 1)]
            if a: out.append((a, b))
    return out

def text_of(p):
    s = open(p, encoding='utf-8').read()
    if p.endswith('.json'):
        try:
            j = json.loads(s); cards = j.get('cards', j if isinstance(j, list) else [])
            return [(f"بطاقة {i+1} ({c.get('s', 0):.1f}ث)", ' '.join((w.get('t') or w.get('w') or '') if isinstance(w, dict) else str(w) for w in (c.get('w') or c.get('words') or [])) or c.get('text', '')) for i, c in enumerate(cards)]
        except Exception: pass
    return [(f'سطر {i+1}', l) for i, l in enumerate(s.splitlines())]

def main(a):
    if not a or a[0] not in ('add', 'list', 'check'): print(__doc__); return 2
    W = load()
    if a[0] == 'add':
        if len(a) < 3: print('الاستعمال: add "الكلمة" "البديل" [--why "سبب"]'); return 2
        bad, good = a[1].strip(), a[2].strip(); why = a[a.index('--why') + 1] if '--why' in a else ''
        if any(norm(x) == norm(bad) for x, _ in W): print(f'ℹ️ «{bad}» موجودة في القاموس'); return 0
        os.makedirs(os.path.dirname(F), exist_ok=True); new = not os.path.exists(F)
        with open(F, 'a', encoding='utf-8') as f:
            if new: f.write(HEAD)
            f.write(f'- {bad} => {good}' + (f'   # {why}' if why else '') + '\n')
        print(f'✓ أُضيفت: {bad} ← {good}   ({F})'); return 0
    if a[0] == 'list':
        if not W: print(f'القاموس فارغ ({F})'); return 0
        for x, y in W: print(f'  {x} ← {y}')
        return 0
    if not W: print(f'ℹ️ القاموس فارغ ({F}) — لا فحص'); return 0
    hits = 0
    for p in a[1:]:
        for where, line in text_of(p):
            t = ' ' + norm(line) + ' '
            for x, y in W:
                if re.search(r'(?<![\w؀-ۿ])' + re.escape(norm(x)) + r'(?![\w؀-ۿ])', t):
                    hits += 1; print(f'⚠️ {os.path.basename(p)} · {where}: «{x}» ← «{y}»')
    print('✓ لا كلمة من القاموس' if not hits else f'— {hits} موضع (الكابشن: صحّح فقط إن لم ينطقها المدرب هكذا)')
    return 1 if hits else 0

if __name__ == '__main__': sys.exit(main(sys.argv[1:]))
