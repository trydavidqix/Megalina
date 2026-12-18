# Megalina Fox · Portfólio UGC

A página abre em inglês e permite trocar para português brasileiro. O vídeo inicial reúne oito tomadas verticais do Flow. A rolagem muda a cena e a reprodução automática pausa fora da tela ou ao abrir um diálogo.

O portfólio tem nove projetos, um showreel e um mídia kit em inglês. Seis vídeos usam versões por idioma. Os três exemplos em ASMR não têm texto ou fala e compartilham o mesmo MP4 com título e descrição localizados.

## Abrir e editar

O site completo está em `dist/`. Abra `dist/index.html` ou sirva a pasta em um servidor estático. Para trabalhar com as ferramentas do projeto, use Node.js 24, npm e um navegador Chrome ou Chromium instalado.

```sh
npm ci --ignore-scripts
npm run preview
```

A prévia local usa `http://127.0.0.1:3000`. Execute os outros comandos em um segundo terminal na pasta do projeto.

- Os pontos de corte em quadros a 24 fps estão em `dist/passarela.js`. Ajuste-os ao trocar `dist/assets/desfile/completo.mp4`.
- Edite HTML e textos nas duas versões, `dist/index.html` e `dist/pt-br.html`. Use `#brief` para abrir o formulário diretamente.
- Ajuste as cores, a tipografia e os pontos de quebra em `dist/style.css`.
- Os projetos e seus textos alternativos estão no início de `dist/content-en.js` e `dist/content-pt-br.js`. Cada campo `id` corresponde a um MP4 e cada campo `img` a uma capa WebP em `dist/assets/`.
- Para publicar em outra hospedagem, use o conteúdo de `dist/`. Mantenha os arquivos de licença junto das fontes e bibliotecas.
- O portfólio é estático. Para o contato funcionar, publique também a função em `api/contact.js` com acesso ao armazenamento privado.

A API /api/contact grava propostas no Vercel Blob privado megalina-briefs por 30 dias. A confirmação indica recebimento na pasta briefs. A notificação pelo FormSubmit é independente e pode demorar ou falhar. O navegador tenta novamente uma vez diante de uma recusa temporária HTTP 429 ou 503. Uma falha ambígua não dispara outro envio. A pasta privada é o registro de recebimento.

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
