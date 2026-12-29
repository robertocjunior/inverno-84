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

Abra `site/index.html` no navegador.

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
