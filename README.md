# Inverno 84

Rally contra o relógio no navegador, dos clássicos do WRC ao barro do Brasil. Veículos e terreno em 3D, vegetação e cenário em pixel art 2D.
WebGL2 puro, sem bibliotecas e sem etapa de build.

![Jogo](docs/jogo.png)

## Jogar

https://robertocjunior.github.io/inverno-84/

Também funciona abrindo `index.html` direto do disco. O jogo é para computador: celulares e tablets abrem `celular.html`, uma página de apresentação.

## Trechos

- **WRC:** Ouninpohja (Finlândia), Fafe (Portugal), Sleeping Warrior (Quênia), Elatia (Grécia), Sweet Lamb (País de Gales), El Cóndor (Argentina), Calvi (Córsega) e El Chocolate (México).
- **Inverno:** Col de Turini (Monte Carlo), Colin's Crest (Suécia), Rovaniemi (Finlândia), Sestriere (Itália) e Porvenir (Chile).
- **Dakar:** Lago Rosa (Senegal), Ténéré (Níger), Salar de Uyuni (Bolívia), Copiapó (Chile), AlUla e Rub' al-Khali (Arábia Saudita).
- **Sertões:** Jalapão (TO), Barreirinhas e Bacabal (MA), Chapada dos Veadeiros e Serra da Mesa (GO).
- **Brasil:** Povoação, Lagoa Juparanã e Regência Augusta (Linhares, ES), Sooretama, Colatina e Pedra Azul (ES), Serra da Canastra (MG), Transamazônica (PA) e Chapada do Araripe (CE).

Cascalho, pedra, asfalto, gelo, neve, sal, areia, barro e lama têm aderência e arrasto diferentes. Poças e atoleiros freiam o carro, e os jipes sofrem menos com isso. São 33 trechos com nomes de lugares reais. O cenário é inspirado em cada lugar; o traçado é inventado.

## Carros e equipes

No menu, **Correr** leva à escolha do trecho, do veículo e da pintura, nessa ordem. **Corrida rápida** larga direto com a última escolha. Cada carro tem carroceria, física e som de motor próprios.

![Escolha do veículo](docs/garagem.png)

- **Carros:** Hatch 84, Audi Quattro, Porsche 911 Dakar, Peugeot 206 Rally, Lancia Delta Integrale, Lancia Stratos, Ford Escort Mk2, Peugeot 205 T16, Renault 5 Turbo, Subaru Impreza 555, Mitsubishi Lancer Evo, Mini Cooper S, Toyota Celica GT-Four, Citroën Xsara WRC, Alpine A110, Ford RS200, Toyota Bandeirante e Jeep Willys.
- **Rally dos Sertões:** Troller T4, Mitsubishi L200 Sertões, Toyota Hilux, Ford Ranger, Mitsubishi Pajero, Can-Am Maverick X3 e Mercedes-Benz Atego.
- **Pinturas:** Original (própria de cada carro), Martini Racing, Audi Sport, Lancia Alitalia, Subaru 555, Toyota Castrol, Peugeot Total, Citroën Total, Ford M-Sport, VW Motorsport, Hyundai WRT e Toyota Gazoo.

Recorde e fantasma são separados por trecho e por carro. Projeto de fã, sem vínculo com as marcas e equipes citadas.

## Controles

| Tecla | Ação |
| --- | --- |
| Setas ou WASD | Dirigir |
| Espaço | Freio de mão |
| C | Câmera |
| R | Voltar à pista |
| M | Som |
| Esc ou P | Pausa |

Também há suporte a controle de videogame. Recordes ficam salvos no navegador.

## Arquivos

| Arquivo | Conteúdo |
| --- | --- |
| `js/trechos.js` | Trechos, pisos, luz e vegetação |
| `js/carros.js` | Veículos e equipes |
| `js/pista.js` | Traçado, relevo e cenário |
| `js/sprites.js` | Árvores, casas e placas em pixel art |
| `js/shaders.js` | Iluminação, céu, água e efeitos |
| `js/efeitos.js` | Poeira, marcas de pneu e som |
| `js/jogo.js` | Física, câmera e corrida |
| `js/menu.js` | Menu, seleção, recordes e opções |

Ao alterar um arquivo de `js/` ou `css/`, aumente o número em `?v=` no `index.html` para o navegador não usar a versão antiga.
