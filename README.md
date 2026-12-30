# Inverno 84

Rally na neve contra o relógio, no navegador. Carro e terreno em 3D, árvores e cenário em pixel art 2D.
WebGL2 puro: um único arquivo HTML, sem bibliotecas e sem etapa de build.

![Jogo](docs/jogo.png)

## Rodar com Docker

```bash
docker compose up -d
```

Abre em `http://localhost:8084`. Para usar outra porta, defina `APP_PORT` em um arquivo `.env`.

A imagem `ghcr.io/robertocjunior/inverno-84:latest` (amd64 e arm64) é gerada pelo GitHub Actions a cada push na `main`.
Para atualizar: `docker compose pull && docker compose up -d`.

## Rodar sem Docker

Abra `index.html` no navegador.

## Carros e equipes

Em **Garagem**, no menu, escolha o carro e a pintura. Cada carro tem carroceria nas proporções reais, física e som de motor próprios.

![Garagem](docs/garagem.png)

- **Carros:** Hatch 84, Audi Quattro, Porsche 911 Dakar, Fiat Uno com escada, Peugeot 206 Rally, Gol quadrado Rally, Gol G3 Rallye, Celta 2011 2 portas, Lancia Delta Integrale e Fusca Baja.
- **Pinturas:** Original (própria de cada carro), Boreal, Araucária, Café Serrano, Coruja e Ipê.

Recorde e fantasma são separados por trecho e por carro. Projeto sem vínculo com as marcas citadas.

## Controles

| Tecla | Ação |
| --- | --- |
| Setas ou WASD | Dirigir |
| Espaço | Freio de mão |
| C | Câmera |
| R | Voltar à pista |
| M | Som |
| Esc ou P | Pausa |

Também há suporte a controle de videogame e toque. Recordes ficam salvos no navegador.
