"""Optional asset build. Run from Hola's root with a local es_ES Piper model."""
import json
from pathlib import Path
import subprocess
import sys

import lameenc
import numpy as np
from piper_tts import PiperVoice, SynthesisConfig

catalog = subprocess.check_output([
    'node', '--input-type=module', '-e',
    "import {cards} from './src/app/catalog/catalog.ts'; console.log(JSON.stringify(cards))"
])
voice = PiperVoice.load(sys.argv[1])
config = SynthesisConfig(length_scale=1.08, noise_scale=0.4, noise_w_scale=0.24, volume=0.85)
dest = Path('public/audio')
dest.mkdir(exist_ok=True)
for card in json.loads(catalog).values():
    name = card['id']
    if sys.argv[2:] and name not in sys.argv[2:]:
        continue
    text = card['accepted'][0] + '.'
    chunks = list(voice.synthesize(text, config))
    rate = chunks[0].sample_rate
    pcm = np.frombuffer(b''.join(c.audio_int16_bytes for c in chunks), dtype='<i2')
    voiced = np.flatnonzero(np.abs(pcm) > 100)
    pcm = pcm[max(0, voiced[0] - rate // 16):voiced[-1] + rate // 8]
    if not 0.23 < len(pcm) / rate < 4:
        raise ValueError(f'Check duration of {name}')
    # Match speech levels while leaving headroom for MP3 reconstruction.
    samples = pcm.astype(np.float32) / 32768
    rms = np.sqrt(np.mean(samples ** 2))
    samples *= min(0.123 / rms, 0.86 / np.max(np.abs(samples)))
    fade = np.linspace(0, 1, rate // 200)
    samples[:len(fade)] *= fade
    samples[-len(fade):] *= fade[::-1]
    pcm = (samples * 32768).astype('<i2')
    enc = lameenc.Encoder()
    enc.set_bit_rate(80)
    enc.set_channels(1)
    enc.set_in_sample_rate(rate)
    enc.set_quality(0)
    (dest / (name + '.mp3')).write_bytes(enc.encode(pcm.tobytes()) + enc.flush())

clips = list(dest.glob('*.mp3'))
print(len(clips), 'clips,', sum(p.stat().st_size for p in clips), 'bytes')
