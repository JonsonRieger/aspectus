# Aspectus · A cor escondida

Uma página de demonstração para uma estética automotiva fictícia de Quedas do Iguaçu, PR. A transformação de um Porsche verde-esmeralda liga a abertura à escolha dos cuidados e à simulação de uma avaliação.

## Como abrir

Na raiz do repositório, com Python 3 instalado, execute `python -m http.server 8000` e abra [localhost:8000](http://localhost:8000). Use um servidor HTTP para carregar os módulos JavaScript. A página é estática e dispensa instalação de pacotes, compilação, variáveis de ambiente e serviços externos. Na Vercel, use a raiz do repositório e o tipo de projeto estático.

## Como explorar

- Role para mover a câmera nos dois sentidos ou clique em **Ver filme**. A barra inferior permite mudar de cena, pausar e ligar o áudio.
- Em **Antes e depois**, arraste a divisória, use as setas do teclado ou selecione uma das extremidades.
- Em **Serviços**, toque nos pontos do veículo. Selecione quantas necessidades quiser e abra **Agendar avaliação**.
- Teste a data e o horário de preferência e salve um resumo em texto. A simulação mantém os campos apenas durante a sessão da página. Nenhuma solicitação vai para uma agenda ou equipe comercial.

## Organização

| Arquivo | Responsabilidade |
| --- | --- |
| `index.html` | Estrutura, marca vetorial, textos, perguntas e formulário |
| `style.css` | Composição responsiva e apresentação com movimento reduzido |
| `main.js` | Linha do tempo, navegação, seleção de serviços e validações |
| `camera.js` | Composição em Canvas 2D, roda, água, inspeção e polimento |
| `turntable.js` | Projeção de duas texturas sobre uma superfície 3D parcial em WebGL 2 |
| `sound.js` | Trilha original sintetizada em tempo real com Web Audio |
| `media/` | Imagens produzidas com IA, capa, fontes e licenças |
| `vercel.json` | Hospedagem estática, cache e cabeçalhos |

## Produção e limites

O filme é uma sequência interativa montada no navegador. Imagens de estúdio geradas com IA são combinadas com máscaras, elementos móveis, refração e geometria. A comparação percorre um arco curto, com limites definidos pelo enquadramento das imagens. Em aparelhos sem WebGL 2, a divisória funciona sobre duas imagens. A preferência de movimento reduzido exibe a sequência em quadros. Os controles interativos requerem JavaScript.

A marca Aspectus, seu histórico e os diagnósticos são fictícios. As ilustrações não documentam um serviço executado. Projeto independente, sem vínculo com a Porsche. A página solicita que mecanismos de busca não a indexem. O agendamento é demonstrativo e não recebe contatos reais.

Anton e Manrope são distribuídas sob a SIL Open Font License. As licenças acompanham os arquivos em `media/`. O desenho da marca, a trilha e os efeitos foram criados para esta demonstração.

## Verificação local

Testes em Chromium com larguras de 320 a 2560 pixels, incluindo emulação móvel, navegação reversa, reprodução, som, teclado, comparação, seleção cumulativa, validação de data, edição e download. Também foram exercitados os modos de movimento reduzido e de WebGL indisponível. A emulação móvel não substitui um teste em aparelhos físicos.
