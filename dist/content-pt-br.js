'use strict'
const projects = [
  {"id": "essence", "title": "Essência da manhã", "type": "ads", "format": "Conceito", "img": "essence", "desc": "Uma rotina de pele com o frasco, a textura da essência e a aplicação em close.", "duration": "0:15"},
  {"id": "case", "title": "Escute o clique", "type": "ads", "format": "Conceito", "img": "case", "desc": "A capa se encaixa no celular antes de chegar perto das chaves.", "duration": "0:15"},
  {"id": "handbag", "title": "Perto da porta", "type": "ads", "format": "Conceito", "img": "handbag", "desc": "Uma bolsa vinho leva luvas e protetor labial para o dia.", "duration": "0:16"},
  { id:'rotina', title:'Rotina de pele', type:'beleza', format:'Demonstração', img:'pele', desc:'Megalina apresenta o hidratante Flora, mostra a textura e aplica o creme no rosto.' },
  {"id": "pour", "title": "O primeiro café", "type": "asmr", "format": "Sem fala", "img": "pour", "desc": "O café cai na xícara branca junto à janela com vista para a cidade.", "duration": "0:04"},
  { id:'estilo', title:'Look do dia', type:'moda', format:'Estilo', img:'look', desc:'Blazer marrom com jeans, detalhes da bolsa de couro e óculos escuros.' },
  {"id": "gloves", "title": "Luvas de inverno", "type": "asmr", "format": "Sem fala", "img": "gloves", "desc": "Um par de luvas entra na bolsa de couro. O fecho se encaixa.", "duration": "0:06"},
  { id:'pausa', title:'Pausa pro café', type:'lifestyle', format:'Minivlog', img:'cafe', desc:'Uma mesa de café ao sol e Megalina tomando um café gelado na rua.' },
  {"id": "reset", "title": "Celular renovado", "type": "asmr", "format": "Sem fala", "img": "reset", "desc": "O celular sai da caixa, recebe uma limpeza e ganha uma capa.", "duration": "0:10"},
  { id:'aroma', title:'Antes de sair', type:'beleza', format:'Perfume', img:'perfume', desc:'Megalina mostra o frasco de perfume Ambre e borrifa a fragrância no pescoço.' },
  { id:'detalhes', title:'Meu par favorito', type:'moda', format:'Acessórios', img:'joias', desc:'Detalhes de brincos de argola dourados e de um look com blazer.' },
  { id:'diario', title:'Manhã sem pressa', type:'lifestyle', format:'Minivlog', img:'manha', desc:'Um caderno na cama, uma pausa no espelho e a saída para o café.' }
]
const runwayFilm={id:'desfile/completo',title:'Megalina Fox',format:'Editorial UGC · Moda',desc:'Megalina caminha, sorri e muda de pose em oito tomadas. Vídeo sem som gerado no Google Flow.'}
const showreel = { id:'showreel', title:'Megalina Fox', format:'Showreel', img:'retrato', desc:'Seleção de fotos de beleza, moda e lifestyle. Megalina apresenta o hidratante, monta o look de blazer, toma café e experimenta um perfume.' }
const label = {ads:'Anúncios', asmr:'ASMR', todos:'Todos', beleza:'Beleza', moda:'Moda', lifestyle:'Lifestyle'}
