from pathlib import Path
import json
r=Path(__file__).resolve().parents[1]
index=r/'dist/index.html'
s=index.read_text(encoding='utf8').split('<!-- piloto15 -->')[0].split('</body>')[0]
js=(r/'tools/piloto.js').read_text(encoding='utf8').replace('__DIRECAO__',json.dumps((r/'prompts/Piloto-15.md').read_text(encoding='utf8'),ensure_ascii=False))
index.write_text(s+'<!-- piloto15 --><script>\n'+js.replace('</script','<\\/script')+'</script></body></html>',encoding='utf8')
