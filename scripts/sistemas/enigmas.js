import {desafiosMansao} from './desafios-mansao.js';
const dm=id=>desafiosMansao.find(d=>d.id===id);
// Lista central e ordenada dos objetivos. "revelacao" exige todos os demais (enigmasObrigatorios).
export const desafios = [
 {id:'quadro',titulo:'Investigue os quadros',pistas:['Observe a decoração próxima à saída.','Um quadro esconde um objeto.','Examine o quadro à esquerda da porta com E.']},
 {id:'chave-gaveta',titulo:'Encontre a chave pequena',pistas:['Olhe atrás do quadro deslocado.','Procure um brilho metálico.','Mire na chave revelada e pressione E.']},
 {id:'gaveta',titulo:'Destranque o armário',pistas:['A chave pequena serve em um móvel.','Investigue a gaveta superior.','Selecione a chave pequena no inventário e pressione E na gaveta superior.']},
 {id:'carta',titulo:'Leia o documento reservado',pistas:['Inspecione o interior da gaveta aberta.','Procure uma folha de papel.','Colete o documento com E, abra-o no inventário e observe a escrita na folha tridimensional.']},
 {id:'cofre',titulo:'Decifre o cofre',pistas:['O documento guarda mais de uma forma de leitura. Inspecione-o com calma e observe todos os lados.','Na frente, leia a primeira letra de cada linha. No verso, compare as duas testemunhas com as partes do objeto indicado.','As iniciais formam RELOGIO. O ponteiro menor indica 09 e o maior indica 00. Junte os dois pares nessa ordem: 0900.']},
 {id:'chave-saida',titulo:'Recupere a chave da saída',pistas:['O cofre guarda um objeto.','Olhe dentro do cofre aberto.','Mire na chave e pressione E.']},
 {id:'saida',titulo:'Saia do escritório',pistas:['A chave do cofre abre a porta do escritório.','Selecione a chave da saída no inventário.','Mire na porta do escritório e pressione E.']},
 // Capítulo 2 — térreo
 {...dm('mesa')},{...dm('biblioteca')},{...dm('musica')},{...dm('jogos')},{...dm('jardim-memoria')},
 {id:'chave-porao',titulo:'Encontre a chave do alçapão da cozinha',capitulo:2,pistas:['A carta encontrada sob o vaso fala de uma chave de serviço.','A despensa guarda conservas em um caixote de madeira.','Abra o caixote de conservas na despensa e colete a chave.']},
 {id:'porao',titulo:'Desça ao porão',capitulo:2,pistas:['Há um alçapão trancado no piso da cozinha.','A chave de serviço serve no cadeado.','Com a chave do porão, pressione E no alçapão da cozinha.']},
 // Capítulo 3 — porão
 {id:'bobina',titulo:'Encontre a peça que falta no gerador',capitulo:3,pistas:['O gerador está sem uma peça de ignição.','Peças de manutenção ficam na oficina.','Na oficina, colete a bobina de ignição sobre a bancada.']},
 {id:'caderno-zelador',titulo:'Encontre o caderno do zelador',capitulo:3,pistas:['O zelador anotava tudo sobre a máquina.','O arquivo antigo guarda os cadernos de manutenção.','Colete o caderno no arquivo antigo e folheie todas as páginas no inventário (I).']},
 {id:'gerador',titulo:'Restaure a energia da mansão',capitulo:3,pistas:['Instale a bobina no compartimento inferior e interprete o caderno, página a página.','Noite, o que abre a oficina, quem vigia sem dormir, o tempo escorrendo.','Lua, Chave, Olho, Ampulheta; depois a alavanca.']},
 // Capítulo 4 — andar superior
 {id:'diario',titulo:'Investigue o passado da família',capitulo:4,pistas:['Os aposentos do casal ficam no andar superior.','Procure um diário no quarto principal.','Colete o diário sobre a cômoda e folheie todas as páginas no inventário.']},
 {...dm('infantil-memoria')},{...dm('costura-padrao')},
 {id:'chave-interditado',titulo:'Recupere a chave do quarto de Lia',capitulo:4,pistas:['O diário fala de um bolso que guarda uma chave.','O bolso abre quando o padrão dos tecidos é restaurado.','Colete a chave escurecida ao lado da máquina de costura.']},
 {id:'interditado',titulo:'Abra o quarto interditado',capitulo:4,pistas:['O quarto interditado fica ao sul do corredor, atrás de tábuas e correntes.','A chave encontrada no bolso do vestido serve nessa fechadura.','Com a chave do quarto interditado coletada, pressione E na porta.']},
 {...dm('registro-interditado')},{...dm('reflexo')},
 {id:'bilhetes',titulo:'Recolha os bilhetes do visitante',capitulo:4,pistas:['A mala do visitante guardava os bilhetes da viagem.','Com a mala aberta, os bilhetes estão sobre as roupas.','Colete os bilhetes e leia frente e verso no inventário.']},
 {id:'cofre-particular',titulo:'Abra o cofre do escritório particular',capitulo:4,pistas:['O cofre usa dia e mês da primeira sessão, sem separador.','O diário dá o dia; os bilhetes do visitante permitem deduzir o mês (X em algarismos romanos).','23 de outubro: 2310.']},
 // Capítulo 5 — sótão
 {id:'sotao',titulo:'Abra o alçapão do sótão',capitulo:5,pistas:['O alçapão fica no fim do corredor dos quartos, a leste.','O cofre do escritório particular guarda a chave.','Com a chave do sótão coletada, pressione E no alçapão.']},
 {id:'retratos',titulo:'Revele os quadros cobertos do sótão',capitulo:5,pistas:['Quatro quadros estão cobertos por lençóis.','Cada quadro tem um algarismo romano e uma letra.','Retire os quatro lençóis com E.']},
 {id:'compartimento',titulo:'Abra o compartimento secreto',capitulo:5,pistas:['As letras dos quadros formam uma palavra.','Leia as letras na ordem I, II, III, IV (o álbum confirma a ordem).','Digite LETE no painel entalhado.']},
 // Capítulos 6 a 8 — subterrâneo
 {id:'subterraneo',titulo:'Destrave o acesso ao subterrâneo',capitulo:6,pistas:['No extremo oeste do porão há uma porta reforçada.','Ela exige energia e o medalhão do sótão.','Com a energia restaurada e o medalhão coletado, pressione E na porta.']},
 {id:'relatorio',titulo:'Investigue o arquivo de pesquisas',capitulo:7,pistas:['As instalações guardam documentos da organização.','O arquivo de pesquisas fica ao sul do corredor de segurança.','Colete o relatório do projeto e folheie-o no inventário.']},
 {id:'terminal',titulo:'Acesse o terminal da sala de controle',capitulo:7,pistas:['O terminal pede o nome do projeto.','A página 4 do relatório: a deusa grega da memória, mãe das musas.','Digite MNEMOSINE no terminal.']},
 {id:'protocolo',titulo:'Encontre o protocolo de estabilização',capitulo:7,pistas:['A câmara de experimentos precisa ser estabilizada.','O protocolo está no laboratório experimental.','Colete a ficha de protocolo na bancada do laboratório.']},
 {id:'camara',titulo:'Estabilize a câmara de experimentos',capitulo:7,pistas:['O console da câmara tem três reguladores.','Resolva as três relações da ficha de protocolo.','Frequência 7, Intensidade 3, Fase 9.']},
 {id:'revelacao',titulo:'Restaure a memória no núcleo',capitulo:8,pistas:['O núcleo pede três respostas reunidas ao longo da investigação.','A data da primeira sessão (cofre particular), a lembrança apagada (quarto interditado) e o rio do esquecimento (sótão).','2310 · JARDIM · LETE.']}
];
export const enigmasEscritorio=['quadro','chave-gaveta','gaveta','carta','cofre','chave-saida'];
export const enigmasObrigatorios=desafios.filter(d=>d.id!=='revelacao').map(d=>d.id);
export class Enigmas {
 constructor(){this.reiniciar();}
 reiniciar(){this.resolvidos=new Set();this.niveis=new Map();this.penalidade=0;this.quantidade=0;}
 concluir(id){if(!desafios.some(d=>d.id===id))return false;const antes=this.resolvidos.size;this.resolvidos.add(id);return this.resolvidos.size!==antes;}
 atual(){return desafios.find(d=>!this.resolvidos.has(d.id));}
 pendentes(){return desafios.filter(d=>enigmasObrigatorios.includes(d.id)&&!this.resolvidos.has(d.id));}
 podeFinalizar(){return this.pendentes().length===0;}
 completosAntesDaSaida(){return enigmasEscritorio.every(id=>this.resolvidos.has(id));}
 solicitar(){const d=this.atual();if(!d)return null;const nivel=this.niveis.get(d.id)||0;if(nivel>=3)return null;const segundos=[15,30,60][nivel];this.niveis.set(d.id,nivel+1);this.penalidade+=segundos;this.quantidade++;return {texto:d.pistas[nivel],nivel:nivel+1,segundos};}
}
