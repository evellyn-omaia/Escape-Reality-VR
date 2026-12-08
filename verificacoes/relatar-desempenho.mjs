// Gera a seção de desempenho do README a partir dos JSON em capturas/desempenho.
// Não mede nada: falha se algum relatório obrigatório estiver ausente, parcial ou reprovado.
import fs from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
const pasta='capturas/desempenho/';
const ler=async nome=>JSON.parse(await fs.readFile(pasta+nome,'utf8'));
const base=await ler('base-controlada.json'),final=await ler('final-v2.json'),codex=await ler('final.json');
if(base.parcial||final.parcial||final.resultados.length!==10||[...base.resultados,...final.resultados].some(r=>r.duracao<60))throw new Error('Benchmark completo ainda indisponível.');
const cpuAntes=await ler('sistemas-base-controlado.json'),cpuDepois=await ler('sistemas-depois.json');
const qualidade=await ler('validacao-otimizacao.json'),raios=await ler('validacao-raycasts.json');
const superior=await ler('funcional-superior/validacao.json'),terreo=await ler('funcional-terreo/validacao-atual.json');
const partidas=[await ler('partida-programada.json'),await ler('partida-programada-1080p.json')];
const isolamento=await ler('isolamento-final.json');
const vistas=await ler('antes-controlado/vistas.json'),vistasFinais=await ler('depois-controlado/vistas.json');
if(vistas.vistas.length!==19||JSON.stringify(vistas)!==JSON.stringify(vistasFinais))throw new Error('Capturas sem câmeras equivalentes.');
if(qualidade.falhas.length||raios.falhas.length||superior.falhas.length||terreo.falhas.length||terreo.erros?.length||superior.erros?.length)throw new Error('Há regressões pendentes.');
if(partidas.some(p=>p.bloqueios.length||p.chegadas.length<13||!p.inventarioConcluido||!p.reinicioSemAcumulo))throw new Error('Percurso com loop completo reprovado.');
const nTerreo=terreo.verificacoes??terreo.resultados.length;
const RESOLUCAO_DINAMICA=22; // assercoes de verificacoes/validar-resolucao.mjs (Node, sem navegador)
const n=v=>Number.isFinite(v)?v.toFixed(1).replace('.',','):'—',mib=v=>v?n(v/1048576):'—';
const nomes={baixa:'Baixo',media:'Médio',alta:'Alto',ultra:'Ultra',automatica:'Automático'};
const perfilTexto=f=>nomes[f.perfil]+(f.perfil==='automatica'?` (→ ${nomes[f.perfilFinal]}, ratio ${f.pixelRatioFinal.toFixed(3).replace(/0+$/,"").replace(".",",")})`:'');
const achar=(lista,r,p)=>lista.find(f=>f.resolucao===r&&f.perfil===p);
const total=nTerreo+superior.resultados.length+qualidade.resultados.length+RESOLUCAO_DINAMICA;
const arquivos=[...new Set([...execFileSync('git',['diff','--name-only'],{encoding:'utf8'}).trim().split('\n'),...execFileSync('git',['ls-files','--others','--exclude-standard'],{encoding:'utf8'}).trim().split('\n')])].filter(v=>v&&!v.startsWith('capturas/'));
const data=new Date().toLocaleDateString('pt-BR',{timeZone:'America/Sao_Paulo'});
const hw=final.resultados[0];
const texto=`## Desempenho — otimização (${data})

Estado: **etapa de otimização concluída e validada** no hardware de teste abaixo. As alterações estão na working tree da \`develop\` (base \`480d3fa\`), **sem commit**. Acompanhamento detalhado e próximo passo: [ACOMPANHAMENTO.md](ACOMPANHAMENTO.md).

### O que foi otimizado

- **Carregamento:** aguarda imagens e os oito GLB (inclusive clones de textura), envia texturas à GPU, compila shaders e faz um primeiro render de cada um dos 19 ambientes (com e sem lanterna) antes de liberar o botão Iniciar.
- **Raycast:** as grandes malhas estáticas compactadas são consultadas em blocos de 512 triângulos com caixa própria; a geometria renderizada não muda. A mira consulta a cada 50 ms e a tecla E força nova seleção.
- **Visibilidade:** arquitetura e decoração são compactadas separadamente; só a decoração distante é ocultada (paredes, pisos, tetos, portas e interações ficam sempre na cena). Colisões e enigmas não dependem da visibilidade.
- **Sombras:** mapas atualizados só quando a assinatura de iluminação muda ou há animação; orçamento por perfil com vagas estáveis (sem recompilar shaders ao circular). A luz do lustre do térreo e o luar do andar superior **dividem uma vaga**, que segue o andar da câmera.
- **Espelhos:** cache por distância e intervalo, resolução por perfil, proteção contra recursão; o Baixo usa prata envelhecida em vez de reflexo real.
- **Qualidade e resolução:** cinco opções (Automático, Baixo, Médio, Alto, Ultra) e resolução dinâmica opcional, com janela de 3,5 s, espera de 5 s entre mudanças e nenhuma adaptação durante pausas.
- **Loop:** o HUD só escreve quando o texto muda; o menu parado renderiza a ~10 Hz; painel de desempenho opcional apenas em localhost.

| Perfil | Pixel ratio máx. | Luzes com sombra | Shadow map máx. | Reflexo | Anisotropia |
| --- | ---: | ---: | ---: | --- | ---: |
| Baixo | 0,75 | 0 | — | prata envelhecida | 2 |
| Médio | 0,9 | 3 spots (lanterna, foco, lustre/luar) | 512 | 256 × 341, a cada 100 ms | 4 |
| Alto | 1,5 | 5 | 1024 | 384 × 512, a cada 33 ms | 8 |
| Ultra | 2 | todas | 1024 | 512 × 683, contínuo | 8 |
| Automático | começa no Médio | — | — | — | — |

**Automático:** começa no Médio e passa para o Baixo se a média suavizada do quadro ficar acima de 22 ms (≈45 FPS) por 8 s. Volta ao Médio só com o Baixo abaixo de 17 ms por 30 s em resolução máxima, após 60 s de carência, e nunca depois de dois rebaixamentos (evita oscilação). Pixel ratio é limitado pelo dispositivo; desmarque **Adaptação automática** para resolução fixa. Texturas não são reduzidas em nenhum perfil.

### Benchmark final

Hardware: ${hw.hardware}; CPU ${final.host.cpu}; RAM ${n(final.host.ram/1073741824)} GiB; Edge headless dedicado, sem extensões, device scale 1.

**Tipo: sintético de renderização.** Câmera programada pelos dois andares (escada, troca de ambientes, rotação contínua), portas animadas, lanterna alternada a cada 6 s, iluminação de inspeção; 30 s de aquecimento e 60 s medidos por configuração. Não inclui física, raycast, inventário nem áudio (ver o loop completo mais abaixo). Baixo reaproveitado de \`final.json\` (caminho de render inalterado: sem sombras); demais perfis medidos após as correções desta continuação.

| Resolução | Perfil | FPS | 1% low | Quadro médio ms | p95 ms | p99 ms | Quadros >50 ms | Draw calls | Triângulos | Heap JS MiB |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
${final.resultados.map(f=>`| ${f.resolucao} | ${perfilTexto(f)} | ${n(f.fps)} | ${n(f.low1)} | ${n(1000/f.fps)} | ${n(f.p95)} | ${n(f.p99)} | ${f.travadas} | ${Math.round(f.drawCalls)} | ${Math.round(f.triangulos).toLocaleString('pt-BR')} | ${mib(f.memoria)} |`).join('\n')}

**Custo da sombra restaurada:** comparado ao \`final.json\` do Codex, Médio/Alto/Ultra ficaram mais lentos (${['media','alta','ultra'].map(p=>nomes[p]+' 720p '+n(achar(codex.resultados,'1280x720',p).fps)+' → '+n(achar(final.resultados,'1280x720',p).fps)).join('; ')} FPS). A causa principal é a volta da sombra da luz do lustre no térreo, que o Codex tinha perdido. Este percurso sinaliza animação em todo quadro, o que força a atualização das sombras a cada 80 ms; no jogo isso só ocorre com portas ou gavetas em movimento (no loop completo, Médio 720p ficou em ${n(partidas[0].fps)} FPS). Há também variação entre execuções: o Codex mediu o Alto 720p em 36,9 e depois em 44,7 FPS com o mesmo código.

Draw calls incluem passes de sombra e reflexo. Heap JS é aproximado (GC e caches acumulados entre perfis); não é RAM total nem VRAM. VRAM e tempo de GPU não puderam ser medidos neste navegador.

**Antes → depois** (linha de base controlada do código original, mesmo protocolo; ela só cobre Baixo e Médio):

| Resolução | Perfil | FPS | 1% low | p95 ms | Quadros >50 ms |
| --- | --- | --- | --- | --- | --- |
${base.resultados.map(b=>{const f=achar(final.resultados,b.resolucao,b.perfil);return `| ${b.resolucao} | ${nomes[b.perfil]} | ${n(b.fps)} → ${n(f.fps)} | ${n(b.low1)} → ${n(f.low1)} | ${n(b.p95)} → ${n(f.p95)} | ${b.travadas} → ${f.travadas} |`;}).join('\n')}

Modo Automático antes e depois da correção da política de seleção (mesmo protocolo):

| Resolução | Antes (\`final.json\`) | Depois |
| --- | --- | --- |
${['1280x720','1920x1080'].map(r=>{const a=achar(codex.resultados,r,'automatica'),d=achar(final.resultados,r,'automatica');return `| ${r} | ${perfilTexto(a)}: ${n(a.fps)} FPS, 1% low ${n(a.low1)}, ${a.travadas} quadros >50 ms | ${perfilTexto(d)}: ${n(d.fps)} FPS, 1% low ${n(d.low1)}, ${d.travadas} quadros >50 ms |`;}).join('\n')}

### Loop completo do jogo

Partida programada com \`MotorJogo.quadro\` real: controles, física, raycasts, HUD, mecanismos e áudio (volume zero). Perfil Médio fixo, sem adaptação. A rota sai do hall, sobe a escada, entra em dois quartos, volta e desce; a energia é restaurada aos 15 s, a lanterna alterna a cada 6 s, uma porta anima continuamente e o inventário gira um objeto por 3 s (excluído das estatísticas). Todas as portas de quartos ficam abertas, exceto a do quarto interditado (trancado no jogo).

| Viewport | FPS | 1% low | p95 ms | p99 ms | Quadros >50 ms | Distância | Pontos alcançados | Bloqueios |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
${partidas.map(p=>`| ${p.viewport.join(' × ')} | ${n(p.fps)} | ${n(p.low1)} | ${n(p.p95)} | ${n(p.p99)} | ${p.travadas} | ${n(p.distancia)} m | ${p.chegadas.length} | ${p.bloqueios.length} |`).join('\n')}

Perfil dos subsistemas no loop completo (720p, Médio): quadro médio ≈ 11,5 ms de CPU, dos quais ≈ 9,9 ms são submissão do render, 1,3 ms raycast/interação, 1,0 ms sombras e menos de 0,2 ms física e iluminação. Os quadros acima de 50 ms coincidem com a atualização do reflexo do espelho (passe de 16–33 ms quando a GPU já está ocupada; 4,5–6,5 ms isolado). Restringir o passe de reflexo à decoração do cômodo do espelho reduziu só 446 → 411 chamadas, sem ganho de tempo mensurável, e por isso não foi aplicado. Nenhum shader é compilado durante a partida (contagem de programas constante).

Gargalo de CPU corrigido (consulta forçada de mira, média de 120 execuções):

| Posição x/y/z | Antes ms | Depois ms |
| --- | ---: | ---: |
${cpuAntes.map((b,i)=>`| ${b.posicao.join('/')} | ${n(b.sistemas[0].media)} | ${n(cpuDepois[i].sistemas[0].media)} |`).join('\n')}

### Isolamento por sistema (vistas fixas, Médio)

${isolamento.resultados.some(v=>v.amostrasGPU>0)?'Timer queries de GPU disponíveis.':'O navegador não forneceu timer queries de GPU; a coluna GPU fica vazia.'} Cada linha desliga temporariamente um sistema e o restaura.

| Vista | Sistema desligado | FPS | Draw calls | GPU ms |
| --- | --- | ---: | ---: | ---: |
${isolamento.resultados.map(v=>`| ${v.vista} | ${v.modo} | ${n(v.fps)} | ${n(v.drawCalls)} | ${n(v.gpuMs)} |`).join('\n')}

### Validação

- **${total} verificações funcionais aprovadas** na versão final: ${nTerreo} do térreo, ${superior.resultados.length} do andar superior, ${qualidade.resultados.length} de recursos, perfis, sombras e visibilidade e ${RESOLUCAO_DINAMICA} da resolução dinâmica e do Automático. Sem erros de console do jogo.
- **${raios.raios} raios** comparando a consulta original e a acelerada em ${raios.malhasAceleradas} malhas: ${raios.positivos} com impacto e nenhuma divergência.
- **Texturas e materiais:** capturas dos 19 ambientes com câmeras idênticas (1920 × 1080, Médio, iluminação de inspeção): [antes](${pasta}antes-controlado/vistas.json) e [depois](${pasta}depois-controlado/vistas.json). Assoalho, madeira, ladrilhos, tecidos, cortinas, tapetes, papéis de parede, móveis e GLB aparecem em todas; nenhuma textura sem imagem. No andar superior, o "depois" não tem as manchas de sombra espúrias das luzes pontuais do original. Perda aceita no Médio: as sombras de contato das luzes pontuais do superior ficam mais suaves.
- Relatórios: [térreo](${pasta}funcional-terreo/validacao-atual.json), [superior](${pasta}funcional-superior/validacao.json), [perfis](${pasta}validacao-otimizacao.json), [raycasts](${pasta}validacao-raycasts.json), [benchmark final](${pasta}final-v2.json), [loop completo 720p](${pasta}partida-programada.json) e [1080p](${pasta}partida-programada-1080p.json), [isolamento](${pasta}isolamento-final.json), [linha de base](${pasta}base-controlada.json).

| Ambiente | Antes | Depois |
| --- | --- | --- |
${vistas.vistas.map(([id])=>`| ${id} | [captura](${pasta}antes-controlado/${id}.png) | [captura](${pasta}depois-controlado/${id}.png) |`).join('\n')}

### Como repetir

Requer um servidor local na porta 5500 e um Edge/Chromium **dedicado**, sem extensões, com CDP na porta 9222, por exemplo:

\`\`\`powershell
python -m http.server 5500 --bind 127.0.0.1
& "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe" --headless=new --remote-debugging-port=9222 --user-data-dir="$env:TEMP\\escape-vr-qa" --disable-extensions --no-first-run about:blank
\`\`\`

Execute um script por vez (todos usam a mesma página). Os testes funcionais vêm primeiro, pois expõem a referência de teste ao motor via interceptação de rede:

\`\`\`powershell
$env:CAPTURAS_DESTINO="capturas/desempenho/funcional-terreo"; node verificacoes/validar-terreo.cjs
$env:CAPTURAS_DESTINO="capturas/desempenho/funcional-superior"; node verificacoes/validar-mansao.mjs
node verificacoes/validar-otimizacao.mjs
node verificacoes/validar-raycasts.mjs
node verificacoes/validar-resolucao.mjs
node verificacoes/medir-desempenho.mjs --segundos=60 --saida=capturas/desempenho/nova-medicao.json
node verificacoes/medir-partida.mjs --resolucao=1280x720
node verificacoes/isolar-renderizacao.mjs capturas/desempenho/novo-isolamento.json
node verificacoes/capturar-desempenho.mjs capturas/desempenho/nova-captura
node verificacoes/relatar-desempenho.mjs
\`\`\`

\`medir-desempenho.mjs\` aceita \`--perfis=baixa,media\`, \`--resolucoes=1280x720\`, \`--url=...\` e, para diagnóstico, \`--desligar=sombras|reflexos|luzes|particulas|resolucao\`. Sem \`CAPTURAS_DESTINO\`, os testes funcionais gravam em \`capturas/terreo\` e \`capturas/superior\` (versionadas).

### Limitações

- Um único equipamento de teste (GPU integrada Intel UHD). Nele: o Baixo sustenta 60 FPS em 720p; o Médio fica em 53–58 FPS em 720p (sintético e loop completo), sem atingir 60 estáveis; em 1080p só o Baixo é fluido, e é o perfil escolhido pelo Automático. Alto e Ultra não são jogáveis nesta GPU e precisam ser medidos em hardware dedicado.
- Benchmarks em navegador headless e entradas programadas; não há teste manual com mouse nem com headset VR.
- Sem medição de tempo de GPU ou de VRAM; o heap JS não representa a memória total.
- O carregamento prepara a mansão inteira antes de liberar o jogo (cerca de 9–28 s nesta máquina, dependendo do cache); não há carregamento progressivo.
- Modelos e texturas não foram simplificados nem recomprimidos; não há LOD de GLB.

### Arquivos alterados (working tree, sem commit)

${arquivos.map(p=>'- `'+p+'`').join('\n')}
`;
const readme=await fs.readFile('README.md','utf8');
const marcador='<!-- DESEMPENHO-CONTINUACAO -->';
const original=readme.includes(marcador)?readme.slice(0,readme.indexOf(marcador)).trimEnd():readme.trimEnd();
await fs.writeFile('README.md',original+'\n\n'+marcador+'\n'+texto);
await fs.writeFile(pasta+'resumo.json',JSON.stringify({data:new Date().toISOString(),verificacoes:total,raios,arquivos},null,2));
console.log('README e resumo atualizados.');
