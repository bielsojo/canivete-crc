---
version: 1
slug: "src-core-shell-js"
primary_target: "src/core/shell.js"
related_targets: ["src/modules/inicio/index.js"]
---

## Scope
Redesign completo do shell (menu, cabeçalho, busca, rodapé do usuário), da tela Início e da linguagem visual compartilhada (tokens, botões, campos, tabelas, filtros, badges, alertas, modais, toasts, estados vazios e de carregamento) que todos os módulos usam. Mode: operate.

## Audience and job
Técnicos na bancada, analistas no escritório, gestores e logística do CRC. Início mostra primeiro o que precisa de ação.

## Constraints
Sem mudar regras de negócio, banco, APIs, autenticação, rotas. Dados reais. Logos atuais mantidos. Temas claro e escuro com seletor. Não pode ficar lento nem pesado: sem animações longas, sem efeitos caros.

## Direction contract
- **THESIS:** O LOWCOST é etiquetado como o equipamento que ele controla: cada tela é identificada por uma plaqueta de patrimônio e cada número tem código e unidade. Recusa o painel de cartões com ícone colorido em quadrado.
- **OWN-WORLD:** Alumínio escovado frio (claro) ou grafite anodizado (escuro) como chão; plaquetas pretas gravadas com texto claro; laranja de sinalização só para ação e atenção; Archivo para tudo, JetBrains Mono só para seriais, códigos e quantidades medidas. Cantos retos, linhas finas, sem sombras decorativas.
- **STORY:** A pessoa abre, vê na plaqueta quem é e quantos itens pedem ação, resolve pela lista de ação e pula para qualquer módulo pelo menu ou Ctrl K.
- **FIRST VIEWPORT:** Menu fixo à esquerda (marca em plaqueta preta, grupos em versalete, item ativo em superfície clara com etiqueta laranja de código). À direita, plaqueta preta de cabeçalho com código da tela, título, contexto e busca. Abaixo, duas colunas: "Precisa de ação" (linhas com código do módulo, descrição, quantidade grande e botão) e "Situação" (tabela de números por módulo). Ação principal: Nova ativação de Office, botão laranja sob a lista.
- **FORM:** Etiqueta de patrimônio, posição 1 da lista própria (IMPECCABLE'S PICK escolhido pelo usuário), seed:bd5c941689644bc3.
- **FINISH:** "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"

## Signature move
A plaqueta de patrimônio: cabeçalho de cada tela é uma faixa preta gravada com código da tela (ex.: LIC-02) em mono, título e contexto; o mesmo código aparece no item do menu.
