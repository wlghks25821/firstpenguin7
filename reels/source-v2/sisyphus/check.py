import subprocess,sys;import numpy as np
from faster_whisper import WhisperModel
f=sys.argv[1]
au=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout,'float32')
print(' '.join(a.text.strip() for a in WhisperModel('asr/m',device='cpu',compute_type='int8',cpu_threads=3).transcribe(au,language='en',beam_size=5)[0]))
