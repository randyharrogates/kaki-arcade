"""Produce character-specific reference image empties from the immutable 4-by-2 boards."""
import sys
from pathlib import Path
from PIL import Image
from references import sheet,LANDMARKS

for name in LANDMARKS:
    path,i=sheet(name)
    with Image.open(path) as src:
        w,h=src.size[0]//4,src.size[1]//2;x=(i%4)*w;y=(i//4)*h
        src.crop((x,y,x+w,y+h)).save(Path(sys.argv[1])/(name.lower()+'-ref.png'))
