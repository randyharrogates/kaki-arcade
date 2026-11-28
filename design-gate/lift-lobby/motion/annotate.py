"""Produce companion footage from a recorded co-op run, retaining raw gameplay separately."""
import json, math, subprocess, sys, tempfile
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
out=Path(sys.argv[1]); log=json.loads((out/'coop-inputs.json').read_text()); frames=log['inputs']
font=ImageFont.truetype('Arial.ttf',21); large=ImageFont.truetype('Arial Bold.ttf',30)
scratch=Path(tempfile.mkdtemp(prefix='ll-footage-'))
def run(args): subprocess.run(['ffmpeg','-loglevel','error','-y',*args],check=True)
hood=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s','1280x126','-r','30','-i','-','-an','-c:v','libx264','-pix_fmt','yuv420p',str(scratch/'pad.mp4')],stdin=subprocess.PIPE)
button_cache={}
for i in range(0,len(frames),2):
    tick=min(i+1,len(frames)-1)
    for f in frames[i:tick+1]:
        for pad in f['input']:
            if pad['pressed']:button_cache[pad['id']]=(f['tick'],pad['pressed'])
    f=frames[tick];img=Image.new('RGB',(1280,126),'#263340');draw=ImageDraw.Draw(img)
    draw.text((24,18),f['label'],font=large,fill='#fff1d3')
    draw.text((24,66),'First Flat   /   tick '+str(f['tick']),font=font,fill='#acc0c3')
    for idx,colour in enumerate(('#ef745e','#73b3f1')):
        player='p'+str(idx+1);pad=next((s for s in f['input'] if s['id']==player),None)
        x=661+idx*314;y=64
        draw.text((x-95,y-15),'P'+str(idx+1),font=large,fill=colour)
        draw.ellipse((x-31,y-31,x+31,y+31),outline='#acc0c3',width=3)
        axes=pad['axes'] if pad else [0,0];dx,dy=axes[0]*22,axes[1]*22
        draw.line((x,y,x+dx,y+dy),fill=colour,width=5)
        draw.ellipse((x+dx-7,y+dy-7,x+dx+7,y+dy+7),fill=colour)
        desc='';b=button_cache.get(player)
        if pad and pad['held']&32:desc='Turn'
        if b and f['tick']-b[0]<9:desc={16:'Grip / place',128:'Throw'}.get(b[1],'')
        if desc:draw.text((x+46,y-13),desc,font=font,fill=colour)
    hood.stdin.write(img.tobytes())
hood.stdin.close();assert hood.wait()==0
run(['-i',str(out/'coop.mp4'),'-i',str(scratch/'pad.mp4'),'-filter_complex','[0:v]scale=1280:720[a];[a][1:v]vstack=inputs=2[v]','-map','[v]','-map','0:a','-threads','2','-c:v','libx264','-crf','20','-c:a','copy','-movflags','+faststart',str(out/'input-companion.mp4')])
# All crops come from the same continuous production-camera recording. Replay them at one third speed.
labels=[('Carton • grip',88,112),('Carton • throw and catch',119,148),('Carton • placement',196,218),('Sofa • first grip',288,313),('Sofa • second grip',315,342),('Sofa • set-down',586,615)]
clips=[]; panels=[]
for n,(label,first,last) in enumerate(labels):
    px,py=frames[(first+last)//2]['focus']
    left=max(0,min(1920-560,round(px-280)));top=max(0,min(1080-314,round(py-157)))
    crop=f'crop=560:314:{left}:{top}'
    clip=scratch/f'cut-{n}.mp4';clips.append(clip)
    run(['-ss',str((first-1)/60),'-i',str(out/'coop.mp4'),'-t',str((last-first+1)/60*3),'-an','-vf',crop+',setpts=3*PTS,fps=30','-threads','2','-c:v','libx264','-crf','15',str(clip)])
    still=scratch/f'frame-{n}.png'
    run(['-ss',str(((first+last)//2-1)/60),'-i',str(out/'coop.mp4'),'-frames:v','1','-vf',crop,str(still)])
    with Image.open(still) as image:panels.append((label,image.copy()))
(scratch/'parts.txt').write_text(''.join('file '+str(c)+'\n' for c in clips))
run(['-f','concat','-safe','0','-i',str(scratch/'parts.txt'),'-c','copy','-movflags','+faststart',str(out/'contact-replay-third-speed.mp4')])
board=Image.new('RGB',(1152,1090),'#f7eddb');d=ImageDraw.Draw(board)
for i,(label,image) in enumerate(panels):
    x=8+i%2*576;y=7+i//2*360
    board.paste(image,(x,y));d.text((x+9,y+320),label,font=font,fill='#263340')
board.save(out/'contact-sheet.jpg',quality=90)
