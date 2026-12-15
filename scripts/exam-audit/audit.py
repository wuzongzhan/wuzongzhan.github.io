#!/usr/bin/env python3
"""題庫對照歷屆試題的工具（規格見 docs/exam-audit/SPEC.md，流程見 docs/exam-audit/RUNBOOK.md）。

只用 Python 標準函式庫。在網站 repo 根目錄執行：

  python3 scripts/exam-audit/audit.py dump  --grade g9 > bank-g9.md
      匯出某個年級的全部題目（key、單元、難度、題目、答案），比對時對照用。
  python3 scripts/exam-audit/audit.py check --decisions <判定檔.json>
      檢查判定檔的格式、key 是否存在、新題答案用程式驗算。不改任何檔案。
  python3 scripts/exam-audit/audit.py report --decisions <判定檔.json> > <報告.md>
      從判定檔產生給老師看的比對報告。
  python3 scripts/exam-audit/audit.py apply --decisions <判定檔.json>
      套用已核准的判定檔：「一樣」原位換新題，「類題」加 past 標註。會先跑 check。

判定檔和報告放在私人 repo，不要放進這個公開的網站 repo。
"""
import argparse
import json
import os
import re
import subprocess
import sys

DATA_FILES = ['elem.json', 'yiti.json', 'comp.json']
VERDICTS = ('一樣', '類題', '不標')
EXAMS = ('會考', '學測', '分科', 'AMC 8', 'AMC 10A', 'AMC 10B', 'AMC 12A', 'AMC 12B', '段考')
LEVELS = ('基礎', '標準', '挑戰')
PROBLEM_FIELDS = {'q', 'methods', 'answer', 'check', 'think', 'trap', 'choices', 'pic'}


# ---------- 讀寫（格式要和 repo 現有檔案逐字一致） ----------
def load(repo, name):
    with open(os.path.join(repo, 'data', name), encoding='utf-8') as f:
        return json.load(f)


def save_set_file(repo, name, data):
    with open(os.path.join(repo, 'data', name), 'w', encoding='utf-8') as f:
        f.write(json.dumps(data, ensure_ascii=False, indent=1))


def save_answers(repo, data):
    with open(os.path.join(repo, 'data', 'answers.json'), 'w', encoding='utf-8') as f:
        f.write(json.dumps(data, ensure_ascii=False, indent=0))


def save_tags(repo, data):
    out = []
    for k, v in data.items():
        if k == '_解法':
            out.append(' ' + json.dumps(k, ensure_ascii=False) + ': ' + json.dumps(v, ensure_ascii=False, separators=(',', ':')))
        else:
            out.append(' ' + json.dumps(k, ensure_ascii=False) + ': ' + json.dumps(v, ensure_ascii=False))
    with open(os.path.join(repo, 'data', 'problem_tags.json'), 'w', encoding='utf-8') as f:
        f.write('{\n' + ',\n'.join(out) + '\n}\n')


def grade_of(s):
    """題組所屬的年級代碼：g3～g12、amc8、amc10、amc12。"""
    g = s.get('grade', '')
    if g == 'comp':
        return 'amc10' if s['id'].startswith('amc10') else 'amc12' if s['id'].startswith('amc12') else 'amc8'
    return g


def index_bank(repo):
    """key -> (檔名, 題組, 題目)"""
    idx = {}
    for name in DATA_FILES:
        for s in load(repo, name):
            for p in s['problems']:
                idx[f"{s['id']}-q{p['no']}"] = (name, s, p)
    return idx


def plain(t):
    t = re.sub(r'\\[a-zA-Z]+', ' ', str(t or ''))
    t = re.sub(r'[\$\{\}]', '', t)
    return re.sub(r'\s+', ' ', t).strip()


# ---------- dump ----------
def cmd_dump(a):
    idx = index_bank(a.repo)
    tags = load(a.repo, 'problem_tags.json')
    answers = load(a.repo, 'answers.json')
    rows = [(k, v) for k, v in idx.items() if grade_of(v[1]) == a.grade]
    print(f'# 題庫匯出：{a.grade}（{len(rows)} 題）\n')
    unit_of = lambda k, s: (tags.get(k) or {}).get('unit') or plain(s.get('range'))
    for k, (name, s, p) in sorted(rows, key=lambda r: (unit_of(r[0], r[1][1]), r[0])):
        t = tags.get(k) or {}
        print(f'## {k}｜{unit_of(k, s)}｜{t.get("level", "未標")}｜{"已標 " + "、".join(label(x) for x in t["past"]) if t.get("past") else ""}')
        print(p['q'])
        if p.get('choices'):
            print('選項：' + '｜'.join(f'({"ABCDE"[i]}) {c}' for i, c in enumerate(p['choices'])))
        print(f'答案：{p.get("answer", "")}　答案資料：{json.dumps(answers.get(k), ensure_ascii=False)}')
        if p.get('methods'):
            print('解法重點：' + '；'.join(m.get('title', '') for m in p['methods']))
        print()


def label(m):
    """past 標註顯示的文字（網站要用同一套規則）。"""
    if m['exam'] == '段考':
        return '段考常考題型'
    if m['exam'].startswith('AMC'):
        return f"{m['year']} {m['exam']} 類題"
    return f"{m['year']} {m['exam']}類題"


# ---------- check ----------
def norm(x):
    return re.sub(r'[\s\$]', '', str(x)).replace('\\dfrac', '\\frac')


def run_verify(code, timeout=30):
    r = subprocess.run([sys.executable, '-I', '-c', code], capture_output=True, text=True, timeout=timeout)
    if r.returncode != 0:
        return None, r.stderr.strip().splitlines()[-1:] or ['（沒有錯誤訊息）']
    lines = [l for l in r.stdout.strip().splitlines() if l.strip()]
    return (lines[-1].strip() if lines else ''), None


def check(a, dec, idx, tags):
    errs, notes = [], []
    if not isinstance(dec, dict) or not isinstance(dec.get('items'), list):
        return ['判定檔要有 items 清單'], notes
    for f in ('grade', 'exams'):
        if not dec.get(f):
            errs.append(f'判定檔缺 {f}')
    seen = set()
    vocab = set(tags.get('_解法', []))
    for i, it in enumerate(dec['items']):
        k = it.get('key')
        w = f'第 {i + 1} 項 {k}'
        if k in seen:
            errs.append(f'{w}：key 重複')
        seen.add(k)
        if k not in idx:
            errs.append(f'{w}：網站題庫沒有這個 key')
            continue
        if grade_of(idx[k][1]) != dec.get('grade'):
            errs.append(f'{w}：這題不是 {dec.get("grade")} 的題目')
        v = it.get('verdict')
        if v not in VERDICTS:
            errs.append(f'{w}：verdict 只能是 一樣、類題、不標')
            continue
        if v == '不標':
            continue
        ms = it.get('match') or []
        if not ms:
            errs.append(f'{w}：{v} 要寫 match（對到哪一題歷屆試題）')
        for m in ms:
            if m.get('exam') not in EXAMS:
                errs.append(f'{w}：match.exam「{m.get("exam")}」不在 {"、".join(EXAMS)}')
            if m.get('exam') != '段考' and not re.fullmatch(r'\d{3,4}', str(m.get('year', ''))):
                errs.append(f'{w}：match.year 要寫民國年（113）或西元年（2024）')
            if not str(m.get('no', '')).strip():
                errs.append(f'{w}：match.no（題號）不能空白')
        if not str(it.get('reason', '')).strip():
            errs.append(f'{w}：要寫 reason（為什麼判成{v}）')
        if v == '類題':
            continue
        # 一樣：要有新題
        rep = it.get('replacement')
        if not isinstance(rep, dict):
            errs.append(f'{w}：「一樣」要附 replacement（換上去的新題）')
            continue
        name, s, old = idx[k]
        p = rep.get('problem') or {}
        extra = set(p) - PROBLEM_FIELDS
        if extra:
            errs.append(f'{w}：problem 有不認得的欄位 {sorted(extra)}（no 不用寫，沿用原題號）')
        if not str(p.get('q', '')).strip():
            errs.append(f'{w}：新題沒有 q')
        if len(p.get('methods') or []) < 2:
            errs.append(f'{w}：新題至少要兩種解法（methods）')
        for j, m in enumerate(p.get('methods') or []):
            if not m.get('title') or not m.get('body'):
                errs.append(f'{w}：解法 {j + 1} 要有 title 和 body')
        if not str(p.get('answer', '')).strip():
            errs.append(f'{w}：新題沒有 answer 文字')
        if bool(old.get('choices')) != bool(p.get('choices')):
            errs.append(f'{w}：原題{"是" if old.get("choices") else "不是"}選擇題，新題要維持同一種題型')
        elif old.get('choices') and len(old['choices']) != len(p['choices']):
            errs.append(f'{w}：選項數要和原題一樣（{len(old["choices"])} 個）')
        if plain(p.get('q')) == plain(old.get('q')):
            errs.append(f'{w}：新題和原題文字相同')
        dup = [kk for kk, (_, _, pp) in idx.items() if kk != k and plain(pp.get('q')) == plain(p.get('q'))]
        if dup:
            errs.append(f'{w}：新題和 {dup[0]} 文字相同')
        ans = rep.get('answers_entry')
        if not isinstance(ans, dict) or not (ans.get('parts') or ans.get('choice')):
            errs.append(f'{w}：要附 answers_entry（data/answers.json 的格式，parts 或 choice）')
            ans = {}
        t = rep.get('tags') or {}
        old_t = tags.get(k) or {}
        if t.get('unit') != old_t.get('unit') and not rep.get('unit_change_ok'):
            errs.append(f'{w}：新題單元「{t.get("unit")}」和原題「{old_t.get("unit")}」不同（真的要改請加 unit_change_ok: true 並在 reason 說明）')
        if t.get('level') not in LEVELS:
            errs.append(f'{w}：tags.level 要是 基礎、標準、挑戰')
        elif old_t.get('level') and t.get('level') != old_t.get('level') and not rep.get('level_change_ok'):
            errs.append(f'{w}：新題難度「{t.get("level")}」和原題「{old_t.get("level")}」不同（新題要維持原難度）')
        for m in t.get('methods') or []:
            if m not in vocab:
                errs.append(f'{w}：解法標籤「{m}」不在 _解法 清單')
        if not t.get('methods'):
            errs.append(f'{w}：tags.methods 不能空')
        figs = rep.get('figures') or {}
        pics = [p.get('pic')] + [m.get('pic') for m in p.get('methods') or []]
        for pic in filter(None, pics):
            if pic not in figs and not os.path.exists(os.path.join(a.repo, 'assets', 'figs', pic + '.svg')):
                errs.append(f'{w}：用到附圖 {pic}，但 figures 沒有附 SVG，repo 也沒有這個檔')
            if pic in figs and old.get('pic') != pic and os.path.exists(os.path.join(a.repo, 'assets', 'figs', pic + '.svg')):
                errs.append(f'{w}：附圖名稱 {pic} 已被別題使用，換一個名字（建議 {k}-v2）')
        for name_, svg in figs.items():
            if not str(svg).lstrip().startswith('<svg'):
                errs.append(f'{w}：figures.{name_} 不是 SVG')
        # 程式驗算
        code = rep.get('verify')
        if not str(code or '').strip():
            errs.append(f'{w}：要附 verify（Python 程式，最後一行印出答案）')
        else:
            out, e = run_verify(code)
            if e:
                errs.append(f'{w}：verify 執行失敗：{e[0]}')
            else:
                want = []
                if ans.get('choice'):
                    want.append(ans['choice'])
                    for c in ans['choice']:
                        ci = 'ABCDE'.find(c)
                        if 0 <= ci < len(p.get('choices') or []):
                            want.append(p['choices'][ci])
                for pt in ans.get('parts') or []:
                    want.extend(pt.get('acc') or [])
                if ans.get('parts') and len(ans['parts']) > 1:
                    want.append(','.join(pt['acc'][0] for pt in ans['parts']))
                if norm(out) not in {norm(x) for x in want}:
                    errs.append(f'{w}：verify 印出「{out}」，和答案資料 {json.dumps(ans, ensure_ascii=False)} 對不上')
        if old.get('pic') and not p.get('pic'):
            notes.append(f'{k}：原題有附圖 {old["pic"]}，新題沒有，舊圖檔留在 repo 不刪')
    graded = {it.get('key') for it in dec['items']}
    missing = [k for k, v in idx.items() if grade_of(v[1]) == dec.get('grade') and k not in graded]
    if missing:
        notes.append(f'{dec.get("grade")} 還有 {len(missing)} 題沒有判定（例：{"、".join(missing[:5])}）。完整的判定檔每題都要有一項，不標的寫 verdict: 不標')
    return errs, notes


def read_dec(path):
    with open(path, encoding='utf-8') as f:
        return json.load(f)


def cmd_check(a):
    idx = index_bank(a.repo)
    tags = load(a.repo, 'problem_tags.json')
    dec = read_dec(a.decisions)
    errs, notes = check(a, dec, idx, tags)
    for n in notes:
        print('注意  ' + n)
    for e in errs:
        print('錯誤  ' + e)
    c = {v: sum(1 for it in dec.get('items', []) if it.get('verdict') == v) for v in VERDICTS}
    print(f'判定：一樣 {c["一樣"]}、類題 {c["類題"]}、不標 {c["不標"]}；{len(errs)} 個錯誤、{len(notes)} 個注意')
    return 1 if errs else 0


# ---------- report ----------
def where_of(x):
    if x['exam'] == '段考':
        return '段考（%s）第 %s 題' % (x.get('source', ''), x['no'])
    return '%s %s 第 %s 題' % (x['year'], x['exam'], x['no'])


def cmd_report(a):
    idx = index_bank(a.repo)
    tags = load(a.repo, 'problem_tags.json')
    dec = read_dec(a.decisions)
    items = dec['items']
    same = [it for it in items if it['verdict'] == '一樣']
    sim = [it for it in items if it['verdict'] == '類題']
    print(f'# 比對報告：{dec["grade"]}')
    print()
    print(f'- 對照的歷屆試題：{"、".join(dec["exams"])}')
    print(f'- 判定：{len(items)} 題（一樣 {len(same)}、類題 {len(sim)}、不標 {len(items) - len(same) - len(sim)}）')
    print(f'- 判定的人：{dec.get("reviewer", "")}，日期：{dec.get("date", "")}')
    print('- 老師請看：「一樣」每題的新題，「類題」每題的標籤。不同意的在該題下面留言或直接改判定檔；全部同意就核准這份報告的 PR。')
    print()

    def side(it):
        name, s, p = idx[it['key']]
        m = it.get('match') or []
        print('**對到的歷屆試題**：' + '、'.join(where_of(x) for x in m))
        print()
        for x in m:
            if x.get('text'):
                print('> ' + str(x['text']).replace('\n', '\n> '))
                print()
        print(f'**網站題庫題**（[{it["key"]}](https://wuzongzhan.github.io/problems/{it["key"]}/)，{(tags.get(it["key"]) or {}).get("unit", "")}，{(tags.get(it["key"]) or {}).get("level", "")}）')
        print()
        print('> ' + p['q'].replace('\n', '\n> '))
        if p.get('choices'):
            print('> ' + '　'.join(f'({"ABCDE"[i]}) {c}' for i, c in enumerate(p['choices'])))
        print()
        print(f'**判定理由**：{it.get("reason", "")}')
        print()

    unsure = [it for it in items if it.get('unsure')]
    if unsure:
        print(f'## 待定：請老師判斷（{len(unsure)} 題）')
        print()
        print('這幾題我拿不準，判定檔裡先照下面的暫定判定寫，請老師決定。')
        print()
        for it in unsure:
            print(f'### {it["key"]}：暫定「{it["verdict"]}」')
            print()
            if it['verdict'] != '不標':
                side(it)
            else:
                print(f'**理由**：{it.get("reason", "")}')
                print()
    print(f'## 一樣：換新題（{len(same)} 題）')
    print()
    for it in same:
        print(f'### {it["key"]}')
        print()
        side(it)
        r = it['replacement']
        q = r['problem']
        print('**換上的新題**')
        print()
        print('> ' + q['q'].replace('\n', '\n> '))
        if q.get('choices'):
            print('> ' + '　'.join(f'({"ABCDE"[i]}) {c}' for i, c in enumerate(q['choices'])))
        print()
        print(f'答案：{q["answer"]}；解法：{"；".join(m["title"] for m in q["methods"])}；難度 {r["tags"]["level"]}')
        if r.get('figures'):
            print(f'附圖：{"、".join(r["figures"])}')
        print()
    print(f'## 類題：保留並加標籤（{len(sim)} 題）')
    print()
    for it in sim:
        print(f'### {it["key"]} → 標籤「{"、".join(label(x) for x in it["match"])}」')
        print()
        side(it)
    print('## 不標')
    print()
    print('沒有列出的題目都判為不標（只是同單元或同觀念，解法不同）。完整清單在判定檔。')
    return 0


# ---------- apply ----------
def cmd_apply(a):
    idx = index_bank(a.repo)
    tags = load(a.repo, 'problem_tags.json')
    dec = read_dec(a.decisions)
    errs, notes = check(a, dec, idx, tags)
    if errs:
        for e in errs:
            print('錯誤  ' + e)
        print('判定檔有錯，沒有改任何檔案。')
        return 1
    if not dec.get('approved_by') or not dec.get('approved_at'):
        print('錯誤  判定檔沒有 approved_by 和 approved_at。老師核准報告之後才可以套用。')
        return 1
    left = [it['key'] for it in dec['items'] if it.get('unsure')]
    if left:
        print('錯誤  還有老師沒決定的題目（unsure）：' + '、'.join(left) + '。照老師的決定改好判定、拿掉 unsure 再套用。')
        return 1
    files = {n: load(a.repo, n) for n in DATA_FILES}
    answers = load(a.repo, 'answers.json')
    changed = {'一樣': [], '類題': []}
    for it in dec['items']:
        k, v = it['key'], it['verdict']
        if v == '類題':
            t = tags.setdefault(k, {})
            past = t.get('past', [])
            for m in it['match']:
                entry = {'exam': m['exam'], 'year': str(m.get('year', '')), 'no': str(m['no'])}
                if m['exam'] == '段考':
                    entry.pop('year')
                if entry not in past:
                    past.append(entry)
            t['past'] = past
            changed['類題'].append(k)
        elif v == '一樣':
            name, s, _ = idx[k]
            rep = it['replacement']
            for st in files[name]:
                if st['id'] != s['id']:
                    continue
                for i, p in enumerate(st['problems']):
                    if p['no'] == idx[k][2]['no']:
                        new = {'no': p['no']}
                        new.update(rep['problem'])
                        if 'date' in p:
                            new['date'] = p['date']
                        st['problems'][i] = new
            answers[k] = rep['answers_entry']
            nt = {'unit': rep['tags']['unit'], 'methods': rep['tags']['methods'], 'level': rep['tags']['level']}
            tags[k] = nt  # 新題不是原歷屆題的類題，不帶 past
            for fname, svg in (rep.get('figures') or {}).items():
                with open(os.path.join(a.repo, 'assets', 'figs', fname + '.svg'), 'w', encoding='utf-8') as f:
                    f.write(svg)
            changed['一樣'].append(k)
    for n, d in files.items():
        save_set_file(a.repo, n, d)
    save_answers(a.repo, answers)
    save_tags(a.repo, tags)
    for n in notes:
        print('注意  ' + n)
    print(f'已換新題 {len(changed["一樣"])} 題：{"、".join(changed["一樣"]) or "無"}')
    print(f'已加類題標籤 {len(changed["類題"])} 題：{"、".join(changed["類題"]) or "無"}')
    print('接著跑 node scripts/verify-content.mjs 和 hugo 建置，都過了再開 PR。')
    return 0


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--repo', default='.', help='網站 repo 根目錄（預設目前目錄）')
    sub = ap.add_subparsers(dest='cmd', required=True)
    d = sub.add_parser('dump')
    d.add_argument('--grade', required=True, help='g3～g12、amc8、amc10、amc12')
    for c in ('check', 'report', 'apply'):
        sp = sub.add_parser(c)
        sp.add_argument('--decisions', required=True)
    a = ap.parse_args()
    return {'dump': cmd_dump, 'check': cmd_check, 'report': cmd_report, 'apply': cmd_apply}[a.cmd](a)


if __name__ == '__main__':
    sys.exit(main())
