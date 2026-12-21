import json,subprocess,re
from pathlib import Path
out=[]
for file in sorted(Path('renders').glob('*.mp4')):
 data=json.loads(Path(str(file).replace('-fx.mp4','.mp4')).with_suffix('.json').read_text())
 v,a=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams','-of','json',str(file)]))['streams']
 assert (v['width'],v['height'],v['r_frame_rate'],int(v['nb_frames']))==(1080,1920,'60/1',data['count'])
 assert abs(float(v['duration'])-float(a['duration']))<.03
 log=subprocess.run(['ffmpeg','-xerror','-i',str(file),'-af','ebur128=peak=true','-f','null','-'],stderr=subprocess.PIPE,check=True,text=True).stderr.split('Summary:')[-1]
 row=dict(file=str(file),duration=v['duration'],lufs=float(re.search(r'I:\s+(-?[.0-9]+)',log)[1]),peak=float(re.search(r'Peak:\s+(-?[.0-9]+)',log)[1]))
 print(row);out.append(row)
 assert row['peak']<=-1
Path('review/verification.json').write_text(json.dumps(out,indent=2))
