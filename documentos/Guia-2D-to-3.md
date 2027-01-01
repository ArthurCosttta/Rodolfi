# 2D to 3 no Rodolfi

## Criar um episódio

1. Abra [o Estúdio](http://127.0.0.1:4173/) e pressione F5. Se estiver fechado, inicie o servidor pelo Iniciar.cmd.
2. Confira o cartão 2D to 3, a voz e a duração. A opção Fala exata lê tudo o que está na caixa principal. Separe as falas por linhas e escreva indicações de cena em Direção. Use Ideia livre quando quiser que o agente adapte a locução.
3. Clique em **Gerar vídeo** uma vez. Isso usa a conta padrão de Conexões e os recursos locais do computador. Em Meus vídeos, abra o cartão para acompanhar o andamento. Mesmo se atualizar a página, o pedido continua na fila enquanto o servidor estiver aberto.
4. Ao terminar, clique no cartão, reproduza com som e baixe o MP4 original. Ver produção mostra os materiais e os registros. O vídeo novo é um arquivo final editado. Alterações posteriores no editor local não são incorporadas ao download do original.

O exemplo de 15 s preenche a caixa, sem enviar. Para outro episódio, cole o novo texto. O botão **Por etapas** mantém o caminho com revisão, seleção de modelo e conta por pedido e aprovação da prancha. Para 2D to 3 use 9:16. A primeira carga da voz pode demorar. Os tempos futuros dependem da voz, do hardware, da fila e da complexidade da direção.

## Dez roteiros

No 2D to 3, separe dois a dez roteiros colocando três hífens sozinhos em uma linha entre eles. Confira o total no botão e confirme. Todos usam os mesmos controles. Cada pedido recebe sua própria pasta, cópia do pacote, roteiro, timestamps, contexto e arquivos finais. O perfil padrão executa um de cada vez. Se parte da fila for recusada, os textos pendentes ficam na caixa. O número de arquivos e o espaço usado aumentam com cada vídeo. Lixeira preserva os originais em disco.

## Onde ficam os recursos

A pasta raiz nesta instalação é C:\Users\arthur\Documents\Codex\2026-12-27\projeto-enviado-para-o-github-arthurcosttta-2\outputs\Rodolfi.

- Já existiam o servidor, a biblioteca em formatos, os ZIPs orbita-v1 e orbita-v2, a integração com as contas, o motor gráfico, o Voice Studio local, FFmpeg e FFprobe.
- Foram acrescentados os pacotes v3 e v4, o compilador Entrega.py, o vínculo da boca com o nível da fala, os prompts abaixo, a montagem automática, a lixeira e a verificação pela interface. O nome interno orbita mantém a compatibilidade com os episódios antigos.
- A voz Panetones — apresentadora Flow usa o perfil local vs-63616f1e. Os perfis do PC continuam fora do ZIP. A síntese roda pelo serviço local do Rodolfi usando o ambiente do Voice Studio. O agente recebe só a gravação do pedido e os tempos.

~~~text
Rodolfi/
  prompts/
    regra.md                    critério de entrega
    criador.md                  direção fixa para o automático
    diagnostico.md              leitura sem produzir mídia
  formatos/orbita-v4.zip
    formato.json                manifesto e requisitos
    preview.mp4                 episódio piloto
    capa.webp                   capa do cartão
    prompt.md                   regra criativa
    producao/
      GUIA.md, Identidade.md, Capacidades.md
      Prompts/01-Roteiro.md, 02-Storyboard.md, 03-Video.md
      Entrega.py, ligar.py
      Estudio/                  motor, direção, desenho, cenários e dependências
      Exemplos/                 mapas, poses, prancha e cortes
      Pesquisa/, Referencias/   evidências do formato
  tools/
    formato.py                  importação e extração
    contrato.py                 verificação independente dos arquivos
    voz.py, finalizar.py        síntese, tempos e áudio AAC
    teste_interface.py          Chrome via Playwright
  producoes/<id>/
    PEDIDO.md, pedido.json, estilo da produção em style-library.json
    formatos/orbita-v4.zip, formato.json, regras-do-formato.md, Memoria.json
    producao/INICIAR.md, producao/Piloto.mp4 e recursos do pacote
    contexto-1.json, contexto-2.json se houver retomada
    Narracao.wav, Voz-tempos.json para fala exata
    Ativacao.json, Mapa.json, Direcao.json, cena_autoral.py, episodio.json
    prova/Storyboard.jpg, prova/Registro.json
    roteiro.md, Locucao.txt, legendas.srt, final/Takes/, final/Registro.json
    video.mp4                   imagem com legendas, antes da montagem de voz
    final-voz.mp4               entrega narrada
    concluido.json              confirmação técnica
~~~

O [manifesto da versão 4](../modelos/2D-to-3-v4.json) lista os caminhos internos obrigatórios. Os 36 arquivos desta versão são exigidos pelo manifesto e pela estrutura do pacote. O ZIP de uma versão é imutável. O pedido usa uma cópia conferida pelo SHA-256 e a extração da mesma versão. A pasta da produção é criada no envio. O histórico mantém o contexto para Retomar. Não edite entradas já enviadas.

## Formatos, vídeos e sincronização

Em Formatos → Adicionar ZIP, escolha um pacote com formato.json na raiz. Também é possível colocar o arquivo em formatos/. A biblioteca lê as mudanças e recria biblioteca/cache/catalogo.json. O navegador consulta a biblioteca periodicamente enquanto a aba está visível. Não edite o cache. Para trocar um recurso, atualize o arquivo e o manifesto e aumente a versão. Se um recurso declarado faltar, a versão não passa pela validação. Remover apenas a versão mais nova do disco pode fazer a anterior voltar a aparecer.

Clique na lixeira do cartão para ocultar um formato instalado em todas as versões. Isso grava o ID em biblioteca/pausados.json, por exemplo ["rf-orbita"]. Restaurar na lixeira retira o ID. Vídeos e formatos locais são ocultados no navegador atual. A exclusão no cartão não apaga as mídias originais nem libera espaço. Não há exclusão de uma produção ativa.

Para um novo formato, use o Prompt 2 e valide o ZIP, o motor e a qualidade. O cadastro do cartão é automático. O modo de um clique desta versão é específico do 2D to 3 a partir da v3. Outros motores continuam no fluxo de revisão até receberem um contrato de execução e um teste próprio.

## Diagnóstico

Com o formato selecionado, digite /diagnostico seguido de um pedido de conferência. O botão muda para Testar leitura. A resposta deve identificar o ZIP, o prompt de vídeo, o piloto e a chave daquela sessão. O caso de leitura não gera mídia. O teste corresponde a ler arquivos e conferir hashes. A direção artística só pode ser avaliada vendo o resultado.

O script tools/teste_interface.py requer Python com Playwright e Chrome. O modo tela somente abre a interface. diagnostico usa o formulário de leitura. video exige uma execução explícita e cria uma trava antes do clique. acompanhar e resultado consultam a tela sem submeter outro pedido. Não repita a execução de vídeo para verificar um download. Consulte também a [regra de ouro](../prompts/regra.md).


## Resultado observado em 27/12

A versão 3 produziu o episódio “Como eu bebo água no espaço?” pela interface. Foram sete planos em um vídeo vertical de 15 segundos com quatro falas da voz Panetones. O editor abre a montagem como um clipe. Os sete takes separados aparecem nos detalhes. A entrega passou na verificação técnica, voltou a aparecer após F5 e foi baixada e reproduzida até o fim. O SHA-256 dos dois downloads idênticos foi 9d63221fa97a643a25ca993433658b578ad1956e778c38330efc7f1f86feff34.

O teste durou cerca de 13 minutos do clique ao download, incluindo correções, retomadas do pedido e reprodução. Houve duas interrupções antes de renderizar. A primeira ocorreu ao ler os tempos de voz no Windows e a segunda durante a revisão da prancha. As duas foram tratadas no fluxo do Rodolfi. A contagem de tempo de cada tentativa na interface reinicia na retomada.

A revisão do resultado encontrou sobreposição de um braço a partir do gesto de alcançar a gota. A v4 acrescenta controle individual dos braços, definição de alvos de mão e progresso por quadros. Para uma mão em contato, a nova instrução substitui a pose daquele lado antes de desenhar. O teste autorizado foi de um único vídeo. A v4 requer validação visual em uma produção futura. A tela reconheceu dez roteiros sem disparar o lote. Não há medição de dez renderizações.
