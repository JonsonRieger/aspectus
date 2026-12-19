# Aspectus V3 • A cor escondida

Página demonstrativa de um estúdio de estética automotiva em Quedas do Iguaçu, PR. A sequência acompanha uma Ferrari esmeralda da chegada à inspeção final. A avaliação é uma simulação.

## Como abrir

A pasta é um projeto estático completo. Para publicar na Vercel, importe o repositório na raiz com a opção **Other**, sem instalação e sem etapa de compilação. Para testar localmente, execute `python -m http.server 4173 --bind 127.0.0.1` na raiz do projeto e abra [a página](http://127.0.0.1:4173/). A versão portátil **Aspectus-V3.html**, entregue separadamente, abre direto no navegador e funciona sem rede.

## Como explorar

- Role a página para avançar ou voltar quadro a quadro, use as quatro marcas para mudar de cena ou clique em **Ver filme** para assistir aos 27 segundos. A roda do mouse, o gesto de rolagem e o botão de pausa interrompem a reprodução. Ao terminar, o botão de reprodução reinicia a experiência.
- Ative **Som** para ouvir a trilha original sintetizada por Web Audio. A página inicia silenciosa. As faixas sonoras geradas separadamente pelo Flow foram omitidas para manter uma trilha contínua.
- Em **Antes e depois**, arraste a linha na imagem ou use as setas do teclado. **Explorar em 3D** carrega o modelo somente a pedido. O segundo controle gira a câmera. A comparação fotográfica continua disponível onde WebGL 2 não funciona.
- Selecione as áreas do veículo em **Serviços**, combine os cuidados e abra **Solicitar orçamento**. A simulação permite revisar e baixar um resumo local.
- A preferência do sistema por movimento reduzido desliga o avanço por rolagem. Os capítulos e o filme continuam disponíveis por comando explícito. A primeira imagem e as referências de cena permanecem visíveis se o vídeo não puder ser decodificado.

## Montagem

| Intervalo | Cena | Modelo informado | Fonte | Quadros |
| --- | --- | --- | --- | ---: |
| 00–08 s | Chegada e aproximação da roda | Veo 3.1 Lite | chegada-v01.mp4 | 192 |
| 08–16 s | Enxágue do farol | Veo 3.1 Lite | enxague-v01.mp4 | 192 |
| 16–19 s | Polimento do capô | Omni 1.2 Flash | polimento-v01.mp4 | 72 |
| 19–27 s | Revelação | Veo 3.1 Lite | revelacao-v01.mp4 | 192 |

O plano foi corrigido para os controles disponíveis na conta usada no teste. O Veo 3.1 Lite entrega 8 segundos fixos. O Omni 1.2 Flash permite escolher a duração, aqui de 3 segundos. Os quatro vídeos foram fornecidos pelo autor da demonstração e convertidos para MP4 H.264 a 1280 × 720 e 24 quadros por segundo. As versões da pasta `media` preservam os 648 quadros, com um ponto de acesso a cada seis quadros para facilitar a navegação reversa.

Os cortes ligam quatro tomadas distintas. Na última, a direção da câmera e as luzes do estúdio mudam. O comparador usa o par de imagens de referência da produção com a mesma perspectiva. O modo orbital usa um modelo real em Three.js com materiais e iluminação próprios. É uma visualização ilustrativa, independente dos vídeos.

## Verificação

1. Reproduza o filme, volte para o segundo capítulo e role até o primeiro. Confira a ordem e o retorno aos quadros anteriores.
2. Abra a comparação, mude a divisão e gire a câmera em 3D. Use **Restaurar vista** e volte à fotografia.
3. Inclua dois serviços na avaliação. Simule uma visita, volte para conferir os dados e baixe o resumo.
4. Repita em tela estreita, com redução de movimento e com a versão portátil sem rede.

O projeto foi exercitado no Chrome, em janelas de computador e com emulação de celular. A fluidez depende da rede e do dispositivo. Navegadores móveis físicos não foram testados.

## Uso demonstrativo

Os dados comerciais e a história são fictícios. O formulário simula uma preferência de horário e não cria uma reserva, não usa banco de dados e não envia contatos. O resumo é gravado somente se o visitante pedir. O projeto não contém pixels, APIs de leads ou chaves. Para uso comercial, valide os textos e as imagens, substitua a simulação por uma agenda real e revise as configurações de privacidade e indexação.

## Créditos

- [Ferrari 458 Italia](https://sketchfab.com/models/57bf6cc56931426e87494f554df1dab6) de **vicent091036**, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), obtida no [exemplo de Three.js](https://github.com/mrdoob/three.js/blob/r180/examples/models/gltf/ferrari.glb). A apresentação foi adaptada com teto, vidros, rodas, pinças, materiais, iluminação, animação e efeitos próprios. Marcas pertencem aos seus titulares. A demonstração não indica patrocínio ou associação.
- [Three.js](https://github.com/mrdoob/three.js), licença MIT em `lib/three-LICENSE.txt`. Os módulos têm caminhos de importação locais.
- [Draco](https://github.com/google/draco), licença Apache 2.0 em `lib/draco-LICENSE.txt`.
- Fontes Anton e Manrope sob SIL Open Font License, com textos de licença na pasta `media`.
