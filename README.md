# Aspectus • A cor escondida

Landing demonstrativa de um estúdio fictício de estética automotiva em Quedas do Iguaçu, PR. A página está em português do Brasil. O roteiro acompanha um único automóvel esmeralda da chegada à inspeção final.

## Rodar o projeto

Abra um servidor estático na raiz deste diretório. Por exemplo, se tiver Python 3, execute `python -m http.server 4173 --bind 127.0.0.1` e abra http://127.0.0.1:4173/. Na Vercel, importe como **Other** com a raiz do repositório, sem instalação ou compilação. A pasta contém os módulos, as fontes, o modelo, a iluminação e os decodificadores locais. O arquivo portátil entregue à parte abre diretamente no navegador.

## Explorar a experiência

- **Ver filme** inicia o percurso contínuo de 23,8 segundos. O controle de pausa fica no rodapé da cena. Toque, roda do mouse ou teclado devolvem o controle ao visitante. As cinco marcas da barra saltam entre as tomadas.
- **Som** liga a trilha original sintetizada no navegador. A página inicia silenciosa.
- **Antes e depois** mostra os dois acabamentos no veículo. A barra vertical permite percorrer a superfície. O controle inferior gira a câmera 360°. Os dois controles respondem às setas do teclado.
- **Serviços** permite selecionar áreas do carro e incluir vários cuidados na avaliação. O formulário oferece edição e download de um resumo local.
- **Modo acessível** preserva a leitura, a comparação estática e a avaliação quando a redução de movimento está ativa ou WebGL 2 está indisponível. Sem JavaScript, a apresentação, os textos e as perguntas frequentes permanecem disponíveis.

## Como foi construído

| Componente | Função |
| --- | --- |
| `main.js` | Navegação, tempo do filme, inversão por rolagem, comparador, seleção de serviços e formulário |
| `cena.js` e `lib/camera.mjs` | Câmera em perspectiva, percurso espacial, foco, enquadramento móvel, rodas e partículas |
| `pintura.js` e `estudio.js` | Materiais procedurais, sujeira, espuma, enxágue, marcas, faixa de inspeção e reflexo no piso |
| `capota.js` e `oficina.js` | Teto, laterais de vidro, peças da roda e politriz |
| `oclusao.js` e `media/luz.bin` | Correspondência entre as malhas e os valores de oclusão calculados para os vértices deste modelo |
| `sound.js` | Síntese musical e eventos sonoros via Web Audio |
| `vercel.json` | Cabeçalhos, política de conteúdo e cache dos arquivos de mídia |

A animação é computação gráfica em tempo real. Água, espuma, iluminação e reparos são efeitos visuais ilustrativos. O resultado não documenta uma intervenção física nem promete eliminar defeitos específicos. A fotografia institucional foi produzida para a demonstração.

## Verificação

O controle de revisão está disponível em `/?qa=1`. Depois da carga, `window.__LANDIA__.filme.seek(0.5)` posiciona a câmera na metade do filme e fornece a telemetria da cena. Use `window.__LANDIA__.filme.resume()` para devolver o comando à rolagem. Confira as posições 0, 0.229, 0.446, 0.715 e 1 nos dois sentidos.

O corte foi verificado em Chrome com 106 capturas de câmera em computador e retrato, percurso de ida e volta, oito perfis de interface e simulação completa até o resumo. Os tamanhos móveis foram emulados. A renderização em dispositivos físicos depende do navegador e da GPU.

## Uso demonstrativo

Os dados comerciais e a história são fictícios. O formulário simula uma preferência de horário e não cria uma reserva, não usa banco de dados e não envia contatos. O resumo é gravado somente se o visitante pedir. O projeto não contém pixels, APIs de leads ou chaves. Para uso comercial, valide os textos e as imagens, substitua a simulação por uma agenda real e revise as configurações de privacidade e indexação.

## Créditos

- [Ferrari 458 Italia](https://sketchfab.com/models/57bf6cc56931426e87494f554df1dab6) de **vicent091036**, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), obtida no [exemplo de Three.js](https://github.com/mrdoob/three.js/blob/r180/examples/models/gltf/ferrari.glb). A apresentação foi adaptada com teto, vidros, rodas, pinças, materiais, iluminação, animação e efeitos próprios. Marcas pertencem aos seus titulares. A demonstração não indica patrocínio ou associação.
- [Three.js](https://github.com/mrdoob/three.js), licença MIT em `lib/three-LICENSE.txt`. Os módulos têm caminhos de importação locais.
- [Draco](https://github.com/google/draco), licença Apache 2.0 em `lib/draco-LICENSE.txt`.
- Fontes Anton e Manrope sob SIL Open Font License, com textos de licença na pasta `media`.
