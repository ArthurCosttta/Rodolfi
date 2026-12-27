"""Gera a animação em build/Pip.mp4 sem alterar a versão do aplicativo."""
from pathlib import Path
import subprocess
import sys

root = Path(__file__).resolve().parent
def run(*args):
    subprocess.run(args, cwd=root, check=True)

if __name__ == '__main__':
    run('blender', '-b', '--python-exit-code', '1', '-P', 'render.py')
    run(sys.executable, 'fx.py')
    run('ffmpeg', '-v', 'error', '-y', '-framerate', '24', '-i', 'build/frames/%03d.png',
        '-i', 'build/fx.wav', '-vf',
        'gblur=sigma=0.88,hqdn3d=14:11:10:8,bilateral=sigmaS=2.5:sigmaR=0.085,unsharp=5:5:0.5',
        '-c:v', 'libx264', '-crf', '18', '-preset', 'fast', '-pix_fmt', 'yuv420p',
        '-movflags', '+faststart', '-c:a', 'aac', '-b:a', '128k',
        '-force_key_frames', '1.833333,3.5', 'build/Pip.mp4')
