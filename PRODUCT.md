# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Equipe do CRC da Low Cost, em quatro situações:
- Técnicos na bancada: consultas rápidas entre atendimentos, muitas vezes em notebook ou tela menor (serial, equipamento, senha de conta Office).
- Analistas no escritório: uso contínuo em monitor grande, com tabelas, filtros, exportações e relatórios.
- Gestores e coordenação: acompanham backlog de chamados, alertas e indicadores para decidir prioridades.
- Logística: usa principalmente as licenças Office e as ativações.

## Product Purpose

Canivete CRC (marca LOWCOST): reúne num só site as ferramentas operacionais do CRC. Sucesso é a equipe achar a informação e concluir a tarefa sem planilhas soltas, com rastreio do que foi feito e por quem.

## Positioning

Ferramenta interna feita para o fluxo real do CRC: licenças Office controladas por vaga, máquina e serial, com senhas cifradas, MFA a cada visualização e histórico de cada acesso; inventário e backlog do GLPI lidos dos arquivos da própria equipe; laudos e formulários no formato que o CRC entrega.

## Operating Context

- Navegador desktop no escritório e notebooks na bancada; telas pequenas também precisam funcionar.
- Dados de fontes da equipe: CSV do GLPI (backlog), planilha de inventário (equipamentos), banco Supabase (licenças, usuários, histórico).
- Login com e-mail e senha; verificação em duas etapas (TOTP) obrigatória para ver ou copiar senhas de contas.

## Capabilities and Constraints

- Módulos: Início; Backlog de chamados (BI com filtros cruzados e gráficos); Equipamentos (busca, filtros, colunas, exportação XLSX); Gerador de laudos (PDF de doação ou descarte com NFs e RATs); Formulários (visual do GLPI, exporta PNG ou JSON); Licenças Office (Painel, Contas, Máquinas, Nova ativação, Reciclagem, Alertas, Qualidade dos dados, Histórico); Administração (Usuários, Configurações).
- Perfis: Administrador, CRC (operador), Logística, Consulta; áreas liberadas por usuário.
- Rotas por hash (`#/licencas/contas` etc.), busca rápida Ctrl+K, tema claro e escuro com seletor.
- Não mudar regras de negócio, banco, APIs, autenticação nem rotas. Não trocar dados reais por fictícios.

## Brand Commitments

- Manter os logos atuais (`public/logo.png`, `public/logo-escuro.png`, `public/marca.png`, `public/favicon.png`). A paleta pode mudar por completo.
- Manter os dois temas (claro e escuro) com seletor.
- Idioma pt-BR, texto direto e operacional.

## Evidence on Hand

Dados reais vêm do banco e dos arquivos da equipe; não há depoimentos, métricas públicas nem imagens de produto além dos logos.

## Product Principles

- Tarefa primeiro: a informação certa na primeira olhada, sem cerimônia.
- Rastreável: toda ação sensível deixa registro e mostra quem fez.
- Seguro sem atrito desnecessário: proteção visível onde importa (senhas), invisível no resto.
- Funciona na bancada e no escritório: denso no monitor grande, legível no notebook.
