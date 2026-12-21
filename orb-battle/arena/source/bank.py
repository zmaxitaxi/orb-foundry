"""Add private one-shots to an existing local take bank. Only distribute clips cleared for sharing."""
import sys, json, base64, subprocess, array
from pathlib import Path
if len(sys.argv)!=4: raise SystemExit('Usage: python3 source/bank.py existing.mjs selection.txt wav_directory')
base, manifest, folder=map(Path,sys.argv[1:])
prefix='export const takes='
bank=json.loads(base.read_text().removeprefix(prefix))
for row in manifest.read_text().splitlines():
    key,file,length,delay,hp,lp,rate=row.split('|')
    # Remove silence before the first transient, preserve the attack and fade before the next hit.
    dur=min(float(length),1995-float(delay))/1000
    fade=min(.16,dur*.25)
    filters=f'aresample=48000,highpass=f={hp},lowpass=f={lp},silenceremove=start_periods=1:start_threshold=-45dB:start_duration=0.002:start_silence=0.004,asetrate={round(48000*float(rate))},aresample=48000,atrim=duration={dur},areverse,afade=t=in:d={fade},areverse,afade=t=in:d=0.001,adelay={delay}:all=1'
    # The resin takes contain an initial roll before the actual collision.
    if key in ('clack0','clack1'):
        filters=filters.replace(',asetrate=',',atrim=start='+('0.086' if key=='clack0' else '0.102')+',asetpts=PTS-STARTPTS,asetrate=')
    raw=subprocess.check_output(['ffmpeg','-v','error','-i',folder/file,'-ac','1','-af',filters,'-f','s16le','-'])
    assert len(raw)>int(delay)*96+950 and max(map(abs,array.array('h',raw)))>120,key
    bank[key]=base64.b64encode(raw).decode()
names=[s.split('|')[0] for s in Path('configs/arsenal.txt').read_text().splitlines()]
assert all(n in bank and n+'.cast' in bank for n in names)
assert len(set(bank.values()))==len(bank)
Path('source/takes.mjs').write_text(prefix+json.dumps(bank)+'\n')
print('Distinct local recordings',len(bank))
