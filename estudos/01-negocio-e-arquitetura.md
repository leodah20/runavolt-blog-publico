# 1. Negócio e arquitetura

[Índice](README.md) · [Próximo: linguagens](02-linguagens-e-principios.md)

## Como ler esta versão

Os capítulos estudam uma instalação de referência, não um pacote fixo de produto. A demonstração pública é estática e usa exemplos fictícios. Na referência, a Central continua no computador, com acesso HTTPS pelo navegador ou pelo APK; Operações fica fora desse caminho. Para seguir o percurso de rede, leia [Acesso remoto e Android](09-acesso-remoto-e-android.md).

## 1.1 Qual problema estamos resolvendo?

O registro começa no canal que a equipe já usa. Num grupo autorizado, por exemplo, a pessoa manda uma foto e uma frase sobre o ocorrido. Ela não precisa parar o trabalho para repetir a legenda ou anexar cada foto num formulário. O assistente preserva as fontes capturadas, extrai contexto, sugere categorias e ajuda a vincular atualizações a um chamado. A equipe confere e complementa quando puder; se o vínculo não estiver claro, o material fica em triagem.

Na referência, um grupo de WhatsApp registra o trabalho de campo. Conversas autorizadas e notificações de tickets chegam por e-mail em paralelo e podem complementar o mesmo chamado. O projeto de cada cliente começa pela rotina da equipe: que canais usar, o que capturar, integrar e monitorar, e como organizar categorias, etapas e permissões. Pode haver um ou mais canais. Um conector para Telegram ou outra plataforma é avaliado conforme o projeto, não presumido pela demonstração.

No fim do mês, a equipe confere os chamados selecionados e exporta um ZIP com contexto, evidências e prompt de redação. A redação pode seguir em um assistente autorizado, inclusive em uma conversa já em andamento, ou por um fluxo local conforme a configuração. A Central não envia informações para outros serviços automaticamente.

### Vocabulário do domínio

| Conceito | Significado | Não confundir com |
| --- | --- | --- |
| Fonte | Registro arquivado que sustenta uma informação | Fato automaticamente aprovado |
| Chamado | Atendimento acompanhado com fontes e atualizações | Uma mensagem isolada |
| Fato extraído | Trecho literal associado a um campo | Diagnóstico comprovado pelo modelo |
| Contexto | Local, equipamento, ocorrência, procedimento e resultado/pendência | Conclusão técnica |
| Etapa | Em andamento, aguardando, remarcado, cancelado, concluído ou não identificada | Completude do contexto |
| Competência | Mês de revisão | Data exata de execução do serviço |
| Minuta | Versão preparada para conferência e impressão | Documento final automaticamente aprovado |

**Exemplo fictício:** “Câmera de bancada sem imagem; aguardando fonte de alimentação”. Existe uma ocorrência e uma dependência. O texto não prova substituição, causa ou normalização. O sistema deve preservar essa distinção até a revisão.

## 1.2 Arquitetura da instalação de referência

```mermaid
flowchart LR
  W[WhatsApp Web] --> C[Chrome controlado por whatsapp-web.js]
  C --> A[Node: app.mjs e filtro do grupo]
  A --> D[(SQLite: fontes e estados)]
  E[E-mail: conversas e tickets autorizados] --> S[Vínculo ao chamado correspondente]
  S --> D
  A --> R[Fila persistente]
  R --> I[Assistente e validação]
  I <--> O[Ollama local]
  I --> D
  B[Navegador do usuário] <--> H[HTTP local: painel e API]
  H <--> D
  H --> M[Revisão mensal / TXT / ZIP / minuta]
  P[Python: MCP de leitura] --> D
```

Leitura textual: Node recebe eventos do WhatsApp, valida o escopo e guarda fontes. O assistente analisa texto via Ollama. Um fluxo separado de e-mail vincula conversas ou tickets autorizados. Ambos aparecem na Central, que o navegador consulta pela API local. A revisão mensal usa os registros persistidos e as decisões da equipe.

Não há um servidor de banco independente: SQLite é uma biblioteca que abre um arquivo local. O navegador do painel e o Chrome automatizado do WhatsApp têm papéis distintos.

## 1.3 Mapa do repositório

| Caminho | Responsabilidade | Comece por |
| --- | --- | --- |
| [src/app.mjs](../src/app.mjs) | Composição dos componentes, captura, vínculo, servidor e envio controlado | `capture`, `connect`, `http.createServer` |
| [src/config.mjs](../src/config.mjs) | Padrões e validação da configuração | `CONFIG` |
| [src/core.mjs](../src/core.mjs) | Criptografia, escopo e normalização de fonte | `seal`, `open`, `inScope`, `recordOf` |
| [src/assistant/](../src/assistant/) | Análise, vínculo de respostas, perguntas e confirmações | `ReportAssistant`, `validateAnalysis` |
| [src/whatsapp/](../src/whatsapp/) | Histórico, mídia, compatibilidade, transporte e recuperação | `RecoveryQueue`, `verifyTransport` |
| [src/cases/board.mjs](../src/cases/board.mjs) | Regras e alterações de chamados | `CaseBoard.summary`, `change` |
| [src/cases/stage.mjs](../src/cases/stage.mjs) | Etapa operacional baseada em evidência e ajuste humano | `classifyStage`, `currentStage` |
| [src/cases/http.mjs](../src/cases/http.mjs) | Rotas da Central e entrega dos arquivos da interface | `createCaseHandler` |
| [src/cases/history.mjs](../src/cases/history.mjs) | Fontes sem chamado e vínculos revisados | `HistoricalCases` |
| [src/cases/history-media.mjs](../src/cases/history-media.mjs) | Resposta HTTP de anexos históricos | `sendHistoryMedia` |
| [src/cases/closing.mjs](../src/cases/closing.mjs) | Revisão de fontes, decisões mensais e liberação de minuta | `MonthlyClosing` |
| [src/cases/report-assist.mjs](../src/cases/report-assist.mjs) | Sugestão textual via Ollama | `suggestNarrative` |
| [src/cases/report-archive.mjs](../src/cases/report-archive.mjs) | Extração textual, fingerprint e pacote ZIP | `extractionText`, `buildReportZip` |
| [web/](../web/) | HTML, CSS e JavaScript executados no navegador | `cases.js`, `closing.js` |
| [integrations/mcp/](../integrations/mcp/) | Protocolo de leitura, configuração Python e cofre | `server.py`, `envconfig.py`, `vault.py` |
| [scripts/](../scripts/) | Diagnóstico, testes de interface e operação Windows | `doctor.mjs`, `windows/start.ps1` |
| [tests/](../tests/) | Comportamentos verificados com exemplos sintéticos | `core.test.mjs`, `cases.test.mjs` |

### Apoios dentro do assistente

- [followup.mjs](../src/assistant/followup.mjs): procura continuidade entre registros e chamados existentes.
- [media-context.mjs](../src/assistant/media-context.mjs): contexto textual próximo de mídia sem legenda; proximidade é sugestão.
- [intake.mjs](../src/assistant/intake.mjs): texto e reconhecimento da confirmação de cadastro.
- [receipts.mjs](../src/assistant/receipts.mjs): diário das confirmações de respostas e estados de entrega.

## 1.4 Três camadas para raciocinar

1. **Apresentação:** tela, formulário e evento de clique em `web/`.
2. **Aplicação e domínio:** roteamento em `http.mjs`, regras em `board.mjs`, `closing.mjs` e assistente.
3. **Infraestrutura:** SQLite, sistema de arquivos, Chrome, HTTP do Ollama e credenciais Windows.

Essa separação é útil para localizar mudanças. Um rótulo de botão está na apresentação; impedir uma data inválida é regra no servidor; recuperar conexão pertence à infraestrutura. A implementação não é uma arquitetura “pura”: algumas classes também acessam o banco diretamente.

## 1.5 O que já existe e o que tem limite

Existe acompanhamento, histórico, revisão mensal, extração TXT/ZIP, sugestão textual local e minuta imprimível sob condições de revisão. A geração completa do relatório final, a interpretação de fotos/áudios e o explorador técnico interativo permanecem fora do implementado, conforme o [estado do projeto](../docs/PROJECT_STATE.md).

**Pergunta de revisão:** a IA extraiu os cinco campos. Podemos marcar o chamado como concluído? **Não:** completude informacional e etapa operacional são dimensões diferentes.
