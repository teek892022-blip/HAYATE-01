const assert=require('assert/strict'),{spawn}=require('child_process'),path=require('path')
const p=spawn(process.execPath,[path.join(__dirname,'../hayate.cjs')])
let stage=0,got=0
const send=s=>p.stdin.write(s+'\n')
const timer=setTimeout(()=>{p.kill();throw Error('timeout')},10000)
require('readline').createInterface({input:p.stdout}).on('line',l=>{
 console.log(l)
 if(l==='usiok')send('isready')
 if(l==='readyok'){send('usinewgame');send('position startpos');send('go movetime 250')}
 if(l.startsWith('bestmove ')){
 got++;assert.ok(!l.includes('resign'))
 if(!stage++){send('position startpos moves 7g7f');send('go infinite');setTimeout(()=>send('stop'),200)}
 else if(stage===2){send('position sfen lnsgkgsnl/1r5b1/ppppppppp/9/9/9/PPPPPPPPP/1B5R1/LNSGKGSNL b - 1');send('go btime 300000 wtime 300000 binc 2000 winc 2000 depth 2')}
 else{send('gameover win');send('quit')}
 }
})
p.on('exit',code=>{clearTimeout(timer);assert.equal(code,0);assert.equal(got,3);console.log('PASS USI')});send('usi')
