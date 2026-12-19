'use strict';
const codes = { FU:'P',KY:'L',KE:'N',GI:'S',KI:'G',KA:'B',HI:'R',OU:'K',TO:'+P',NY:'+L',NK:'+N',NG:'+S',UM:'+B',RY:'+R' };
const fromSF = Object.fromEntries(Object.entries(codes).map(([k,v])=>[v,k]));
const jp = {FU:'歩',KY:'香',KE:'桂',GI:'銀',KI:'金',KA:'角',HI:'飛',OU:'玉',TO:'と',NY:'成香',NK:'成桂',NG:'成銀',UM:'馬',RY:'龍'};
const base = c => fromSF[codes[c].replace('+','')];
const coord = (file,rank) => (rank-1)*9+9-file;
const xy = i => String(9-i%9)+String(1+Math.floor(i/9));
const usq = i => String(9-i%9)+String.fromCharCode(97+Math.floor(i/9));
const idx = s => coord(+s[0],+s[1]);
const ui = s => coord(+s[0],s.charCodeAt(1)-96);
const other = s => s==='+'?'-':'+';
const START='lnsgkgsnl/1r5b1/ppppppppp/9/9/9/PPPPPPPPP/1B5R1/LNSGKGSNL b - 1';
class Position {
 constructor(){this.board=Array(81).fill(null);this.hands={'+':{},'-':{}};this.turn='+';this.moves=[];}
 static fromSFEN(sfen){
  const p=new Position(),[board,turn,hands]=sfen.split(' '); let i=0;
  for(const row of board.split('/')) for(const token of row.match(/\+[a-zA-Z]|[a-zA-Z]|[1-9]/g)||[]){
   if(/^\d$/.test(token))i+=+token;else{const c=fromSF[token.toUpperCase()];if(!c)throw Error('未知の駒');p.board[i++]={side:token===token.toUpperCase()?'+':'-',code:c};}
  }
  if(i!==81)throw Error('SFEN の盤面が不正');
  p.turn=turn==='w'?'-':'+';
  if(hands!=='-')for(const m of hands.matchAll(/(\d*)([A-Za-z])/g)){const c=fromSF[m[2].toUpperCase()];p.hands[m[2]===m[2].toUpperCase()?'+':'-'][c]=+(m[1]||1);}
  return p;
 }
 static fromCSA(lines){
  let p=new Position(),placed=false,turnSeen=false,explicitRows=new Set(),initial=[];
  for(let line of lines){
   if(/^PI/.test(line)){if(placed)throw Error('初期盤面重複');p=Position.fromSFEN(START);placed=true;const rest=line.slice(2).trim();if(rest.length%4)throw Error('PI が不正');for(let i=0;i<rest.length;i+=4){const q=rest.slice(i,i+2),c=rest.slice(i+2,i+4);if(!/^[1-9]{2}$/.test(q)||p.board[idx(q)]?.code!==c)throw Error('駒落ち指定が不正');p.board[idx(q)]=null;}}
   else if(/^P[1-9]/.test(line)){const rank=+line[1],row=line.slice(2);if(row.length<26||explicitRows.has(rank))throw Error('盤面行が不正');explicitRows.add(rank);placed=true;
    for(let x=0;x<9;x++){const cell=row.slice(x*3,x*3+3).trim(),m=cell.match(/^([+-])([A-Z]{2})$/);if(m&&codes[m[2]])p.board[(rank-1)*9+x]={side:m[1],code:m[2]};else if(cell==='*')p.board[(rank-1)*9+x]=null;else throw Error('盤面の駒が不正: '+cell);}
   }else if(/^P[+-]/.test(line)){const side=line[1],rest=line.slice(2).trim();if(rest.length%4)throw Error('持駒表記が不正');for(let i=0;i<rest.length;i+=4){const q=rest.slice(i,i+2),c=rest.slice(i+2,i+4);if(!codes[c])throw Error('未対応の駒指定: '+c);
     if(q==='00'){if(base(c)!==c||c==='OU')throw Error('持駒が不正');p.hands[side][c]=(p.hands[side][c]||0)+1;}else{if(!/^[1-9]{2}$/.test(q)||p.board[idx(q)])throw Error('駒配置が不正');p.board[idx(q)]={side,code:c};placed=true;}}}
   else if(line==='+'||line==='-'){p.turn=line;turnSeen=true;}
   else if(/^[+-]\d{4}[A-Z]{2}/.test(line))initial.push(line);
   else if(line.trim()&&!/^'/.test(line))throw Error('未対応の局面行: '+line);
  }
  if(!placed||!turnSeen||p.board.filter(x=>x?.code==='OU'&&x.side==='+').length!==1||p.board.filter(x=>x?.code==='OU'&&x.side==='-').length!==1)throw Error('開始局面に必要な情報がありません');
  const fen=p.sfen(), csa=p.csa();for(const m of initial)p.applyCSA(m);
  return {p,fen,csa,initial};
 }
 sfen(){let rows=[];for(let y=0;y<9;y++){let n=0,row='';for(let x=0;x<9;x++){const a=this.board[y*9+x];if(!a)n++;else{if(n)row+=n;n=0;row+=a.side==='+'?codes[a.code]:codes[a.code].toLowerCase();}}if(n)row+=n;rows.push(row);}
  let h='';for(const s of ['+','-'])for(const c of ['HI','KA','KI','GI','KE','KY','FU']){const n=this.hands[s][c]||0;if(n)h+=(n>1?n:'')+(s==='+'?codes[c]:codes[c].toLowerCase());}
  return rows.join('/')+' '+(this.turn==='+'?'b':'w')+' '+(h||'-')+' '+(this.moves.length+1);
 }
 csa(){const rs=Array.from({length:9},(_,y)=>'P'+(y+1)+this.board.slice(y*9,y*9+9).map(x=>x?x.side+x.code:' * ').join(''));for(const s of ['+','-'])rs.push('P'+s+Object.entries(this.hands[s]).map(([c,n])=>('00'+c).repeat(n)).join(''));return [...rs,this.turn];}
 toCSA(u){
  let m=u.match(/^([PLNSGBR])\*([1-9][a-i])$/);
  if(m){const c=fromSF[m[1]],q=ui(m[2]);if(this.board[q]||!(this.hands[this.turn][c]>0))throw Error('不正な駒打ち: '+u);return this.turn+'00'+xy(q)+c;}
  m=u.match(/^([1-9][a-i])([1-9][a-i])(\+?)$/);
  if(!m)throw Error('不正なUSI着手: '+u);
  let a=ui(m[1]),b=ui(m[2]),p=this.board[a];if(!p||p.side!==this.turn||this.board[b]?.side===this.turn)throw Error('不正な移動: '+u);
  const c=m[3]?fromSF['+'+codes[p.code]]:p.code;if(!c)throw Error('不正な成り: '+u);
  return this.turn+xy(a)+xy(b)+c;
 }
 applyCSA(line){
  const m=line.match(/^([+-])([0-9]{2})([1-9]{2})([A-Z]{2})(?:,|$)/);
  if(!m||!codes[m[4]]||m[1]!==this.turn)throw Error('CSA 着手が不正: '+line);
  const [,side,from,to,c]=m, b=idx(to);let usi,kif;
  const dest=String.fromCharCode(0xff10+ +to[0])+'一二三四五六七八九'[+to[1]-1];
  if(from==='00'){if(this.board[b]||!(this.hands[side][c]>0)||base(c)!==c)throw Error('不正な打ち駒: '+line);this.hands[side][c]--;usi=codes[c]+'*'+usq(b);kif=dest+jp[c]+'打';}
  else{if(!/^[1-9]{2}$/.test(from))throw Error('移動元が不正');const a=idx(from),p=this.board[a],q=this.board[b];if(!p||p.side!==side||q?.side===side||q?.code==='OU'||(c!==p.code&&codes[c]!=='+'+codes[p.code]))throw Error('駒の移動が不正: '+line);
   usi=usq(a)+usq(b)+(c!==p.code?'+':'');kif=dest+jp[p.code]+(c!==p.code?'成':'')+'('+from+')';if(q){const k=base(q.code);this.hands[side][k]=(this.hands[side][k]||0)+1;}this.board[a]=null;
  }
  this.board[b]={side,code:c};this.turn=other(side);this.moves.push(usi);return {usi,kif,side};
 }
}
module.exports={Position,START,jp,other,codes};
