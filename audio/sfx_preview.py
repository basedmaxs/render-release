# Renders the SFX stem alone (sfx_preview.wav) against the voice loudness, to check levels/placement before the full mix.
import os, sys, numpy as np
from dsp import write_wav, integrated, SR
import sfx, timeline as T
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
v = sfx.load(os.path.join(ROOT, "voice.wav"))
v_ref = integrated(v) if v is not None else -16.0
print("voice ref LUFS", round(float(v_ref), 2))
out, C = sfx.render(v_ref)
print("sfx stem LUFS", round(float(integrated(out)), 2), "peak", round(float(np.abs(out).max()), 3), "cues", len(C))
write_wav(os.path.join(os.path.dirname(os.path.abspath(__file__)), "sfx_preview.wav"), out)
