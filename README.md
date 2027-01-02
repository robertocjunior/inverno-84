# Inverno 84

Rally contra o relógio no navegador, da neve da Lapônia ao barro do Brasil. Veículos e terreno em 3D, vegetação e cenário em pixel art 2D.
WebGL2 puro, sem bibliotecas e sem etapa de build.

![Jogo](docs/jogo.png)

## Jogar

https://robertocjunior.github.io/inverno-84/

Também funciona abrindo `index.html` direto do disco. No celular e no tablet, o jogo roda sempre em tela cheia e deitado, com botões na tela. No iPhone, o Safari só permite tela cheia pelo ícone criado em **Compartilhar**, **Adicionar à Tela de Início**.

Para ter a sua própria versão, com login e ranking, veja [como montar do zero](docs/do-zero.md). Para desfazer, [como apagar tudo](docs/apagar.md).

## Trechos

- **Mundial:** Ouninpohja (Finlândia), Fafe (Portugal), Sleeping Warrior (Quênia), Elatia (Grécia), Sweet Lamb (País de Gales), El Cóndor (Argentina), Calvi (Córsega) e El Chocolate (México).
- **Inverno:** Col de Turini (Monte Carlo), Colin's Crest (Suécia), Rovaniemi (Finlândia), Sestriere (Itália) e Porvenir (Chile).
- **Deserto:** Lago Rosa (Senegal), Ténéré (Níger), Salar de Uyuni (Bolívia), Copiapó (Chile), AlUla e Rub' al-Khali (Arábia Saudita).
- **Sertão:** Jalapão (TO), Barreirinhas e Bacabal (MA), Chapada dos Veadeiros e Serra da Mesa (GO).
- **Brasil:** Povoação, Lagoa Juparanã e Regência Augusta (Linhares, ES), Sooretama, Colatina e Pedra Azul (ES), Serra da Canastra (MG), Transamazônica (PA) e Chapada do Araripe (CE).

Cascalho, pedra, asfalto, gelo, neve, sal, areia, barro e lama têm aderência e arrasto diferentes. Poças e atoleiros freiam o carro, e os jipes sofrem menos com isso. São 33 trechos com nomes de lugares reais. O cenário é inspirado em cada lugar; o traçado é inventado.

Cercas, muros, guard rails, troncos e pedras seguram o carro; arbustos, capim e balizas, não. O público fica atrás de grades que o carro não atravessa. As batidas amassam a lataria só na aparência, e cada corrida começa com o carro inteiro.

## Carros e equipes

No menu, **Correr** leva à escolha do trecho, do veículo e da pintura, nessa ordem. Cada carro tem carroceria, física e som de motor próprios.

![Escolha do veículo](docs/garagem.png)

- **Carros:** Hatch 84, Quadra S1, Boxer 9 Raid, Savane 26, Theta 4WD, Cuneo V6, Convoy Mk2, Savane T16, Cinq Turbo, Impetus RS, Spear Evo, Pixie S, Celesta GT4, Xalia WR, Ventoux 10, GB 200, Bandit 4x4 e Wilson 51.
- **Deserto e sertão:** Trekker T4, Trail 200, Hilltop, Warden V8, Pampero e Outlaw XR.
- **Pinturas:** Original (própria de cada carro), Bellini Racing, Vier Sport, Tricolore Corse, Blue Star Rally, Castor Racing, Lion Sport, Rouge Sport, Cobalt Rally, Wolf Motorsport, Seoul WRT e Gazelle Racing.

Os nomes de veículos e equipes são fictícios. Projeto de fã, sem vínculo com marcas, equipes ou competições reais.

## Controles

| Tecla | Ação |
| --- | --- |
| Setas ou WASD | Dirigir |
| Espaço | Freio de mão |
| C | Trocar câmera |
| Arrastar o mouse | Mover a câmera |
| Roda do mouse | Distância da câmera |
| Q e E | Olhar para os lados |
| R | Voltar à pista |
| M | Som |
| Esc ou P | Pausa |

Trechos e veículos têm selos de terreno: neve e gelo, lama e barro, praia, deserto, terra e pedra, asfalto. Com um selo em comum, o veículo ganha velocidade, arranque, aderência e perde menos fora da estrada; sem selo em comum, nada muda. As listas e o bônus ficam em `js/terrenos.js`.

Horário e clima são sorteados a cada corrida e só mudam a luz, a visibilidade e o som. Traçado e aderência não mudam, então os tempos do ranking continuam comparáveis.

Com a conta aberta, clique no seu nome, no canto do menu inicial, para ver o piloto e os números dele: melhor volta, distância, tempo de corrida e outros. **Editar piloto** troca capacete, macacão, luvas e sapatilhas. Tudo fica na conta; o carro ao lado é o da última corrida no aparelho.

As teclas e os botões do controle podem ser trocados em **Opções > Comandos**. Esc, mouse e analógicos são fixos. A escolha fica guardada no navegador.

A câmera do capô é fixa.

Controles de Xbox, XInput e outros que o navegador reconheça no layout padrão, como os da GameSir, funcionam na corrida e nos menus. Ligue o controle e aperte um botão para o navegador reconhecer.

| Controle | Na corrida | Nos menus |
| --- | --- | --- |
| RT e LT | Acelerar e frear | |
| Analógico esquerdo | Virar | Navegar |
| Analógico direito | Mover a câmera | Girar o carro ou rolar a lista |
| A | Freio de mão | Avançar |
| B | | Voltar |
| X | Trocar câmera | |
| Y | Voltar à pista | Recusar convite de duelo |
| LB e RB | | Trocar a categoria |
| View | Pular passo do tutorial ou aceitar convite de duelo | Aceitar convite de duelo |
| Menu | Pausa | Avançar |

No celular, a direção fica à esquerda e os pedais e o freio de mão, à direita. Em **Opções** ou na pausa dá para escolher entre direção deslizante, setas e volante e inverter os lados; a escolha fica guardada no aparelho. Arrastar no meio da tela move a câmera. Com um controle de Xbox ou XInput ligado, os botões de toque somem.

## Músicas

Todas as faixas estão em domínio público (CC0) e vieram do OpenGameArt. O volume foi igualado e as mais curtas foram repetidas. Cada categoria de trecho tem a sua lista, tocada em ordem sorteada.

| Faixa | Autor | Onde toca | Origem |
| --- | --- | --- | --- |
| Funked Up | Joth | Menu | https://opengameart.org/content/funked-up |
| Midnight Cruiser | Zane Little Music | Menu | https://opengameart.org/content/midnight-cruiser |
| Funky House | Of Far Different Nature | Menu | https://opengameart.org/content/funky-house |
| Hot Roadway [Remake] | MintoDog | Mundial | https://opengameart.org/content/hot-roadway-remake |
| Fever Stadium | MintoDog | Mundial | https://opengameart.org/content/fever-stadium |
| Action Track | LushoGames | Mundial | https://opengameart.org/content/action-track |
| Pixel Sprinter | Zane Little Music | Mundial | https://opengameart.org/content/pixel-sprinter |
| Black Diamond | Joth | Inverno | https://opengameart.org/content/black-diamond |
| Lost in the Snow Wave | hatmix | Inverno | https://opengameart.org/content/lost-in-the-snow-wave |
| Happy synths loop with slight christmas feeling | 3xBlast | Inverno | https://opengameart.org/content/happy-synths-loop-with-slight-christmas-feeling |
| Arabic / Eastern Electronic Synth | agent178 | Deserto | https://opengameart.org/content/arabic-eastern-electronic-synth |
| Darbuka Delight | Adiutorium | Deserto | https://opengameart.org/content/darbuka-delight |
| Sassy Sultan | iamoneabe | Deserto | https://opengameart.org/content/sassy-sultan |
| Suez Crisis | Spring Spring | Deserto | https://opengameart.org/content/suez-crisis |
| Country | Pro Sensory | Sertão | https://opengameart.org/content/country |
| Sunny Side Up | Pro Sensory | Sertão | https://opengameart.org/content/sunny-side-up-updated-version |
| Danza D' Bots II | LushoGames | Sertão | https://opengameart.org/content/danza-d-bots-ii |
| Bossa Nova | Joth | Brasil | https://opengameart.org/content/bossa-nova |
| Mad Bossa | Spring Spring | Brasil | https://opengameart.org/content/mad-bossa |
| Rhythm Garden | congusbongus | Brasil | https://opengameart.org/content/rhythm-garden |
| Tropical Loop | wipics | Brasil | https://opengameart.org/content/tropical-loop |

## Vozes do copiloto

Três copilotos gravados em português com o [ElevenLabs](https://elevenlabs.io): **Otávio** (técnico), **Juca** (empolgado) e **Osvaldo** (veterano). Cada um tem 82 falas, com variações da mesma nota e reações ao que acontece na corrida, como batida, salto e saída de pista. As notas de curva têm prioridade sobre as reações. Em **Opções**, escolha um deles ou o sorteio a cada corrida.

## Conta e ranking

O jogo roda sem conta. Visitantes têm um trecho e um veículo de cada categoria (lista `LIVRES` em `js/conta.js`); com conta, todos os trechos são liberados, e os outros veículos se ganham nos circuitos.

O tutorial fica em Opções e tem três módulos, cada um com o seu trecho (`js/aula.js`). Ele é oferecido no primeiro acesso de cada conta.

`admin.html` é o painel de administração: visão geral, jogadores, punições, ranking, desempenho e histórico. Dá para suspender por um prazo, banir, anular tempos, criar jogadores e trocar senhas. O botão só aparece para quem tem um documento em `admins/{uid}` no Firestore, criado pelo console. A página não guarda segredos: as regras do banco conferem cada ação, e criar jogador ou trocar senha exige também autorização da conta Google dona do projeto. As punições ficam em `moderacao`, e o registro de quem fez o quê, em `auditoria`, que ninguém altera.

Quem entra em **Entrar**, no menu inicial, guarda os tempos no Firebase e aparece no ranking de cada trecho.

- As contas são criadas no console do Firebase, em **Authentication > Usuários**, no formato `nome@inverno84.game`. No jogo, basta digitar `nome`. No primeiro acesso, o jogo sugere trocar a senha; depois, a troca fica em **Opções** e em **Conta**.
- O projeto usa o plano gratuito Spark.
- As regras de acesso ficam em `firebase/firestore.rules`. Ao mudar o arquivo, publique o texto no console, em **Firestore Database > Regras**.
- A `chave` em `js/conta.js` só identifica o projeto e não é secreta.

## Circuitos

Em **Circuitos**, cada trecho tem cinco rivais fictícios. Chegar em primeiro libera um veículo, do pior ao melhor: são 5 circuitos, 19 trechos e 19 veículos. Os trechos formam uma fila (`js/rota.js`): cada um abre quando o anterior é vencido. Nos outros modos, todos os trechos ficam abertos para quem tem conta. Os 5 veículos de `LIVRES`, em `js/conta.js`, já vêm liberados.

O tempo dos rivais depende do veículo escolhido e da **Dificuldade**, em Opções. Ele parte dos tempos medidos com o piloto automático, em `js/tempos.js`, multiplicados pelo fator de `NIVEIS`, em `js/circuitos.js`. As vitórias ficam na conta.

## Box

Antes de largar, o carro aparece no box, com os mecânicos, o piloto e o placar do trecho. Em neve e asfalto é uma garagem; nos outros pisos, uma tenda. A cena fica em `js/boxe.js`. Para criar uma ação do piloto, some um nome em `ATOS` e a pose em `piloto()`. Os serviços dos mecânicos ficam em `SERVICOS`; cada um usa as medidas que `medeCarro()` tira da malha do veículo, então vale para qualquer carro.

## Duelos

**Ao vivo:** em **Duelos**, convide quem está online. Os dois eliminam trechos, um de cada vez, até sobrar um; depois cada um escolhe o veículo, e a pintura é sorteada. Na pista, o adversário aparece como fantasma, em tempo real.

**Campeonato ao vivo:** o botão **Formato**, em **Duelos**, troca o convite para um campeonato de 3 ou 5 trechos. Cada um escolhe um veículo, que vale até o fim, e o jogo sorteia os trechos depois, para dividir a vantagem de terreno entre os dois (`sorteiaTrechos`, pelos tempos de `js/tempos.js`). Cada trecho vencido vale um ponto, a soma dos tempos desempata e o pódio mostra os dois pilotos.

O Firestore só entrega o convite. Depois disso, os dois navegadores trocam dados direto, por WebRTC sobre UDP, sem servidor no meio. Um servidor STUN público informa a cada lado o próprio endereço. Algumas redes bloqueiam conexão direta; nesse caso, o jogo avisa. Quem joga um duelo ao vivo fica com o endereço IP visível para o adversário.

Quem chega mais de 5 segundos na frente passa a assistir à corrida do outro, com a câmera atrás do carro dele, até ele terminar.

**Contra fantasma:** em **Duelos**, **Desafiar campeão** mostra o campeão de cada trecho: escolha o trecho, o veículo e a pintura e corra contra ele. No ranking de um trecho, **Desafiar** põe o melhor tempo do adversário na pista como fantasma, com o veículo, a pintura e o nome dele. Cada fantasma vencido vale um ponto, uma única vez, e o placar aparece no fim da corrida. Quem perdeu vê o aviso no menu inicial e pode pedir **Revanche**.

## Arquivos

| Arquivo | Conteúdo |
| --- | --- |
| `js/trechos.js` | Trechos, pisos, luz e vegetação |
| `js/carros.js` | Veículos e equipes |
| `js/pista.js` | Traçado, relevo e cenário |
| `js/sprites.js` | Árvores, casas e placas em pixel art |
| `js/shaders.js` | Iluminação, céu, água e efeitos |
| `js/creditos.js` | Créditos das músicas |
| `js/dano.js` | Lataria amassada, só aparência |
| `js/efeitos.js` | Poeira, marcas de pneu e som |
| `js/vozes.js` | Vozes do copiloto e quando cada reação vale |
| `js/falas.js` | Duração de cada fala gravada |
| `js/musica.js` | Listas de músicas e passagem entre faixas |
| `js/jogo.js` | Física, câmera e corrida |
| `js/toque.js` | Celular: tela cheia, botões de toque e som |
| `js/controle.js` | Controle de Xbox e XInput, com vibração |
| `js/conta.js` | Login, envio de tempos e ranking |
| `js/duelo.js` | Duelos, fantasma do adversário e placar |
| `js/vivo.js` | Duelo ao vivo: convite, conexão direta, escolhas e sincronia |
| `js/campeonato.js` | Campeonato ao vivo: sorteio equilibrado, placar e pódio |
| `js/menu.js` | Menu, seleção e opções |

Ao alterar um arquivo de `js/` ou `css/`, aumente o número em `?v=` no `index.html` para o navegador não usar a versão antiga.

## Pisos

Cada piso muda a arrancada, a freada, a resposta do volante, a derrapagem e a trepidação (`JEITO`, em `js/jogo.js`). O barro é a referência. O clima não altera a aderência, para os tempos do ranking serem comparáveis.

## Som do ambiente

Vento, chuva, trovão, areia, mar, água, plateia, bichos, pneu, pedras e turbo são sintetizados em `js/ambiente.js`, sem arquivos de áudio. Cada veículo tem o próprio ronco (`RONCO`).

## Telemetria

Com a permissão do jogador, o jogo envia desempenho das corridas e qualidade da conexão dos duelos (`js/telemetria.js`). A pergunta aparece uma vez, a chave fica em Opções e a lista completa está em `dados.html`. O banco recusa o envio de quem não permitiu, e desativar apaga o que foi enviado. Os dados aparecem no painel de administração, em **Desempenho**. Corridas em debug, com piloto automático ou do tutorial não são enviadas.

## Ambiente e modo debug

- **Clima:** chuva em camadas, neve, nevasca e, no deserto, tempestade de areia no lugar de chuva e neblina.
- **Lente da câmera:** gotas que escorrem, gelo nas bordas, areia e barro, em pixel art. As gotas marcam o barro por onde passam.
- **Ao redor da pista:** vilas, renas e trenós na neve; caravanas, acampamentos, ruínas e miragens no deserto.
- O modo debug e o painel de administração só funcionam no computador.
- **Modo debug:** só para administradores, em Opções ou no painel de administração. Escolhe pista, veículo, hora e tempo, mostra informações na tela e tem um piloto automático que erra como gente. F2 troca o piloto, F4 mostra as informações, F9 copia o relatório e F10 mostra o menu. Nada é registrado em recordes, desbloqueios ou estatísticas.

## Licença

Uso pessoal e não comercial, pela [PolyForm Noncommercial 1.0.0](LICENSE.md): pode jogar, copiar, modificar e compartilhar, mantendo o aviso de autoria. Uso comercial não é permitido.

A licença vale para o código e o conteúdo próprios do projeto. As músicas são CC0, e as vozes, geradas por inteligência artificial, seguem os [termos do ElevenLabs](https://elevenlabs.io/terms-of-use): não podem ser usadas para treinar modelos de IA.
