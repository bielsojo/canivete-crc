---
name: LOWCOST · Canivete CRC
description: Linguagem "Etiqueta de patrimônio" — chão de alumínio ou grafite, plaquetas pretas gravadas, laranja de sinalização só para ação.
colors:
  aluminio-chao: "#dde0e3"
  aluminio-trilho: "#d3d7db"
  etiqueta-branca: "#f6f7f8"
  aluminio-claro: "#eceef0"
  linha: "#cdd1d5"
  linha-forte: "#b4bac0"
  tinta: "#101113"
  tinta-2: "#2f3439"
  grafite-suave: "#5d646b"
  plaqueta: "#101113"
  plaqueta-2: "#1b1d20"
  plaqueta-linha: "#34383d"
  plaqueta-texto: "#f4f5f6"
  plaqueta-suave: "#a0a7ad"
  laranja-sinal: "#ff5a1f"
  laranja-texto: "#b93d0b"
  ok: "#17744d"
  atencao: "#9a5b00"
  critico: "#b4232c"
  reservado: "#5a4bb0"
  info: "#1f5fae"
  grafite-chao: "#0f1012"
  grafite-superficie: "#17191b"
typography:
  display:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "26px"
    fontWeight: 700
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "22px"
    fontWeight: 700
    letterSpacing: "-0.015em"
  title:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "18px"
    fontWeight: 700
  body:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: "1.5"
    fontFeature: "tnum"
  label:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "11.5px"
    fontWeight: 600
    letterSpacing: "0.08em"
  code:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "11.5px"
    fontWeight: 500
    letterSpacing: "0.04em"
rounded:
  sm: "2px"
  md: "3px"
spacing:
  xs: "6px"
  sm: "10px"
  md: "14px"
  lg: "24px"
components:
  button-primary:
    backgroundColor: "{colors.laranja-sinal}"
    textColor: "{colors.tinta}"
    rounded: "{rounded.md}"
    height: "34px"
    padding: "0 13px"
  button-default:
    backgroundColor: "{colors.etiqueta-branca}"
    textColor: "{colors.tinta}"
    rounded: "{rounded.md}"
    height: "34px"
  plate-header:
    backgroundColor: "{colors.plaqueta}"
    textColor: "{colors.plaqueta-texto}"
    height: "64px"
    padding: "10px 24px"
  screen-code:
    textColor: "{colors.plaqueta-texto}"
    typography: "{typography.code}"
    rounded: "{rounded.sm}"
  nav-item-active:
    backgroundColor: "{colors.etiqueta-branca}"
    textColor: "{colors.tinta}"
    rounded: "{rounded.md}"
    height: "33px"
  input:
    backgroundColor: "{colors.etiqueta-branca}"
    textColor: "{colors.tinta}"
    rounded: "{rounded.md}"
    height: "36px"
---

# Design System: LOWCOST · Canivete CRC

## Overview
**Creative North Star: "A Plaqueta de Patrimônio"**

O LOWCOST é identificado como o equipamento que ele controla: cada tela tem uma plaqueta preta gravada com o código da tela (CRC-00, LIC-02, OPR-01…), e cada número vem com sua unidade. O chão é alumínio frio no tema claro e grafite anodizado no escuro; as superfícies de trabalho são etiquetas claras retas, separadas por linhas finas, sem sombra.

O laranja de sinalização é raro: aparece no botão principal, na etiqueta do item ativo do menu e no que precisa de ação. Todo o resto é tinta preta, cinzas frios e as cores de estado.

Rejeitado de propósito: grade de cartões com ícone colorido em quadrado, gradientes, vidro, sombras decorativas, cantos arredondados grandes.

**Key Characteristics:**
- Plaqueta preta como cabeçalho de toda tela, com código em mono.
- Cantos retos (2–3px), linhas de 1px, nenhuma sombra fora de camadas sobrepostas.
- Rótulos em versalete pequeno; números tabulares em toda parte.
- Densidade de ferramenta: linhas de 9–13px de respiro, tabelas cheias.

## Colors
Neutros frios de alumínio com um único laranja de sinalização e estados semânticos.

### Primary
- **Laranja sinal** (#ff5a1f; escuro #ff6a2f): preenchimento do botão principal, etiqueta de código do item ativo, seleção de texto, foco. Texto sobre ele é tinta (#101113).
- **Laranja texto** (#b93d0b; escuro #ff8a57): links e números que pedem ação, onde o laranja precisa ser lido como texto.

### Neutral
- **Plaqueta** (#101113; escuro #000000): cabeçalho das telas, topo do menu, toasts, filtros ativos, chips e KPIs selecionados.
- **Alumínio chão** (#dde0e3) e **trilho** (#d3d7db): fundo da página e do menu.
- **Etiqueta branca** (#f6f7f8): superfícies de trabalho (tabelas, cartões, campos).
- **Tinta** (#101113), **tinta 2** (#2f3439), **grafite suave** (#5d646b): texto principal, secundário e de apoio.
- Estados: ok #17744d, atenção #9a5b00, crítico #b4232c, reservado #5a4bb0, info #1f5fae, com fundos suaves correspondentes.

### Named Rules
**The Sinal Raro Rule.** O laranja só marca onde você está e o que exige ação; nunca é decoração, borda de cartão ou ícone.

## Typography
**Body / Display:** Archivo (system-ui como reserva), uma família só para toda a interface.
**Label-Mono:** JetBrains Mono, apenas para códigos de tela, seriais, e-mails de conta, contagens de chips e paginação.

### Hierarchy
- **Display** (700, 26px, -0.02em): saudação do Início.
- **Headline** (700, 22px): título de página (`.page-head h2`).
- **Title** (700, 18px): título na plaqueta.
- **Body** (400, 14px, 1.5, algarismos tabulares): texto e tabelas.
- **Label** (600, 10.5–11.5px, 0.08–0.12em, maiúsculas): cabeçalhos de seção, de tabela, de campo e grupos do menu.
- **Code** (JetBrains Mono 500, 10.5–11.5px): códigos de tela e etiquetas de módulo.

## Layout
Menu fixo de 268px (68px recolhido) e área de trabalho fluida com 24px de margem (14px no celular). Início em duas colunas (1.55fr / 1fr), uma coluna abaixo de 1100px. Menu vira gaveta abaixo de 960px. Respiro de seção 18–24px; linhas de lista 9–13px.

## Elevation & Depth
Plano, com camadas por tom: chão, trilho, etiqueta. Sombra só em camadas que flutuam (modal, paleta, gaveta, toast, menu suspenso):

**Shadow Vocabulary**
- `0 18px 40px -16px rgba(16,17,19,.35), 0 2px 6px rgba(16,17,19,.08)`: camadas sobrepostas (tema claro).

## Shapes
Cantos de 3px em superfícies e controles, 2px em badges, códigos e células de vaga. Bordas de 1px; a tracejada só para vaga livre e área de upload.

## Components
- **Plaqueta (cabeçalho):** faixa preta de 64px, código da tela em caixa com borda, grupo em versalete e título; busca e ações em controles escuros.
- **Botões:** 34px, 3px de canto; principal laranja com tinta; padrão etiqueta com borda; perigo vermelho; fantasma sem borda. Foco: contorno laranja de 2px.
- **Menu:** grupos em versalete, item com ícone de traço, nome e código mono à direita; ativo em etiqueta branca com borda e código em laranja.
- **Chips e filtros:** trilho cinza; selecionado vira plaqueta preta.
- **Tabelas:** cabeçalho em versalete sobre alumínio claro, linhas de 1px, hover em alumínio.
- **Lista de ação (Início):** linha com etiqueta de código, título, explicação, quantidade grande com unidade mono; itens urgentes com etiqueta laranja.
- **Modais:** cabeçalho com ícone de traço na cor do tom (sem quadrado), rodapé em alumínio claro.

## Do's and Don'ts
### Do:
- **Do** abrir toda tela com a plaqueta e o código da tela (registry `code`).
- **Do** mostrar quantidades com algarismos tabulares e unidade pequena ao lado.
- **Do** usar mono só para códigos, seriais e dados medidos.
### Don't:
- **Don't** colocar ícone colorido dentro de quadrado acima de títulos ou indicadores.
- **Don't** usar o laranja como decoração, borda lateral ou fundo de seção.
- **Don't** arredondar além de 3px nem usar sombra em superfícies que não flutuam.
