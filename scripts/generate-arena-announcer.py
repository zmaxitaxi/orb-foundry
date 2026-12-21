"""Generate portable announcer samples offline with Piper Joe medium and FFmpeg."""
import hashlib
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import wave
from piper_tts import PiperVoice

ROOT = Path(__file__).resolve().parents[1]
BANK = ROOT / 'assets/audio/arena'
model = Path(sys.argv[1])
for path, expected in [
    (model, 'abf4b998e34045cbd00eaf050de2de620f81ded6eb8b85a24b022a1c2b3f08d2'),
    (Path(str(model)+'.json'), '9b91a652090ffa8a49e36569afa9acc8ead2b3a22a950e8e6ca11914f3e85d56')
]:
    if hashlib.sha256(path.read_bytes()).hexdigest() != expected:
        raise ValueError(f'Unexpected Joe medium voice file {path}')
voice = PiperVoice.load(model)
names = [line.split('|')[0] for line in (ROOT/'orb-battle/arena/configs/arsenal.txt').read_text().splitlines()]
if len(set(names)) != 54:
    raise ValueError('Expected Arsenal 54 roster')
BANK.mkdir(parents=True, exist_ok=True)
with tempfile.TemporaryDirectory() as tmp:
    source = Path(tmp) / 'speech.wav'
    for name in sorted(set(names + ['versus'])):
        phrase = {'Floe':'Flow', 'Achoo':'Ah choo', 'Daub':'Dawb', 'Nacre':'Nay ker'}.get(name, name)
        with wave.open(str(source), 'wb') as out:
            voice.synthesize_wav(phrase + '.', out)
        file = BANK / (name.lower().replace(' ', '-') + '.mp3')
        trim = 'silenceremove=start_periods=1:start_duration=0.01:start_threshold=-48dB:start_silence=0.025'
        subprocess.run([os.getenv('FFMPEG_PATH', 'ffmpeg'), '-v', 'error', '-y', '-i', str(source),
                        '-af', trim + ',areverse,' + trim + ',areverse,loudnorm=I=-18:TP=-3:LRA=7',
                        '-ar','24000','-ac','1','-c:a','libmp3lame','-b:a','96k',str(file)], check=True)
        if file.stat().st_size < 2100:
            raise ValueError(f'Empty or truncated voice clip {name}')
