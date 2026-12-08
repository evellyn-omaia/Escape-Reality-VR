# Acompanhamento — Escape Reality VR

Registro para continuidade entre sessões. Atualize ao fim de cada etapa.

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
