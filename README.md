# Rodolfi · Forma Studio V2

Estúdio de vídeo com criação por referências, formatos reutilizáveis, personagens, storyboard, plugins locais e edição por take.

## Abrir no Windows

[Baixe o projeto em ZIP](https://github.com/ArthurCosttta/Rodolfi/archive/refs/heads/main.zip), extraia a pasta inteira e abra **Iniciar.cmd**. Com Node.js instalado, o iniciador abre o navegador e mantém o servidor local na janela do terminal. Sem Node.js, abre o HTML diretamente. Nesse modo, alguns navegadores limitam o armazenamento e o acesso aos arquivos.

Para trabalhar com Git em uma pasta nova, execute no PowerShell

```powershell
git clone https://github.com/ArthurCosttta/Rodolfi.git
Set-Location Rodolfi
.\Iniciar.cmd
```

## Executar em outras plataformas

Com Node.js 18 ou superior, rode `node server.mjs` na raiz da pasta e abra [o estúdio](http://127.0.0.1:4173/) ou [o mapa das telas](http://127.0.0.1:4173/fluxo.html). Não há dependências npm. Use Ctrl+C para encerrar. Se necessário, defina a variável RODOLFI_PORT para trocar de porta.

## Experimentar

1. Em **Personagem**, selecione **Pip** e use o storyboard de três takes.
2. Em **Formato**, toque na capa para assistir ou no botão de adição para combinar formatos.
3. Abra **Pip em cena** na grade. Selecione o segundo take, ajuste sua duração e salve uma nova versão.
4. Em **Conexões**, cadastre instruções locais. A opção **Pedido avançado** mostra o texto preparado para uso externo.

Projetos, anexos, plugins e versões ficam no IndexedDB do navegador. O endereço de acesso, a porta e o perfil do navegador identificam o armazenamento. Dados do site privado não são transferidos automaticamente para o PC. Limpar os dados locais remove as edições.

## Escopo

A prévia de Pip é uma animação 3D renderizada com som. Os outros exemplos incluem sequências de imagens. A criação usa as mídias disponíveis no navegador. A geração por IA e as conexões com Reveler, Rodex e ChatGPT permanecem simuladas. Salvar versão registra a montagem local. O download de Pip fornece o MP4 original.

## Arquivos

- `dist/` contém o aplicativo estático, o mapa das telas, as imagens e o vídeo. Pode ser servido sozinho.
- `server.mjs` serve somente os arquivos do aplicativo pela interface local.
- `tools/pip/` contém a cena do Blender, os efeitos sonoros e a montagem do MP4.

A recriação de Pip é opcional. Com Blender 4.3, FFmpeg com libx264, Python 3 e NumPy disponíveis, execute `python tools/pip/make.py`. O resultado é salvo em `tools/pip/build/Pip.mp4`. O vídeo do aplicativo permanece intacto.
