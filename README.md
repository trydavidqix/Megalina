# Megalina Fox · Portfólio UGC

MVP em português com a criadora virtual Megalina Fox. A passarela de abertura traz oito looks de outono e inverno e 24 peças. Role para baixo para vestir o próximo look ou para cima para voltar. Use os controles junto ao nome do look para escolher outra combinação. As peças aparecem à esquerda no desktop e abaixo da modelo no celular.

Toque em uma peça para ampliá-la. Use o coração para salvar referências no navegador. Na lista de peças salvas, selecione uma delas para rever o look ou use “Incluir no briefing” para adicionar os nomes e as cores à descrição do projeto. Essa seleção pode ser removida no próprio menu de salvos.

Depois da passarela, a apresentação alterna entre três retratos por toque, arraste ou teclado. O portfólio tem filtros por categoria, seis vídeos verticais e um showreel. As fotos foram geradas por IA. Os vídeos são montagens dessas fotos com trilha instrumental original e textos em português.

## Abrir e editar

O site completo está em `dist/`. Abra `dist/index.html` ou sirva a pasta em um servidor estático. Para trabalhar com as ferramentas do projeto, use Node.js 24, npm e um navegador Chrome ou Chromium instalado.

```sh
npm ci --ignore-scripts
npm run preview
```

A prévia local usa `http://127.0.0.1:3000`. Execute os outros comandos em um segundo terminal na pasta do projeto.

- Em `dist/passarela.js`, cada entrada de `looks` define o título e os nomes e cores de três peças. As fotos transparentes em `dist/assets/passarela/` usam os nomes `N-megalina.webp`, `N-0.webp`, `N-1.webp` e `N-2.webp`, com N de 1 a 8. Para manter a transição suave, use o mesmo enquadramento de corpo inteiro. O percurso de rolagem e a disposição da vitrine ficam em `dist/passarela.css`.
- Edite os textos, a apresentação e os serviços em `dist/index.html`.
- Ajuste as cores, a tipografia e os pontos de quebra em `dist/style.css`.
- Os projetos e seus textos alternativos estão no início de `dist/app.js`. Cada campo `id` corresponde a um MP4 e cada campo `img` a uma capa WebP em `dist/assets/`.
- Para publicar em outra hospedagem, use o conteúdo de `dist/`. Mantenha os arquivos de licença junto das fontes e bibliotecas.

O formulário prepara o briefing localmente. A marca pode copiar ou baixar o texto e abrir um rascunho endereçado a megaliafox@gmail.com. O envio fica a cargo da pessoa que revisa a proposta. O Instagram vinculado é [@megalinafox](https://www.instagram.com/megalinafox/).

## Usar com Codex

As skills [Frontend Design](https://github.com/anthropics/skills/tree/main/skills/frontend-design) e [Web Design Guidelines](https://github.com/vercel-labs/agent-skills/tree/main/skills/web-design-guidelines) ficam em `.agents/skills/`. O snapshot das regras da Vercel fica dentro da skill.

Os servidores MCP do [Context7](https://github.com/upstash/context7), [Playwright](https://github.com/microsoft/playwright-mcp) e [Chrome DevTools](https://github.com/ChromeDevTools/chrome-devtools-mcp) estão configurados em `.codex/config.toml`. Abra a raiz do projeto no Codex. Se o cliente não carregar a configuração local, o comando abaixo passa os mesmos servidores ao Codex CLI durante a sessão, preservando as configurações globais.

```sh
npm run codex
```

O Playwright e o Chrome DevTools iniciam com perfis isolados. Para um navegador instalado em outro caminho, defina `CHROME_PATH` no ambiente. O Context7 consulta documentação externa e aceita `CONTEXT7_API_KEY` no ambiente quando necessária. Não grave chaves no código.

## Verificações

```sh
npm test
npm run test:mcp
npm run test:mcp -- --docs
npm run codex -- mcp list
npm audit
```

Os testes de interface usam o DOM simulado do jsdom. O teste de MCP lista as ferramentas dos servidores e a opção `--docs` consulta o catálogo do Context7. Para validar o visual, confira a página em uma janela larga e outra estreita, teste o teclado, a navegação por toque, a abertura dos MP4 e a opção de movimento reduzido.

O site carrega GSAP e Lenis diretamente de `dist/lib/` e respeita a preferência por movimento reduzido. DM Sans e Instrument Serif estão em `dist/fonts/`. Os arquivos estáticos estão prontos para uso e não dependem de uma compilação.
