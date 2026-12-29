

<div align="center">

![Skyline](docs/banner-pt.png)

**Linha do horizonte:** extensão gratuita e de código aberto que bloqueia sites adultos no Chrome.

**[⬇️ Baixar](https://github.com/Recalltheangels/skyline/releases/latest)** · **[🌐 Site](https://recalltheangels.github.io/skyline/)** · **[📜 Logs](https://recalltheangels.github.io/skyline/logs.html?l=pt)** · **[English](README.en.md)**

</div>


https://github.com/user-attachments/assets/3dbcf4d6-02de-4603-913b-2357a5082f53





## ✨ O que ela faz

| | |
|---|---|
| 🚫 **Bloqueio** | Dezenas de milhares de sites adultos, mais a sua lista pessoal |
| 🔎 **Buscas limpas** | Busca segura e resultados adultos escondidos no Google, Bing e DuckDuckGo |
| 🌱 **Modo lite** | Opção sem bloqueio: recados de apoio conforme o tempo, jogos (cobrinha e memória). Pede confirmação, marca o calendário e zera a contagem, que fica parada no lite. As frases ficam em [`docs/mensagens.json`](docs/mensagens.json) |
| 🔥 **Dias limpos** | Contagem de dias seguidos, com recorde. Só contam no modo bloqueio |
| ⏳ **Tempo para pensar** | 1 hora de espera para desligar |
| 🙋 **Bloqueio por engano** | Sites fora da lista adulta saem na hora nos primeiros 10 minutos; os demais esperam 1 hora. Se quiser, um aviso nas Issues do GitHub |
| 🤝 **Protetor** | Alguém de confiança recebe avisos no celular (tentativas, pedidos para desligar e sumiço da extensão), com senha opcional |
| 🔄 **Atualizações** | Aviso de versão nova e [página de Logs](https://recalltheangels.github.io/skyline/logs.html?l=pt) |
| 🏦 **Páginas sensíveis** | Nada é carregado dentro de bancos e páginas de login |
| 📅 **Motivação** | Calendário de tentativas e post-its |
| 👻 **Modo fantasma** | As telas viram um bloqueador de anúncios falso |
| 💾 **Backup** | Arquivo criptografado, com código de 12 números |
| 🌍 **Idioma** | Português ou inglês, automático |

## 📦 Como instalar

1. Baixe o `skyline.zip` em **[Releases](https://github.com/Recalltheangels/skyline/releases/latest)** e extraia em uma pasta que você não vá apagar.
2. No Chrome, abra `chrome://extensions` e ligue o **Modo do desenvolvedor**.
3. Clique em **Carregar sem compactação** e escolha a pasta `skyline`.
4. Em **Detalhes**, ative **Permitir no modo anônimo**.

## 🔄 Como atualizar

1. Baixe o `skyline.zip` novo em [Releases](https://github.com/Recalltheangels/skyline/releases/latest).
2. Extraia **por cima** da mesma pasta de antes.
3. Em `chrome://extensions`, clique em **recarregar** ↻ na Skyline. **Não clique em Remover**: isso apaga seus dados.

## 🤝 Como ligar o protetor

1. O protetor instala o aplicativo gratuito **ntfy** no celular.
2. Na Skyline, abra **Protetor > Ligar avisos**; ele adiciona no ntfy o nome que aparecer.
3. Envie o teste e digite o código que ele receber.

O aviso de "sem sinal" chega depois de 3 dias, também se o computador ficar desligado. O serviço gratuito ntfy não garante a entrega.

## ⚠️ Limites

- Nenhum bloqueador pega 100% dos sites. Proxies e VPNs podem contornar.
- A extensão pode ser removida pelo Chrome, e quem domina as ferramentas de desenvolvedor consegue burlar.
- Não funciona no Chrome de celular.

## 🔒 Privacidade

A Skyline não tem servidores próprios e não coleta dados. Eles ficam no seu navegador, cifrados com AES-256-GCM. A chave fica no próprio computador, então isso dificulta a leitura, mas não impede alguém com conhecimento técnico.

Ela se conecta a três serviços: o **GitHub**, para ver se há versão nova (dá para desligar); o **[ntfy](https://ntfy.sh)**, só se você ligar o protetor; e o **site do projeto**, para baixar frases novas quando o modo lite está em uso (no máximo uma vez por dia). Nenhum endereço visitado é enviado.

Em bancos e páginas de login reconhecidas, nenhum código da Skyline é carregado dentro da página. A permissão que o Chrome mostra continua ampla, porque é necessária para bloquear sites.

## 🤖 Transparência

A Skyline foi programada com inteligência artificial e ideias humanas.

## 🙏 Créditos

Criada por [Recalltheangels](https://github.com/Recalltheangels). Lista de domínios: [StevenBlack/hosts](https://github.com/StevenBlack/hosts) (MIT, veja `skyline/LICENCA-LISTA.txt`). Sugestões e problemas: abra uma *issue*.
