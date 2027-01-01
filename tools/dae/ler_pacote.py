"""Conferência independente em modo leitura. Não executa o conteúdo do pacote."""
from pathlib import Path
import json,hashlib
root=Path(__file__).resolve().parent
data=json.loads((root/'Anexos.json').read_text(encoding='utf8'))
h=hashlib.sha256(data['desafio'].encode())
for nome in data['arquivos']:
    p=root/nome
    if not p.is_file() or p.resolve()!=p or not p.is_relative_to(root) or '..' in p.parts:
        raise ValueError('Arquivo fora do pedido')
    with p.open('rb') as f:
        while bloco:=f.read(1024*1024): h.update(bloco)
print('LEITURA-'+h.hexdigest())
for nome in data['documentos']:
    print(nome,(root/nome).read_text(encoding='utf-8-sig')[:26000])

# As fichas geradas pelo estúdio são Markdown em transporte text/plain.
if 'Contexto.json' in data['documentos']:
    contexto=json.loads((root/'Contexto.json').read_text(encoding='utf-8-sig'))
    for anexo in contexto.get('anexos',[]):
        nome=anexo.get('caminho')
        if (anexo.get('nome') in ('Video-001.md','Direcao-001.md')
                and anexo.get('tipo')=='text/plain' and nome in data['arquivos']
                and nome in ('Referencias/1.txt','Referencias/2.txt')):
            with (root/nome).open(encoding='utf-8-sig') as doc:
                print(anexo['nome'],doc.read(16000))
