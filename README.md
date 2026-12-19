# Kauan Status

> Sistema de monitoramento de alta disponibilidade para responder a uma única pergunta crítica:
> **"Kauan está disponível hoje?"**

Site estático (HTML, CSS e JavaScript vanilla) que calcula a escala de dias alternados do Kauan
e informa aos amigos gamers se é dia de jogatina ou de capitalismo.

## Como funciona

- `config.js` define `REFERENCE_WORK_DATE`, uma data em que o Kauan trabalhou.
- O script calcula a diferença em dias corridos entre a data de hoje (no fuso `America/Sao_Paulo`) e a data de referência.
  - Diferença **par**: Kauan está trabalhando (**NÃO!**).
  - Diferença **ímpar**: Kauan está de folga (**SIM!**).
- As datas são tratadas como datas de calendário (números inteiros de dias), sem depender do fuso horário do navegador do visitante.
- O status é atualizado automaticamente na virada do dia, sem recarregar a página.
- Todos os visitantes veem o mesmo resultado: não há `localStorage` nem backend.

## Estrutura

```
index.html   # Estrutura da página
style.css    # Tema escuro estilo dashboard de monitoramento
script.js    # Cálculo da escala e renderização
config.js    # Data de referência e fuso horário
README.md
```

## Configurando a data de referência

1. Abra `config.js`.
2. Altere `REFERENCE_WORK_DATE` para qualquer data em que o Kauan **trabalhou**, no formato `YYYY-MM-DD`:

   ```js
   const REFERENCE_WORK_DATE = "2026-12-01";
   ```

3. Salve e publique. Se a escala mudar (troca de turno, folga extra etc.), basta atualizar essa data.

## Rodando localmente

Não é necessário build. Abra o `index.html` no navegador ou sirva a pasta:

```bash
python3 -m http.server 8000
# acesse http://localhost:8000
```

## Publicando no GitHub Pages

1. Crie um repositório no GitHub (ex.: `kauan-status`).
2. Envie os arquivos:

   ```bash
   git init
   git add .
   git commit -m "Deploy inicial do Kauan Status"
   git branch -M main
   git remote add origin https://github.com/SEU-USUARIO/kauan-status.git
   git push -u origin main
   ```

3. No repositório, vá em **Settings → Pages**.
4. Em **Build and deployment**, selecione **Source: Deploy from a branch**.
5. Escolha a branch `main` e a pasta `/ (root)`, depois clique em **Save**.
6. Após alguns instantes, o site estará em `https://SEU-USUARIO.github.io/kauan-status/`.

Para atualizar a escala depois, edite `config.js`, faça commit e push. O GitHub Pages republica automaticamente.

## Dependências externas (via CDN)

- [Lucide Icons](https://lucide.dev)
- Fontes [Inter](https://fonts.google.com/specimen/Inter) e [JetBrains Mono](https://fonts.google.com/specimen/JetBrains+Mono) (Google Fonts)

## Aviso

Estar de folga não garante disponibilidade real. A escala não considera compromissos pessoais
nem mudanças no trabalho. Nenhum SLA é oferecido.
