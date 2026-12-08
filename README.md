# Escape Reality VR — A Mansão dos Esquecidos

Jogo de investigação em Three.js, JavaScript, HTML e CSS. O térreo contém 11 ambientes e o andar superior contém os oito ambientes do nível 04, conectados fisicamente pela escadaria e pelo mezanino. Abaixo da cozinha fica o porão; do porão, um túnel leva ao subterrâneo; um alçapão no fim do corredor dos quartos leva ao sótão. A investigação tem oito capítulos, do escritório inicial até a conclusão no subterrâneo.

## Executar

Abra `index.html` pelo Live Server. Three.js 0.170.0 é carregado por CDN; modelos e texturas são locais. Não há novas dependências para instalar.

Alternativa com Python já instalado:

```powershell
python -m http.server 5500 --bind 127.0.0.1
```

Abra http://127.0.0.1:5500. Os testes automatizados usam essa porta.

## Controles

WASD: caminhar; mouse: olhar; Shift: correr; Ctrl: agachar; E: interagir; F: lanterna; I: inventário; R: inspecionar; H: pistas; Esc: pausar.

## Energia e desenvolvimento local

`scripts/sistemas/energia.js` centraliza a disponibilidade elétrica e os interruptores dos 19 ambientes. Uma nova partida começa sem energia e com os interruptores desligados. Acioná-los apresenta “Não há energia elétrica.” A lanterna funciona independentemente; luar, velas e lareira preservam sua iluminação residual.

O gerador do porão chama `energia.restaurar(['corredor'])`: a energia fica disponível, o corredor dos quartos acende automaticamente e os demais ambientes continuam apagados até o jogador usar os interruptores. `energia.restaurar()` sem argumentos mantém o comportamento anterior (nenhum ambiente aceso).

Em **Configurações → Desenvolvimento local**, ative **Liberar acessos para inspeção** e depois **Iluminação total da mansão**. Esse controle utiliza fontes locais, sem alterar a exposição. Desativá-lo restaura a condição elétrica anterior. Os interruptores ficam protegidos contra mudanças enquanto a inspeção está ativa. **Aplicar trancas originais** continua disponível.

O controle de iluminação não reinicia a investigação nem altera enigmas. A troca do modo de acesso mantém o comportamento anterior de reiniciar a investigação; sair desse modo também desativa a iluminação de inspeção. Esses controles só são criados em localhost, 127.0.0.1 ou ::1.

`energia.serializar()` e `energia.carregar(dados)` fornecem os estados de partida; a sobrescrita de desenvolvimento fica fora desses dados. Ainda não existe persistência de partida/Firebase para integrar esses estados.

## Andar superior e capturas

O piso fica a 3,64 m, acima dos tetos do térreo. A escada existente foi ajustada para 23 degraus. O desembarque permanece no mezanino, conectado ao corredor por uma abertura superior no hall. O vazio sobre o hall foi preservado.

| Ambiente | Elementos principais | Captura 1600 × 900 |
| --- | --- | --- |
| 18. Corredor dos quartos | Passadeira, retratos, aparadores, vasos, relógio de pêndulo, lustres e alçapão do sótão | [Corredor](capturas/superior/18-corredor.png) |
| 19. Quarto principal | Cama com dossel, cortinas, criados-mudos, candelabros, guarda-roupa, penteadeira, espelho, baú e poltrona | [Principal](capturas/superior/19-principal.png) |
| 20. Quarto infantil | Cama menor, estrelas, desenhos, boneca, ursos, cavalinho, blocos, mesa, cadeiras, livros e caixa de música | [Infantil](capturas/superior/20-infantil.png) |
| 21. Quarto de hóspedes | Roupa de cama verde, luminárias, guarda-roupa, escrivaninha, cadeira, espelho, baú e mala | [Hóspedes](capturas/superior/21-hospedes.png) |
| 22. Banheiro antigo | Banheira com interior e pés, torneiras, pia, espelho com reflexo, vaso com caixa alta, armário, frascos e toalheiro | [Banheiro](capturas/superior/22-banheiro.png) |
| 23. Escritório particular | Escrivaninha, documentos, mapa, estantes, globo, arquivo, cofre, relógio e poltrona | [Escritório](capturas/superior/23-particular.png) |
| 24. Sala de costura | Máquina com volante, agulha e pedal, manequins, vestidos, carretéis, rolos, molde, tesoura e cesto | [Costura](capturas/superior/24-costura.png) |
| 25. Quarto interditado | Interior mobiliado, lençóis sobre móveis, quadro torto, fragmentos, documentos, tábuas e corrente | [Interditado](capturas/superior/25-interditado.png) |

Comparação da mesma vista: [sem energia](capturas/superior/26-comparativo-escuro.png) e [iluminação de desenvolvimento](capturas/superior/27-comparativo-iluminado.png).

As sete portas usam mecanismos animados, identificadores por ambiente e colisão da folha. O quarto interditado começa trancado, com proteção central por área; suas tábuas acompanham a folha quando aberta em desenvolvimento. O jardim de inverno mantém sua tranca independente no térreo.

Baús e gavetas possuem mecanismos reaproveitáveis. Guarda-roupas, brinquedos, caixa de música, arquivo e cofre recebem metadados `preparacaoEnigma`, com identificador e tipo. Esses metadados preparam o planejamento posterior; não representam enigmas concluídos nem documentos já coletáveis. O cofre superior não reutiliza a combinação do escritório inicial.

## Arquivos desta continuação

Novos arquivos:

- `scripts/sistemas/energia.js`: estado elétrico, materiais emissivos e inspeção temporária.
- `scripts/mansao/superior/planta.js`: dimensões e identificação dos ambientes.
- `scripts/mansao/superior/arquitetura.js`: estrutura, portas, janelas e acabamentos.
- `scripts/mansao/superior/mobiliario.js`: camas, tecidos, baús, escrivaninhas, brinquedos e manequins.
- `scripts/mansao/superior/quartos.js`: decoração dos quatro quartos.
- `scripts/mansao/superior/ambientes.js`: corredor, banheiro, escritório e costura.
- `scripts/mansao/superior/espelhos.js`: molduras e refletor do banheiro.
- `scripts/mansao/superior/iluminacao.js`: interruptores, fontes locais e sombras.
- `scripts/mansao/superior/andar-superior.js`: integração dos módulos.
- `verificacoes/validar-mansao.mjs` e `verificacoes/validar-terreo.cjs`: testes no navegador e evidências.

Integrações modificadas: `scripts/motor/motor-jogo.js`, `scripts/motor/fisica.js`, `scripts/objetos/mecanismo.js`, `scripts/sistemas/interacao.js`, `scripts/sistemas/acessos.js`, `scripts/mansao/gerenciador-mansao.js`, `scripts/mansao/terreo/cenografia.js`, `scripts/mansao/terreo/estrutura-superior.js` e `scripts/mansao/terreo/planta.js`.

Essas alterações foram registradas no commit `480d3fa` da `develop`.

## Validação realizada

Execução pelo Live Server em http://127.0.0.1:5500 com Microsoft Edge e automação CDP, usando apenas recursos nativos do Node.js. Resultado: **318 verificações aprovadas**, sem erros de console ou falhas HTTP de recursos registradas.

- [Térreo: 164 verificações](capturas/terreo/validacao-atual.json): enigma completo do escritório, inventário, interação com E, portas, trancas, circulação, escada e configuração local. Inclui 2.904 raios nas bordas das portas. No refletor do lavabo, 196.608 pixels apresentaram cor e 194.927 mudaram entre duas posições de câmera.
- [Andar superior: 154 verificações](capturas/superior/validacao.json): energia e serialização, inspeção sem modificar estados, 19 ambientes elétricos, oito interruptores com raycast e E, pisos, portas, animações, vedação, circulação contínua nos oito ambientes, subida/descida e reflexo superior renderizado e atualizado com a câmera.
- Dez capturas do andar superior, inspecionadas visualmente, incluindo a comparação escuro/iluminado. A sintaxe JavaScript dos módulos e `git diff --check` também foram verificados.

Problemas corrigidos: móvel bloqueando a entrada do escritório particular; aproximação do interruptor da sala de estar sobreposta a uma poltrona; duas pequenas frestas junto ao piso da porta inicial; orientação invertida das faces dos tecidos; sombras excessivas de fontes dentro dos lustres; escala inadequada da passadeira e do assoalho do corredor. O teste de vedação superior também foi corrigido para incluir os batentes transferidos pela compactação para a geometria estática.

Para repetir, use Node.js com WebSocket nativo (a validação utilizou Node 24), Live Server na porta 5500 e um navegador Chromium de teste com depuração remota na porta 9222. Execute um script por vez:

```powershell
node verificacoes/validar-terreo.cjs
node verificacoes/validar-mansao.mjs
```

Os scripts expõem o motor apenas por interceptação de rede na sessão CDP de teste. Essa exposição não foi adicionada ao código publicado. As capturas são produzidas primeiro em uma pasta temporária para evitar o recarregamento do Live Server durante a coleta.

## Limitações e próximos trabalhos

Há diferenças visuais relevantes em relação às referências: tecidos, ornamentos, brinquedos e pequenos objetos são procedurais e mais simples; os ambientes compartilham a base de acabamentos; algumas sombras permanecem duras. Não há fidelidade visual exata às imagens. Os espelhos decorativos usam materiais metálicos; banheiro superior e lavabo possuem reflexão local em tempo real.

A resolução dos reflexos, o orçamento de sombras e o pixel ratio agora dependem do perfil de qualidade. A iluminação reutiliza fontes próximas e atualiza as sombras apenas quando a iluminação muda ou há animação. Benchmarks, validações e limitações de desempenho estão na seção **Desempenho — otimização** ao final deste arquivo. Não houve teste com headset VR.

Persistência, multiplayer, ranking e conquistas continuam pendentes. A abertura do quarto interditado ainda precisa de planejamento narrativo. Porão, gerador, sótão e subterrâneo estão descritos na seção **Investigação completa** abaixo.

## Investigação completa — porão, sótão e subterrâneo

Estado: implementada, validada por testes automáticos e publicada na `develop` (commit `0687de4`). A narrativa é provisória e ainda não houve partida manual completa.

A partida agora vai do escritório inicial até uma conclusão real no subterrâneo. A ordem é: escritório → térreo → porão → gerador → andar superior → sótão → subterrâneo → enigma final → conclusão.

### Níveis novos

| Nível | Acesso | Ambientes | Identidade |
| --- | --- | --- | --- |
| Porão (y = −3,4 m) | Alçapão com cadeado no piso da cozinha. Escada com corrimão e poço com paredes. | Corredor do porão, sala do gerador, oficina de manutenção, depósito, adega, arquivo antigo, sala técnica e acesso bloqueado ao subterrâneo | Tijolo, concreto, tubulações, caixotes, barris, estantes, armários elétricos |
| Sótão (y = 7,1 m) | Alçapão do corredor dos quartos (lado leste), com escada íngreme de madeira | Sótão principal, depósito de objetos antigos, arquivo familiar, quarto de objetos esquecidos e compartimento secreto | Madeira envelhecida, tesouras do telhado, lençóis, janelas redondas com luar e poeira em suspensão |
| Subterrâneo (y = −6,4 m) | Porta reforçada no extremo oeste do porão e túnel em rampa | Túnel de entrada, corredor de segurança, sala de controle, arquivo de pesquisas, laboratório experimental, câmara de experimentos e sala final | Concreto, metal, telas, cilindros de contenção e portas deslizantes |

Todos os ambientes têm piso, teto, paredes com colisão, portas com vãos e mobiliário. Não há salas vazias.

### Capítulos e enigmas

Cada enigma fica em `scripts/sistemas/enigmas.js` com identificador, objetivo, capítulo e três pistas (penalidades de 15, 30 e 60 s). A validação fica no nível correspondente. A conclusão atualiza o objetivo atual, mostra o aviso “Enigma concluído” e libera a consequência.

| Cap. | Id | Objetivo | Solução lógica | Consequência |
| --- | --- | --- | --- | --- |
| 1 | `quadro` … `chave-saida`, `saida` | Enigmas originais do escritório | Inalterados | Libera o hall e o térreo |
| 2 | `chave-porao` | Encontrar a chave do alçapão | A etiqueta do cadeado fala em conservas: o caixote da despensa guarda a chave | Chave no inventário |
| 2 | `porao` | Descer ao porão | Usar a chave no alçapão da cozinha | Libera a escada |
| 3 | `bobina` | Peça que falta no gerador | Bobina de ignição na bancada da oficina | Destrava o painel |
| 3 | `caderno-zelador` | Sequência do painel | O caderno do arquivo antigo cita Lua, Chave, Olho e Ampulheta | Informação |
| 3 | `gerador` | Restaurar a energia | Com a bobina, ajustar os quatro seletores e acionar a alavanca | `energia.restaurar(['corredor'])`, indicadores verdes, volante girando e som |
| 4 | `diario` | Passado da família | Diário no quarto principal: “a combinação é o dia e o mês em que tudo começou” (23 de outubro) | Informação |
| 4 | `cofre-particular` | Abrir o cofre do escritório particular | 2310 (não repete o código do escritório inicial) | Chave do sótão |
| 5 | `sotao` | Abrir o alçapão do sótão | Chave do sótão | Alçapão abre e a escada é liberada |
| 5 | `retratos` | Revelar os quadros cobertos | Retirar quatro lençóis: cada retrato tem algarismo romano e letra | Letras I-L, II-E, III-T e IV-E |
| 5 | `compartimento` | Abrir o compartimento secreto | Letras na ordem dos algarismos: LETE (a plaqueta diz “o que se bebe para esquecer”) | O painel desliza; medalhão |
| 6 | `subterraneo` | Destravar o acesso | Energia restaurada + medalhão na porta reforçada | Porta desliza e o túnel é liberado |
| 7 | `relatorio` | Arquivo de pesquisas | Relatório cita o Projeto Mnemosine e o terminal | Informação |
| 7 | `terminal` | Terminal da sala de controle | Digitar MNEMOSINE | Libera a câmara |
| 7 | `protocolo` | Protocolo de estabilização | Ficha na bancada do laboratório | Informação |
| 7 | `camara` | Estabilizar a câmara | Frequência 7, Intensidade 3, Fase 9 | Libera a sala final |
| 8 | `revelacao` | Concluir a investigação | Tocar o núcleo de memória | Conclusão real |

Sem adivinhação: cada código ou sequência aparece em um item do inventário ou no cenário. Fora de ordem não há bloqueio permanente: o painel do gerador abre sem a bobina, mas fica desabilitado e informa a peça que falta. A porta do subterrâneo informa se falta energia ou o medalhão. As portas lacradas dizem onde fica a liberação. Nenhum item é consumido.

### Conclusão e interface

- O núcleo de memória congela o cronômetro, pausa os controles e mostra a tela de conclusão: enigmas concluídos, pistas usadas, penalidade, tempo real e tempo final, com **Nova investigação** e **Voltar ao menu**.
- O HUD mostra `Capítulo N · objetivo · H: pistas`. Também há avisos para acesso bloqueado, enigma concluído e energia restaurada.
- `#painel-enigma` é um painel genérico (texto ou seletores) no estilo do cofre. `#aviso-narrativo` exibe as mensagens narrativas.
- **Nova investigação** reinicia trancas, energia, itens escondidos, lençóis dos retratos, portas e enigmas.

### Narrativa provisória (para revisão)

Estes elementos são escolhas provisórias, documentadas para aprovação:

- **Projeto Mnemosine:** organização que, a partir de 23 de outubro, conduziu no subterrâneo experimentos para apagar e reescrever memórias dos moradores.
- **Alarico:** nome do patriarca citado no diário.
- **Lete:** o rio do esquecimento, usado na palavra do compartimento e no medalhão.
- Texto final: “os moradores não desapareceram da mansão — tiveram suas memórias apagadas e reescritas…”.
- Códigos: 2310 (cofre particular), LETE (compartimento), MNEMOSINE (terminal), 7-3-9 (câmara), Lua-Chave-Olho-Ampulheta (gerador).

### Desempenho dos níveis novos

Os níveis reutilizam os sistemas existentes:

- compactação de geometria estática por material (`compactarCenario`);
- decoração separada da arquitetura e ocultada por distância (11/13 m, histerese);
- materiais compartilhados e texturas PBR já carregadas, sem texturas novas;
- iluminação com **duas** luzes pontuais sem sombra, reposicionadas nas âncoras mais próximas e ativas, filtradas pela altura da câmera. Intensidade zero, não `visible=false`: a contagem de luzes nos shaders não muda.

Abaixo do térreo, o andar superior e os cômodos do térreo (exceto a cozinha) ficam ocultos. No sótão, o térreo fica oculto e do superior resta apenas o corredor.

Medição rápida (Edge headless, Intel UHD integrada, Médio, 1280 × 720, câmera em movimento por 9 s em cada ponto): 60 FPS (limite do VSync), p95 de 16,9–17 ms e nenhum quadro acima de 50 ms em porão, sótão e subterrâneo. São 13–248 chamadas de desenho, contra 537 no hall. Os shaders dos níveis são preparados no carregamento: entrar nos três níveis não compila programas novos (108 antes e depois). O loop completo de regressão (`medir-partida.mjs`, Médio 720p) mediu 58,8 FPS e 1 travada, contra 58,2 FPS e 1 travada antes dos níveis.

### Validação

`node verificacoes/validar-niveis.mjs` executa a partida pela física real (`Fisica.mover`), pelas ações de interação e pelos formulários dos painéis. Resultado: **79/79** ([relatório](capturas/desempenho/validacao-niveis.json)). Ele cobre:

- trancas iniciais e acesso e saída de cada nível pelas escadas e pelo túnel;
- colisões das paredes, portas lacradas e guarda-corpo;
- inventário;
- gerador com respostas erradas e certas, corredor aceso automaticamente, demais cômodos apagados, interruptores habilitados e inspeção independente;
- todos os enigmas com respostas erradas recusadas;
- conclusão com cronômetro congelado;
- reinício completo e ausência de erros de página.

Regressão após os níveis: térreo 164/164, superior 154/154, perfis 121/121, resolução 22/22 e 720 raios sem divergência. O teste do superior passou a contar nove áreas de bloqueio no piso 3,64 m (oito cômodos + trava da escada do sótão).

### Arquivos

Novos:

- `scripts/mansao/niveis/construtor.js`: salas, materiais, luzes e interações.
- `scripts/mansao/niveis/porao.js`, `sotao.js`, `subterraneo.js` e `niveis.js`.
- `scripts/sistemas/progressao.js`: painel de enigma, avisos e conclusão.
- `verificacoes/validar-niveis.mjs`.

Alterados:

- `scripts/motor/fisica.js`: rampas em x, vãos no piso e níveis abaixo de zero.
- `scripts/motor/motor-jogo.js`.
- `scripts/sistemas/energia.js`, `acessos.js`, `enigmas.js` e `interacao.js`.
- `scripts/mansao/gerenciador-mansao.js`.
- `scripts/mansao/terreo/cenografia.js` (`caixaComVao`) e `planta.js` (vão da cozinha).
- `scripts/mansao/superior/arquitetura.js` (vão e alçapão), `andar-superior.js` e `iluminacao.js`.
- `estilos/global.css` e `verificacoes/validar-mansao.mjs`.

### Limitações desta etapa

- Cenografia procedural e mais simples que as referências.
- A escada do sótão é íngreme (cerca de 48°) para não bloquear a passagem ao lado da porta da sala de costura.
- O salvamento em `localStorage` (opcional) não foi implementado.
- Não houve teste manual com mouse nem com headset.
- A narrativa é provisória.

<!-- DESEMPENHO-CONTINUACAO -->
## Desempenho — otimização (07/12/2026)

Estado: **etapa de otimização concluída e validada** no hardware de teste abaixo. As alterações foram registradas na `develop` no commit `06ce75e` e publicadas no GitHub. Acompanhamento detalhado e próximo passo: [ACOMPANHAMENTO.md](ACOMPANHAMENTO.md).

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

Hardware: ANGLE (Intel, Intel(R) UHD Graphics (0x000046B3) Direct3D11 vs_5_0 ps_5_0, D3D11); CPU 12th Gen Intel(R) Core(TM) i3-1215U; RAM 11,7 GiB; Edge headless dedicado, sem extensões, device scale 1.

**Tipo: sintético de renderização.** Câmera programada pelos dois andares (escada, troca de ambientes, rotação contínua), portas animadas, lanterna alternada a cada 6 s, iluminação de inspeção; 30 s de aquecimento e 60 s medidos por configuração. Não inclui física, raycast, inventário nem áudio (ver o loop completo mais abaixo). Baixo reaproveitado de `final.json` (caminho de render inalterado: sem sombras); demais perfis medidos após as correções desta continuação.

| Resolução | Perfil | FPS | 1% low | Quadro médio ms | p95 ms | p99 ms | Quadros >50 ms | Draw calls | Triângulos | Heap JS MiB |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1280x720 | Baixo | 60,0 | 58,7 | 16,7 | 16,8 | 17,0 | 0 | 475 | 860.790 | 537,4 |
| 1280x720 | Médio | 53,1 | 20,0 | 18,8 | 33,3 | 49,9 | 15 | 636 | 1.459.443 | 263,3 |
| 1280x720 | Alto | 33,1 | 12,8 | 30,2 | 50,1 | 66,8 | 148 | 837 | 2.188.577 | 256,4 |
| 1280x720 | Ultra | 23,4 | 9,1 | 42,7 | 83,4 | 100,1 | 441 | 1272 | 3.701.360 | 295,1 |
| 1280x720 | Automático (→ Baixo, ratio 0,75) | 58,5 | 29,9 | 17,1 | 16,9 | 33,4 | 0 | 468 | 852.905 | 264,3 |
| 1920x1080 | Baixo | 54,9 | 27,0 | 18,2 | 33,3 | 33,5 | 3 | 464 | 843.315 | 270,0 |
| 1920x1080 | Médio | 37,2 | 13,1 | 26,9 | 50,1 | 66,8 | 143 | 646 | 1.524.539 | 290,1 |
| 1920x1080 | Alto | 26,7 | 9,6 | 37,5 | 66,8 | 100,0 | 324 | 905 | 2.380.661 | 285,0 |
| 1920x1080 | Ultra | 20,7 | 8,0 | 48,2 | 83,5 | 116,4 | 497 | 1310 | 3.781.819 | 264,3 |
| 1920x1080 | Automático (→ Baixo, ratio 0,725) | 56,0 | 27,1 | 17,9 | 33,3 | 33,4 | 2 | 468 | 845.409 | 267,4 |

**Custo da sombra restaurada:** comparado ao `final.json` do Codex, Médio/Alto/Ultra ficaram mais lentos (Médio 720p 55,4 → 53,1; Alto 720p 44,7 → 33,1; Ultra 720p 30,6 → 23,4 FPS). A causa principal é a volta da sombra da luz do lustre no térreo, que o Codex tinha perdido. Este percurso sinaliza animação em todo quadro, o que força a atualização das sombras a cada 80 ms; no jogo isso só ocorre com portas ou gavetas em movimento (no loop completo, Médio 720p ficou em 58,2 FPS). Há também variação entre execuções: o Codex mediu o Alto 720p em 36,9 e depois em 44,7 FPS com o mesmo código.

Draw calls incluem passes de sombra e reflexo. Heap JS é aproximado (GC e caches acumulados entre perfis); não é RAM total nem VRAM. VRAM e tempo de GPU não puderam ser medidos neste navegador.

**Antes → depois** (linha de base controlada do código original, mesmo protocolo; ela só cobre Baixo e Médio):

| Resolução | Perfil | FPS | 1% low | p95 ms | Quadros >50 ms |
| --- | --- | --- | --- | --- | --- |
| 1280x720 | Baixo | 56,9 → 60,0 | 9,5 → 58,7 | 16,8 → 16,8 | 2 → 0 |
| 1280x720 | Médio | 27,2 → 53,1 | 1,0 → 20,0 | 50,1 → 33,3 | 108 → 15 |
| 1920x1080 | Baixo | 57,3 → 54,9 | 26,8 → 27,0 | 17,0 → 33,3 | 2 → 3 |
| 1920x1080 | Médio | 21,8 → 37,2 | 1,6 → 13,1 | 66,8 → 50,1 | 328 → 143 |

Modo Automático antes e depois da correção da política de seleção (mesmo protocolo):

| Resolução | Antes (`final.json`) | Depois |
| --- | --- | --- |
| 1280x720 | Automático (→ Médio, ratio 0,9): 55,0 FPS, 1% low 25,1, 4 quadros >50 ms | Automático (→ Baixo, ratio 0,75): 58,5 FPS, 1% low 29,9, 0 quadros >50 ms |
| 1920x1080 | Automático (→ Médio, ratio 0,85): 37,9 FPS, 1% low 14,2, 126 quadros >50 ms | Automático (→ Baixo, ratio 0,725): 56,0 FPS, 1% low 27,1, 2 quadros >50 ms |

### Loop completo do jogo

Partida programada com `MotorJogo.quadro` real: controles, física, raycasts, HUD, mecanismos e áudio (volume zero). Perfil Médio fixo, sem adaptação. A rota sai do hall, sobe a escada, entra em dois quartos, volta e desce; a energia é restaurada aos 15 s, a lanterna alterna a cada 6 s, uma porta anima continuamente e o inventário gira um objeto por 3 s (excluído das estatísticas). Todas as portas de quartos ficam abertas, exceto a do quarto interditado (trancado no jogo).

| Viewport | FPS | 1% low | p95 ms | p99 ms | Quadros >50 ms | Distância | Pontos alcançados | Bloqueios |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1280 × 720 | 58,2 | 25,9 | 16,9 | 33,4 | 1 | 119,2 m | 20 | 0 |
| 1920 × 1080 | 42,3 | 19,4 | 33,5 | 50,1 | 35 | 119,1 m | 20 | 0 |

Perfil dos subsistemas no loop completo (720p, Médio): quadro médio ≈ 11,5 ms de CPU, dos quais ≈ 9,9 ms são submissão do render, 1,3 ms raycast/interação, 1,0 ms sombras e menos de 0,2 ms física e iluminação. Os quadros acima de 50 ms coincidem com a atualização do reflexo do espelho (passe de 16–33 ms quando a GPU já está ocupada; 4,5–6,5 ms isolado). Restringir o passe de reflexo à decoração do cômodo do espelho reduziu só 446 → 411 chamadas, sem ganho de tempo mensurável, e por isso não foi aplicado. Nenhum shader é compilado durante a partida (contagem de programas constante).

Gargalo de CPU corrigido (consulta forçada de mira, média de 120 execuções):

| Posição x/y/z | Antes ms | Depois ms |
| --- | ---: | ---: |
| 0/1.7/8 | 34,8 | 0,9 |
| -7.5/1.7/6.5 | 11,0 | 0,7 |
| 0/5.34/1.5 | 30,0 | 0,8 |
| 7.5/5.34/6.5 | 34,0 | 1,1 |

### Isolamento por sistema (vistas fixas, Médio)

Timer queries de GPU disponíveis. Cada linha desliga temporariamente um sistema e o restaura.

| Vista | Sistema desligado | FPS | Draw calls | GPU ms |
| --- | --- | ---: | ---: | ---: |
| hall | base | 59,8 | 352,0 | 10,3 |
| hall | sombras | 60,0 | 203,0 | 10,0 |
| hall | reflexos | 60,0 | 351,5 | 10,4 |
| hall | luzes | 60,0 | 351,5 | 9,7 |
| hall | pbr | 60,0 | 351,5 | 7,6 |
| hall | particulas | 60,0 | 353,0 | 10,2 |
| hall | resolucao | 60,0 | 351,5 | 9,5 |
| hall | decoracao | 59,8 | 242,1 | 8,2 |
| espelho | base | 60,0 | 266,9 | 9,5 |
| espelho | sombras | 50,0 | 218,9 | 8,9 |
| espelho | reflexos | 60,0 | 203,0 | 8,7 |
| espelho | luzes | 60,0 | 266,9 | 9,1 |
| espelho | pbr | 60,0 | 266,9 | 8,2 |
| espelho | particulas | 60,0 | 264,4 | 9,1 |
| espelho | resolucao | 60,0 | 269,5 | 8,5 |
| espelho | decoracao | 60,0 | 151,5 | 8,2 |

### Validação

- **461 verificações funcionais aprovadas** na versão final: 164 do térreo, 154 do andar superior, 121 de recursos, perfis, sombras e visibilidade e 22 da resolução dinâmica e do Automático. Sem erros de console do jogo.
- **720 raios** comparando a consulta original e a acelerada em 247 malhas: 268 com impacto e nenhuma divergência.
- **Texturas e materiais:** capturas dos 19 ambientes com câmeras idênticas (1920 × 1080, Médio, iluminação de inspeção): [antes](capturas/desempenho/antes-controlado/vistas.json) e [depois](capturas/desempenho/depois-controlado/vistas.json). Assoalho, madeira, ladrilhos, tecidos, cortinas, tapetes, papéis de parede, móveis e GLB aparecem em todas; nenhuma textura sem imagem. No andar superior, o "depois" não tem as manchas de sombra espúrias das luzes pontuais do original. Perda aceita no Médio: as sombras de contato das luzes pontuais do superior ficam mais suaves.
- Relatórios: [térreo](capturas/desempenho/funcional-terreo/validacao-atual.json), [superior](capturas/desempenho/funcional-superior/validacao.json), [perfis](capturas/desempenho/validacao-otimizacao.json), [raycasts](capturas/desempenho/validacao-raycasts.json), [benchmark final](capturas/desempenho/final-v2.json), [loop completo 720p](capturas/desempenho/partida-programada.json) e [1080p](capturas/desempenho/partida-programada-1080p.json), [isolamento](capturas/desempenho/isolamento-final.json), [linha de base](capturas/desempenho/base-controlada.json).

| Ambiente | Antes | Depois |
| --- | --- | --- |
| escritorio | [captura](capturas/desempenho/antes-controlado/escritorio.png) | [captura](capturas/desempenho/depois-controlado/escritorio.png) |
| hall | [captura](capturas/desempenho/antes-controlado/hall.png) | [captura](capturas/desempenho/depois-controlado/hall.png) |
| estar | [captura](capturas/desempenho/antes-controlado/estar.png) | [captura](capturas/desempenho/depois-controlado/estar.png) |
| jantar | [captura](capturas/desempenho/antes-controlado/jantar.png) | [captura](capturas/desempenho/depois-controlado/jantar.png) |
| cozinha | [captura](capturas/desempenho/antes-controlado/cozinha.png) | [captura](capturas/desempenho/depois-controlado/cozinha.png) |
| despensa | [captura](capturas/desempenho/antes-controlado/despensa.png) | [captura](capturas/desempenho/depois-controlado/despensa.png) |
| biblioteca | [captura](capturas/desempenho/antes-controlado/biblioteca.png) | [captura](capturas/desempenho/depois-controlado/biblioteca.png) |
| musica | [captura](capturas/desempenho/antes-controlado/musica.png) | [captura](capturas/desempenho/depois-controlado/musica.png) |
| jogos | [captura](capturas/desempenho/antes-controlado/jogos.png) | [captura](capturas/desempenho/depois-controlado/jogos.png) |
| lavabo | [captura](capturas/desempenho/antes-controlado/lavabo.png) | [captura](capturas/desempenho/depois-controlado/lavabo.png) |
| jardim | [captura](capturas/desempenho/antes-controlado/jardim.png) | [captura](capturas/desempenho/depois-controlado/jardim.png) |
| corredor | [captura](capturas/desempenho/antes-controlado/corredor.png) | [captura](capturas/desempenho/depois-controlado/corredor.png) |
| principal | [captura](capturas/desempenho/antes-controlado/principal.png) | [captura](capturas/desempenho/depois-controlado/principal.png) |
| infantil | [captura](capturas/desempenho/antes-controlado/infantil.png) | [captura](capturas/desempenho/depois-controlado/infantil.png) |
| hospedes | [captura](capturas/desempenho/antes-controlado/hospedes.png) | [captura](capturas/desempenho/depois-controlado/hospedes.png) |
| banheiro | [captura](capturas/desempenho/antes-controlado/banheiro.png) | [captura](capturas/desempenho/depois-controlado/banheiro.png) |
| particular | [captura](capturas/desempenho/antes-controlado/particular.png) | [captura](capturas/desempenho/depois-controlado/particular.png) |
| costura | [captura](capturas/desempenho/antes-controlado/costura.png) | [captura](capturas/desempenho/depois-controlado/costura.png) |
| interditado | [captura](capturas/desempenho/antes-controlado/interditado.png) | [captura](capturas/desempenho/depois-controlado/interditado.png) |

### Como repetir

Requer um servidor local na porta 5500 e um Edge/Chromium **dedicado**, sem extensões, com CDP na porta 9222, por exemplo:

```powershell
python -m http.server 5500 --bind 127.0.0.1
& "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" --headless=new --remote-debugging-port=9222 --user-data-dir="$env:TEMP\escape-vr-qa" --disable-extensions --no-first-run about:blank
```

Execute um script por vez (todos usam a mesma página). Os testes funcionais vêm primeiro, pois expõem a referência de teste ao motor via interceptação de rede:

```powershell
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
```

`medir-desempenho.mjs` aceita `--perfis=baixa,media`, `--resolucoes=1280x720`, `--url=...` e, para diagnóstico, `--desligar=sombras|reflexos|luzes|particulas|resolucao`. Sem `CAPTURAS_DESTINO`, os testes funcionais gravam em `capturas/terreo` e `capturas/superior` (versionadas).

### Limitações

- Um único equipamento de teste (GPU integrada Intel UHD). Nele: o Baixo sustenta 60 FPS em 720p; o Médio fica em 53–58 FPS em 720p (sintético e loop completo), sem atingir 60 estáveis; em 1080p só o Baixo é fluido, e é o perfil escolhido pelo Automático. Alto e Ultra não são jogáveis nesta GPU e precisam ser medidos em hardware dedicado.
- Benchmarks em navegador headless e entradas programadas; não há teste manual com mouse nem com headset VR.
- Sem medição de tempo de GPU ou de VRAM; o heap JS não representa a memória total.
- O carregamento prepara a mansão inteira antes de liberar o jogo (cerca de 9–28 s nesta máquina, dependendo do cache); não há carregamento progressivo.
- Modelos e texturas não foram simplificados nem recomprimidos; não há LOD de GLB.

### Arquivos alterados (commit 06ce75e)

- `README.md`
- `index.html`
- `scripts/jogador/jogador.js`
- `scripts/mansao/gerenciador-mansao.js`
- `scripts/mansao/superior/andar-superior.js`
- `scripts/mansao/superior/espelhos.js`
- `scripts/mansao/superior/iluminacao.js`
- `scripts/mansao/terreo/cenografia.js`
- `scripts/mansao/terreo/materiais.js`
- `scripts/motor/motor-jogo.js`
- `scripts/motor/renderizador.js`
- `scripts/principal.js`
- `scripts/sistemas/interacao.js`
- `scripts/sistemas/inventario.js`
- `verificacoes/validar-mansao.mjs`
- `verificacoes/validar-terreo.cjs`
- `ACOMPANHAMENTO.md`
- `scripts/mansao/visibilidade.js`
- `scripts/motor/monitor.js`
- `scripts/motor/preparacao-cena.js`
- `scripts/motor/qualidade.js`
- `scripts/motor/raycast-estatico.js`
- `scripts/motor/recursos.js`
- `scripts/motor/resolucao-dinamica.js`
- `verificacoes/auditar-recursos.mjs`
- `verificacoes/capturar-desempenho.mjs`
- `verificacoes/isolar-renderizacao.mjs`
- `verificacoes/medir-desempenho.mjs`
- `verificacoes/medir-partida.mjs`
- `verificacoes/perfilar-sistemas.mjs`
- `verificacoes/relatar-desempenho.mjs`
- `verificacoes/sessao-cdp.mjs`
- `verificacoes/validar-otimizacao.mjs`
- `verificacoes/validar-raycasts.mjs`
- `verificacoes/validar-resolucao.mjs`
