const fs=require('fs'),path=require('path'),{spawn}=require('child_process'),readline=require('readline')
const E=require('../hayate.cjs')(),[phase='pilot',time='150',idx='0']=process.argv.slice(2),i=+idx
const sets={pilot:['','7g7f 3c3d','2g2f 8c8d','7g7f 8c8d'],final:['','7g7f 3c3d 2g2f 4c4d','2g2f 8c8d 2f2e 8d8e','7g7f 8c8d 6i7h 3c3d','7g7f 3c3d 6g6f 8c8d','2g2f 3c3d 7g7f 8b3b','7g7f 3c3d 8h2b+ 3a2b','7g7f 8c8d 7i6h 3c3d','2g2f 3c3d 2f2e 2b3c','7g7f 3c3d 7i6h 4c4d','7g7f 8c8d 2g2f 8d8e','2g2f 8c8d 7g7f 4a3b']}
const opening=sets[phase][i>>1],moves=[],hist=[],log=[],eng=[]
function start(file){
 let p=spawn(process.execPath,[path.resolve(__dirname,file)],{stdio:['pipe','pipe','inherit']}),resolve,info
 let send=l=>p.stdin.write(l+'\n')
 readline.createInterface({input:p.stdout}).on('line',l=>{if(l.startsWith('info depth'))info=l;if(l.startsWith('info string'))console.error(l);if(/^(usiok|readyok|bestmove )/.test(l))resolve([l,info])})
 return {send,ask:l=>new Promise(r=>{info='';resolve=r;send(l)})}
}
function snap(){hist.push({id:E.key(),ch:E.check()})}
function apply(u){let m=E.moves().find(m=>E.usi(m)===u);if(!m)throw Error('illegal '+u+' '+moves.join(' '));E.play(m);moves.push(u);snap()}
async function main(){
 snap();if(opening)opening.split(' ').forEach(apply)
 eng.push(start(phase==='pilot'?'pilot.cjs':'../hayate.cjs'),start('ayame.cjs'))
 for(let e of eng){await e.ask('usi');await e.ask('isready');e.send('usinewgame')}
 let reason='limit',winner=-1
 while(moves.length<180){
 let side=(moves.length+i)%2,e=eng[side],rep=E.repetition(hist)
 if(rep!==null){reason='repeat';if(rep)winner=rep>0?side:1-side;break}
 if(!E.moves().length){reason='mate';winner=1-side;break}
 e.send('position startpos moves '+moves.join(' '));let t=Date.now(),[l,info]=await e.ask('go movetime '+time),u=l.split(' ')[1]
 log.push({engine:side?'AYAME':'HAYATE',ms:Date.now()-t,u,info})
 if(u==='resign'){reason='resign';winner=1-side;break}
 apply(u)
 }
 eng.forEach(e=>e.send('quit'))
 let r={phase,time:+time,i,opening,hayate:i%2?'white':'black',result:['win','loss'][winner]||'draw',reason,ply:moves.length,moves,log}
 fs.mkdirSync('results',{recursive:true});fs.writeFileSync('results/'+phase+'-'+time+'-'+idx+'.json',JSON.stringify(r,null,2));console.log(i,r.result,reason,moves.length)
}
main().catch(e=>{console.error(e);process.exit(1)})
