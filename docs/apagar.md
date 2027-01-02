# Apagar tudo

**Atenção:** estes passos apagam contas, tempos, fantasmas e duelos de todos os jogadores. Não há cópia de segurança automática.

Para guardar o jogo, copie antes a pasta do repositório. Ele continua funcionando pelo `index.html`, sem ranking.

Os passos usam os nomes do projeto original, `inverno-84`. Se você montou o seu, use os seus.

## 1. Google e Firebase

Tudo o que foi criado no Google está dentro de um único projeto: contas, banco, regras, marca de administrador e ID do cliente do painel. Excluir o projeto remove tudo de uma vez.

1. Abra https://console.cloud.google.com/iam-admin/settings.
2. Confira no topo se o projeto selecionado é o do jogo. Se você tem outros projetos, este é o passo mais importante.
3. Clique em **Encerrar** (ou **Excluir projeto**), digite o ID do projeto e confirme.

O projeto para de funcionar na hora e é apagado de vez depois de cerca de 30 dias. Nesse prazo, dá para restaurá-lo em https://console.cloud.google.com/cloud-resource-manager, em **Recursos com exclusão pendente**, mas alguns dados podem sumir antes. Depois, não há volta.

O site continua abrindo, só sem login, ranking e duelos.

4. Em https://myaccount.google.com/connections, remova o acesso do app do painel.

## 2. GitHub

- **Só tirar o site do ar:** em **Settings > Pages**, use **Unpublish site**. O código continua no GitHub.
- **Apagar o repositório:** no final de **Settings**, clique em **Delete this repository**. O site sai junto. Forks de outras pessoas continuam existindo.
- **Imagem Docker antiga:** versões iniciais publicavam uma imagem. Se ela ainda existir, apague em **Packages**, no seu perfil.

## 3. Outros serviços e o computador

- **ElevenLabs**, se você usou para gerar vozes: apague as chaves de API e cancele a assinatura. Os áudios do repositório não dependem dela.
- Apague a pasta do repositório no computador.
- Nos navegadores em que você jogou, limpe os dados do site para apagar tempos e preferências locais.

## Apagar só uma parte

- **Um jogador:** em **Authentication > Usuários**, exclua a conta. Os tempos dele continuam no ranking. Para tirá-los, apague no Firestore os documentos com o UID dele em `trechos/{trecho}/tempos` e `trechos/{trecho}/fantasmas`.
- **Só a telemetria:** exclua a coleção `telemetria`. A escolha de cada jogador fica em `preferencias`.
- **Só o ranking:** em **Firestore > Dados**, exclua as coleções `trechos` e `duelos`. As coleções `presenca` e `convites`, do duelo ao vivo, também podem ser apagadas. Os tempos guardados nos navegadores sobem de novo quando cada jogador abrir o jogo com a conta.
- **Só o painel:** exclua a coleção `admins` e o cliente em https://console.cloud.google.com/auth/clients.
