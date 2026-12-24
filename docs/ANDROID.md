# Corrida Maluca no Android Studio

Esta é a **primeira etapa de adaptação**, não um aplicativo já publicado.
O jogo web roda offline, sem contas, anúncios ou acesso à internet.
O Capacitor usa o jogo existente (HTML, CSS e JavaScript) em uma WebView Android.

## Requisitos

- Node.js 22 ou superior (Capacitor 8).
- Android Studio compatível com Capacitor 8 (2025.2.1 ou posterior).
- Android SDK configurado pelo Android Studio.

## Primeira execução

Na pasta do repositório, execute:

```bash
npm install
npm run check
npm run build:web
npm run android:add
npm run android:open
```

O comando `android:add` deve ser executado **uma vez**: ele gera a pasta
`android/`, que será aberta no Android Studio. Se a pasta já existir, **não**
rode `android:add` novamente.

No Android Studio, aguarde a sincronização do Gradle, selecione um emulador
Android configurado e clique em **Run** para instalar e testar o jogo.

## APK de teste no GitHub

O workflow **Corrida Maluca CI** gera um APK de depuração. No GitHub, abra
**Actions**, selecione uma execução concluída com sucesso e baixe o artefato
`corrida-maluca-debug`. Extraia o arquivo ZIP para obter o APK. O artefato
fica disponível por sete dias. Este APK serve para testes e não é uma versão
de lançamento para a Play Store.

## Após alterar HTML, CSS ou JavaScript

```bash
npm run android:sync
npm run android:open
```

O comando de sincronização gera novamente `www/` e atualiza os recursos
do projeto Android. Execute Run novamente no Android Studio.

## Como o jogo funciona

- Controles por toque: botões esquerda/direita e gesto lateral.
- Obstáculos: carros, cones, barreiras e buracos.
- Estrelas concedem pontos; o recorde é mantido no armazenamento local.
- Escolha entre os modos Tranquilo, Normal e Desafio antes de iniciar.
  Cada modo tem seu próprio recorde; o recorde anterior continua no Normal.
- Pausa e reinício continuam funcionando.
- Ao trocar de aplicativo ou ocultar a página, a corrida pausa automaticamente;
  toque em **Continuar** para retomá-la.

## Preparação para Play Store

Antes de publicar: testar em celulares de vários tamanhos, gerar ícone e
splash screen próprios, revisar acessibilidade e política de privacidade,
validar compatibilidade de SDK, configurar assinatura segura e produzir
o AAB de lançamento no Android Studio. A publicação exige uma conta
Play Console e análise do Google, sem garantia de aprovação.

**Não publique chaves de assinatura, senhas ou arquivos .jks/.keystore.**

### Proteção do pacote web existente

O comando `npm run build:web` lê os três arquivos de origem antes de substituir `www/`. Se uma origem estiver ausente ou ilegível, a compilação falha sem apagar o pacote anterior. Uma compilação bem-sucedida remove arquivos obsoletos. Esta verificação não garante recuperação de falhas de disco durante a gravação. O diretório `www/` continua sendo um artefato gerado.
