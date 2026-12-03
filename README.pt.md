# ⚡ Thunder Lightning

[English](README.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Italiano](README.it.md) · **Português** · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Русский](README.ru.md) · [日本語](README.ja.md) · [简体中文](README.zh.md)

**Os recursos dos principais clientes de e-mail de hoje (Superhuman, Spark, HEY, Gmail, Outlook, Apple Mail…), no Thunderbird.** Você pode ativar ou desativar cada recurso e configurá-lo em detalhes nas opções do complemento.

O Thunder Lightning é uma MailExtension do Thunderbird (Thunderbird 128 ou posterior, Manifest V3).

A interface está disponível em **11 idiomas**: inglês, espanhol, francês, alemão, italiano, português, holandês, polonês, russo, japonês e chinês simplificado. Por padrão, ela segue o idioma do Thunderbird, e você pode alterá-lo em *Opções › Geral › Idioma da interface*. Na primeira instalação, os nomes de pastas e etiquetas e os snippets de exemplo também são criados nesse idioma.

Site: <https://lcajigasm.github.io/thunder-lightning/pt/>

<p align="center">
  <img src="docs/screenshots/pt/command-palette.png" alt="Paleta de comandos filtrando ações de soneca" width="420">
  <img src="docs/screenshots/pt/message-ai-summary.png" alt="Painel da mensagem com um resumo de IA, soneca, cancelamento de inscrição e relatório de rastreadores" width="420">
</p>
<p align="center">
  <img src="docs/screenshots/pt/options.png" alt="Página de opções: todos os recursos podem ser desativados e configurados" width="860">
</p>

<p align="center">
  <img src="docs/screenshots/pt/packs.png" alt="Pacotes: faça o Thunderbird funcionar como Gmail, Outlook, Apple Mail, HEY, Spark e outros" width="860">
</p>

<p align="center">
  <img src="docs/screenshots/pt/insights.png" alt="Insights: volume de e-mails, horários mais movimentados, categorias, principais remetentes e tempos de resposta" width="860">
</p>

<p align="center">
  <img src="docs/screenshots/pt/ai-labels.png" alt="Etiquetas de IA: Para responder, Informativo, Reunião, Marketing e Prospecção fria, cada uma com o que significa e o que faz" width="860">
</p>

Há mais capturas de tela em [docs/screenshots](docs/screenshots), com cada interface traduzida em sua própria pasta (por exemplo, [docs/screenshots/es](docs/screenshots/es) ou [docs/screenshots/de](docs/screenshots/de)).

## Recursos

| Módulo | O que faz |
|---|---|
| **Paleta de comandos** (`Ctrl+Shift+L`) | Busca aproximada em todas as ações, além de ir para uma pasta, filtrar por categoria e ver ações recentes. |
| **Soneca** | Oculta mensagens até um horário escolhido. Você pode escolher uma predefinição, digitar uma data em linguagem natural ("amanhã 9:30", "sexta", "em 3 dias") ou selecionar uma no calendário. As mensagens voltam antes se alguém responder e podem ser movidas para uma pasta ou apenas marcadas com uma etiqueta. |
| **Enviar mais tarde** | Agenda uma mensagem a partir da janela de redação. Os envios perdidos enquanto o Thunderbird estava fechado podem ser enviados, confirmados com você ou ignorados. |
| **Desfazer envio** | Uma janela de contagem regressiva configurável para cancelar um envio, com exclusões por destinatário. |
| **Verificações de envio** | Examina cada mensagem antes de ela sair, como as MailTips do Outlook: um anexo mencionado mas ausente (em 11 idiomas), assunto ou corpo vazio, destinatários fora da sua organização, destinatários demais (com a sugestão de usar Cco), palavras sobre as quais você quer ser avisado e marcadores de posição esquecidos, como `[NOME]` ou `TODO`. Você escolhe entre *Voltar e editar* ou *Enviar mesmo assim*. |
| **Lembretes de acompanhamento** | Se ninguém responder em N dias (opcionalmente dias úteis), avisa você, marca a mensagem com uma etiqueta ou uma estrela, ou prepara um rascunho de lembrete (opcionalmente escrito pela IA). |
| **Passos rápidos** | Macros no estilo Outlook: um clique ou uma entrada da paleta executa várias ações nas mensagens selecionadas (marcar como lida, estrela, etiqueta, categoria, mover, copiar, arquivar, lixeira, soneca, silenciar, responder com um snippet, encaminhar, aprovar ou bloquear o remetente). Quatro já vêm incluídos e você pode adicionar os seus. |
| **Silenciar conversa** | No estilo Gmail: as novas respostas em uma conversa silenciada são marcadas como lidas e arquivadas (ou enviadas para a lixeira) para nunca chegarem à caixa de entrada. Opcionalmente, reativa quando uma mensagem é endereçada somente a você. |
| **Enviar e arquivar** | Arquiva a mensagem original quando você responde a ela, como o *Enviar e arquivar* do Gmail ou o *Marcar como concluído* do Superhuman. Desativado por padrão. |
| **Limpar remetente** | Arquiva, marca como lido ou envia para a lixeira tudo do remetente selecionado de uma só vez, mantendo as mensagens com estrela. |
| **Limpeza automática** | Regras que organizam a caixa de entrada sozinhas, como o Sweep do Outlook: por exemplo, arquivar newsletters após 14 dias ou notificações lidas após 7. As regras consideram categoria, remetente, assunto, idade e estado de leitura, e você pode visualizá-las antes de executar. |
| **Caixa de entrada dividida** | Separa o e-mail em Importantes, Newsletters, Notificações, Recibos, Calendário e suas próprias categorias. As categorias personalizadas usam regras sobre remetente, destinatário, assunto, cabeçalhos ou regex. |
| **Filtro de remetentes** | Remetentes de primeira viagem aguardam a sua aprovação. Permita ou bloqueie e alimente a lista de permitidos a partir da pasta Enviados. |
| **Cancelamento de inscrição** | Cancelamento de inscrição com um clique (RFC 8058), por mailto ou abrindo a página web, com um painel de assinaturas e ações a executar depois. |
| **Detecção de rastreadores** | Sinaliza pixels de rastreamento e links rastreados nas mensagens que você abre. |
| **Snippets** | Modelos com variáveis (`{{to.firstName}}`, `{{date+2d}}`, `{{ask:Horário\|10:00}}`…) e atalhos. |
| **Insights** | Estatísticas locais: e-mails recebidos e enviados por dia, horários e dias da semana mais movimentados, e-mails por categoria, principais remetentes, destinatários e domínios, e o seu tempo mediano de resposta. |
| **Notificações inteligentes** | Alertas de novos e-mails com a foto ou as iniciais do remetente, o tipo de e-mail (🔴 precisa de atenção, 👤 pessoal, 📅 convite, 🛡 novo remetente, 🧾 recibo, 🔔 aviso automático, 📰 newsletter, ⚠️ spam, com o motivo: faz uma pergunta, pede algo, VIP…) e um trecho ou um resumo de IA. Escolha quais tipos alertam você, agrupe rajadas em uma só notificação e clique para abrir a mensagem. O **horário silencioso** retém alertas durante um intervalo de tempo (e nos fins de semana), deixa passar VIPs ou e-mails urgentes e mostra um resumo quando termina. Eles substituem o alerta do próprio Thunderbird enquanto estiverem ativados. |
| **Pacotes** | Configurações prontas que fazem o Thunderbird funcionar como outro cliente com um clique: *Velocidade e teclado* (Superhuman), *Gmail*, *Outlook*, *Apple Mail*, *HEY*, *Spark*, *Privacidade em primeiro lugar* (Proton Mail, Tuta) e *Foco tranquilo*. Cada pacote altera as configurações do próprio Thunderbird e do Thunder Lightning; você pode visualizar cada alteração antes e desfazer o último pacote. |
| **Configurações do Thunderbird** | Cerca de 60 opções do próprio Thunderbird (layout, estilo da lista, densidade, conversas, marcar como lida, posição da resposta, formato de envio, alertas de novos e-mails, conteúdo remoto, confirmações de leitura, spam, arquivo…) reunidas em uma página das opções do complemento. |
| **Assistente de IA** | Resume mensagens e conversas, sugere respostas rápidas, escreve respostas e melhora, revisa, encurta, muda o tom ou traduz o seu texto. Também pode extrair tarefas. Todos os prompts podem ser editados. |
| **Etiquetas com IA** | A IA lê cada novo e-mail e o marca com uma das suas etiquetas: *Para responder*, *Informativo*, *Reunião*, *Marketing* e *Prospecção fria* já vêm incluídas. Escreva suas próprias etiquetas com uma descrição de quando usar cada uma e escolha se uma etiqueta também marca o e-mail como lido ou o arquiva. Desativado por padrão. Os novos e-mails só são etiquetados pelo Apple Intelligence no dispositivo ou pelo Ollama, a menos que você permita um provedor na nuvem. Você também pode etiquetar as mensagens selecionadas, ou a caixa de entrada desta semana, pelo menu de contexto ou pela paleta de comandos. |

Há também um **painel** com abas de mensagens em soneca, agendadas, de acompanhamento, assinaturas, filtro de remetentes, silenciadas, limpeza e insights, um **editor de atalhos de teclado** e **importação/exportação** de configurações. Cada recurso tem o seu próprio interruptor, e cerca de 300 configurações (incluindo as do próprio Thunderbird) estão na página de opções.

### Desempenho

Vários recursos examinam a mesma nova mensagem em questão de milissegundos. Cabeçalhos, corpos de mensagens e os seus próprios endereços ficam em pequenos caches de curta duração, de modo que cada nova mensagem é lida uma vez, e não uma vez por recurso, e somente o dicionário do idioma em uso é carregado.

## Instalação

- **Pelo GitHub, com atualizações automáticas pelo GitHub:** baixe `thunder-lightning-<version>.xpi` da [última release](../../releases/latest). No Thunderbird, abra *Complementos e temas* → ⚙️ → *Instalar complemento a partir de arquivo…*

  > **A versão que você baixa do GitHub se atualiza sozinha pelo GitHub.** O Thunderbird verifica a última versão do GitHub cerca de uma vez por dia e instala as novas versões por conta própria. Para verificar na hora, abra *Complementos e temas* → ⚙️ → *Verificar atualizações*.

  Cópias que não se atualizam sozinhas: um `-atn.xpi` tirado de uma release até a 1.5.0 (essa build é só para o addons.thunderbird.net) e as versões até a 1.3.1. Se você tem uma delas, instale manualmente, uma única vez, o `.xpi` do GitHub; a partir daí ele se mantém atualizado sozinho.
- **Pelo addons.thunderbird.net** (quando estiver listado): procure por "Thunder Lightning". Essa cópia recebe as atualizações do addons.thunderbird.net.

### Provedores de IA (opcional; a IA vem desativada por padrão)

- **Claude (API da Anthropic):** cole a sua chave de API nas opções. O modelo padrão é `claude-opus-5-5`, e você pode alterá-lo.
- **Ollama:** defina o URL do servidor (padrão `http://localhost:11434`) e depois conceda a permissão do host nas opções.
- **Apple Intelligence (macOS 26+, Apple silicon):** funciona no dispositivo com o FoundationModels por meio de um pequeno auxiliar nativo:

  ```bash
  sh native/apple-intelligence/install.sh
  ```

  Para removê-lo, execute `sh native/apple-intelligence/uninstall.sh`. A Apple só permite o Private Cloud Compute para aplicativos assinados com um entitlement da Apple, então o auxiliar usa o modelo no dispositivo.

### Pacotes e configurações do Thunderbird

As WebExtensions não podem alterar as preferências do próprio Thunderbird, então o Thunder Lightning inclui uma pequena **API experimental** (`extension/experiments/tlPrefs/`) que lê e grava uma lista fixa de preferências permitidas, e nada mais. Essa lista corresponde ao catálogo em `extension/modules/tbprefs-catalog.js` (um teste verifica isso). Como o complemento contém um experimento, o Thunderbird pede acesso total ao instalá-lo.

Ao aplicar um pacote, é guardado um instantâneo de cada valor que ele altera; *Opções › Pacotes › Desfazer* os restaura. *Opções › Configurações do Thunderbird › Restaurar os padrões do Thunderbird* redefine todas as preferências do catálogo. As preferências bloqueadas por um administrador nunca são alteradas. Algumas alterações (por exemplo, as conversas em novas pastas) só se aplicam a pastas abertas depois ou após reiniciar.

## Desenvolvimento

```bash
npm ci
npm test             # unit + integration tests (mocked Thunderbird APIs)
npm run lint         # web-ext lint (on a copy without experiment_apis) + experiment checks
npm run build        # rebuilds vendor/anthropic.mjs, runs the tests and creates dist/*.xpi and dist/updates.json
```

- CI: [.github/workflows/ci.yml](.github/workflows/ci.yml) executa o lint, os testes (Node 24 e 26), a verificação de reprodutibilidade do SDK incluído e o empacotamento em cada pull request e em cada push para `main`.
- `extension/`: o complemento (MV3). Todas as configurações e a página de opções são geradas a partir de um único esquema, `extension/modules/settings-schema.js`.
- `extension/modules/packs.js`: os pacotes. `extension/modules/tbprefs-catalog.js`: as preferências do Thunderbird exibidas nas opções, que devem corresponder à lista `ALLOWED` em `extension/experiments/tlPrefs/implementation.js`.
- `extension/vendor/anthropic.mjs`: o `@anthropic-ai/sdk` oficial, empacotado com esbuild e sem minificação (veja [docs/ATN.md](docs/ATN.md)).
- `tests/preview/`: visualiza todas as páginas da interface em um navegador comum, com um Thunderbird simulado. Execute `python3 -m http.server 8765` e abra `/tests/preview/`.
- `extension/modules/i18n.js` + `extension/modules/i18n/<lang>.js`: textos de origem em inglês com um dicionário por idioma (es, fr, de, it, pt, nl, pl, ru, ja, zh), carregados sob demanda. `<lang>-defaults.js` contém os nomes localizados de pastas e etiquetas e os snippets de exemplo. O `tests/i18n-coverage.test.js` falha se algum texto não tiver tradução em algum idioma ou se uma tradução perder um `{placeholder}`.
- `scripts/screenshots.mjs`: gera de novo o `docs/screenshots/` a partir da visualização com o Chrome headless (`node scripts/screenshots.mjs`, ou `--lang=de` para `docs/screenshots/de/`).
- `docs/`: o site (GitHub Pages), com uma página por idioma (`docs/index.html`, `docs/<lang>/index.html`).
- `docs/RESEARCH.md`: a pesquisa inicial e a definição de cada módulo.

### Publicação de versões

1. Aumente a versão em `extension/manifest.json`, `package.json` e `package-lock.json` e faça o merge em `main`.
2. Publique uma release do GitHub cuja tag seja essa versão (`v1.3.0` ou `1.3.0`).
3. O [workflow de Release](.github/workflows/release.yml) verifica se a tag corresponde à versão, executa o lint e os testes, gera os arquivos abaixo e os anexa à release:
   - `thunder-lightning-<version>.xpi`: a build do GitHub, o único `.xpi` da release. O manifesto dela recebe um `update_url` que aponta para `releases/latest/download/updates.json`, para que as instalações se atualizem sozinhas pelo GitHub.
   - `updates.json`: o manifesto de atualização que essas instalações leem (versão, link de download e hash SHA-256 do `.xpi`). Como é lido da *última* release, não marque uma release como pré-lançamento nem como rascunho se ela deve chegar a elas.
   - `thunder-lightning-<version>-atn-submission.zip`: o que deve ser enviado ao addons.thunderbird.net, ou seja, o `-atn.xpi` (o mesmo complemento sem `update_url`) e o arquivo de código-fonte para os revisores. Eles vão compactados em um zip para que ninguém instale o `-atn.xpi` por engano, porque essa build nunca se atualiza sozinha.

   Para gerar de novo os arquivos de uma release existente, execute o workflow manualmente na aba *Actions* com a tag dela.

## Privacidade

Tudo é executado localmente. O conteúdo dos e-mails só é enviado a um serviço externo se **você** ativar o assistente de IA com um provedor na nuvem. Por padrão, o complemento pede confirmação antes de fazer isso. Veja [PRIVACY.md](PRIVACY.md).

## Licença

[MPL-2.0](LICENSE)
