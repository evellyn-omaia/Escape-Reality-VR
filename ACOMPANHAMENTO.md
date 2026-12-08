# Acompanhamento — Escape Reality VR

Registro para continuidade entre sessões. Atualize ao fim de cada etapa.

## Refinamento de imersão e jogabilidade — 08/12/2026 (mais recente)

**Estado: partida completa validada no motor (CPU) e capturas reais no navegador; revisão manual completa ainda recomendada.**

- **Causa dos documentos antigos no teste manual:** o navegador misturava módulos novos e antigos em cache (o inventário antigo permitia selecionar o diário). Agora `sw.js` revalida scripts/estilos no servidor a cada carga e o menu mostra a versão (*Salvamento → Créditos*). O save mudou para a versão 2 (`escape-reality-vr:investigacao:v2`); saves antigos não são carregados.
- **Partitura corrigida e refeita** como jogo de memória: *Reproduzir lembrança* (entradas bloqueadas durante a reprodução, luz + som por símbolo, lâmpadas 3D na pianola), sequência visível, símbolos repetíveis, *Apagar último*, *Limpar*, seta ← / Esc. Nova sequência: Lua, Olho, Sol, Lua, Sol, Olho.
- **Cadeia do cofre particular corrigida:** diário (dia 23, mala ≠ baú, chave no bolso) → caixa de música → costura → chave → porta do quarto interditado (com mensagem que orienta) → registros coletáveis → quadro de registros. Mala de couro real com segredo 2·7·4 obtido no reflexo do espelho do banheiro; bilhetes físicos dentro dela (22/X → outubro). O cofre aceita 2310 e lista exatamente os requisitos que faltam.
- **Placas “Arquivo da Família” removidas** (uma cobria um retrato da sala de jantar; outras também sobrepunham quadros). Os nove desafios viraram mecanismos físicos: mesa em miniatura, estante com quatro volumes 3D, pianola, tabuleiro, bancada de vasos, caixa de música, máquina de costura, quadro de cortiça e mala. Posições verificadas por interseção de triângulos e raycast real.
- **Pistas fora dos painéis:** 20 documentos/livros com texto real nas superfícies 3D (manuscritos, datilografados, fotografia, bilhetes, partitura, mapas, carimbos, rasuras, margens). Livros com abrir/fechar/folhear/contracapa/ampliar; folhas com frente/verso. Sem descrição e sem *Selecionar para uso*.
- **Espelhos:** no perfil Baixo (e no Automático em GPUs integradas) os espelhos viravam metal e mostravam só o brilho da lanterna; agora há reflexo real de baixa resolução, opção de desativar e inspeção funcional do reflexo. Personagem visível apenas nos espelhos.
- **Atmosfera e áudio procedural posicional:** ambientes sonoros por andar, sons de portas (madeira/metal), gavetas, baús, livros e páginas; eventos ambientais ocasionais e configuráveis que nunca alteram trancas, itens ou progressão.
- **Menu redesenhado** em painel central com abas (Investigação, Gráficos, Controles, Áudio e atmosfera, Salvamento, Desenvolvimento local); fundo renderizado no máximo 1×/s com o menu aberto.
- **Agachar:** Ctrl ou C. Ctrl+D e similares ficam bloqueados durante o jogo; Ctrl+W só pode ser capturado em tela cheia (opção em Controles), por isso C foi adicionado.
- Objetos antigos sobrepostos corrigidos: urso e boneca dentro do baú de brinquedos, molde enterrado sob carretéis, diário encostado no castiçal, caderno do zelador sobre outro objeto, ficha sob a pilha de papéis.

Testes (Node + Three.js real, raycast/física reais): `validar-investigacao-node.mjs` (partida completa, 244), `validar-documentos-node.mjs` (188), `validar-percurso-node.mjs` (121), `validar-cenarios-node.mjs` (129), `validar-finalizacao.mjs` (91), `validar-resolucao.mjs` (22), `validar-vr-node.mjs` (14). Capturas reais (Edge headless, WebGL SwiftShader) em `capturas/refinamento/`, sem erros de console. Gabarito: `GABARITO_ENIGMAS.md`.

**Pendências:** a inscrição do banheiro aparece corretamente na parede, mas ainda não foi vista no reflexo renderizado nas capturas (a inspeção do espelho permanece funcional); revisão manual com mouse e headset; medição de FPS em hardware real.

## Validação final e revisão documental — 08/12/2026

**Parecer: ainda não homologada para apresentação.** Não foi iniciado navegador por caminhos alternativos ao bloqueio conhecido. Foi preparado um ambiente de testes CPU com Node, Three.js 0.170.0 e LinkeDOM isolados em `%TEMP%/escape-reality-vr-validacao-node`, instalado com scripts de pacote desabilitados. Não há dependência nova de execução do jogo. `node-loader.mjs` resolve somente o Three.js já utilizado e seus addons. O ambiente usa DOM sem layout e não executa WebGL ou WebXR real; não produz evidência visual.

### Testes realizados e correções

- `validar-percurso-node.mjs`: **120/120**. Reutiliza as ações da suíte `validar-niveis.mjs`, com física/scene graph/GLB reais e interface DOM. Verifica escritório, nove desafios, gerador com instalação, retorno por seta/Esc, escadas/trechos de circulação, save/recuperação, bloqueio prematuro, vitória legítima, cronômetro e reinício. Há posicionamentos de teste entre trechos; não equivale a uma partida manual contínua. O relatório CDP antigo não foi sobrescrito.
- `validar-cenarios-node.mjs`: **129/129**, inventário de **39 ambientes** incluindo o túnel. Confere coordenadas finitas, amostras de espaço livre/piso/cobertura e raycasts para os nove mecanismos. Jardim aberto é decisão existente do construtor. JPEGs existentes foram conferidos sem decodificação/cores. Não é auditoria visual completa nem prova de que toda superfície esteja perfeita.
- Encontrados e corrigidos **três bloqueios reais de raycast por armários** em `desafios-mansao.js`: `infantil-memoria` de x −12.3 para −16.7; `mala-hospedes` de −19.3 para −23.7; `registro-interditado` de −5.2 para −9.7. Altura e parede mantidas. Os nove mecanismos agora têm pelo menos uma posição livre de interação confirmada pelo raycast real.
- `validar-documentos-node.mjs`: **42/42**, conteúdo exato das faces, estilo uniforme, materiais distintos, frente visível, verso em pé/não espelhado, inventário sem descrição/uso e H preservado. Fonte é registrada, não renderizada. Leitura final depende de navegador real.
- `validar-vr-node.mjs`: **14/14**, eventos de sessão/controladores simulados: entrada/saída, preservação de progresso/qualidade, interface de documentos/rotação/zoom, teclado virtual, seletores e colisão do teletransporte. Folha e caderno em zoom máximo não cobrem cabeçalho/ações no teste de projeção. Sem certificação de headset ou conforto.
- Regressões: **87/87** regras, **22/22** resolução dinâmica, sintaxe/imports de **59 módulos**, `git diff --check` aprovado.
- A primeira execução CPU apontou falhas nos seletores por uma diferença do DOM de teste; a simulação de `select.value/selectedIndex` foi corrigida sem mudar a lógica do gerador/câmara. Também foi necessário simular a submissão nativa de botões no DOM de teste. Esses ajustes não mascaram falhas do jogo; os relatórios finais identificam o método utilizado.
- A suíte `validar-niveis.mjs` passou a registrar a falta de resultado final como falha, sem interromper o relatório por acesso a `null`. Nenhuma verificação foi excluída.

Relatórios desta etapa: `capturas/validacao-final/percurso-cpu.json`, `cenarios-cpu.json`, `documentos-cpu.json`, `vr-simulado.json`. Os relatórios e medições históricos não foram promovidos a resultados atuais. Comandos de repetição constam no README.

### Alteração explicitamente solicitada nos documentos

O usuário autorizou, durante a validação, substituir a pista inicial pelo acróstico e remover descrições/botões de uso de documentos exclusivamente de pistas. Não foram acrescentados outros enigmas, áreas ou objetivos.

- `fases/texto-documento-inicial.js` guarda os textos exatos; `documento-inicial.js` os desenha nas faces da folha real. Iniciais formam RELOGIO, sem realce; o verso explica menor/maior e dois dígitos por ponteiro. Mantido **0900**. `escritorio.js` substitui apenas a folha coletável `documento-4`; demais papéis cenográficos preservados.
- `sistemas/documentos.js` coloca textos nas superfícies de caderno, diário, relatório e protocolo, respeitando as dimensões dos modelos existentes. `inventario.js` não expõe descrição nem “Selecionar para uso” nesses cinco documentos; conserva nome, visualização, rotação livre, zoom e a instrução exata solicitada. Pistas em H continuam disponíveis.
- `enigmas.js` atualiza as três pistas do cofre; `interacao.js` retira a descrição que revelava o relógio. `persistencia.js` não restaura um documento como ferramenta selecionada.
- `interface-vr.js` usa o nome do documento, mantém o modelo à frente, permite rotação/zoom e elimina a descrição HTML. Materiais da prévia são próprios e descartados ao trocar de objeto; texturas e geometrias do mundo permanecem compartilhadas.
- `gerar-gabarito.mjs`/`GABARITO_ENIGMAS.md`: ordem dos 32 objetivos preservada, três coordenadas corrigidas, passos do acróstico/verso/ponteiros e transcrição literal de ambas as faces. Campos dos desafios continuam documentados.

### Pendências obrigatórias e continuidade

1. Abrir o jogo em navegador permitido e jogar todo o percurso sem posicionamentos de teste. Conferir cliques, pointer lock, rotação/zoom e todas as pistas nas superfícies 3D.
2. Em **1280×720, 1366×768 e 1920×1080**, conferir fonte, enquadramento e legibilidade de cada frente/verso; rolagem, inventário, pistas, cofre/gerador, cabeçalho/retorno e foco. O DOM CPU não calcula tamanho visual; essas três resoluções não foram homologadas.
3. Recarregar a página de verdade para recuperar o save; testar nova investigação/exclusão confirmada, casos de armazenamento bloqueado e troca de abas. O round-trip atual usa adaptador em memória.
4. Revisar visualmente os **39 ambientes** (lista e coordenadas livres no JSON), especialmente porão/sótão/subterrâneo: cores/UVs, proporções, iluminação/sombras, objetos suspensos e interseções. A circulação da escada foi testada pela física, mas sua aparência/íngremeza e as portas ao lado exigem inspeção manual. Não houve remodelagem especulativa de cenários.
5. Executar as suítes CDP/visual quando autorizadas e uma passagem curta para FPS/console/áudio. Não repetir benchmarks longos sem regressão observada.
6. Testar VR em equipamento real; não declarar compatibilidade completa com base no adaptador simulado.
7. Stash `preservacao-novo-computador-2026-12-08` permanece intocado nesta etapa. Branch `develop`, base `4ad5b61`; sem commit, push, merge na main ou aplicação/exclusão de stash. Multiplayer e ranking não implementados.

## Finalização local — 08/12/2026 (histórico da implementação)

**Situação: implementação em validação; não homologada para apresentação.** O conteúdo abaixo de “Etapa atual” é o histórico da versão publicada, anterior a estas alterações.

### Sincronização e preservação

- Remoto conferido: `https://github.com/evellyn-omaia/Escape-Reality-VR.git`.
- Executados `status`, `remote -v`, `fetch`, inspeção de branches/histórico, `switch develop` e `pull --ff-only origin develop`.
- `HEAD` e `origin/develop`: `4ad5b61ba7f6fbdd48a79baa9542062e389902cd`. Alterações da finalização ainda locais; sem commit/push/merge.
- A pasta já continha trabalho não publicado em `feat/refinamento-andar-superior` baseado em `480d3fa`. Foi preservado com `git stash push --include-untracked -m preservacao-novo-computador-2026-12-08`; o stash permanece intacto. Consulte com `git stash list` e `git stash show --stat 'stash@{0}'`. Não usar `pop/apply` indiscriminadamente: renderização/física/progressão remotas são mais recentes, e os refinamentos antigos exigem comparação individual. Não houve reset, clean ou descarte de arquivos.

### Implementado

1. `scripts/sistemas/painel.js` e CSS: seta fixa fora da rolagem, identificação acessível, foco/Tab/Esc para enigmas, cofre, inventário/documentos e pistas. `progressao.js` bloqueia submissões desabilitadas e cancela temporizadores ao fechar/abrir/reiniciar.
2. `enigmas.js`, `subterraneo.js`, `progressao.js`: 31 pré-requisitos centrais; proteção por porta, colisor/área, interação e função final. Modo de desenvolvimento não pode registrar vitória incompleta. A mensagem enumera os títulos pendentes.
3. `desafios-mansao.js` e `mansao/enigmas-mansao.js`: nove desafios de mesa, livros, música visual, tabuleiro, jardim, desenhos, mala, tecidos e registros. São placas/mecanismos interativos nas salas existentes, sem salas adicionais. `GABARITO_ENIGMAS.md` documenta a localização e todas as respostas. Biblioteca destranca jardim; costura destranca interditado; cofre particular exige diário/mala/registro.
4. `porao.js`: bobina instalada explicitamente pelo inventário no compartimento inferior, estado persistível, animação da alavanca e indicadores. Mantidas as regras de iluminação. `sotao.js` preserva coberturas individuais no save. `subterraneo.js` apresenta protocolo dedutível e relatório coerente com os relatos. Respostas originais mantidas.
5. `persistencia.js`: adaptador local versionado, validação, auto-save agrupado/eventos/30 s, recuperação de mecanismos/portas/inventário/energia/retratos/tempo/pistas/configurações, posição conferida pela física e retorno seguro ao escritório. Inspeção não grava a partida normal. Menu com continuar/nova/excluir confirmado.
6. `vr/realidade-virtual.js`, `interface-vr.js`, `locomocao.js`: WebXR experimental com controles, teleporte verificado por varredura, rotação discreta, movimento opcional e interfaces 3D paginadas/teclado/inspeção. Compartilha regras do computador; reduz qualidade ao entrar e restaura ao sair. Sem validação em headset ou emulador.
7. `index.html`, `principal.js`, `audio.js`: menu, créditos/controles e quatro volumes. Sons continuam procedurais; passos variam por nível. `motor/demonstracao.js`: visitas locais verificadas pela física, sem liberar a vitória.

Integrações adicionais: `motor-jogo.js`, `controles-computador.js`, `interacao.js`, `inventario.js`. Os módulos de qualidade, resolução dinâmica, raycast estático, visibilidade e preparação de recursos anteriores permanecem na arquitetura.

### Evidências e testes

- `node verificacoes/validar-finalizacao.mjs`: **87/87** aprovados. Inclui uma tentativa de finalizar para cada objetivo individualmente ausente, vitória legítima, penalidades, respostas possíveis, unicidade dos dois desafios lógicos, saves inválidos/corrompidos e teletransporte contra paredes/trancas. Relatório: `capturas/finalizacao/regras.json`.
- `node verificacoes/validar-resolucao.mjs`: **22/22** aprovados.
- `node verificacoes/verificar-modulos.mjs`: **56 módulos** com sintaxe/imports locais válidos; controles obrigatórios do menu presentes.
- `git diff --check`: aprovado, apenas avisos de normalização LF/CRLF do Git.
- `verificacoes/validar-niveis.mjs` ampliado, sem remover os testes antigos: resolve o escritório pelas ações do jogo, percorre os nove desafios, instala a bobina, tenta vitória prematura, recupera save e preserva retratos parciais.
- `verificacoes/validar-interface.mjs`: preparado para as três resoluções solicitadas, clique/Esc e retorno sem bobina.
- `verificacoes/gerar-gabarito.mjs`: gera os 32 objetivos a partir da lista central e dos dados narrativos; não é importado pelo jogo.
- **Navegador não executado**: lançamento de `Start-Process ... msedge --headless=new --remote-debugging-port=9222 ...` rejeitado pela política automática do ambiente. Não havia ferramenta alternativa de navegador disponível. Os resultados anteriores de CDP/FPS, listados no histórico, não são resultados destas alterações.

### Próximo passo exato

1. Iniciar servidor HTTP e navegador dedicado com CDP 9222; desabilitar cache. Não usar o perfil pessoal do navegador. A página deve estar sem `?modo=desenvolvimento`.
2. Executar `node verificacoes/validar-terreo.cjs`, que expõe `window.__motor` só via interceptação CDP. Em seguida, executar `validar-interface.mjs` e `validar-niveis.mjs`. Fazer recarga limpa antes de cada suíte e confirmar que `__qa` aponta ao motor atual.
3. Repetir regressões existentes de superior, perfis e raycasts. Conferir console, salvamento após recarga real e exclusão confirmada. Corrigir qualquer falha; não remover verificações para obter resultado verde.
4. Jogar do escritório ao núcleo sem marcações artificiais; verificar que as nove placas podem ser alcançadas por raycast, sem móveis à frente. Revisar a apresentação dos mecanismos: a diversidade lógica já existe, mas a cenografia por placas ainda exige avaliação visual. Refinamento artístico de proporções/interseções permanece pendente.
5. Conferir circulação/portas/escada do sótão (geometria preservada; continua íngreme), áudio e desempenho em uma passagem curta. Nenhuma meta de FPS nova foi declarada.
6. Testar WebXR em headset: entrada/saída, altura/escala, gatilho/pega/analógicos, todos os painéis e teclado, conforto, trancas/teleporte, troca de modo, leitura/inspeção, conclusão e cadência. Não declarar VR totalmente funcional antes dessas evidências.
7. Integrar seletivamente, se necessário, refinamentos exclusivos do stash preservado. Atualizar documentação e relatórios com resultados reais.
8. Commit/push/merge somente conforme autorização. Firebase não configurado; multiplayer/ranking proibidos pelo escopo.

### Decisões narrativas atuais

O jantar, os desenhos e a costura recuperam uma cronologia verificável. A organização prometeu preservar a memória, mas adulterou o protocolo. Diário (dia 23) e mala (outubro) sustentam 2310. Retratos e Lete levam ao acesso subterrâneo; relatório e parâmetros deduzidos estabilizam o registro. O quarto interditado antecipa a revelação de que o desaparecimento foi fabricado nas memórias/documentos. Detalhes e soluções completos no gabarito. Não há dependência de procedimentos elétricos ou científicos reais.

## Etapa atual

**Etapa 2 — Porão, gerador, sótão, subterrâneo, progressão e conclusão.** Implementada, validada tecnicamente e **publicada na `develop`** (08/12/2026).

- Branch: `develop`, sincronizada com `origin/develop`.
  - Etapa 1: commit `06ce75e` (`perf: otimiza renderizacao e estabiliza desempenho da mansao`).
  - Etapa 2: commit `0687de4` (`feat: adiciona porao, sotao, subterraneo e conclusao da investigacao`), seguido do commit de documentação.
- `main` no remoto está defasada em relação à `develop`. Nenhum merge foi feito.
- Detalhes: seção **Investigação completa — porão, sótão e subterrâneo** do `README.md`. Ela inclui a tabela de enigmas, a narrativa provisória, as medições e os arquivos.
- Validação: `validar-niveis` 79/79; regressão térreo 164, superior 154, perfis 121, resolução 22 e 720 raios, todos aprovados. Sem erros de console.
- Desempenho (Médio 720p, Intel UHD): 60 FPS e nenhuma travada nos três níveis novos. Loop completo de regressão: 58,8 FPS, 1 travada (antes: 58,2 FPS, 1 travada).

## Decisões narrativas provisórias (aguardam revisão)

- **Projeto Mnemosine:** experimentos de apagamento e reescrita de memória no subterrâneo, iniciados em 23 de outubro.
- **Alarico:** patriarca citado no diário.
- **Lete:** rio do esquecimento; dá nome à palavra do compartimento e ao medalhão.
- Revelação final provisória em `scripts/sistemas/progressao.js` (`finalizar`).
- Textos de itens nos arquivos dos níveis (`prog.item(...)`).
- Códigos:

  | Enigma | Código |
  | --- | --- |
  | Gerador | Lua, Chave, Olho, Ampulheta |
  | Cofre particular | 2310 |
  | Compartimento | LETE |
  | Terminal | MNEMOSINE |
  | Câmara | 7, 3, 9 |

## Histórico

1. **Codex (sessão interrompida):** implementou a base da otimização: carregamento preparado, raycast em blocos, visibilidade por cômodo, orçamento de sombras, perfis e resolução dinâmica. Mediu a linha de base e parou antes do loop completo e do README.
2. **Claude, etapa 1:**
   - Validou e corrigiu o benchmark de partida.
   - Corrigiu o modo Automático (`SeletorAutomatico`).
   - Restaurou a sombra do lustre com a vaga de sombra compartilhada.
   - Documentou tudo.
   - Commit `06ce75e` autorizado.
3. **Claude, etapa 2:**
   - Física: rampas em x, vãos no piso e pisos negativos.
   - `caixaComVao`, usado no vão da cozinha e no teto do corredor.
   - Construtor de níveis (`scripts/mansao/niveis/`).
   - Três níveis com 20 ambientes.
   - Gerador 3D com painel, bobina e alavanca.
   - Progressão em oito capítulos.
   - Painel genérico de enigma, avisos narrativos e conclusão real.
   - Teste ponta a ponta `validar-niveis.mjs`.
   - Commits `0687de4` e de documentação autorizados; push para `origin/develop` autorizado em 08/12/2026.
4. **Correções durante a validação:**
   - Objetos bloqueando portas: trouxas no depósito, catraca, arquivo na sala final e cilindro sobre o vão do sótão.
   - Placas embutidas nas paredes.
   - Itens com coordenadas locais/mundo trocadas: bobina, terminal e ficha.
   - Iluminação fraca dos níveis.
   - Guarda-corpo da cozinha estreitando a porta da despensa.
   - Escada do sótão fechando o corredor junto à porta aberta da sala de costura: a escada foi deslocada para começar em x 21,25.

## Ambiente de teste

- Servidor: `python -m http.server 5500 --bind 127.0.0.1` na raiz do projeto.
- Navegador: Edge headless dedicado, `--remote-debugging-port=9222 --disable-extensions`.
- O `http.server` não desativa o cache. Após editar módulos, recarregue a página com cache desativado (CDP `Network.setCacheDisabled`) antes de testar.
- Execute um script por vez; todos usam a mesma página. Recarregue a página entre scripts: alguns ligam o modo de desenvolvimento e ele persiste.
- `validar-niveis.mjs` precisa da página **sem** `?modo=desenvolvimento`, para valerem as trancas.

## Pendências conhecidas

- Revisão da narrativa provisória (nomes, códigos e texto final).
- Salvamento opcional em `localStorage` / interface de persistência para Firebase: não implementado.
- Sem teste manual com mouse ou headset nos níveis novos.
- Cenografia procedural e mais simples que as referências. A escada do sótão é íngreme (~48°).
- Herdadas da etapa 1:
  - travadas ocasionais perto dos espelhos no Médio;
  - Alto e Ultra não medidos em GPU dedicada;
  - carregamento integral de 9–28 s.

- Arquivos locais não versionados, mantidos de propósito fora dos commits: capturas exploratórias em `capturas/desempenho/antes/`, `depois/`, `funcional-superior/18–27*.png`, `funcional-terreo/08-*` e `13-*`, e `capturas/desempenho/final-v2-parcial.json`. Nenhum é usado pelo jogo nem pela documentação. Decidir se devem ser apagados ou ignorados.

## Próximo passo exato (09/12/2026)

1. A responsável revisa a narrativa provisória e joga a partida completa no navegador real. Se quiser atalhos, use **Configurações → Desenvolvimento local**.
2. Aplicar as correções da revisão (textos, códigos, posição de itens) e repetir `validar-niveis.mjs` e a regressão.
3. Decidir se o salvamento em `localStorage` entra na próxima etapa.
4. Teste manual com mouse e, se possível, com headset.
5. Merge na `main` somente com autorização.
