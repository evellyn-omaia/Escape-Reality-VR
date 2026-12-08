export const desafios = [
 {id:'quadro',titulo:'Investigue os quadros',pistas:['Observe a decoração próxima à saída.','Um quadro esconde um objeto.','Examine o quadro à esquerda da porta com E.']},
 {id:'chave-gaveta',titulo:'Encontre a chave pequena',pistas:['Olhe atrás do quadro deslocado.','Procure um brilho metálico.','Mire na chave revelada e pressione E.']},
 {id:'gaveta',titulo:'Destranque o armário',pistas:['A chave pequena serve em um móvel.','Investigue a gaveta superior.','Selecione a chave pequena no inventário e pressione E na gaveta superior.']},
 {id:'carta',titulo:'Leia o documento reservado',pistas:['Inspecione o interior da gaveta aberta.','Procure uma folha de papel.','Colete o documento com E e leia sua descrição no inventário.']},
 {id:'cofre',titulo:'Decifre o cofre',pistas:['A carta menciona uma hora.','Observe os ponteiros do relógio.','Digite 0900 no cofre.']},
 {id:'chave-saida',titulo:'Recupere a chave da saída',pistas:['O cofre guarda um objeto.','Olhe dentro do cofre aberto.','Mire na chave e pressione E.']},
 {id:'saida',titulo:'Saia do escritório',pistas:['A chave do cofre abre a porta do escritório.','Selecione a chave da saída no inventário.','Mire na porta do escritório e pressione E.']},
 // Capítulos 2 a 8 (narrativa provisória; ver ACOMPANHAMENTO.md).
 {id:'chave-porao',titulo:'Encontre a chave do alçapão da cozinha',capitulo:2,pistas:['Há um alçapão trancado no piso da cozinha.','A etiqueta do cadeado fala em conservas.','Na despensa, abra o caixote de conservas e colete a chave.']},
 {id:'porao',titulo:'Desça ao porão',capitulo:2,pistas:['O alçapão fica ao lado da passagem para a despensa.','Selecione a chave do porão no inventário.','Mire no alçapão da cozinha e pressione E.']},
 {id:'bobina',titulo:'Encontre a peça que falta no gerador',capitulo:3,pistas:['O gerador está sem uma peça de ignição.','Peças de manutenção ficam na oficina.','Na oficina, colete a bobina de ignição sobre a bancada.']},
 {id:'caderno-zelador',titulo:'Descubra a sequência do painel do gerador',capitulo:3,pistas:['O zelador anotava tudo sobre a máquina.','O arquivo antigo guarda os cadernos de manutenção.','Colete o caderno do zelador no arquivo e leia-o no inventário (I).']},
 {id:'gerador',titulo:'Restaure a energia da mansão',capitulo:3,pistas:['O painel do gerador precisa da peça e da sequência correta.','A sequência está no caderno do zelador: Lua, Chave, Olho, Ampulheta.','No painel do gerador, ajuste os quatro símbolos e acione a alavanca.']},
 {id:'diario',titulo:'Investigue o passado da família',capitulo:4,pistas:['Os aposentos do casal ficam no andar superior.','Procure um diário no quarto principal.','Colete o diário sobre a cômoda e leia-o no inventário.']},
 {id:'cofre-particular',titulo:'Abra o cofre do escritório particular',capitulo:4,pistas:['O diário menciona a data em que tudo começou.','A combinação usa dia e mês: 23 de outubro.','Digite 2310 no cofre do escritório particular.']},
 {id:'sotao',titulo:'Abra o alçapão do sótão',capitulo:5,pistas:['O alçapão fica no fim do corredor dos quartos, a leste.','Use a chave encontrada no cofre do escritório particular.','Selecione a chave do sótão e pressione E no alçapão.']},
 {id:'retratos',titulo:'Revele os quadros cobertos do sótão',capitulo:5,pistas:['Quatro quadros estão cobertos por lençóis.','Cada quadro tem um algarismo romano e uma letra.','Retire os quatro lençóis com E.']},
 {id:'compartimento',titulo:'Abra o compartimento secreto',capitulo:5,pistas:['As letras dos quadros formam uma palavra.','Leia as letras na ordem I, II, III, IV.','Digite LETE no compartimento secreto do sótão.']},
 {id:'subterraneo',titulo:'Destrave o acesso ao subterrâneo',capitulo:6,pistas:['No extremo oeste do porão há uma porta reforçada.','Ela exige energia e o medalhão do sótão.','Com a energia restaurada, selecione o medalhão e pressione E na porta.']},
 {id:'relatorio',titulo:'Investigue o arquivo de pesquisas',capitulo:7,pistas:['As instalações guardam documentos da organização.','O arquivo de pesquisas fica ao sul do corredor de segurança.','Colete o relatório do projeto e leia-o no inventário.']},
 {id:'terminal',titulo:'Acesse o terminal da sala de controle',capitulo:7,pistas:['O terminal pede o nome do projeto.','O relatório do arquivo cita o nome do projeto.','Digite MNEMOSINE no terminal da sala de controle.']},
 {id:'protocolo',titulo:'Encontre o protocolo de estabilização',capitulo:7,pistas:['A câmara de experimentos precisa ser estabilizada.','O protocolo está no laboratório experimental.','Colete a ficha de protocolo na bancada do laboratório.']},
 {id:'camara',titulo:'Estabilize a câmara de experimentos',capitulo:7,pistas:['O console da câmara tem três reguladores.','Use os valores da ficha de protocolo.','Frequência 7, Intensidade 3, Fase 9.']},
 {id:'revelacao',titulo:'Conclua a investigação',capitulo:8,pistas:['A porta da sala final foi liberada.','No centro da sala há um núcleo de memória.','Mire no núcleo e pressione E.']}
];
export const enigmasEscritorio=['quadro','chave-gaveta','gaveta','carta','cofre','chave-saida'];
export class Enigmas {
 constructor(){this.reiniciar();}
 reiniciar(){this.resolvidos=new Set();this.niveis=new Map();this.penalidade=0;this.quantidade=0;}
 concluir(id){if(!desafios.some(d=>d.id===id))return false;const antes=this.resolvidos.size;this.resolvidos.add(id);return this.resolvidos.size!==antes;}
 atual(){return desafios.find(d=>!this.resolvidos.has(d.id));}
 completosAntesDaSaida(){return enigmasEscritorio.every(id=>this.resolvidos.has(id));}
 solicitar(){const d=this.atual();if(!d)return null;const nivel=this.niveis.get(d.id)||0;if(nivel>=3)return null;const segundos=[15,30,60][nivel];this.niveis.set(d.id,nivel+1);this.penalidade+=segundos;this.quantidade++;return {texto:d.pistas[nivel],nivel:nivel+1,segundos};}
}
