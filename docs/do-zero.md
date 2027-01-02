# Montar o jogo do zero

Este guia leva de uma cópia do repositório até um site seu no ar, com login, ranking, duelos e painel de administração. Tudo cabe nos planos grátis do GitHub e do Firebase, sem cartão.

Os nomes dos botões no Google podem variar um pouco.

## 1. Só jogar

```bash
git clone https://github.com/robertocjunior/inverno-84
```

Abra `index.html` no navegador do computador. Não há nada para instalar nem compilar. Sem conta, ficam livres cinco trechos e cinco veículos (lista `LIVRES` em `js/conta.js`).

Para liberar tudo e ter ranking próprio, siga os próximos passos.

## 2. Publicar no GitHub Pages

1. Faça um fork do repositório, ou envie a sua cópia para um repositório público seu.
2. Em **Settings > Pages**, escolha **Deploy from a branch**, a branch `main` e a pasta `/ (root)`. Salve.
3. Em alguns minutos o site abre em `https://SEU-USUARIO.github.io/SEU-REPOSITORIO/`.

## 3. Criar o projeto no Firebase

1. Em https://console.firebase.google.com, crie um projeto **novo**, só para o jogo. Gemini e Analytics não são necessários.
2. Confira se o plano é o **Spark**. Ele não tem cartão: quando a cota do dia acaba, o serviço para até renovar, sem cobrança. Não aceite o upgrade para o **Blaze** nem vincule conta de faturamento.
3. Anote o **ID do projeto**, em **Configurações do projeto > Geral**.

### Login

1. Em **Authentication**, clique em **Vamos começar** e ative **E-mail/senha**. Deixe o link por e-mail desligado.
2. Em **Configurações > Ações do usuário**, desmarque **Permitir criação (inscrição)** e salve. Sem isso, qualquer pessoa cria conta no seu projeto.
3. Em **Usuários > Adicionar usuário**, crie a sua conta no formato `nome@inverno84.game`, só com letras minúsculas e números. O e-mail não precisa existir; no jogo, basta digitar `nome`.

### Banco

1. Em **Firestore Database**, crie o banco: edição **Standard**, ID `(default)`, **modo de produção**. O local não pode ser mudado depois; para o Brasil, use `southamerica-east1`.
2. Na aba **Regras**, apague o que estiver lá, cole o conteúdo de `firebase/firestore.rules` e clique em **Publicar**.

### Ligar o jogo ao seu projeto

1. Em **Configurações do projeto > Geral > Seus aplicativos**, registre um app **Web** (`</>`), sem Firebase Hosting. Copie a `apiKey`.
2. Em `js/conta.js`, no bloco `NUVEM`, troque `chave` pela sua `apiKey` e, em `raiz`, troque `inverno-84` pelo ID do seu projeto.
3. Em `js/admin.js`, troque `CHAVE` e `PROJETO` pelos mesmos valores.

A `apiKey` é pública: ela só identifica o projeto. Quem protege os dados são o login e as regras. Já o arquivo de conta de serviço (JSON com `private_key`) é secreto, e o jogo não precisa dele.

O final `@inverno84.game` pode ficar como está. Se quiser mudar, troque nos três lugares: `js/conta.js`, `js/admin.js` e `firebase/firestore.rules`. Depois, publique as regras de novo.

## 4. Painel de administração (opcional)

O painel (`admin.html`) mostra jogadores e ranking, suspende, bane, anula tempos, cria jogadores e troca senhas. Só as duas últimas ações precisam do ID do cliente abaixo.

### Marcar o administrador

1. Em **Authentication > Usuários**, copie o **UID** da sua conta.
2. Em **Firestore > Dados**, crie a coleção `admins`. O ID do documento é o seu UID; crie nele um campo `nome` (string).

Essa marca só mostra o botão no menu. As ações do painel exigem também o login da conta Google dona do projeto.

### Identificar o site no Google

1. Em https://console.cloud.google.com/auth/overview, com o seu projeto selecionado, clique em **Vamos começar**. Dê um nome ao app, informe o seu e-mail e escolha o público **Externo**.
2. Em **Público-alvo > Usuários de teste**, adicione a conta Google dona do projeto. Deixe o app em teste.
3. Em **Clientes**, crie um cliente do tipo **Aplicativo da Web**. Em **Origens JavaScript autorizadas**, coloque `https://SEU-USUARIO.github.io`, sem barra no final e sem o nome do repositório. Deixe os redirecionamentos vazios.
4. Copie o **ID do cliente** para `CLIENTE`, em `js/admin.js`. A chave secreta (`GOCSPX-...`) não é usada: não a coloque no repositório.

No primeiro uso, o Google avisa que não verificou o app. É esperado, porque o app é seu e está em teste.

## 5. Últimos ajustes

- Em `index.html`, troque o endereço de `og:image` pelo do seu site.
- Sempre que mudar arquivos em `js/`, `css/` ou `vozes/`, aumente o número `?v=` em `index.html`, `admin.html` e `dados.html`. Sem isso, o navegador pode usar a versão antiga.
- Envie as mudanças para a `main`. O Pages publica sozinho.

## 6. Conferir

1. Abra o site e entre com a sua conta. No primeiro acesso, o jogo pede para trocar a senha.
2. Termine um trecho. O seu tempo deve aparecer no ranking.
3. Se aparecer "Sem conexão com o ranking", confira as regras publicadas, a `chave` e o ID do projeto.

Para desfazer tudo, veja [como apagar tudo](apagar.md).
