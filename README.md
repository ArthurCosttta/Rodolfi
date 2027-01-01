# Rodolfi · Biblioteca de formatos

**[P0 · Primeiro na fila — múltiplos Instagrams e calendário compartilhado](documentos/Prioridades.md)**

[Descobrir e aprender um formato](documentos/Descobrir.md) · [Abrir no Estúdio local](http://127.0.0.1:4173/#descobrir)

## Regra de ouro

Leia [a regra de ouro](prompts/regra.md) antes de modificar o estúdio. O teste decisivo vai do F5 e do envio pelo formulário até a reprodução e o download da entrega editada, com a voz escolhida e o formato reconhecível. Confirme a qualidade assistindo ao resultado. A validação técnica não substitui essa avaliação. Nunca contorne um limite de vídeos repetindo o render. Preserve o ID, os recursos e a gravação ao retomar.

[Começar com 2D to 3](documentos/Guia-2D-to-3.md) · [Manifesto do pacote v4](modelos/2D-to-3-v4.json). O motor deste pacote requer Python 3.11 ou superior, OpenGL 3.3 e as dependências declaradas em producao/Estudio/requirements.txt. A voz personalizada depende da instalação e dos perfis locais.

## Abrir no Windows

Extraia **Rodolfi-Agentes-Windows.zip** em uma pasta curta e abra **Iniciar.cmd**. Use Node.js 18 ou mais novo, Python 3.10 ou mais novo, FFmpeg e FFprobe no PATH. A primeira abertura valida os pacotes. Aguarde alguns segundos. Feche com Ctrl+C no terminal. A abertura direta do HTML serve para os exemplos estáticos. Para sincronização, adição de ZIP e criação de episódios, abra pelo servidor.

Em outras plataformas, execute `node server.mjs`. O servidor usa Python 3 e escuta em [127.0.0.1](http://127.0.0.1:4173/). A variável RODOLFI_PORT define outra porta. Usar outro endereço, perfil ou porta altera qual armazenamento do navegador é acessado.

## Testar pela interface

Abra [o guia de três agentes](documentos/Testar-tres-agentes.md) para conectar as contas, comparar respostas e transferir o projeto entre perfis.

1. Em **Conexões**, use **Testar**, entre na conta quando necessário e defina o padrão. Até três trabalhos podem executar juntos, um por perfil.
2. Em **Estúdio**, escreva o pedido ou use **Exemplo de 15 s**. [Prompts para vídeo](documentos/Prompts-Rodolfi.txt). Selecione formato, duração, personagem e voz.
3. No 2D to 3 a partir da v3, **Gerar vídeo** envia diretamente com o perfil padrão. **Por etapas** abre a revisão. Selecione **Só texto** ou **Vídeo completo** e escolha agente e conta. O botão **Enviar ao …** confirma o uso da conta e das ferramentas locais. Abra **Produções** para acompanhar os pedidos. O botão Testar em Conexões só consulta o estado da conta.
4. **Ler resposta → Próxima etapa** inicia uma nova revisão para continuar um texto ou produzir o vídeo. **Retomar** permite trocar de conta depois de pausar ou encontrar uma falha. O contexto usa arquivos na pasta de produção e os registros da fila.
5. Para vídeo, o servidor verifica o MP4 com FFprobe e FFmpeg, incluindo H.264, 30 fps, yuv420p, proporção e tempo. Com voz, verifica a presença do WAV e uma faixa AAC. Confira a pronúncia, sincronização e imagem ao assistir. Preserve a pasta da produção.

Use a CLI do agente escolhido, Python, FFmpeg, FFprobe e os recursos do formato. O envio direto suporta de 3 a 120 segundos e até 12 referências, com 18 MB no total. O notebook do Colab permanece separado.

## Variações

- **Texto fixo** conserva a redação. Cada perfil especifica formato, personagem, direção e estilo de edição. **Revisar → Gerar este vídeo** abre a confirmação de uma combinação.
- **Estrutura** adapta a mesma sequência de funções a vários temas ou produtos. Importe uma estrutura JSON ou crie uma usando blocos com campos como `{{produto}}`. Os exemplos ficam em modelos/estruturas. Cole a tabela com os nomes dos campos no cabeçalho.
- **Ideia** prepara um pedido para escrever um roteiro comum. Depois de aprovar o texto, cole-o em **Texto fixo**.
- **Mais opções** reúne a importação de perfis e os comandos para abrir ou baixar um lote JSON. Por padrão, a tabela combina cada linha com cada perfil selecionado. Inclua a coluna `perfil` preenchida em todas as linhas para designar um destino por linha.
- **Preparar lote** grava o plano e os roteiros em lotes/. Até 100 perfis, 1.000 linhas e 10.000 combinações por lote, dentro dos limites de tamanho. Os números representam pedidos. Cada vídeo requer um envio individual.

## Preparar um episódio em arquivos

Em **Formatos → 2D to 3 → Novo episódio**, escolha **Tema livre** ou **Gancho aprovado**. **Preparar episódio** cria uma pasta independente com as configurações, os recursos declarados e o pedido. Use **Copiar para o Codex** para trabalhar em outra conversa. A galeria de exemplos e a prévia do editor usam mídias já disponíveis.

## Adicionar, atualizar e retirar

- **Adicionar ZIP** recebe um pacote ativo e o copia para `formatos/`. A alternativa no Windows é abrir **Ativar formato.cmd** e escolher o arquivo.
- **Pasta monitorada.** Coloque o ZIP em `formatos/`. A interface em primeiro plano verifica mudanças a cada dois segundos. A primeira validação inclui a decodificação da prévia. Deixe a cópia terminar antes de esperar a atualização. A consulta seguinte usa o cache se o arquivo não mudou.
- **Atualizar.** Use um ZIP de nome distinto, preserve o ID e incremente a versão. A versão válida mais alta assume o cartão. Um ZIP inválido aparece em **Pacotes**. Se substituir um arquivo pela metade, a galeria tenta manter a última prévia válida até que o arquivo seja corrigido.
- **Voltar uma versão.** Mova o ZIP mais novo para fora de `formatos/`. Para retirar o cartão, tire todas as versões desse ID. O cache das prévias permanece em `biblioteca/cache/` para as edições existentes.
- **Ocultar ou reativar.** Use **Formatos → Pacotes**. O estado fica em `biblioteca/pausados.json`. Ocultar atua sobre o ID inteiro, inclusive quando chegar nova versão. Os oito exemplos nativos fazem parte da interface.
- **Pasta antiga.** Em Pacotes, escolha **Importar pasta local** para pastas sem manifesto ou rodolfi/1. Os dados importados por essa via ficam no IndexedDB do navegador. Guarde os originais. Uma versão local importada no navegador pode continuar visível se o ZIP sair do disco.

## Criar um formato

Use **? → Pedir formato a outro chat** para empacotar o que já existe. Em seguida, **Prompt 2 · Aprender** abre o prompt longo para investigar novas referências. Consulte também o [pedido de empacotamento](.agents/skills/rodolfi-formato/references/Pedido-para-outros-chats.txt) e o [Prompt 2](.agents/skills/rodolfi-formato/references/Prompt-mestre.md).

A raiz leva `formato.json`, `prompt.md`, `preview.mp4` e `capa.webp`. O instalador consegue gerar uma capa de 768 × 1024 a partir do vídeo em caso de ausência. Escolha um instante com `--capa 1.2` durante a instalação. A prévia usa H.264 e áudio AAC ou nenhum áudio.

O modelo rodolfi/1 aceita os quatro arquivos. O modelo rodolfi/2 acrescenta `producao/`, uma lista ordenada de etapas e grupos de recursos. Os arquivos de etapa e de recurso são relativos a producao/. O motor de preparação só copia os declarados. Para ampliar a lista de extensões aceitas, revise TIPOS no instalador e teste uma cópia.

- [Exemplo mínimo de manifesto](modelos/formato.json)
- [Esquema JSON](modelos/rodolfi-2.schema.json)
- [Manifesto real do Órbita](modelos/orbita.json)

### Terminal opcional

```powershell
python tools/formato.py pacote.zip --validar
python tools/formato.py pacote.zip
python tools/formato.py --listar
python tools/formato.py --usar pip-estudio --tema "O primeiro reflexo de Pip"
python tools/formato.py --preparar orbita --tema "Como uma folha segura um livro?"
python tools/formato.py --preparar orbita --gancho --tema "Uma dobra muda o que este papel consegue segurar."
```

## Onde estão os arquivos

| Local | Uso |
| --- | --- |
| formatos/ | Um ZIP por versão. Os arquivos originais são preservados quando se usa o botão Adicionar ZIP |
| biblioteca/cache/ | Índice automático, capa e prévia por SHA-256. Não edite o índice à mão |
| producoes/ | Uma pasta por envio do Estúdio, com o pedido e as saídas geradas |
| lotes/ | Roteiros, configuração e combinações das variações |
| episodios/ | Projetos independentes, organizados por ID e data |
| dist/ | Interface e exemplos estáticos |
| tools/formato.py | Validação, cadastro, preparação e leitura do catálogo |
| tools/pip/ | Scripts originais da cena Blender do Pip |

Os arquivos de produção são código e dados de terceiros. O cadastro não instala dependências nem executa scripts recebidos. Inspecione os fontes antes do uso. O servidor local entrega capas, prévias e informações da interface. Os ZIPs e as pastas dos episódios não ficam disponíveis para download pelo servidor. A retirada da galeria não elimina os dados já salvos.

O Rodolfi não publica alterações no GitHub nem sincroniza com o Drive. Preserve os seus pacotes, os episódios e o cache se for transferir o projeto. As edições do estúdio ficam no navegador. O notebook de Blender do Pip não configura automaticamente o ambiente ModernGL do Órbita.

## Minhas vozes

O seletor lê perfis com referência do Voice Studio. Para ouvir o original, deixe a frase vazia. Para uma síntese, preencha a frase e use **Gerar e ouvir**. O OmniVoice usa o modelo e o ambiente Python da instalação local do Voice Studio. A inicialização pode levar um minuto, dependendo da memória e da GPU.

Em **Clonar voz**, dê um nome à gravação autorizada, anexe 3 a 30 segundos de fala limpa e transcreva o trecho. **Criar voz** salva a referência em WAV e os dados em JSON em `%LOCALAPPDATA%/Rodolfi/vozes`. A síntese acontece sob demanda. Esses arquivos pessoais ficam fora do ZIP e do banco do Voice Studio. Para retirar um perfil criado no Rodolfi, mova o JSON e o WAV correspondentes para fora dessa pasta e atualize a página.

## Acompanhar uma produção

Na revisão do pedido, escolha a conexão, o modelo e a intensidade. As opções dependem da ferramenta e o acesso depende da conta. O navegador lembra as escolhas por perfil.

Abra o cartão em **Meus vídeos** para ver o tempo decorrido, a última atividade e os arquivos disponíveis. As etapas mostram o que já foi encontrado ou validado. Elas têm durações diferentes e não estimam o tempo restante. A prévia pode aparecer antes de terminar o áudio.

Quando há locução, o agente pode entregar um MP4 silencioso com o texto em Locucao.txt e os tempos em legendas.srt. O servidor monta a voz no PC, usando o Voice Studio instalado e o FFmpeg. Se um pedido parou com a prévia muda e a locução disponível, clique em **Finalizar voz**, confira o texto e confirme. A montagem local gera final-voz.mp4 e Narracao.wav na pasta do pedido, preservando video.mp4. Essa opção dispensa o reenvio ao agente.

## Skills de produção

No fluxo manual Por etapas, escolha 2D to 3 (antigo Órbita) ou comece a ideia com /orbita e um espaço. O comando seleciona o formato vertical. Confira duração, conta, modelo e voz. O primeiro envio de vídeo solicita a prancha. Na revisão, compare com o piloto e amplie a prancha. **Pedir ajustes** permite enviar uma orientação e solicitar outra prova. **Aprovar e preparar vídeo** abre a confirmação do segundo envio, que pode usar outra conta. Cada envio ao agente pode consumir saldo. **Aprovar vídeo** libera a entrega já verificada sem fazer um novo envio.

O pacote define os arquivos, a proporção, a resolução e os critérios. O servidor prepara uma cópia por pedido. O modo de texto continua independente. Pacotes antigos mantêm o fluxo anterior. Para migrar uma produção antiga, inicie um novo pedido com a versão instalada. O instalador valida dados e nunca dispara scripts do pacote. O agente só deve executar fontes inspecionados.

A revisão técnica verifica consistência dos documentos, hashes, dimensões, tempos, planos e registros do motor. As decisões declaradas pelo agente e os registros não são uma atestação independente de execução. Avalie a qualidade visual nos dois pontos de revisão. O caso técnico de seis segundos não concede o nível generalizado ao Órbita.

Em detalhes de um vídeo aprovado, use **Salvar aprendizado** para registrar uma regra local por pedido e escopo. A entrega seguinte recebe as últimas 50 regras do formato e 30 globais. As notas ficam em .rodolfi/memoria e acompanham os pedidos enviados ao agente. Não inclua dados sensíveis. Faça backup antes de mover o projeto. Se houver Componente.json, examine o texto e marque a opção para incluí-lo com a nota. A memória só transporta texto. Componentes executáveis novos precisam de revisão e nova versão do pacote.

Use documentos/Prompt-2-Engenharia-Reversa.md e modelos/skill-exemplo.json para criar outra Skill. O contrato é uma extensão de rodolfi/2, com ativação por /id no Rodolfi. A rotina --preparar prepara arquivos para operação manual. O controle das aprovações é feito pela fila do Estúdio.
