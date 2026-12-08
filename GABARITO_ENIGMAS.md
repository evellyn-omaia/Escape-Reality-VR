# Gabarito completo — Escape Reality VR

Uso exclusivo de desenvolvimento e apresentação. Contém spoilers. Nenhum botão do jogo publica este gabarito.

Versão do refinamento de 08/12/2026: **35 objetivos** (34 obrigatórios + o enigma final no núcleo). A ordem abaixo é a ordem central (`scripts/sistemas/enigmas.js`) e foi executada de ponta a ponta por `verificacoes/validar-investigacao-node.mjs` (244/244), apenas com raycast, física e cliques reais nos painéis. Coordenadas em metros (mundo); pisos: térreo 0 · superior 3,64 · porão −3,4 · sótão 7,1 · subterrâneo −6,4.

## Resumo de respostas

| # | Objetivo | Resposta |
| --- | --- | --- |
| 5 | Cofre do escritório | **0900** |
| 8 | Mesa em miniatura (jantar) | **Clara → Bento → Lia → Alarico** |
| 9 | Estante do arquivo (biblioteca) | **Flor → Raiz → Tronco → Semente** |
| 10 | Pianola (memória musical) | **Lua → Olho → Sol → Lua → Sol → Olho** |
| 11 | Tabuleiro de testemunhos | **Cavalo → Torre → Rei → Bispo** |
| 12 | Vasos do jardim | **Rosa** |
| 17 | Gerador | **Lua → Chave → Olho → Ampulheta** + alavanca |
| 19 | Caixa de música (quarto infantil) | **Sol → Mesa → Folha → Lua** |
| 20 | Máquina de costura | **Raios → Xadrez → Folhas → Estrelas** |
| 23 | Quadro de registros (interditado) | **Jardim** |
| 24 | Mala do visitante (espelho) | **2 · 7 · 4** |
| 26 | Cofre do escritório particular | **2310** |
| 29 | Painel entalhado (sótão) | **LETE** |
| 32 | Terminal | **MNEMOSINE** |
| 34 | Console da câmara | **7 / 3 / 9** |
| 35 | Núcleo de memória | **2310 · Jardim · LETE** |

## Ordem de resolução

### Capítulo 1 — Escritório
1. **Investigue os quadros** — quadro à esquerda da porta (−1,2; 1,95; 2,85): E. Revela a chave pequena.
2. **Encontre a chave pequena** — atrás do quadro: E.
3. **Destranque o armário** — I → chave pequena → *Selecionar para uso*; E na gaveta superior (−3,16; 0; 0,1).
4. **Leia o documento reservado** — dentro da gaveta; abra no inventário. Frente: acróstico **RELOGIO** (iniciais das sete linhas, sem realce). *Virar folha*: “Duas testemunhas… A menor fala primeiro… A maior completa… dois algarismos”.
5. **Decifre o cofre** — relógio da parede norte: ponteiro menor no 9 (09), maior no 12 (00) → **0900**.
6. **Recupere a chave da saída** — dentro do cofre.
7. **Saia do escritório** — selecione a chave da saída e use E na porta.
   - Na escrivaninha do escritório fica a **Ficha de catalogação nº 3** (sobre a pilha de papéis), usada no objetivo 9.

### Capítulo 2 — Térreo
8. **Reconstrua os lugares da família** — mesa em miniatura sobre o aparador da sala de jantar (5,85; 0; 3,58).
   - Pistas: **Convite do jantar** (mesa de centro da sala de estar, −7,3; 0,54; 6,45) — verso: Alarico na ponta direita; Lia colada a ele, à esquerda. **Bilhete de Clara** (mesa de jantar, 8,0; 0,88; 5,0): Bento à direita de Clara, Lia à direita de Bento.
   - Resposta: **Clara, Bento, Lia, Alarico** (solução única). Recompensa: a gaveta abre com a **Fotografia do jantar**.
9. **Reconstrua o arquivo da família** — estante com quatro volumes 3D na biblioteca (−4,5; 0; 15,3). Painel: “Quatro volumes. Uma única ordem. Reconstrua a disposição original do arquivo.” Clique em dois volumes para trocá-los.
   - Ficha 1/3: **Registro da biblioteca** (mesa da biblioteca, −7,6; 0,82; 13,85), **página 3, margem**: “Raiz repousava imediatamente à esquerda de Tronco.”
   - Ficha 2/3: sala de estar, sobre o console (−5,3; 0,86; 3,55): “Flor ocupava uma posição anterior à de Raiz.”
   - Ficha 3/3: escrivaninha do escritório: “Flor e Semente nunca estiveram lado a lado.”
   - Resposta: **Flor, Raiz, Tronco, Semente** (única). Recompensa: libera a porta do jardim de inverno (a porta trancada indica a biblioteca).
10. **Reproduza a lembrança musical** — pianola na sala de música (11,62; 0; 12,6). A **Partitura de Lia** (sobre a pianola) explica o mecanismo sem escrever a sequência. Pressione **Reproduzir lembrança**: as três teclas (Lua, Sol, Olho) acendem em sequência, com som e luz no painel e nas lâmpadas 3D; entradas ficam bloqueadas durante a reprodução. Repita: **Lua, Olho, Sol, Lua, Sol, Olho**. Há *Apagar último*, *Limpar sequência*, seta ← e Esc.
11. **Recomponha o tabuleiro de testemunhos** — sala de jogos (−11,62; 0; 8,6). **Caderno de partidas de Bento** (mesa de xadrez, −15,9; 0,78; 8,45): página 2 (margem) “O Cavalo sempre abre a fila: casa 1”; página 3 “A Torre… imediatamente antes do Rei”; página 4 “o Bispo… nunca à esquerda do Rei”. Resposta: **Cavalo, Torre, Rei, Bispo** (única).
12. **Descubra a lembrança preservada no jardim** — bancada de vasos (6,5; 0; 12,0). Exige a biblioteca resolvida e a fotografia coletada. Fotografia: Lia segura uma rosa; verso: a flor preferida foi plantada no jardim. Resposta: **Rosa**. Erro trava a bancada por 20 s. Recompensa: **Carta sob o vaso** (chave de serviço nas conservas).
13. **Encontre a chave do alçapão** — caixote de conservas na despensa: E, colete a chave.
14. **Desça ao porão** — com a chave, E no alçapão da cozinha.

### Capítulo 3 — Porão
15. **Bobina** — bancada da oficina.
16. **Caderno do zelador** — escrivaninha do arquivo antigo (5,75; −2,57; 4,5). Livro: p. 2 (margem) noite; p. 3 o que abre a oficina (chave); p. 4 (margem) quem vigia sem dormir (olho); p. 5 o tempo escorrendo (ampulheta).
17. **Restaure a energia** — selecione a bobina, E no compartimento inferior; painel: **Lua, Chave, Olho, Ampulheta**; alavanca. A seta ← funciona sem bobina.

### Capítulo 4 — Andar superior
18. **Diário da família** — sobre os papéis da penteadeira do quarto principal (−5,2; 4,47; 9,05). Livro de 8 páginas: p. 3 “Dia 23 de ████” (mês rasurado); p. 4 os bilhetes estão na **mala de couro** do quarto de hóspedes, não no baú de enxoval; o segredo da mala “só o espelho lembraria”; p. 5 a chave do quarto de Lia está no bolso do vestido, que abre com os retalhos na ordem do dia de Lia; p. 6 o cofre usa dia e mês da primeira sessão, e “os bilhetes do visitante sabem” o mês.
19. **Reordene os desenhos de Lia** — caixa de música do quarto infantil. **Caderno de Lia** dentro do baú de brinquedos (abra a tampa): sol = acordar, mesa = jantar, folha = jardim, lua = dormir. Resposta: **Sol, Mesa, Folha, Lua**.
20. **Restaure o padrão dos tecidos** (exige 19) — máquina de costura. **Molde do vestido** sobre a mesa da costura (21,2; 4,42; 6,65): raios = manhã, xadrez = jantar, folhas = jardim, estrelas = noite. Resposta: **Raios, Xadrez, Folhas, Estrelas**. O bolso se abre.
21. **Recupere a chave do quarto de Lia** — chave escurecida ao lado da máquina (21,25; 4,43; 7,1).
22. **Abra o quarto interditado** — E na porta com a chave coletada (verificação de posse). Antes disso, a porta explica a pista (agulha/bolso). Se o jogador estiver no caminho da folha, a porta espera e termina de abrir quando ele se afasta.
23. **Compare os registros adulterados** — colete **Registros do quarto interditado** (escrivaninha, −10,0; 4,46; −6,15); depois o quadro de cortiça na parede leste (−4,12; 5,34; −4,5). O registro oficial pula um momento entre jantar e sono. Resposta: **Jardim** (erro trava 20 s).
24. **O segredo por trás do reflexo** — **Papel do visitante** na escrivaninha do quarto de hóspedes (−18,75; 4,45; 9,05): “Nem tudo se revela quando olhamos diretamente. O vidro conhece aquilo que está atrás de nós.” / “Escrevi o segredo da mala onde me barbeava…”. No banheiro antigo, diante do espelho (9,1; 5,47; 9,82), o reflexo mostra a inscrição pintada invertida na parede oposta (9,1; 6,3; 3,22): **MALA 2 · 7 · 4**. Mala de couro (−19,05; 3,64; 4,9): discos **2, 7, 4**. Sem reflexo real (opção desativada/sem suporte), E no espelho abre a inspeção funcional.
25. **Recolha os bilhetes do visitante** — dentro da mala aberta, sobre as roupas. Frente: itinerário 18/X, 20/X e “Registro de chegada — 22/X. A primeira sessão acontecerá na manhã seguinte.” X = 10 (outubro).
26. **Cofre do escritório particular** — **2310** (dia 23 do diário + mês X dos bilhetes). Requisitos: diário, bilhetes e registro comparado; o painel lista exatamente o que falta. Revela a chave do sótão.

### Capítulo 5 — Sótão
27. **Alçapão do sótão** — com a chave do sótão, E no alçapão do corredor (leste).
28. **Retratos** — retire os quatro lençóis: I = L, II = E, III = T, IV = E. O **Álbum da família** (arquivo do sótão) confirma: “leia os quadros pela ordem dos algarismos”.
29. **Compartimento** — painel entalhado: **LETE**. Colete o medalhão.

### Capítulos 6 a 8 — Subterrâneo
30. **Acesso ao subterrâneo** — energia restaurada + medalhão; E na porta reforçada (oeste do porão).
31. **Relatório do projeto** — livro no arquivo de pesquisas; p. 4: a deusa grega da memória.
32. **Terminal** — **MNEMOSINE**.
33. **Ficha de protocolo** — laboratório: 8−1 = 7; 6÷2 = 3; 7+2 = 9.
34. **Câmara** — Frequência **7**, Intensidade **3**, Fase **9**.
35. **Restaure a memória no núcleo** — só com os 34 objetivos concluídos (porta, área física e `finalizar()` validam). Painel: data da primeira sessão **2310**, lembrança apagada **Jardim**, rio do esquecimento **LETE**.

## Cadeia de dependências (sem ciclos)

- Jardim ← biblioteca (lingueta) ← três fichas (biblioteca, estar, escritório). Vasos ← fotografia ← mesa em miniatura.
- Porão ← chave nas conservas (indicada pela carta do jardim, mas o caixote não exige a carta).
- Gerador ← bobina instalada (+ caderno para a ordem).
- Quarto interditado ← chave do bolso ← costura ← caixa de música; as pistas (diário, caderno de Lia, molde) estão **fora** do quarto.
- Mala ← inscrição do espelho (banheiro) ← papel do visitante; bilhetes ← mala.
- Cofre particular ← diário + bilhetes + registro comparado (dentro do interditado, já acessível).
- Sótão ← chave do cofre particular. Subterrâneo ← medalhão (sótão) + energia. Câmara ← terminal. Núcleo ← todos.

Nenhuma pista obrigatória fica dentro do recinto que ela ajuda a abrir.

## Documentos

Todos os documentos e livros mostram o conteúdo nas próprias superfícies 3D; no inventário não há descrição nem *Selecionar para uso*. Livros: *Abrir livro*, *Fechar livro*, *Página anterior*, *Próxima página*, *Capa / contracapa*, contador de páginas, setas do teclado e *Ampliar texto* (mostra apenas a própria página). Folhas: *Virar folha*. As três pistas graduais em H continuam com penalidades de +15, +30 e +60 s.
