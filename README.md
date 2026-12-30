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

Em **Garagem**, no menu, escolha o carro e a pintura. Cada carro tem carroceria, física e som de motor próprios.

![Garagem](docs/garagem.png)

- **Carros:** Hatch 84, Audi Quattro, Porsche 911 Dakar, Peugeot 206 Rally, Lancia Delta Integrale, Lancia Stratos, Ford Escort Mk2, Peugeot 205 T16, Renault 5 Turbo, Subaru Impreza 555, Mitsubishi Lancer Evo e Mini Cooper S.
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

Também há suporte a controle de videogame e toque. Recordes ficam salvos no navegador.
