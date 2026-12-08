// Conteúdo diegético dos documentos. Folhas têm duas faces (frente/verso); livros têm páginas.
// Nenhum texto informa senhas diretamente: as respostas exigem combinar fontes (ver GABARITO_ENIGMAS.md).
export const documentos={
 // ---------- Capítulo 2 · térreo ----------
 'convite-jantar':{tipo:'folha',nome:'Convite do jantar',dimensoes:[.2,.14],paginas:[
  {estilo:'impresso',papel:'claro',titulo:'Alarico e Clara',linhas:['convidam a família para o jantar','de sábado, às oito horas.','','Traje: o de sempre.','Mansão dos Esquecidos'],desenho:{tipo:'flor-prensada',posicao:'fim',altura:300}},
  {estilo:'manuscrito',linhas:['Lugares, para não haver discussão:','Alarico preside, como sempre, na ponta da direita.','Lia implorou para ficar colada ao pai — do lado esquerdo dele, claro.'],assinatura:'C.'}]},
 'bilhete-clara':{tipo:'folha',nome:'Bilhete de Clara',dimensoes:[.15,.1],paginas:[
  {estilo:'manuscrito',papel:'bilhete',dobra:'horizontal',linhas:['Bento senta à minha direita,','e Lia à direita dele.','Assim ninguém briga durante a sobremesa.'],assinatura:'— C.'},
  {estilo:'manuscrito',papel:'bilhete',linhas:['(rascunho da disposição da mesa — não deixar à vista das crianças)']}]},
 'nota-estar':{tipo:'folha',nome:'Ficha de catalogação nº 2',dimensoes:[.15,.1],paginas:[
  {estilo:'datilografado',papel:'claro',cabecalho:'ARQUIVO DA FAMÍLIA · FICHA 2/3',linhas:['Volumes encadernados por Alarico.','','Flor ocupava uma posição anterior à de Raiz.'],carimbo:'CATALOGADO'},
  {estilo:'manuscrito',papel:'claro',linhas:['As outras fichas ficaram onde se lê e onde se escreve.']}]},
 'ficha-arquivo':{tipo:'folha',nome:'Ficha de catalogação nº 3',dimensoes:[.15,.1],paginas:[
  {estilo:'datilografado',papel:'claro',cabecalho:'ARQUIVO DA FAMÍLIA · FICHA 3/3',linhas:['Observação do encadernador:','','Flor e Semente nunca estiveram lado a lado.'],carimbo:'CATALOGADO'},
  {estilo:'manuscrito',papel:'claro',linhas:['Quatro volumes. Uma única ordem.','Guarde as três fichas juntas.']}]},
 'fotografia-jantar':{tipo:'folha',nome:'Fotografia do jantar',dimensoes:[.16,.12],foto:true,paginas:[
  {estilo:'impresso',papel:'foto',desenho:{tipo:'foto-jantar',altura:620},linhas:[]},
  {estilo:'manuscrito',papel:'foto',linhas:['Último jantar de família.','Lia não largou sua flor preferida a noite inteira —','pediu que a plantassem no jardim de inverno.'],assinatura:'B., sábado'}]},
 'carta-jardim':{tipo:'folha',nome:'Carta sob o vaso',dimensoes:[.18,.13],paginas:[
  {estilo:'manuscrito',dobra:'horizontal',linhas:['Se alguém encontrar esta carta, é porque ainda se lembra da rosa de Lia.','Escondi a chave de serviço do alçapão da cozinha entre as conservas da despensa, no caixote de madeira.','Lá embaixo está o gerador. Sem ele, nada nesta casa volta a acender.'],assinatura:'Bento'},
  {estilo:'manuscrito',linhas:['Não confie nos registros novos. Eles não contam o jardim.']}]},
 'partitura':{tipo:'folha',nome:'Partitura de Lia',dimensoes:[.21,.15],paginas:[
  {estilo:'impresso',papel:'claro',titulo:'Canção da lembrança',desenho:{tipo:'pauta',altura:230},linhas:['Para piano mecânico de quatro marcas.'],margem:'a caixa toca e eu repito — Lia'},
  {estilo:'manuscrito',papel:'claro',desenho:{tipo:'legenda-simbolos',altura:120,simbolos:[['lua','Lua'],['sol','Sol'],['olho','Olho']]},linhas:['O piano não aceita a canção escrita.','Ele toca a lembrança uma vez; você observa as luzes, escuta e devolve igualzinho.','A lembrança é longa: há marcas que voltam.']}]},
 'registro-biblioteca':{tipo:'livro',nome:'Registro da biblioteca',dimensoes:[.17,.24],capa:{titulo:'Registro da Biblioteca',subtitulo:'1926 — 1931',cor:'#2f3b2a',detalhe:'#c9b07a',textoVerso:'Toda obra retirada deve voltar ao seu lugar.'},paginas:[
  {estilo:'impresso',titulo:'Empréstimos',linhas:['03/02 — Tratado de botânica — Bento','11/02 — Atlas do mundo — Lia','27/02 — Partituras para piano — Clara','09/03 — Memória e esquecimento — Alarico'],numero:1},
  {estilo:'impresso',titulo:'Devoluções',linhas:['Tratado de botânica — devolvido','Atlas do mundo — devolvido com desenhos','Memória e esquecimento — não devolvido'],rasuras:[2],numero:2},
  {estilo:'impresso',titulo:'Arquivo da família',linhas:['Quatro volumes encadernados por Alarico: Semente, Raiz, Tronco e Flor.','A ordem original foi registrada em três fichas.','Ficha 1/3 colada abaixo.'],margem:'Raiz repousava imediatamente à esquerda de Tronco.',numero:3},
  {estilo:'manuscrito',linhas:['Alguém mexeu nos volumes depois daquela manhã.','Recoloquei o que pude.'],numero:4},
  {estilo:'impresso',titulo:'Aquisições',linhas:['Mapa da propriedade (cópia)','Retratos da família — moldura nova'],desenho:{tipo:'mapa',posicao:'fim',altura:300},numero:5},
  {estilo:'manuscrito',linhas:['O último volume, quando no lugar, solta a lingueta da porta do jardim.'],numero:6}]},
 'caderno-partidas':{tipo:'livro',nome:'Caderno de partidas de Bento',dimensoes:[.15,.21],capa:{titulo:'Partidas',subtitulo:'Bento',cor:'#3b3020',detalhe:'#d9c08a',textoVerso:'Propriedade de Bento. Não mexa.'},paginas:[
  {estilo:'manuscrito',pautado:true,papel:'caderno',titulo:'Tabuleiro de testemunhos',linhas:['Quatro casas, numeradas de 1 a 4, da esquerda para a direita.','Cada peça ocupa uma casa.'],numero:1},
  {estilo:'manuscrito',pautado:true,papel:'caderno',desenho:{tipo:'tabela',altura:180,linhas:[['Partida','Vencedor'],['1','Bento'],['2','Lia'],['3','Bento']]},linhas:['Lia trapaceia nos desempates.'],margem:'O Cavalo sempre abre a fila: casa 1.',numero:2},
  {estilo:'manuscrito',pautado:true,papel:'caderno',linhas:['Regra do pai: a Torre protege o Rei.','Ela fica sempre imediatamente antes dele.'],numero:3},
  {estilo:'manuscrito',pautado:true,papel:'caderno',linhas:['E o Bispo?','Nunca à esquerda do Rei.','Uma regra só serve se for a mesma para todos os testemunhos.'],numero:4}]},
 // ---------- Capítulo 3 · porão ----------
 'caderno-zelador':{tipo:'livro',nome:'Caderno do zelador',dimensoes:[.2,.28],capa:{titulo:'Manutenção',subtitulo:'gerador da casa',cor:'#3a3a33',detalhe:'#c2b48d',textoVerso:'Equipamento fictício de iluminação. Nunca deixar a bobina fora do compartimento.'},paginas:[
  {estilo:'manuscrito',pautado:true,papel:'caderno',titulo:'Antes de ligar',linhas:['A bobina de ignição fica na oficina.','Encaixe-a no compartimento inferior do painel.','Os quatro seletores têm emblemas; a ordem não está escrita no painel.'],numero:1},
  {estilo:'datilografado',desenho:{tipo:'diagrama-gerador',altura:240},linhas:['Revisões: 02/09 · 17/09 · 30/09'],margem:'1º — quando a casa dorme, o primeiro seletor mostra a noite.',numero:2},
  {estilo:'manuscrito',pautado:true,papel:'caderno',linhas:['O segundo seletor é aquilo que carrego no bolso e que abre a oficina.','Perdi duas vezes este mês.'],numero:3},
  {estilo:'manuscrito',pautado:true,papel:'caderno',linhas:['Lista de compras: óleo, fusíveis, velas.','Café para a vigília.'],margem:'3º — quem vigia sem dormir.',numero:4},
  {estilo:'manuscrito',pautado:true,papel:'caderno',linhas:['O quarto e último seletor: o tempo escorrendo, grão a grão.','Só depois, a alavanca.'],numero:5},
  {estilo:'manuscrito',pautado:true,papel:'caderno',linhas:['Desde a primeira sessão os homens da organização usam a energia do subterrâneo.','A porta reforçada do oeste só abre com o medalhão e com energia.'],numero:6}]},
 // ---------- Capítulo 4 · andar superior ----------
 'diario':{tipo:'livro',nome:'Diário da família',dimensoes:[.2,.27],capa:{titulo:'Diário',subtitulo:'C.',cor:'#5a1f26',detalhe:'#d6b57a',textoVerso:'Para quando esquecermos.'},paginas:[
  {estilo:'manuscrito',data:'3 de setembro',linhas:['Um homem da organização visitou Alarico.','Falou de um tratamento que preservaria nossas lembranças para sempre.'],numero:1},
  {estilo:'manuscrito',data:'18 de setembro',linhas:['Alarico aceitou. Prometeram preservar nossas memórias.','Bento desconfia. Lia só quer saber do jardim.'],desenho:{tipo:'flor-prensada',posicao:'fim',altura:300},numero:2},
  {estilo:'manuscrito',data:'Dia 23 de ████████',linhas:['A primeira sessão foi pela manhã.','Os homens desceram ao subterrâneo com caixas de metal.','O visitante chegou na véspera.'],margem:'dia 23 — guarde este número',numero:3},
  {estilo:'manuscrito',linhas:['Os bilhetes do visitante ficaram na mala de couro do quarto de hóspedes — a mala, não o baú de enxoval ao pé da cama.','Ele trancou a mala com um segredo de números e riu: disse que só o espelho lembraria.'],numero:4},
  {estilo:'manuscrito',linhas:['Lia contou o dia dela em desenhos.','Guardei a chave do quarto dela no bolso do vestido que nunca terminei.','O bolso só se abre com os retalhos costurados na ordem do dia de Lia.'],numero:5},
  {estilo:'manuscrito',linhas:['O cofre do escritório guarda os papéis da organização.','A combinação: o dia e o mês da primeira sessão, sem separador.','O mês, eu já não consigo lembrar. Os bilhetes do visitante sabem.'],rasuras:[],numero:6},
  {estilo:'manuscrito',linhas:['Cobri os retratos do sótão.','Cada um guarda uma letra do rio do esquecimento.'],numero:7},
  {estilo:'manuscrito',linhas:['Se eu esquecer tudo, que estas páginas lembrem por mim.'],numero:8}]},
 'caderno-lia':{tipo:'livro',nome:'Caderno de Lia',dimensoes:[.15,.2],capa:{titulo:'Meu caderno',subtitulo:'Lia, 8 anos',cor:'#5b4a7a',detalhe:'#f0d98c',textoVerso:'NÃO LEIA!!!'},paginas:[
  {estilo:'infantil',papel:'caderno',pautado:true,desenho:{tipo:'simbolo',nome:'sol',altura:230},linhas:['Hoje eu acordei quando o sol nasceu.'],numero:1},
  {estilo:'infantil',papel:'caderno',pautado:true,desenho:{tipo:'simbolo',nome:'mesa',altura:230},linhas:['No jantar todo mundo sentou na mesa grande. Eu fiquei do lado do papai.'],numero:2},
  {estilo:'infantil',papel:'caderno',pautado:true,desenho:{tipo:'simbolo',nome:'folha',altura:230},linhas:['Depois do jantar ainda tinha luz e eu fui no jardim ver minha rosa.'],numero:3},
  {estilo:'infantil',papel:'caderno',pautado:true,desenho:{tipo:'simbolo',nome:'lua',altura:230},linhas:['Fui dormir quando a lua já estava alta.'],numero:4}]},
 'nota-visitante':{tipo:'folha',nome:'Papel do visitante',dimensoes:[.15,.11],paginas:[
  {estilo:'manuscrito',papel:'bilhete',linhas:['Nem tudo se revela quando olhamos diretamente.','O vidro conhece aquilo que está atrás de nós.']},
  {estilo:'manuscrito',papel:'bilhete',linhas:['Escrevi o segredo da mala onde me barbeava todas as manhãs.','Esquecer números é o primeiro sintoma.'],assinatura:'— V.'}]},
 'bilhetes':{tipo:'folha',nome:'Bilhetes do visitante',dimensoes:[.17,.22],paginas:[
  {estilo:'datilografado',papel:'bilhete',titulo:'Itinerário',desenho:{tipo:'bilhetes',altura:520,trechos:[['RECIFE → SALVADOR','Partida 18/X · vagão 3','Assento 14'],['SALVADOR → RIO','Conexão 20/X','Bagagem: 1 mala de couro'],['RIO → MANSÃO','Registro de chegada — 22/X.','A primeira sessão acontecerá na manhã seguinte.']]},linhas:[]},
  {estilo:'datilografado',papel:'bilhete',linhas:['Visitante autorizado pela organização.','Apresentar este bilhete na portaria.'],carimbo:'PROJETO M.'}]},
 'molde':{tipo:'folha',nome:'Molde do vestido',dimensoes:[.21,.15],paginas:[
  {estilo:'manuscrito',papel:'escuro',titulo:'Vestido de Lia — retalhos',desenho:{tipo:'legenda-simbolos',altura:120,simbolos:[['raios','raios'],['xadrez','xadrez'],['folha','folhas'],['estrela','estrelas']]},linhas:['Raios: a manhã. Xadrez: a toalha do jantar.','Folhas: o jardim. Estrelas: a noite.','Costure como ela contou o dia.']},
  {estilo:'manuscrito',papel:'escuro',linhas:['O bolso fica fechado até o último retalho entrar no lugar certo.']}]},
 'registros-interditado':{tipo:'folha',nome:'Registros do quarto interditado',dimensoes:[.21,.29],paginas:[
  {estilo:'datilografado',cabecalho:'ORGANIZAÇÃO — REGISTRO REVISADO',linhas:['Paciente: L. (8 anos).','Sessão inaugural: manhã seguinte à chegada do visitante.','Relato oficial do dia anterior:','— acordou cedo;','— jantou com a família;','— após o jantar, dormiu imediatamente e não deixou o quarto.'],carimbo:'CONFIDENCIAL'},
  {estilo:'manuscrito',linhas:['O depoimento original foi recolhido.','A ausência foi fabricada nos registros: os moradores sobreviveram à sessão, mas esqueceram a casa.'],assinatura:'— B.'}]},
 // ---------- Capítulo 5 · sótão ----------
 'album-familia':{tipo:'livro',nome:'Álbum da família',dimensoes:[.3,.22],capa:{titulo:'Álbum',subtitulo:'1928 — 1931',cor:'#3c2a1c',detalhe:'#caa86c',textoVerso:'Nossa família.'},paginas:[
  {estilo:'manuscrito',papel:'escuro',desenho:{tipo:'foto-retrato',altura:520},linhas:['Alarico, 1928.'],numero:1},
  {estilo:'manuscrito',papel:'escuro',desenho:{tipo:'foto-retrato',altura:520},linhas:['Clara e Lia, 1929.'],numero:2},
  {estilo:'manuscrito',papel:'escuro',desenho:{tipo:'foto-retrato',altura:520},linhas:['Bento no jardim, 1930.'],numero:3},
  {estilo:'manuscrito',papel:'escuro',desenho:{tipo:'foto-retrato',altura:520,rosto:false},linhas:['1931 — rostos raspados com cuidado.'],margem:'leia os quadros pela ordem dos algarismos',numero:4}]},
 // ---------- Capítulo 7 · subterrâneo ----------
 'relatorio':{tipo:'livro',nome:'Relatório do projeto',dimensoes:[.24,.32],capa:{titulo:'Relatório Confidencial',subtitulo:'Projeto ███████',cor:'#22303a',detalhe:'#c8d0d6',textoVerso:'Acesso restrito. Devolver ao arquivo de pesquisas.'},paginas:[
  {estilo:'datilografado',cabecalho:'RELATÓRIO 07 · CONFIDENCIAL',linhas:['Sessão inaugural: 23/X.','Os moradores aceitaram um tratamento de preservação de lembranças.','O protocolo foi alterado: lembranças passaram a ser substituídas.'],carimbo:'CONFIDENCIAL',numero:1},
  {estilo:'datilografado',desenho:{tipo:'diagrama-camara',altura:290},linhas:['Equipamento fictício. Sem validade técnica.'],numero:2},
  {estilo:'datilografado',desenho:{tipo:'tabela',altura:230,linhas:[['Sessão','Morador','Resultado'],['1','A.','Parcial'],['2','C.','Parcial'],['3','B.','Resistente'],['4','L.','Reescrito']]},linhas:['Registros originais transferidos ao núcleo.'],numero:3},
  {estilo:'datilografado',linhas:['O projeto recebeu o nome da deusa grega da memória, mãe das musas.','Esse nome identifica o terminal da sala de controle.'],margem:'o rio do esquecimento é o oposto dela',numero:4}]},
 'protocolo':{tipo:'folha',nome:'Ficha de protocolo',dimensoes:[.24,.32],paginas:[
  {estilo:'datilografado',cabecalho:'PROTOCOLO DE ESTABILIZAÇÃO (FICTÍCIO)',linhas:['Canal de frequência: um ponto abaixo do índice 8.','Intensidade: metade do limite seguro 6.','Fase: a frequência mais 2.','Aplique os resultados nessa ordem.'],carimbo:'USO INTERNO'},
  {estilo:'manuscrito',linhas:['Valores fora do protocolo não recuperam os registros originais.','No núcleo, a memória só volta inteira com a data da primeira sessão, a lembrança que apagaram e o nome do rio.']}]}
};
export const idsDocumentos=new Set(['carta',...Object.keys(documentos)]);
