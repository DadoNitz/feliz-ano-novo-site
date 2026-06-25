# Feliz Ano Novo — Análise de Comunicação

Apresentação interativa (site) sobre os elementos de comunicação no conto
*Feliz Ano Novo*, de Rubem Fonseca. Feita com **Vite + React + Framer Motion**,
com fogos de artifício em canvas, transições animadas e layout responsivo.

Integrantes: Ana Carolina Zorzi Pegoraro (Psicologia), Eduardo Nitz Rodrigues (ADS),
Iasmin Berchon Xavier (Direito) e Luiz Henrique Zenatti (Direito).

## Controles
- **Avançar:** seta → / ↓ / espaço / clique no ">" / swipe para a esquerda / scroll
- **Voltar:** seta ← / ↑ / clique no "<" / swipe para a direita
- **Ir direto:** clicar nos pontinhos · **Início/Fim:** Home / End
- **Apresentação automática:** botão ▶/⏸ no topo (avança a cada 13s, com barra de tempo)
- **Tela cheia:** botão ⛶ no topo

## Rodar localmente
```bash
npm install
npm run dev      # abre em http://localhost:5173
```

## Publicar no Vercel — 3 opções

### Opção A — Vercel CLI (mais rápido)
```bash
npm i -g vercel
vercel           # responda as perguntas; o Vite é detectado automaticamente
vercel --prod    # para publicar em produção
```

### Opção B — GitHub + Import
1. Suba esta pasta para um repositório no GitHub.
2. Em https://vercel.com/new, clique em **Import** e selecione o repositório.
3. O Vercel detecta o Vite sozinho (Build: `npm run build`, Output: `dist`). Clique em **Deploy**.

### Opção C — Drag & Drop (sem build)
A pasta `dist/` já vem pronta. Em https://vercel.com/new, na área de upload,
arraste a pasta `dist/` para publicar como site estático na hora.

## Build de produção
```bash
npm run build    # gera a pasta dist/
npm run preview  # testa o build localmente
```
