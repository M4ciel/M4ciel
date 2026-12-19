# Design

Site de engenheiro de software: **limpo, flat e moderno**, com **glassmorfismo leve**,
**poucas cores** (neutros + um único destaque) e uma evocação de "editor de código".
Os tokens vivem em `src/app/styles/theme.css`; os primitivos em `src/shared/ui`.

## Princípios

1. **Neutros primeiro.** Fundo quase preto, texto claro, superfícies em tons de cinza.
2. **Um destaque só** (`--brand`, lima `#a3e635`), usado com parcimônia: ação principal,
   foco, marcadores. Nada de gradientes coloridos novos.
3. **Vidro leve, não pesado.** Translucidez e blur pequenos só onde ajudam a separar camadas.
4. **Editor como evocação.** Mono em rótulos, números de seção, "abas". Nunca um IDE literal.
5. **Movimento discreto.** Transições curtas em hover/press/foco; respeita `prefers-reduced-motion`.
6. **Contraste AA** em todos os pares de texto (ver abaixo).

## Tokens

Cores (tema escuro = padrão). Utilitários Tailwind entre parênteses.

| Token | Valor | Uso |
| --- | --- | --- |
| `--bg` (`bg-bg`) | `#09090b` | fundo da página |
| `--surface` (`bg-surface`) | `#111113` | cards/painéis opacos |
| `--surface-hover` (`bg-surface-hover`) | `#1b1b1f` | hover de superfícies |
| `--surface-glass` (`bg-glass`) | `rgb(255 255 255 / 4%)` | vidro leve |
| `--border` (`border-border`) | `rgb(255 255 255 / 10%)` | bordas finas |
| `--border-strong` (`border-border-strong`) | `rgb(255 255 255 / 20%)` | bordas de destaque/outline |
| `--text` (`text-fg`) | `#f4f4f5` | texto principal |
| `--text-muted` (`text-fg-muted`) | `#a1a1aa` | texto secundário |
| `--brand` (`bg-brand`) | `#a3e635` | **destaque** (preenchimento, foco) |
| `--brand-contrast` (`text-brand-contrast`) | `#0b0f05` | texto sobre `--brand` |
| `--brand-ink` (`text-brand-ink`) | `#a3e635` | destaque usado como texto/ícone |

Outros tokens: raios (`--radius` 10 px; `rounded-sm/md/lg/xl` derivam dele), sombras
(`shadow-soft`, `shadow-lift`), espaçamento de seção (`py-section` = 5 rem), fontes
(`font-sans` = system-ui, `font-mono` = `ui-monospace, SFMono-Regular, Menlo...`; sem pacote de fonte),
motion (`--duration-fast/base/slow` = 120/180/280 ms, `--ease-out-soft`).
O `transition` do Tailwind já usa 180 ms e o easing suave.

### Trocar a cor de destaque
Edite **só** o bloco "Destaque" em `theme.css`: `--brand`, `--brand-contrast` (texto sobre ele)
e `--brand-ink` (a cor quando usada como texto). Depois confira o contraste (`brand-contrast`/`brand` ≥ 4.5:1;
`brand-ink`/`bg` ≥ 4.5:1).

### Tema claro
Os tokens do tema claro já existem em `[data-theme="light"]` (ainda **sem toggle**). No claro o lima
puro não serve como texto, por isso `--brand-ink` vira `#4d7c0f` e o anel de foco usa `--brand-ink`.

### Contraste (WCAG AA) — pares testados
| Par | Razão |
| --- | --- |
| `text` / `bg` | 18,1:1 |
| `text` / `surface` | 17,2:1 |
| `text-muted` / `bg` | 7,8:1 |
| `text-muted` / `surface` | 7,4:1 |
| `text-muted` / `surface-hover` | 6,7:1 |
| `text-muted` / vidro sobre `bg` | 7,2:1 |
| `brand-contrast` / `brand` (botão) | 12,8:1 |
| `brand-ink` / `bg` (escuro) | 13,2:1 |
| `brand` (anel de foco) / `bg` — não-texto, mín. 3:1 | 13,2:1 |
| branco / `destructive` (`#dc2626`, botão) | 4,8:1 |
| claro: `text` / `bg` · `text-muted` / `bg` | 17,0:1 · 7,4:1 |
| claro: `brand-ink` / `bg` · anel de foco / `bg` | 4,8:1 · 4,8:1 |

## Vidro (`glass`)
`glass` = fundo translúcido (`--surface-glass`) + `backdrop-blur` de 8 px + borda de 1 px (`--border`).
Use em painéis que flutuam sobre o fundo (cards, nav, sheets). O `Card` já usa `bg-glass` + blur leve.
Evite vidro sobre vidro e blur acima de 8–12 px.

## Rótulos "de editor"
Rótulos curtos (badges, kickers, números de seção) usam `font-mono` (ou o utilitário `label-mono`:
mono, 12 px, caixa-alta, tracking aberto). O `Badge` já é mono. Texto corrido continua sans.

## Motion
- Hover/press/foco: 120–180 ms, `--ease-out-soft`; só `color`, `background`, `border`, `shadow`, `transform`, `opacity`.
- Press: `active:translate-y-px` + leve escurecimento. Foco: `focus-visible:ring-2` no `--ring` (lima).
- Nada de animação em loop nos primitivos. `prefers-reduced-motion: reduce` zera durações (regra global em `theme.css`).

## Primitivos (`@/shared/ui`)
- **Button:** `default` (lima, texto escuro), `secondary` (vidro), `outline`, `ghost`, `link`, `destructive`.
- **Badge:** mono; `default` (lima translúcido), `secondary`, `outline`, `destructive`.
- **Card:** superfície opaca + borda fina + sombra suave.
- Não há `Input`/`Textarea` em `shared/ui` ainda (o formulário de contato usa elementos nativos): entram quando o
  formulário for migrado.

## Navbar e hero (`widgets/navbar`, `widgets/hero`, `features/language-switcher`)

- **Navbar:** vidro leve (`bg-bg/80` + blur 12 px) com borda inferior; marca `m4ciel` mono com cursor de bloco
  lima (`.cursor-block`, pisca só sem movimento reduzido); abas com nome de arquivo (`home.tsx`, `about.md`,
  `experience.ts`, `techs.json`, `journey.sql`, `projects.tsx`, `contact.md`). O rótulo é só visual: o nome
  acessível é `"<texto i18n> (<arquivo>)"` (ex. `Início (home.tsx)`), para o texto visível estar contido no
  nome acessível (WCAG 2.5.3, comando por voz). Aba ativa por **scroll-spy** (`aria-current="location"`,
  fundo `surface` + sublinhado lima); a ativa é a última seção cujo topo passou de 40% da viewport e, no fim
  da página, a última (contact), que o terminal fixo pode impedir de chegar aos 40%. Durante o smooth scroll
  de um clique a aba clicada fica travada (libera ao terminar ou se a pessoa rolar).
  PT/EN são dois botões compactos (`aria-pressed`). No mobile as abas ficam no menu (sheet).
- **Hero:** fundo liso (`bg-bg`, sem halos coloridos), altura útil `100svh − var(--terminal-h)` (o terminal fixo
  nunca cobre o hero); números de linha na margem (decorativos, `aria-hidden`, somem no mobile);
  `// olá, mundo` em mono lima; nome grande com cursor lima; `const role = "…";` em mono; resumo (texto do
  About); CTA primário lima (Baixar CV, com o menu dos dois CVs) e secundário (Ver projetos); badges mono; linha
  de status mono (`main* · UTF-8 · TypeScript · ● disponível para projetos`; só o trecho de disponibilidade é
  lido por leitor de tela); foto em "janela de editor" (barra `profile.webp`, `grayscale` + `contrast-105`).
- **Ícones sociais:** GitHub/LinkedIn saíram do hero (o design não os traz); seguem no rodapé e na seção de
  contato.
- **Tokens novos:** `--nav-h` (2,75 rem) e a classe `.cursor-block`.
- **Contraste (AA):** aba inativa `text-muted`/`bg` 7,8:1 · aba ativa `text`/`surface` 17,2:1 · `// olá, mundo`
  `brand-ink`/`bg` 13,2:1 · pill de idioma ativa `brand-ink` sobre `brand/10` 11,2:1 · CTA `brand-contrast`/`brand`
  12,8:1 · status `text-muted`/`bg` 7,8:1. Números de linha são decoração (isentos).

## About (`widgets/about`)

- Rótulo de seção mono `02 ── // SOBRE` (o número e a linha são `aria-hidden`; o `//` também) e sem coluna própria de números.
- **Números de linha** (`LineNumbers`, em `shared/ui`): uma única coluna, renderizada pela página, contínua do
  topo ao footer e recalculada com `ResizeObserver`; decorativa (`aria-hidden`), some abaixo de 1024 px.
- Texto do About inalterado (só o primeiro parágrafo é exibido, como antes). Quatro cartões glass leves
  (`Card`) para Values/Soft skills/Hobbies/Community impact, todos com ícone e marcadores na cor de destaque
  (sem as cores antigas azul/verde/rosa/âmbar) e hover com borda lima. A ilustração antiga saiu.
- **Entrada suave (`.reveal`):** fade + 8 px ao entrar na tela, só CSS (`animation-timeline: view()`), só onde
  o navegador suporta e sem `prefers-reduced-motion`; no resto o conteúdo simplesmente aparece. A animação de
  scroll principal virá em PR própria.
- Contraste AA: título/itens `text` sobre o cartão 17:1 · descrição e parágrafo `text-muted` 7,4:1 · rótulo
  `brand-ink` 13,2:1.

## Experience (`widgets/experience` + `entities/experience`)

- Conceito `git log`: rótulo `03 ── // EXPERIENCE · git log`, título e subtítulo da seção, prompt decorativo
  `$ git log --oneline --graph` e uma **linha vertical fina** com um nó por experiência.
- **HEAD:** a experiência atual (sem data de fim, hoje a John Deere) tem nó lima cheio, borda lima no cartão e o
  selo `HEAD → main`. As anteriores são commits (nó vazado, cartão neutro).
- Cada cartão (glass leve): hash curto + período + local + etiqueta, título `cargo — empresa` (o `feat:` é
  decoração), contexto, conquistas, **métricas** e **stack em badges mono**; blocos vazios não renderizam.
- **Diff:** cada commit abre e fecha pelo cabeçalho (`h3 > button`, `aria-expanded`); só o HEAD começa aberto.
  Dentro, "arquivos" por tema, linhas `+`/`-`, as métricas como linhas de destaque e a stack em badges.
- **Para editar o diff** (`experience.timeline[].files` em `shared/i18n/locales/{pt,en}/common.json`):
  1. acrescente uma string em `lines`: `"+ o que entrou"` ou `"- o que saiu"` (mesma posição em pt e en);
  2. para um tema novo, acrescente `{ "path": "arquivo.ext", "lines": [...] }`; o `+N -M` se recalcula sozinho.
- **Hash decorativo:** FNV-1a do `id` da experiência (7 hex). Estável, não é dado real; `aria-hidden`, assim
  como o selo `HEAD → main` (a informação "atual" já vem no período: "Atualmente"/"Present").
- **Layout:** coluna única alinhada à esquerda em desktop e mobile (escolhida em vez da timeline alternada: lê como
  um log, não divide a atenção entre dois lados nem briga com a margem de números de linha, e o mobile é o mesmo
  layout). Cartões de até 56 rem (`max-w-4xl`).
- FSD: a entity guarda tipos, ordenação (atual primeiro, depois fim/início mais recentes) e leitura do i18n; o
  widget só desenha.
- Contraste AA: título/conquistas `text` 17:1 · contexto/metadados `text-muted` 7,4:1 · hash/selo `brand-ink`
  13,2:1 · valor das métricas `text` 17:1.

## Data journey (`widgets/data-journey`)
- Rótulo `04 ── // DATA JOURNEY · journey.sql` e prompt decorativo `SELECT * FROM journey ORDER BY stage;`.
  As três etapas são cartões numerados ligados por um conector (vertical no mobile, horizontal ≥ 1024 px) com um
  ponto lima que pulsa (parado com `prefers-reduced-motion`). Ferramentas em grade 2×2, com papel, pilar,
  descrição, resultado e tags. Sem glows coloridos.

## Techs (`widgets/techs` + `entities/tech`)
- Rótulo `05 ── // TECHS · dependencies`. As **16** tecnologias aparecem como um bloco `"dependencies": { … }`
  agrupado por linguagens, frameworks e ferramentas (antes só 12 estavam na grade; as outras só no letreiro,
  que saiu junto com os tooltips). Cada item abre o estudo de caso num painel lateral. Ao lado, o número de
  anos e os três KPIs.
- Cabeçalhos de seção: componente único `SectionHeading` (`shared/ui`).

## Projects, Contact e Footer (`widgets/*`, `features/contact-form`)
- **Projects** (`06 ── // PROJECTS · projects.tsx`): filtros como pills mono (`aria-pressed`), cartões glass com
  linguagem, nome em mono, descrição, tópicos e links; estados de carregando, erro e vazio; hover sobe 2 px e
  acende a borda. A entrada usa `.reveal` (CSS), que respeita `prefers-reduced-motion`.
- **Contact** (`07 ── // CONTACT · contact.md`): formulário (`features/contact-form`, com rótulos ligados aos
  campos e erros em `aria-describedby`) e cartão de atalhos (e-mail, LinkedIn, Calendly). `Input`/`Textarea`
  em `shared/ui`.
- **Footer:** linha com copyright em mono e links discretos.
- **Fundo:** liso (`bg-bg`); os blobs azul/esmeralda do `App` e os glows das seções saíram.

## Animações de scroll
- **`Reveal`** (`shared/ui`): fade + 12 px quando o elemento entra na área visível acima do terminal
  (IntersectionObserver + CSS, sem biblioteca). O que já está na tela ao montar não é escondido. Itens vizinhos
  escalonados (About, Techs, Projects).
- **Linha do `git log`** cresce conforme a leitura avança (`--draw`).
- **Barra de "build"**: 2 px lima no topo da navbar, proporcional ao scroll (decorativa).
- `prefers-reduced-motion`: sem `Reveal` e com a linha inteira; a barra só reflete a posição. Na impressão nada
  fica escondido. Os prints (`npm run shots`) rodam com movimento reduzido.
## Larguras
Abas na navbar e números de linha só a partir de 1024 px; abaixo disso as abas ficam no menu (a sete abas
de arquivo não cabem em tablet e os números ficariam sobre o conteúdo).

## Hero: código em volta do conteúdo
- Tags decorativas (`<h1>`, `<br />`, `<p>`) em mono, `text-muted` a 75% (≈4,7:1), com `aria-hidden`.
- Guias estilo devtools no nome: margin tracejada, padding hachurado e valores **medidos** (computados +
  `ResizeObserver`). Plenas por 3 s no load, no hover e no toque; depois linhas a 30% e rótulos a 80% de opacidade.

- Janela da foto (abaixo de 1024 px: do peito para cima, com folga sobre a cabeça; altura e largura contidas
  para nome, CTAs, Run e o convite ficarem acima do terminal no load em 360x800, 390x844 e 768x1024): abas `profile.webp` | `profile.json` (padrão WAI-ARIA de abas), foto em cinza que ganha cor
  no hover e brilho difuso do destaque (`shadow-glow`).

- **Convite do Run** (só na primeira visita): balão mono sob o botão, com seta e pulso sutil (sem pulso com
  movimento reduzido); fecha no X ou Esc, some ao usar o Run ou entrar em `#/run`; lembrado em `localStorage`.
  Fica fora do fluxo (sem layout shift) e não cobre nome nem CTAs.
- `caio.run()` + **Run** escreve nome, cargo, stack e como baixar o CV no terminal (sem repetir em cliques
  seguidos); como o terminal é `aria-hidden`, o resultado também vai para uma região `role="status"`.
- Linha de status: último push entre os repositórios exibidos no site (fora o do próprio site; mesma query de projetos). Some se o push tiver mais de 90 dias.
- GitHub e LinkedIn em ícones, com as URLs do footer.

## Fundo de pontos (`shared/ui/dot-grid`)
- Grade em `--border` no site todo; perto do cursor acende em `--brand` (raio 120 px, pico 45%).
- Canvas `fixed` do tamanho do viewport, atrás do conteúdo (`-z-10`). **`<main>` e seções não têm cor de fundo**
  (a cor vem do `:root`); cartões são `bg-surface` opacos, para o texto não ficar sobre os pontos.
- A grade apagada é desenhada uma vez fora da tela; só a área do cursor é repintada; sem movimento, sem quadros.
- **Com `prefers-reduced-motion` o realce continua**, sem transição: é resposta direta ao ponteiro, sem
  deslocamento (no Windows, desligar "efeitos de animação" ativa essa preferência). Estática no toque.

## Versão produto (`#/run`, "Caio v8.0")
- Segundo site, em chunk lazy (`pages/product` + widgets `product-*`), com paleta própria escopada em `.product`
  (preto, cinza, branco e ciano `#22d3ee`). Nada dela vaza para o editor.
- **Run** faz o "build": carrega o chunk e os projetos de verdade, com tempos medidos; depois uma linha ciano
  revela o produto. **Stop** ou o voltar do navegador devolvem o editor.
- **Movimento:** quem chega pelo Run vê as animações mesmo com `prefers-reduced-motion` (pedido explícito) e tem
  o botão "sem animações"; quem entra direto por `#/run` segue o sistema e pode "ativar animações".
- Seções: hero, recursos (bento), pipeline preso ao scroll, benchmarks (com a empresa), integrações, changelog
  horizontal (numeração só estética), apps (carrossel 3D) e contato. Abaixo de 1024 px pipeline e changelog
  viram listas; abaixo de 768 px o carrossel vira faixa deslizante.
- Acessibilidade: botão de pular, um só `h1`, foco visível, carrossel com pausa e setas, cartões de trás `inert`.
- Só `transform`/`opacity` em loop; fora da tela as animações pausam. Só fatos que o site já traz.

## Terminal de debug

Um terminal **fixo no rodapé** que mostra "logs de debug" reais do que a pessoa faz no site. É a
assinatura do site (evocação de editor/terminal), não uma ferramenta.

**Sempre expandido.** Não há botão de recolher/ocultar nem preferência salva (nada em `localStorage`):
a graça é ele estar sempre ali. Por isso o site **reserva o espaço dele**: `--terminal-h` (64 px no
mobile, com a barra de status e 2 linhas; 190 px a partir de 768 px, com 7 linhas) vira `padding-bottom` do `App`, `scroll-padding-bottom` do `html`,
`scroll-margin-bottom` das seções e a base do botão "voltar ao topo". O rodapé do site fica sempre
visível acima do painel (há teste E2E para isso).

**Onde fica (FSD).** Store em `shared/lib/debug-log` (`logEvent(level, message)`, `useDebugLog()`,
`logEventDebounced`; array imutável + `useSyncExternalStore`, sem dependência; buffer de 100 linhas).
UI em `widgets/debug-terminal` (`ui/` + `model/use-debug-events.ts`), montado em `app/App.tsx`.

**Formato.** Barra fina `● ready · main · N logs · 0 erros` (N e erros são contagens reais desde o
carregamento; `main` é decorativo), abas decorativas `LOGS | EVENTS` e linhas mono
`[HH:MM:SS] LEVEL  chave → mensagem` (hora local). Cursor `▌` só na última linha. Linha nova entra com
fade + `translateY(4px)` em 120 ms.

| Nível | Cor | Uso |
| --- | --- | --- |
| `INFO` | `text-muted` | ação do usuário (`nav.click`, `i18n.switch`, `download`) |
| `OK` | `brand` | sucesso (`boot`, `GET … 200`, `POST /contact 200`) |
| `DEBUG` | `text-muted` a 80% | observação passiva (`section.enter`, `project.hover`) |
| `WARN` / `ERROR` | só vermelho (`destructive-ink`) | `form.invalid`, falha de rede/HTTP |

(DEBUG a 60% reprovava AA: 3,4:1. Por isso 80%.)

### Mapa evento → log
| Evento | Linha |
| --- | --- |
| carregamento | `boot  app mounted (react 19.x)` · `i18n.init  lang pt · N keys` |
| clique na navbar | `nav.click → #about (smooth scroll 700ms)` (tempo medido do scroll; loga ao terminar) |
| seção entra na tela (1× por seção) | `section.enter  #about  visible after 3.8s` |
| troca de idioma | `i18n.switch  pt→en  N keys` (N = chaves do bundle do idioma) |
| repositórios do GitHub | `GET api.github.com/users/M4ciel/repos  200  143ms` (ou `ERROR … 403` / `network error`) |
| clique no CV | `download  cv.pdf (data\|dev)` |
| formulário | `form.invalid  2 fields` · `POST /contact  200  310ms` (ou `ERROR`) |
| hover em card de projeto | `project.hover  <repo>  stars:<n>` (debounce 300 ms, sem repetir o mesmo seguido) |

Todas as durações e contagens são medidas de verdade. `section.enter` mede o tempo desde que as seções
foram montadas até entrarem no viewport (acima do painel; o observer é recriado no breakpoint de 768px,
onde a altura do terminal muda); **não** é tempo de build/render (por isso "visible after", e
não "built in"). Se o GitHub já estiver em cache (TanStack Query, 1 h), não há `GET` na visita.

### Privacidade
Nunca logar conteúdo digitado (nome, e-mail, mensagem), IP ou user-agent. Os logs só têm nomes de
evento, status HTTP, durações, contagens e dados públicos (nome e estrelas de repositório público). O
formulário loga só **quantos** campos são inválidos. Há teste E2E que digita um texto único e confere que
ele não aparece no terminal. Ao ligar um novo evento: `logEvent` recebe só o que já é público ou medido.

### Acessibilidade
- O painel é **100% decorativo** (repete eventos que já têm resposta na própria interface), então o
  container usa `aria-hidden="true"`; fica fora da árvore de acessibilidade e não gera ruído para leitor
  de tela. Mantém `role="log"`, `aria-live="off"` e um `aria-label` descritivo como semântica de
  fallback (e para os testes).
- **Nenhum elemento focável** dentro (sem links/botões/abas clicáveis) e a área de linhas é
  `overflow: hidden` (um scroller com `overflow: auto` vira foco por teclado no Chrome). O auto-scroll é
  por código.
- `prefers-reduced-motion: reduce`: sem fade de entrada, sem cursor piscando (cursor fixo).
- Contraste AA sobre o fundo do painel (`--bg` a 94% + blur 12 px; o painel passa sobre áreas claras como
  a ilustração do About, então o pior caso é fundo branco atrás):

| Nível / elemento | Normal | Pior caso |
| --- | ---: | ---: |
| INFO — `text-muted` | 7,8:1 | 6,9:1 |
| OK — `brand-ink` (#a3e635) | 13,2:1 | 11,8:1 |
| DEBUG / hora / aba inativa — `text-muted` a 80% | 5,3:1 | 4,9:1 |
| WARN e ERROR — `destructive-ink` (#f87171) | 7,2:1 | 6,4:1 |
| aba ativa — `text` | 18,1:1 | 16,2:1 |

No tema claro (preparado), `--destructive-ink` vira `#b91c1c` (6,2:1 sobre `#fafafa`).

### Testes
`e2e/debug-terminal.spec.ts` (`npm run e2e`, desktop e mobile): boot, `nav.click`, `i18n.switch`, rodapé
visível acima do painel, botão "voltar ao topo" acima do painel, `form.invalid` sem vazar conteúdo e
`project.hover` com estrelas reais. Nos prints (`npm run shots`) o terminal só aparece no `top.png`; nas
seções e no `full.png` ele é ocultado como os demais `fixed`. As durações no `top.png` são trocadas por
`0ms` no DOM só durante o print, para ficarem comparáveis entre execuções.

## Próximas PRs (ideias, ainda não implementadas)
O conceito "editor como evocação":
- **Hero:** saudação como "linha de código"/comentário, cargo em mono, CTA principal em lima.
- **Navegação como abas:** itens do menu como abas de arquivo (`home.tsx`, `about.md`…), aba ativa com borda inferior lima.
- **Número de linha nas seções:** margem com `01`, `02`… em mono, discreta, escondida no mobile.
- **Paleta de comandos `Ctrl+K`:** busca/atalhos para navegar seções e trocar idioma/tema.
- **Tema claro** com toggle, usando os tokens já preparados.
