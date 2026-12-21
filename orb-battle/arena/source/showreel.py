"""Build a local review reel from the six unmodified arena exports."""
from pathlib import Path
import json, subprocess, tempfile,re
matches=['doze-toot-26','drift-cinder-31','hiss-buzz-23','nimbus-mist-14','brine-anchor-16','bobber-flare-26']
def run(*args):
 return subprocess.run(['ffmpeg','-hide_banner','-nostats','-y',*args],stderr=subprocess.PIPE,text=True,check=True).stderr
with tempfile.TemporaryDirectory() as d:
 clips=[]
 for i,pair in enumerate(matches):
  src=Path('renders/arsenal-'+pair+'-plain-light-clean.mp4')
  info=json.loads(src.with_suffix('.json').read_text())
  video,audio=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams','-of','json',src]))['streams']
  assert (video['width'],video['height'],video['r_frame_rate'],int(video['nb_frames']))==(1080,1920,'60/1',info['count'])
  assert abs(float(video['duration'])-float(audio['duration']))<.03
  loud=run('-xerror','-i',src,'-af','ebur128=peak=true','-f','null','-').split('Summary:')[-1]
  peak=float(re.search(r'Peak:\s+([-\d.]+)',loud)[1])
  assert peak<=-1
  triggers=[e['n']/120 for e in info['events'] if e['kind']=='ultimate']
  assert len(triggers)==2 and triggers[1]+1.9<float(video['duration'])
  print(pair,triggers,peak,flush=True)
  target=Path(d)/f'{i}.mp4'
  run('-ss',str(triggers[0]-.42),'-i',src,'-t','5','-vf','scale=720:1280','-af','afade=t=in:d=0.045,afade=t=out:st=4.85:d=0.15','-preset','veryfast','-crf','16','-c:v','libx264','-c:a','aac','-b:a','192k',target)
  clips.append(f"file '{target}'")
 playlist=Path(d)/'clips.txt'
 playlist.write_text('\n'.join(clips)+'\n')
 run('-f','concat','-safe','0','-i',playlist,'-c','copy','-movflags','faststart','renders/arsenal-six.mp4')
