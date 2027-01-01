# Inverno 84

Rally contra o relógio no navegador, do barro de Linhares à neve do norte. Veículos e terreno em 3D, vegetação e cenário em pixel art 2D.
WebGL2 puro, sem bibliotecas e sem etapa de build.

![Jogo](docs/jogo.png)

## Jogar

https://robertocjunior.github.io/inverno-84/

Também funciona abrindo `index.html` direto do disco. O jogo é para computador: celulares e tablets abrem `celular.html`, uma página de apresentação.

## Trechos

- **Brasil:** Cacau do Rio Doce, Lagoa Juparanã, Praia de Regência, Mata de Sooretama, Cafezal de Colatina, Pedra Azul, Serra da Canastra, Transamazônica e Sertão do Cariri.
- **Inverno:** Vale Rubro, Linha do Norte e Passo Branco.

Barro, lama, areia e neve têm aderência e arrasto diferentes. Poças e atoleiros freiam o carro, e os jipes sofrem menos com isso. Os trechos são inspirados nos lugares, sem reproduzir estradas reais.

## Carros e equipes

Em **Garagem**, no menu, escolha o carro e a pintura. Cada carro tem carroceria, física e som de motor próprios.

![Garagem](docs/garagem.png)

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
| `js/jogo.js` | Física, câmera e telas |

Ao alterar um arquivo de `js/` ou `css/`, aumente o número em `?v=` no `index.html` para o navegador não usar a versão antiga.
