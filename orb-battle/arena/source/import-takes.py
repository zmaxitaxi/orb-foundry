"""Build the optional local take bank from local sound exports."""
import sys, subprocess, json, base64
from pathlib import Path
if len(sys.argv) not in (4,10): raise SystemExit('Usage: python3 source/import-takes.py phoenix.wav bear.wav sharks.wav [thunder.wav whistle.wav wave.wav snake.wav bees.wav ice.wav]')
bank={}
for name,src,filters in zip(['Ember','Wisp','Pack','Nimbus','Toot','Mist','Hiss','Buzz','Drift'],sys.argv[1:],[
 'highpass=f=190,equalizer=f=3400:t=q:w=1.8:g=-3,asetrate=44400,aresample=48000,adelay=285:all=1',
 'highpass=f=69,asetrate=43500,aresample=48000,aecho=0.9:0.86:101|189:0.23|0.12',
 'highpass=f=86,acompressor=threshold=0.065:ratio=4:attack=3:release=65',
 'highpass=f=52,adelay=315:all=1',
 'highpass=f=95,asetrate=45200,aresample=48000,adelay=230:all=1',
 'highpass=f=102,adelay=285:all=1',
 'highpass=f=320,lowpass=f=7600',
 'highpass=f=135',
 'highpass=f=210,lowpass=f=9800,adelay=140:all=1']):
 raw=subprocess.check_output(['ffmpeg','-loglevel','error','-i',src,'-af','aresample=48000,'+filters+',afade=t=in:d=0.012,afade=t=out:st=1.73:d=0.26','-t','2','-ar','48000','-ac','1','-f','s16le','-'])
 bank[name]=base64.b64encode(raw).decode()
Path('source/takes.mjs').write_text('export const takes='+json.dumps(bank)+'\n')
