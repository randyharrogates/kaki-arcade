"""Landmarks in the two 1536 x 1024 ImageGen art-direction boards.

Each triplet is the image-left eye, image-right eye, and centre of the mouth.
The original camera angles and expressions differ; rectify each character into
their own local face axes before sampling the small illustrated feature masks.
"""
from pathlib import Path
import numpy as np
ART=Path(__file__).resolve().parents[3]/'assets/src/images/concepts'
SHEETS=['original-eight-anime.png','hawker-eight-jun-activewear.png']
LANDMARKS={
 'Cap':((193,43),(212,52),(197,65)), 'Uncle':((571,34),(590,42),(572,57)),
 'Auntie':((945,52),(968,65),(950,76)), 'Makcik':((1294,42),(1315,54),(1297,64)),
 'Bun':((169,569),(190,581),(172,593)), 'Specs':((531,546),(553,543),(546,563)),
 'Turban':((889,554),(904,562),(889,576)), 'Songkok':((1288,554),(1303,564),(1290,576)),
 'Mei':((206,70),(230,82),(213,93)), 'Nur':((565,49),(592,40),(587,62)),
 'Kavi':((954,70),(976,83),(956,95)), 'Jun':((1306,72),(1333,76),(1316,91)),
 'Sora':((162,563),(184,572),(167,586)), 'Rani':((526,558),(555,545),(546,570)),
 'Yue':((865,567),(894,551),(886,575)), 'Mina':((1257,577),(1283,573),(1275,590))}
def sheet(name):
    idx=list(LANDMARKS).index(name)
    return ART/SHEETS[idx//8],idx%8


def cloth_swatch(name):
    from PIL import Image
    # Small patches wholly inside the illustrated waist panels. Mirror-tile the
    # sampled weave to avoid repeating a hard photo edge at the two fabric seams.
    boxes={'Cap':(196,234,212,251),'Uncle':(563,250,583,270),
     'Auntie':(914,253,932,273),'Makcik':(1279,302,1296,321),
     'Bun':(164,784,180,803),'Specs':(524,795,539,813),
     'Turban':(881,812,899,832),'Songkok':(1291,809,1307,828),
     'Mei':(112,335,129,351),'Nur':(530,338,549,357),'Kavi':(973,257,987,269),
     'Jun':(1216,299,1233,315),'Sora':(176,792,192,809),
     'Rani':(564,802,578,818),'Yue':(991,817,1006,830),'Mina':(1267,801,1282,818)}
    path,_=sheet(name)
    im=Image.open(path).convert('RGB').crop(boxes[name]).resize((32,32),Image.Resampling.BICUBIC)
    return np.asarray(im,float)
