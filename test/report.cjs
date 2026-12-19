const {Position,START}=require('./position.cjs'),fs=require('fs'),assert=require('assert/strict'),path=require('path')
process.chdir(path.join(__dirname,'..'))
const E=require('../hayate.cjs')(),games=fs.readdirSync('results').filter(f=>f.endsWith('.json')).map(f=>JSON.parse(fs.readFileSync('results/'+f))).sort((a,b)=>b.time-a.time||a.i-b.i)
fs.mkdirSync('kifu',{recursive:true})
let csv=['phase,ms,index,hayate,result,reason,ply,hayate_actual_ms,ayame_actual_ms,opening']
for(let g of games){
 E.load(START)
 let p=Position.fromSFEN(START),first=g.hayate==='black'?'HAYATE-01':'AYAME-01',second=g.hayate==='white'?'HAYATE-01':'AYAME-01'
 let frames=[{fen:START,k:'開始局面'}],kif=['#KIF version=2.0 encoding=UTF-8','手合割：平手','先手：'+first,'後手：'+second,'手数----指手---------消費時間--'],offset=g.moves.length-g.log.length
 let sum=[0,0]
 for(let [i,u] of g.moves.entries()){
 let m=E.moves().find(x=>E.usi(x)===u);assert.ok(m);E.play(m)
 let c=p.toCSA(u),a=p.applyCSA(c),l=g.log[i-offset]
 assert.equal(p.sfen(),E.fen())
 if(l)assert.equal(l.u,u)
 let k=(i%2?'△':'▲')+a.kif;frames.push({fen:p.sfen(),k,u,ms:l?.ms,info:l?.info,engine:l?.engine})
 sum[i%2]+=l?.ms||0
 const t=Math.floor(sum[i%2]/1000)
 kif.push(String(i+1).padStart(4)+' '+a.kif+' (00:0'+Math.floor((l?.ms||0)/1000)+' / 00:'+String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0')+')')
 if(l)kif.push('*'+l.ms+'ms '+(l.info||''));else kif.push('*指定局面までの初期手順')
 }
 if(g.reason==='mate'){assert.ok(E.check());assert.equal(E.moves().length,0);assert.equal((g.ply%2===1)===(g.hayate==='black'),g.result==='win')}
 let reason={mate:'詰み',limit:'中断',repeat:'千日手',resign:'投了'}[g.reason]
 kif.push(String(g.ply+1).padStart(4)+' '+reason)
 fs.writeFileSync('kifu/'+g.phase+'-'+g.time+'-'+g.i+'.kifu','\ufeff'+kif.join('\r\n')+'\r\n')
 let avg=name=>{let a=g.log.filter(m=>m.engine===name);return (a.reduce((s,m)=>s+m.ms,0)/a.length).toFixed(1)}
 csv.push([g.phase,g.time,g.i,g.hayate,g.result,g.reason,g.ply,avg('HAYATE'),avg('AYAME'),g.opening].join(','))
 g.frames=frames;g.first=first;g.second=second;delete g.log;delete g.moves
}
fs.writeFileSync('results.csv',csv.join('\r\n'))
for(let t of new Set(games.map(g=>g.time))){let a=games.filter(g=>g.time===t);console.log(t,a.length,a.filter(g=>g.result==='win').length,a.filter(g=>g.result==='loss').length,a.filter(g=>g.result==='draw').length)}
fs.writeFileSync('Replay.html',fs.readFileSync('test/view.tpl','utf8').replace('__DATA__',JSON.stringify(games)))
