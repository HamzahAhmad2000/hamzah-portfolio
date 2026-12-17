"""Finish a static, tagged PDF with native page navigation and reader-controlled transitions."""
from pathlib import Path
import json
import re

import pikepdf as pdf
import pymupdf as fitz

build = Path('.build')
target = Path('dist/Hamzah_Ahmad_Graduate_Portfolio_2027.pdf')
toc = json.loads((build / 'toc.json').read_text())
audit = json.loads((build / 'audit.json').read_text())
assert len(audit) == len(toc) == 20
assert all(a['gap'] >= 8 and not a['collide'] and not a['wide'] for a in audit)
name = pdf.Name
title = 'Hamzah Ahmad — Graduate Portfolio 2027'
subject = 'Software engineering, artificial intelligence, security and computer vision'
with pdf.open(build / 'raw.pdf') as doc:
    assert len(doc.pages) == 20
    doc.docinfo['/Title'] = title
    doc.docinfo['/Author'] = 'Hamzah Ahmad'
    doc.docinfo['/Subject'] = subject
    doc.docinfo['/Creator'] = 'Hamzah Ahmad • Graduate portfolio'
    doc.docinfo['/Keywords'] = 'software engineering, AI, security, computer vision, Pakistan, Fall 2027'
    doc.Root.PageLayout = name.SinglePage
    doc.Root.OpenAction = pdf.Array([doc.pages[0].obj, name.Fit])
    doc.Root.Lang = 'en-GB'
    with doc.open_outline() as outline:
        outline.root.clear()
        for depth, label, no in toc:
            item = pdf.OutlineItem(label, no - 1, 'Fit')
            if depth == 1:
                outline.root.append(item)
                parent = item
            else:
                parent.children.append(item)
    cover_panels = {}
    for i, page in enumerate(doc.pages):
        # No timer and no scripts. A viewer can honour or ignore the transition.
        page.obj.Trans = pdf.Dictionary(Type=name.Trans, S=name.Wipe,
                                          D=0.36, Di=0 if toc[i][0] == 1 else 270)
        for ann in page.obj.get('/Annots', []):
            if ann.get('/Subtype') != name.Link or '/A' not in ann:
                continue
            uri = str(ann.A.get('/URI', ''))
            if uri.startswith('file:'):
                match = re.search(r'book\.html#p(\d+)$', uri)
                if not match:
                    raise ValueError('Unresolved link in the book')
                n = int(match.group(1))
                assert 1 <= n <= len(toc)
                if i == 0 and n in {12, 18, 19}:
                    cover_panels[n] = ann
                del ann.A
                ann.Dest = pdf.Array([doc.pages[n-1].obj, name.Fit])
                ann.Contents = f'Page {n} — {toc[n-1][1]}'
            elif uri:
                assert uri.startswith(('mailto:', 'https:', 'tel:'))
                ann.Contents = uri
        page.obj.Tabs = name.S
    # Chromium annotates the bounding box of each angled panel. Split the
    # overlapping edges at their midpoints so older PDF viewers never offer
    # two destinations for one click. PDF coordinates start at bottom left.
    upper, left, right = [cover_panels[n] for n in (12, 18, 19)]
    row = (upper.Rect[1] + max(left.Rect[3], right.Rect[3])) / 2
    column = (left.Rect[2] + right.Rect[0]) / 2
    upper.Rect[1] = row
    left.Rect[3] = right.Rect[3] = row
    left.Rect[2] = right.Rect[0] = column
    doc.save(build / 'finished.pdf', min_version='1.5', object_stream_mode=pdf.ObjectStreamMode.generate,
             recompress_flate=True, compress_streams=True, linearize=True)

with pdf.open(build / 'finished.pdf') as doc:
    assert not doc.check_pdf_syntax()
    assert all(p.obj.Trans.S == name.Wipe for p in doc.pages)
    assert not any('/JavaScript' in o or '/Dur' in o for o in doc.objects if isinstance(o,pdf.Dictionary))
    # Inspect decoded action objects as well as visible page text for local paths.
    for o in doc.objects:
        if isinstance(o, pdf.Dictionary) and '/URI' in o:
            assert 'file:' not in str(o.URI)

with fitz.open(build / 'finished.pdf') as doc:
    assert len(doc) == 20 and doc.get_toc() == toc
    assert not doc.is_encrypted
    page_text = []
    internal, external = 0, set()
    for p in doc:
        assert abs(p.rect.width - 841.89)<0.5 and abs(p.rect.height - 595.28)<0.5
        txt = p.get_text()
        page_text.append(txt)
        assert len(txt)>320 and '/home/' not in txt and '\ufffd' not in txt
        destinations = set()
        for link in p.get_links():
            if link['kind'] == fitz.LINK_GOTO:
                assert 0 <= link['page'] < len(doc)
                destinations.add(link['page'] + 1)
                internal += 1
            else:
                assert link['kind'] == fitz.LINK_URI and link['uri'].startswith(('https://', 'mailto:', 'tel:')), link
                external.add(link['uri'])
        if p.number == 0:
            assert {2, 3, 7, 10, 12, 14, 16, 18, 19} <= destinations
            hits = [link['from'] for link in p.get_links()]
            assert all(not r.intersects(s) for i,r in enumerate(hits) for s in hits[i+1:])
        elif p.number == 1:
            assert {1, 3, 7, 10, 12, 14, 16, 18, 19, 20} <= destinations
        else:
            assert {1, 2, p.number, (p.number + 1) % 20 + 1} <= destinations
    for no, fragment in [(1,'2027'),(2,'3.21/4.00'),(5,'MCP'),(7,'120'),(12,'React Native'),
                          (15,'86.3'),(16,'THM-SHOKFS57BW'),(16,'THM-KOAFLPGV47'),(16,'THM-H2QTI7BYJV'),
                          (18,'Arduino'),(19,'191'),(20,'hamzahahmad2000@gmail.com')]:
        assert fragment in page_text[no-1], (no, fragment)
    assert len(external) == 7, external
    assert 'https://www.proceedings.com/content/082/082173webtoc.pdf#page=17' in external
    assert all('ieeexplore' not in target and 'doi.org' not in target for target in external)
    print(f'{len(doc)} A4 pages, {len(toc)} bookmarks, {internal} internal links, '
          f'{len(external)} unique external contacts and destinations.')
    (build/'text.txt').write_text('\n\f\n'.join(page_text))
target.write_bytes((build/'finished.pdf').read_bytes())
print(f'{target} · {target.stat().st_size:,} bytes')
