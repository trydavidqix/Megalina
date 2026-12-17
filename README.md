# Megalina Fox · Portfólio UGC

Portfólio UGC da Megalina Fox. A abertura reúne oito vídeos verticais do Flow. Role para mudar a cena, pause para ver os detalhes ou use “Ver vídeo completo” para conferir a montagem.

Depois da abertura, a apresentação alterna entre três retratos por toque, arraste ou teclado. O portfólio tem filtros por categoria, seis vídeos verticais e um showreel. As fotos foram geradas por IA. Os vídeos dessa seção de portfólio são montagens dessas fotos com trilha instrumental original e textos em português.

## Abrir e editar

O site completo está em `dist/`. Abra `dist/index.html` ou sirva a pasta em um servidor estático. Para trabalhar com as ferramentas do projeto, use Node.js 24, npm e um navegador Chrome ou Chromium instalado.

```sh
npm ci --ignore-scripts
npm run preview
```

A prévia local usa `http://127.0.0.1:3000`. Execute os outros comandos em um segundo terminal na pasta do projeto.

- Em `dist/passarela.js`, cada entrada de `looks` define o título e os nomes e cores de três peças. As fotos transparentes em `dist/assets/passarela/` usam os nomes `N-megalina.webp`, `N-0.webp`, `N-1.webp` e `N-2.webp`, com N de 1 a 8. Para manter a transição suave, use o mesmo enquadramento de corpo inteiro. A integração com a rolagem fica em `dist/passarela.js`. O movimento e a perspectiva ficam em `dist/desfile.js` e `dist/desfile.css`. Para a animação em WebGL, abra por HTTP. Ao alterar os recortes, ajuste os contornos e os pontos de articulação em `shapes`.
- Edite os textos, a apresentação e os serviços em `dist/index.html`.
- Ajuste as cores, a tipografia e os pontos de quebra em `dist/style.css`.
- Os projetos e seus textos alternativos estão no início de `dist/app.js`. Cada campo `id` corresponde a um MP4 e cada campo `img` a uma capa WebP em `dist/assets/`.
- Para publicar em outra hospedagem, use o conteúdo de `dist/`. Mantenha os arquivos de licença junto das fontes e bibliotecas.

A API /api/contact grava propostas no Vercel Blob privado megalina-briefs por 30 dias. A confirmação indica recebimento na pasta briefs. A notificação pelo FormSubmit é independente e pode demorar ou falhar.

Assinatura em [Signatura Monoline](https://www.dafont.com/signatura-monoline-script.font).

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

O site carrega GSAP e Lenis diretamente de `dist/lib/`. A preferência por movimento reduzido desativa as transições da interface. As tomadas da passarela começam sem som e podem ser pausadas. DM Sans e Instrument Serif estão em `dist/fonts/`. Os arquivos estáticos estão prontos para uso e não dependem de uma compilação.
