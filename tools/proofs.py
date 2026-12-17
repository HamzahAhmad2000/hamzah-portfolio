"""Render the actual PDF at screen resolution for visual inspection."""
from pathlib import Path
import sys
import pymupdf as fitz
path = Path(sys.argv[1]) if len(sys.argv)>1 else Path('.build/raw.pdf')
directory = Path('.build/proofs')
directory.mkdir(exist_ok=True)
pdf = fitz.open(path)
for n,page in enumerate(pdf,1):
    pix=page.get_pixmap(matrix=fitz.Matrix(4/3,4/3),alpha=False)
    pix.save(str(directory/f'{n:02d}.png'))
print(path,len(pdf),'pages')
