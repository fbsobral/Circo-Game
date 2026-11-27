# Vídeos nos posts: configurar o canal do YouTube

Os vídeos dos posts vão direto do aparelho de quem posta para o canal do YouTube do Circo, como **"Não listado"**. O app não guarda o arquivo, só o id do vídeo.

O que você vai precisar:

- A conta Google dona do canal do Circo no YouTube (o canal precisa existir).
- Acesso de admin no app.
- Uns 15 minutos.

## 1. Criar um projeto no Google Cloud

Use um projeto **separado** do login com Google. Assim nada do que for configurado aqui afeta o login.

1. Abra https://console.cloud.google.com e entre com a sua conta Google.
2. No seletor de projeto, no topo, clique em **Novo projeto**, dê o nome `Circo Game YouTube` e clique em **Criar**.
3. Confira que o projeto novo está selecionado no topo.

## 2. Ativar a API do YouTube

1. Menu ☰ → **APIs e serviços** → **Biblioteca**.
2. Busque por **YouTube Data API v3**, abra e clique em **Ativar**.

## 3. Configurar a tela de consentimento

1. Menu ☰ → **APIs e serviços** → **Tela de consentimento OAuth** (em algumas contas aparece como **Google Auth Platform**). Clique em **Começar**, se aparecer.
2. **Informações do app:**
   - Nome: `Circo Game`.
   - E-mail de suporte: o seu.
3. **Público:** escolha **Externo**.
4. **Dados de contato:** o seu e-mail. Aceite os termos e clique em **Criar**.
5. Em **Acesso a dados** (ou **Escopos**), clique em **Adicionar ou remover escopos** e marque:
   - `.../auth/youtube.upload`
   - `.../auth/youtube.readonly`

   Salve.
6. Em **Público**, clique em **Publicar app**, para que ele fique **Em produção**.
   - ⚠️ Esse passo é importante. Enquanto o app está "Em teste", o Google derruba a conexão a cada 7 dias.
   - Não precisa pedir a verificação do Google: o app só vai ser usado pela conta do Circo.

## 4. Criar o ID e o segredo do cliente

1. **APIs e serviços** → **Credenciais** → **Criar credenciais** → **ID do cliente OAuth**.
2. Tipo de aplicativo: **Aplicativo da Web**. Nome: `Circo Game`.
3. Em **URIs de redirecionamento autorizados**, clique em **Adicionar URI** e cole o endereço que aparece em **Configurações** no app, no campo "URI de redirecionamento autorizado". Use o botão **Copiar**. Ele tem este formato:
   `https://SEU-DOMINIO/api/admin/youtube/callback`
4. Clique em **Criar**. O Google mostra o **ID do cliente** e a **Chave secreta do cliente**.

## 5. Colocar no app e conectar o canal

1. No app, entre em **Admin → Configurações**. No celular, o caminho é **Conta → Administração → Configurações**.
2. Em **Vídeos no YouTube**, cole o **ID do cliente** e o **Segredo do cliente** e clique em **Salvar**.
3. Clique em **Conectar canal** e entre com a **conta Google dona do canal do Circo**.
   - Se o canal for uma "conta de marca", escolha o canal na lista.
4. O Google vai avisar que o app **não foi verificado**. Isso é esperado, porque o app é do próprio Circo. Clique em **Avançado** → **Acessar Circo Game (não seguro)** → **Continuar**.
5. Você volta para o app com a mensagem **"Canal do YouTube conectado!"**, e o nome do canal aparece na tela.

Pronto: no feed, o botão **🎬 Vídeo** passa a mostrar **Escolher vídeo do aparelho**.

## 6. Pedir a auditoria do YouTube (necessária para os vídeos tocarem)

O YouTube deixa como **privados** os vídeos enviados por apps que ainda não passaram pela auditoria dele. Vídeo privado não toca no app. Para liberar:

1. Preencha o formulário **YouTube API Services – Audit and Quota Extension**: https://support.google.com/youtube/contact/yt_api_form
2. Diga que é um app interno da escola de circo, que envia vídeos dos alunos como "Não listado" para o canal da própria escola, e que o volume é pequeno, poucos vídeos por dia.
3. A resposta costuma levar de alguns dias a algumas semanas.

Enquanto a auditoria não sai, a turma pode **colar o link** de um vídeo do YouTube no post. Isso funciona desde já e não depende de nada disso.

## Problemas comuns

- **"redirect_uri_mismatch" no Google:** o endereço cadastrado no passo 4.3 não é idêntico ao da tela de Configurações. Confira `https`, o domínio e a barra final. A variável `NEXTAUTH_URL` do deploy precisa ser o endereço público do app.
- **A conexão cai depois de alguns dias:** o app ficou "Em teste" no passo 3.6. Publique o app e conecte o canal de novo.
- **"Essa conta Google não tem um canal do YouTube":** entre no YouTube com essa conta, crie o canal e conecte de novo.
- **O vídeo enviado aparece como privado no YouTube:** falta a auditoria do passo 6.
- **Troquei o `NEXTAUTH_SECRET` do deploy:** os segredos salvos na tela de Configurações ficam ilegíveis e precisam ser salvos de novo.
