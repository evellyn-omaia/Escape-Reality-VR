# Escape Reality VR — A Mansão dos Esquecidos

Jogo de investigação em Three.js, JavaScript, HTML e CSS. O térreo contém 11 ambientes e o andar superior contém os oito ambientes do nível 04, conectados fisicamente pela escadaria e pelo mezanino.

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

A futura mecânica do gerador poderá chamar `energia.restaurar()`. Isso disponibiliza energia sem acender os ambientes. Os interruptores passam a controlar suas próprias luzes, incluindo as intensidades emissivas dos materiais elétricos.

Em **Configurações → Desenvolvimento local**, ative **Liberar acessos para inspeção** e depois **Iluminação total da mansão**. Esse controle utiliza fontes locais, sem alterar a exposição. Desativá-lo restaura a condição elétrica anterior. Os interruptores ficam protegidos contra mudanças enquanto a inspeção está ativa. **Aplicar trancas originais** continua disponível.

O controle de iluminação não reinicia a investigação nem altera enigmas. A troca do modo de acesso mantém o comportamento anterior de reiniciar a investigação; sair desse modo também desativa a iluminação de inspeção. Esses controles só são criados em localhost, 127.0.0.1 ou ::1.

`energia.serializar()` e `energia.carregar(dados)` fornecem os estados de partida; a sobrescrita de desenvolvimento fica fora desses dados. Ainda não existe persistência de partida/Firebase para integrar esses estados. O gerador físico e seu enigma ficam para a etapa do porão.

## Andar superior e capturas

O piso fica a 3,64 m, acima dos tetos do térreo. A escada existente foi ajustada para 23 degraus. O desembarque permanece no mezanino, conectado ao corredor por uma abertura superior no hall. O vazio sobre o hall foi preservado.

| Ambiente | Elementos principais | Captura 1600 × 900 |
| --- | --- | --- |
| 18. Corredor dos quartos | Passadeira, retratos, aparadores, vasos, relógio de pêndulo, lustres e acesso selado ao futuro sótão | [Corredor](capturas/superior/18-corredor.png) |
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

As alterações locais anteriores foram preservadas. Não foram realizados commits ou pushes.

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

Os reflexos superiores têm resolução de 384 × 512. A iluminação reutiliza fontes próximas e atualiza as sombras superiores em intervalos de aproximadamente 100 ms. Limites geométricos das malhas compactadas reduzem o trabalho de raycast. Não foi realizado benchmark representativo de FPS nem teste com headset VR.

Persistência, multiplayer, ranking e conquistas continuam pendentes. Os enigmas definitivos do andar superior e a abertura do quarto interditado precisam de planejamento narrativo. Sótão, porão, subterrâneo e gerador físico não foram construídos nesta etapa.
