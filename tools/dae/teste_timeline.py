"""Teste de infraestrutura com padrões técnicos temporários, sem conta ou produção."""
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parent))
import timeline as motor
import integrar


class Teste(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.base = Path(tmp.name).resolve()
        self.local = self.base/'Trabalho'
        self.takes = self.local/'Takes'
        self.takes.mkdir(parents=True)
        self.destino = self.local/'Entrega'
        self.destino.mkdir()
        self.ctx = dict(duracao=3, proporcao='1:1', legendas=True, voz='sem-voz')
        motor.salvar(self.local/'Contexto.json', self.ctx)
        motor.salvar(self.base/'Pacote.json', dict(midias={}, sha256='x'))
        self.plano = dict(schema=motor.VERSAO, largura=320, altura=320, efeitos=True,
                          takes=[dict(id='a', fim=30), dict(id='b', fim=90)])
        motor.salvar(self.local/'Timeline.json', self.plano)
        (self.destino/'Legendas.srt').write_text('1\n00:00:00,000 --> 00:00:02,900\nTeste\n')
        self.gerar('a', 'black')
        self.gerar('b', 'green')
        motor.rodar('ffmpeg', '-v', 'error', '-f', 'lavfi', '-i', 'anullsrc=r=24000:cl=mono',
                    '-t', '3', str(self.local/'Efeitos.wav'))

    def gerar(self, nome, cor):
        motor.rodar('ffmpeg', '-v', 'error', '-y', '-f', 'lavfi', '-i', f'color={cor}:s=320x320:r=30:d=2',
                    '-c:v', 'libx264', '-threads', '2', str(self.takes/(nome+'.mp4')))

    def montar(self):
        return motor.montar(self.local, 3, '1:1', self.destino/'Final.mp4')

    def test_retomada(self):
        def finalizar():
            integrar.finalizar({'pedido': self.ctx}, self.base)
            return motor.ler(self.base/'Montagem.json')
        r = finalizar()
        self.assertEqual(r['reutilizados'], 0)
        video = self.base/'video.mp4'
        original = motor.sha(video)
        motor.revisar(video, 3, r)
        self.assertEqual(r['alertas'][0]['takes'], ['a'])
        self.assertEqual(finalizar()['reutilizados'], 2)
        self.gerar('a', 'blue')
        self.assertEqual([t['reutilizado'] for t in finalizar()['takes']], [False, True])
        self.assertNotEqual(original, motor.sha(video))
        with self.assertRaisesRegex(ValueError, 'silencioso'):
            motor.revisar(video, 3, r, True)
        self.assertFalse((self.base/'Entrega'/'Final.mp4').exists())
        (self.local/'Timeline.json').unlink()
        self.assertEqual(finalizar()['takes'], [])

    def test_corrigir_versao(self):
        import shutil
        d = self.base/('a'*32)
        d.mkdir()
        for nome in ('Trabalho', 'Pacote.json'):
            shutil.move(self.base/nome,d/nome)
        motor.salvar(d/'pedido.json',self.ctx)
        motor.salvar(d/'concluido.json',{})
        integrar.finalizar({'pedido': self.ctx},d)
        original=motor.sha(d/'video.mp4')
        novo=self.base/('b'*32)
        integrar.corrigir({'origem':d.name,'cena':2},novo)
        with self.assertRaisesRegex(ValueError,'take 2'):
            integrar.finalizar({'pedido':self.ctx},novo)
        self.takes=novo/'Trabalho'/'Takes'
        self.gerar('b','blue')
        integrar.finalizar({'pedido':self.ctx},novo)
        self.assertEqual(motor.sha(d/'video.mp4'),original)
        self.assertNotEqual(motor.sha(novo/'video.mp4'),original)
        self.assertEqual(motor.ler(novo/'Montagem.json')['reutilizados'],1)
        self.gerar('a','blue')
        with self.assertRaisesRegex(ValueError,'take 1'):
            integrar.finalizar({'pedido':self.ctx},novo)

    def test_mistura(self):
        wav = self.base/'Narracao.wav'
        motor.rodar('ffmpeg', '-v', 'error', '-f', 'lavfi', '-i', 'anoisesrc=d=1:a=0.2:r=24000', str(wav))
        motor.salvar(self.base/'voz.json', {'sha256':motor.sha(wav)})
        integrar.finalizar({'pedido':dict(self.ctx,voz='F1')},self.base)
        video=self.base/'final-voz.mp4'
        self.assertEqual(len(motor.info(video)),2)
        motor.revisar(video,3,{'takes':[]},True)

    def test_cli(self):
        subprocess.run([sys.executable, '-I', str(Path(motor.__file__).resolve())],
                       cwd=self.local, check=True, capture_output=True)
        self.assertEqual(motor.ler(self.local/'Revisao.json')['reutilizados'], 0)
        p = next((self.local/'CacheTakes').glob('*.mp4'))
        p.write_bytes(b'invalido')
        self.assertEqual(self.montar()['reutilizados'], 1)
        self.plano['takes'][1]['corte'] = 15
        motor.salvar(self.local/'Timeline.json', self.plano)
        with self.assertRaisesRegex(ValueError, 'take 2'):
            self.montar()
        self.assertEqual(motor.ler(self.local/'Revisao.json')['corrigir'], ['b'])

    def test_validacao(self):
        for campo, valor in [('id', '../fora'), ('fim', 0), ('id', 'b'), ('fim', 100)]:
            plano = json.loads(json.dumps(self.plano))
            plano['takes'][0][campo] = valor
            motor.salvar(self.local/'Timeline.json', plano)
            with self.assertRaises(ValueError):
                self.montar()
        with self.assertRaises(ValueError):
            motor.legendas(self.destino/'Legendas.srt', 2)


if __name__ == '__main__':
    unittest.main()
