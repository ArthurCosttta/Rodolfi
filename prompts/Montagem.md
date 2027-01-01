# Montagem local por cenas

Leia Contexto.json, o prompt mestre e os arquivos de direção do formato. O pedido, o DAE, as referências e a duração da fala determinam a encenação. Preserve o motor visual do formato. Faça uma prévia econômica, compare os quadros-chave com o piloto e ajuste a direção antes da resolução final.

Planeje cortes motivados por fala e ação a 30 fps. Para cada cena registre em Direcao.md a intenção, o gesto, a câmera, o som e a continuidade com a próxima. Use um ID estável por take. Em caso de retomada, comece por Contexto.json, Revisao.json e os arquivos existentes. Preserve todos os takes válidos e o áudio aprovado. Renderize somente os ausentes e os que precisam de correção.

Entregue os planos editados como Takes/<id>.mp4 com o visual final, proporção correta, transições já compostas e legendas incorporadas se solicitadas. Não crie cortes artificiais em planos contínuos. O montador ignora o áudio dos takes. Se houver efeitos, exporte-os sincronizados numa única faixa Efeitos.wav, sem locução nem música, e marque efeitos como true. Use os tempos da voz real. Se pedido, grave Entrega/Legendas.srt em UTF-8 com os tempos globais.

Escreva Timeline.json na pasta atual. Exemplo para 15 s verticais, adapte aos tempos e à resolução reais.

    {"schema":"rodolfi/timeline-1","largura":1080,"altura":1920,"efeitos":false,"takes":[{"id":"abertura","fim":120},{"id":"acao","fim":360,"corte":0},{"id":"reacao","fim":450}]}

Use de 1 a 80 IDs únicos com 1 a 40 letras minúsculas ASCII, dígitos, _ ou -. fim é o quadro final exclusivo acumulado. O último é duração em segundos × 30. corte é a quantidade opcional de quadros a descartar no início do arquivo fonte. A montagem é sequencial. Não edite CacheTakes nem o utilitário fornecido.

Execute python -I -X utf8 montar_local.py na pasta de trabalho. Ele monta Entrega/Final.mp4 e registra Revisao.json. Revise os trechos indicados e os cortes em movimento. Compare expressões, anatomia, continuidade, legibilidade, sincronia, roteiro e direção com o pedido e a demonstração. Corrija falhas localmente, substituindo apenas o MP4 afetado ou ajustando o corte. Rode o mesmo comando novamente, sem apagar o cache. Faça até duas passagens de correção na sessão atual. Documente escolhas intencionais como pausas e fades. Se um erro persistir, explique o impedimento. Nenhuma aprovação artística pode ser inferida de uma verificação técnica.

Se o motor do formato só exportar uma composição única com efeitos inseparáveis, preserve o resultado nativo em Entrega/Final.mp4 sem Timeline.json e documente a limitação. Não inclua arquivos privados, ferramentas locais, cache ou relatórios no DAE exportado.
