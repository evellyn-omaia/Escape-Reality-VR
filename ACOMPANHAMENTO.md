# Acompanhamento — Escape Reality VR

Registro para continuidade entre sessões. Atualize ao fim de cada etapa.

## Etapa atual

**Etapa 1 — Finalização da otimização.** Validada tecnicamente; aguardando aprovação da responsável para commit.

- Branch: `develop` (base `480d3fa`). Todas as alterações estão na working tree, **sem commit e sem push**.
- `main` no remoto está defasada em relação à `develop`. Nenhum merge foi feito.
- Resultados e limitações detalhados: seção **Desempenho — otimização** do `README.md` (gerada por `node verificacoes/relatar-desempenho.mjs`).
- Resumo (Intel UHD integrada, Edge headless): Baixo 720p 60,0 FPS (1% low 58,7); Médio 720p 53,1 FPS no sintético e 58,2 FPS no loop completo; Automático 720p/1080p → Baixo, 58,5/56,0 FPS com 0/2 quadros >50 ms. Linha de base original do Médio: 27,2 (720p) e 21,8 FPS (1080p).
- Validação final: 461 verificações funcionais e 720 raios equivalentes, todos aprovados.

## Histórico

1. **Codex (sessão interrompida):** implementou o carregamento preparado, o raycast em blocos, a separação entre arquitetura e decoração, o orçamento de sombras, o cache de espelhos, os perfis de qualidade, a resolução dinâmica e o painel de desempenho. Mediu a linha de base (`base-controlada.json`) e os 10 cenários finais (`final.json`). Parou antes do loop completo, do isolamento, das capturas "depois" e do README.
2. **Claude (continuação):**
   - Validou tudo na versão atual: 164 verificações do térreo, 154 do superior, 121 de perfis e 22 de resolução e Automático, mais 720 raios sem divergência.
   - Corrigiu `medir-partida.mjs`: a rota passava sobre as folhas abertas das portas do banheiro e do interditado. Era um problema do teste, não do jogo. O script agora fixa o viewport (`--resolucao`), aceita `--saida` e registra o detalhe das travadas.
   - Corrigiu o modo Automático (`SeletorAutomatico` em `scripts/motor/resolucao-dinamica.js`). Antes, só rebaixava com resolução mínima e quadros acima de 40 ms; em 1080p ficava no Médio a 38 FPS com 126 travadas. Agora rebaixa acima de 22 ms sustentados por 8 s e tem proteção contra oscilação.
   - Corrigiu uma regressão visual: a luz principal do térreo (lustre) perdia a sombra no Médio e no Alto. Agora ela divide uma vaga de sombra com o luar do superior (`vagaSombra`, `ajustarVagas` em `renderizador.js`), sem recompilar shaders.
   - Investigou as travadas restantes: picos no passe de reflexo dos espelhos. O corte por cômodo foi medido e descartado por não ter ganho.
   - Novo benchmark para Médio, Alto, Ultra e Automático (`final-v2.json`, mesclado com o Baixo de `final.json`), loop completo em 720p e 1080p, isolamento e capturas "depois" dos 19 ambientes.

## Ambiente de teste

- Servidor: `python -m http.server 5500 --bind 127.0.0.1` na raiz do projeto.
- Navegador: Edge headless dedicado, `--remote-debugging-port=9222 --disable-extensions`.
- O `http.server` não desativa o cache. Após editar módulos, force o recarregamento (por exemplo, `fetch(url,{cache:'reload'})` na página) antes de medir.
- Execute um script por vez; todos usam a mesma página.

## Pendências conhecidas

- Travadas ocasionais (quadros de ~50 ms) no Médio, perto dos espelhos: passe de reflexo coincidindo com a GPU ocupada. Possível mitigação futura: atualizar o reflexo em quadros alternados ou em resolução menor durante o movimento.
- Alto e Ultra não são jogáveis na GPU integrada de teste; faltam medições em GPU dedicada.
- Não há timer queries de GPU nem medição de VRAM no navegador de teste.
- O carregamento prepara a mansão inteira (9–28 s); não há carregamento progressivo.
- Não há teste manual com mouse nem com headset.

## Próximo passo exato

1. A responsável revisa as capturas em `capturas/desempenho/depois-controlado/` e o README.
2. Com autorização, fazer o commit na `develop` das alterações listadas no README, na seção "Arquivos alterados".
3. Opcional: teste manual de 5 min no navegador real (Live Server) em Automático, observando o painel de desempenho (Configurações → Painel de desempenho).
4. Depois da aprovação: **Etapa 2 — Porão** (não iniciar sem autorização).
