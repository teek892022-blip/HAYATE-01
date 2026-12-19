function engine(){
const abs=Math.abs,sg=Math.sign, max=Math.max,min=Math.min, N='・歩香桂銀金角飛玉と杏圭全？馬龍',L=' PLNSGBRK',D='一二三四五六七八九',start='lnsgkgsnl/1r5b1/ppppppppp/9/9/9/PPPPPPPPP/1B5R1/LNSGKGSNL b - 1'
let b=new Int8Array(81),h=new Int8Array(16),k=[0,0],s=1,num=1
const y=i=>Math.floor(i/9),x=i=>i%9,hand=(a,t)=>a>0?t:t+8,base=t=>t>8?t-8:t,dist=(i,j)=>max(abs(x(i)-x(j)),abs(y(i)-y(j)))
const gold=[-1,-10,-9,-8,1,9],diag=[-10,-8,8,10],cross=[-9,-1,1,9],all=diag.concat(cross)
const dirs=[[],[-9],[-9],[-19,-17],[-10,-9,-8,8,10],gold,diag,cross,all,gold,gold,gold,gold,[],all,all]
let rays={},rev={}
for(let a of [1,-1]){
 rev[a]=Array.from({length:81},()=>[])
 for(let t=1;t<=15;t++)rays[a*t]=Array.from({length:81},(_,i)=>dirs[t].map(d=>{
 let r=[],slide=t==2||((t==6||t==14)?diag.includes(d):(t==7||t==15)&&cross.includes(d))
 for(let j=i+d*a;j>=0&&j<81&&abs(x(j)-x(j-d*a))<=1;j+=d*a){
 r.push(j);if(!slide)break
 }return r}).filter(r=>r.length))
 for(let i=0;i<81;i++)for(let d of all.concat([-19,-17])){
 let r=[],j=i-d*a
 while(j>=0&&j<81&&abs(x(j)-x(j+d*a))<=1){
 r.push(j);if(abs(d)>10)break;j-=d*a}
 if(r.length)rev[a][i].push([r,dirs.reduce((v,l,t)=>l.includes(d)?v|1<<t:v,0),diag.includes(d)?(1<<6|1<<14):abs(d)>10?0:(1<<7|1<<15|(d==-9?4:0))])
 }
}
function attacked(i,a){
 for(let z of rev[a][i]){
 let r=z[0];for(let n=0;n<r.length;n++){let v=b[r[n]]*a;if(v){if(v>0&&(z[n?2:1]>>v&1))return true;break}}
 }return false
}
const check=()=>attacked(k[+ (s<0)],-s)
function load(str){
 let [board,p,H,m]=str.trim().split(/\s+/),i=0,cnt=[0,0],tot=Array(9).fill(0)
 function err(){throw Error('SFEN の配置・駒数・手番を確認してください')}
 b.fill(0);h.fill(0);s=p=='b'?1:-1;num=Number(m||1)
 if(!/^[bw]$/.test(p)||!H||!Number.isSafeInteger(num)||num<1||board.split('/').length!=9)err()
 for(let row of board.split('/')){
 let j=i,u=0
 for(let c of row){
 if(c=='+'&&!u){u=8;continue}
 if(/[1-9]/.test(c)&&!u){i+=+c;continue}
 let t=L.indexOf(c.toUpperCase()),a=c==c.toUpperCase()?1:-1
 if(t<1||u&&(t==5||t==8))err()
 if(t==8){k[+(a<0)]=i;cnt[+(a<0)]++}
 tot[t]++;b[i++]=a*(t+u);u=0
 }if(u||i-j!=9)err()
 }
 if(H!='-'){
 if(!/^(?:[1-9]?[0-9]?[PLNSGBRKplnsgbrk])+$/.test(H))err()
 for(let [,n,c] of H.matchAll(/(\d*)([a-z])/gi)){
 let t=L.indexOf(c.toUpperCase()),v=+(n||1);if(t==8||!v)err()
 tot[t]+=v;h[hand(c==c.toUpperCase()?1:-1,t)]+=v
 }}
 if(cnt.some(v=>v!=1)||tot.some((v,t)=>v>[0,18,4,4,4,4,2,2,2][t])||attacked(k[+(s>0)],s))err()
}
function fen(){
 let r='',H=''
 for(let i=0;i<81;i++){
 if(i&&i%9==0)r+='/'
 let v=b[i],c=L[base(abs(v))]
 r+=!v?'_':(abs(v)>8?'+':'')+(v>0?c:c.toLowerCase())
 }
 for(let a of [1,-1])for(let t of [7,6,5,4,3,2,1]){
 let n=h[hand(a,t)];if(n)H+=(n>1?n:'')+(a>0?L[t]:L[t].toLowerCase())}
 return r.replace(/_+/g,w=>w.length)+(s>0?' b ':' w ')+(H||'-')+' '+num
}
const key=()=>String.fromCharCode(s,...b,...h)
const to=m=>m&127,fr=m=>m>>7&127,up=m=>!!(m&16384),coord=i=>9-x(i)+D[y(i)],label=m=>coord(to(m))+N[fr(m)>=81?fr(m)-81:abs(b[fr(m)])]+(fr(m)>=81?'打':(up(m)?'成':'')+'('+ (9-x(fr(m)))+(y(fr(m))+1)+')')
const sq=i=>9-x(i)+'abcdefghi'[y(i)],usi=m=>(fr(m)>=81?L[fr(m)-81]+'*':sq(fr(m)))+sq(to(m))+(up(m)?'+':'')
function play(m){
 let f=fr(m),j=to(m),v=b[j]
 if(v)h[hand(s,base(abs(v)))]++
 if(f>=81){h[hand(s,f-81)]--;b[j]=s*(f-81)}
 else{b[j]=b[f]+(up(m)?s*8:0);b[f]=0;if(abs(b[j])==8)k[+(s<0)]=j}
 s=-s;num++;return v
}
function undo(m,v){
 s=-s;num--;let f=fr(m),j=to(m)
 if(f>=81)h[hand(s,f-81)]++
 else{b[f]=b[j]-(up(m)?s*8:0);if(abs(b[f])==8)k[+(s<0)]=f}
 b[j]=v;if(v)h[hand(s,base(abs(v)))]--
}
function moves(tactical=false,one=false){
 let out=[],pawn=0,ki=k[+(s<0)]
 for(let i=0;i<81;i++){
 let p=b[i]*s;if(p<=0)continue
 if(p==1)pawn|=1<<x(i)
 for(let r of rays[b[i]][i])for(let j of r){
 let v=b[j];if(v*s>0)break
 let d=s>0?y(j):8-y(j),pr=p<=7&&p!=5&&(d<3||(s>0?i<27:i>=54))
 if(!tactical||v||pr){
 b[i]=0;b[j]=p*s;let ok=!attacked(p==8?j:ki,-s);b[i]=p*s;b[j]=v
 if(ok){let m=i<<7|j;if(pr)out.push(m|16384)
 if(!(p<=2&&!d||p==3&&d<2)&&(!tactical||v))out.push(m)
 if(one&&out.length)return out}
 }if(v)break
 }}
 if(tactical)return out
 let inC=check()
 for(let t=1;t<=7;t++)if(h[hand(s,t)])for(let j=0;j<81;j++)if(!b[j]){
 let d=s>0?y(j):8-y(j)
 if(t<=2&&!d||t==3&&d<2||t==1&&(pawn>>x(j)&1))continue
 let m=(81+t)<<7|j
 if(inC){b[j]=s*t;let bad=attacked(ki,-s);b[j]=0;if(bad)continue}
 if(t==1&&j-9*s==k[+(s>0)]){play(m);let mate=!moves(false,true).length;undo(m,0);if(mate)continue}
 out.push(m);if(one)return out
 }
 return out
}
function repetition(hist){
 let i=hist.length-1,n=1
 for(let j=i-2;j>=0;j-=2)if(hist[j].id==hist[i].id&&++n==4){
 let a=true,c=true
 for(let z=i;z>j;z-=2){a=a&&hist[z].ch;c=c&&hist[z-1].ch}
 return a?1:c?-1:0
 }return null
}
// HAYATE: incremental position score and two independent Zobrist keys.
const V=[0,100,310,335,458,535,808,990,16000,575,543,546,560,0,1110,1320],H=[0,128,363,389,527,610,957,1130]
const pst=new Int32Array(4096),Z=new Int32Array(8192),W=new Int32Array(8192)
let seed=1392583
function rnd(){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return seed}
for(let i=0;i<8192;i++){Z[i]=rnd();W[i]=rnd()}
for(let a of [1,-1])for(let t=1;t<=15;t++)for(let i=0;i<81;i++){
 let d=a>0?8-y(i):y(i),c=4-abs(x(i)-4)
 let bonus=t===1?d*5+(d>=5?36:0)+(c>=1&&d>=3?6:0):t===8?abs(x(i)-4)*16-(d<4?d*14:30):t===4||t===5?c*6+(d===1?24:d===2?14:0):t===3?c*5+d*6:t>=9?d*8+c*6:t===7?(d>=6?65:0):t===6?c*5:0
 pst[(16+a*t)*128+i]=a*(V[t]+bonus)
}
let hash=0,lock=0,mat=0
function change(i,v,sign){
 let j=(16+v)*128+i;hash^=Z[j];lock^=W[j];mat+=sign*pst[j]
}
function pocket(a,t,sign){
 let u=hand(a,t),n=h[u]+(sign>0?1:0),j=4096+u*32+n
 hash^=Z[j];lock^=W[j];mat+=a*H[t]*sign
}
function update(m,v){
 let i=fr(m),j=to(m)
 if(v){change(j,v,-1);pocket(s,base(abs(v)),1)}
 if(i>80){pocket(s,i-81,-1);change(j,s*(i-81),1)}
 else {change(i,b[i],-1);change(j,b[i]+(up(m)?8*s:0),1)}
 hash=~hash;lock=~lock
}
function init(){
 hash=lock=s>0?0:-1;mat=0
 for(let i=0;i<81;i++)if(b[i])change(i,b[i],1)
 for(let u=1;u<16;u++)for(let n=1;n<=h[u];n++){let j=4096+u*32+n;hash^=Z[j];lock^=W[j];mat+=(u<8?1:-1)*H[u%8]}
}
const A=new Uint8Array(162)
function evalPos(){
 A.fill(0);let score=mat
 for(let i=0;i<81;i++){
 let v=b[i];if(!v)continue
 let a=v>0?1:-1,t=v*a,o=a>0?0:81
 if(t===1){A[o+i-9*a]++;continue}
 let rr=rays[v][i],mob=0
 for(let z=0;z<rr.length;z++){let r=rr[z];for(let l=0;l<r.length;l++){let j=r[l];A[o+j]++;if(b[j])break;mob++}}
 if(t===8)continue
 let near=max(0,5-dist(i,k[+(a>0)])),guard=max(0,4-dist(i,k[+(a<0)]))
 score+=a*(mob*(t===6||t===7?6:t>=14?4:2)+near*(t>=9?23:t===4||t===5?11:6)+guard*(t===4||t===5?17:3))
 }
 for(let a=1;a>=-1;a-=2){
 let o=a>0?0:81,K=k[+(a<0)],risk=0,def=0,esc=0,rr=rays[8][K]
 for(let z=0;z<rr.length;z++){let j=rr[z][0],u=A[o+j]-1,w=A[81-o+j]
 risk+=w*2+max(0,w-u)*2
 def+=min(2,u)+(b[j]*a>0?1:0)
 if(!w&&b[j]*a<=0)esc++
 }
 let power=h[hand(-a,5)]+h[hand(-a,4)]+h[hand(-a,7)]*2+h[hand(-a,6)]
 score+=a*(def*10+esc*8-risk*(7+min(5,power)*2)-risk*risk*.5)
 }
 for(let i=0;i<81;i++){let v=b[i];if(!v||abs(v)===8)continue
 let a=v>0?1:-1,o=a>0?0:81,u=A[o+i],w=A[81-o+i]
 score+=a*((u?8:0)-(w&&!u?V[abs(v)]*(a===s?.09:.37):w>u?21:0))}
 return (s*score|0)+15
}
const size=1<<19,mask=size-1,T=new Int32Array(size*4),hist=new Int32Array(65536),kill=new Int32Array(128)
const M=30000,INF=32000
const path=new Int32Array(256),weights=new Int32Array(32768)
let nodes,end,cap,cancel,prior
function tick(){if(++nodes>cap||(!(nodes&127)&&(performance.now()>end||Atomics.load(cancel,0))))throw 1}
function order(ms,best,p){
 let off=s<0?32768:0,king=k[+(s>0)]
 for(let i=0;i<ms.length;i++){
 let m=ms[i],j=to(m),f=fr(m),t=abs(b[j]),u=f>80?f-81:abs(b[f])
 weights[m]=m===best?1e8:(t?600000+V[t]*20-V[u]:0)+(up(m)?300000:0)+(kill[p]===m?150000:0)+hist[off+m]+(5-dist(j,king))*(f>80?32:9)}
 return ms.sort((a,b)=>weights[b]-weights[a])
}
function q(a,z,p,d){
 tick();let c=check(),v=c?-M+p:evalPos()
 if(p>55||d< -2)return evalPos()
 if(!c&&(v>=z||d<=0))return v
 if(v>a)a=v
 let ms=order(moves(!c),0,p)
 for(let i=0;i<ms.length;i++){
 let m=ms[i],f=fr(m),j=to(m),t=abs(b[j])
 if(!c&&!up(m)&&v+V[t]+(H[base(t)]||0)+250<a)continue
 let h0=hash,l0=lock,v0=mat;update(m,b[j]);let w=play(m)
 let r=-q(-z,-a,p+1,d-1);undo(m,w);hash=h0;lock=l0;mat=v0
 if(r>v)v=r;if(v>=z)return v;if(v>a)a=v
 }
 return v
}
function neg(d,a,z,p,allow,ex){
 if(p>55)return evalPos()
 let c=check()
 if(c&&ex>0){d++;ex--}
 if(d<=0)return q(a,z,p,4)
 tick()
 for(let i=p-4;i>=0;i-=2)if(path[i]===lock)return c?500:0
 path[p]=lock
 let idx=(hash&mask)*4,hit=T[idx]===lock,best=hit?T[idx+1]:0,orig=a,pv=z-a>1
 if(hit&&p&&!pv&&(T[idx+3]>>2)>=d){let val=T[idx+2],flag=T[idx+3]&3;if(abs(val)<29000&&(!flag||flag===1&&val>=z||flag===2&&val<=a))return val}
 let staticV=0
 if(!c&&!pv&&abs(a)<20000){
 staticV=evalPos()
 if(d<=3&&staticV-170*d>=z)return staticV
 if(allow&&d>=3&&staticV>=z){s=-s;hash=~hash;lock=~lock
 let r=-neg(d-3-(d>=6),-z,1-z,p+1,false,ex)
 s=-s;hash=~hash;lock=~lock;if(r>=z)return z}
 }
 let ms=order(moves(),best,p),v=-M+p,bm=0,n=0,off=s<0?32768:0
 for(let i=0;i<ms.length;i++){
 let m=ms[i],j=to(m),f=fr(m)
 if(!up(m)&&f<81&&[1,6,7].includes(abs(b[f]))&&(s>0?(f<27||j<27):(f>=54||j>=54))&&ms.length>1)continue
 let h0=hash,l0=lock,v0=mat;update(m,b[j]);let w=play(m),chk=check(),quiet=!w&&!up(m)&&!chk&&!c&&m!==kill[p]
 if(quiet&&n>=4&&!pv&&d<=2&&(staticV+180*d<a||n>8*d)){undo(m,w);hash=h0;lock=l0;mat=v0;continue}
 let red=quiet&&d>=2&&n>=4?1+(n>=13&&d>=4)+(n>=30&&d>=6):0
 let rep=p===0&&prior.length>=12?repetition(prior.concat({id:key(),ch:chk})):null
 let r=rep!==null?-rep*(M-1):n?-neg(d-1-red,-a-1,-a,p+1,true,ex):-neg(d-1,-z,-a,p+1,true,ex)
 if(rep===null&&n&&r>a&&red)r=-neg(d-1,-a-1,-a,p+1,true,ex)
 if(rep===null&&n&&r>a&&r<z)r=-neg(d-1,-z,-a,p+1,true,ex)
 undo(m,w);hash=h0;lock=l0;mat=v0;n++
 if(r>v){v=r;bm=m}
 if(v>a)a=v
 if(a>=z){if(!w){kill[p]=m;hist[off+m]=min(60000,hist[off+m]+d*d*8)}break}
 }
 T[idx]=lock;T[idx+1]=bm;T[idx+2]=v;T[idx+3]=d*4+(v<=orig?2:v>=z?1:0)
 return v
}
function search(o,emit){
 load(o.fen);init();prior=o.history||[];nodes=0;cap=o.nodes||Infinity;cancel=o.cancel
 let startTime=performance.now();end=startTime+o.ms
 for(let i=0;i<hist.length;i++)hist[i]>>=1
 try{
 for(let d=1;d<=o.depth;d++){
 let v=neg(d,-INF,INF,0,true,2),m=T[(hash&mask)*4+1]
 if(!m)break
 emit({u:usi(m),score:v,depth:d,nodes,time:Math.ceil(performance.now()-startTime)})
 if(abs(v)>29000||performance.now()-startTime>o.ms*.66)break
 }
 }catch(e){if(e!==1)throw e}
}
load(start);return {search,load,fen,start,moves,play,usi,key,check,repetition,get side(){return s}}
}
const {Worker,isMainThread,parentPort}=require('node:worker_threads')
const E=engine()
if(!isMainThread){
 parentPort.on('message',o=>{try{E.search(o,r=>parentPort.postMessage({...r,id:o.id}))}catch(e){parentPort.postMessage({id:o.id,error:String(e)})}parentPort.postMessage({id:o.id,done:true})})
}else if(require.main===module){
 const out=console.log,worker=new Worker(__filename);let history=[],job,id=0,valid=true,maxms=10000,depth=32
 function stop(send=true){if(!job)return;let j=job;job=null;Atomics.store(j.cancel,0,1);clearTimeout(j.timer);if(send)out('bestmove '+j.best)}
 worker.on('message',r=>{if(!job||job.id!==r.id)return;if(r.error)out('info string '+r.error);if(r.u){job.best=r.u;out('info depth '+r.depth+' time '+r.time+' nodes '+r.nodes+' nps '+Math.round(1000*r.nodes/Math.max(1,r.time))+' score '+(Math.abs(r.score)>29000?'mate '+Math.sign(r.score)*(30000-Math.abs(r.score)):'cp '+r.score)+' pv '+r.u)}if(r.done)stop()})
 require('readline').createInterface({input:process.stdin}).on('line',line=>{
 let [cmd,...a]=line.trim().split(/\s+/),get=(k,v)=>a.includes(k)?Number(a[a.indexOf(k)+1]):v
 try{switch(cmd){
 case 'usi':out('id name HAYATE-01');out('id author HAYATE Project');out('option name MaxThinkMs type spin default 10000 min 10 max 600000');out('option name DepthLimit type spin default 32 min 1 max 48');out('usiok');break
 case 'setoption':if(a[1]==='MaxThinkMs')maxms=Math.max(10,Math.min(600000,get('value',10000)));if(a[1]==='DepthLimit')depth=Math.max(1,Math.min(48,get('value',32)));break
 case 'isready':out('readyok');break
 case 'position':stop(false);valid=false;{let i=a.indexOf('moves');E.load(a[0]==='startpos'?E.start:a.slice(1,i<0?undefined:i).join(' '));history=[{id:E.key(),ch:E.check()}];if(i>=0)for(let u of a.slice(i+1)){let m=E.moves().find(m=>E.usi(m)===u);if(!m)throw Error('illegal move '+u);E.play(m);history.push({id:E.key(),ch:E.check()})}}valid=true;break
 case 'go':{stop(false);let ms=E.moves();if(!valid||!ms.length){out('bestmove resign');break}
 let b=E.side>0?'b':'w',t=get(b+'time',300000),inc=get(b+'inc',0),byo=get('byoyomi',0),budget=a.includes('infinite')?86400000:Math.max(5,Math.min(maxms,get('movetime',Math.min(t/35+inc*.8+byo*.85,(t+inc+byo)*.85))))
 let cancel=new Int32Array(new SharedArrayBuffer(4));job={id:++id,cancel,best:E.usi(ms[0]),timer:setTimeout(stop,budget+5)}
 worker.postMessage({id,history,cancel,fen:E.fen(),nodes:get('nodes',0),depth:get('depth',depth),ms:Math.max(1,budget-4)});break}
 case 'stop':stop();break
 case 'gameover':case 'usinewgame':stop(false);break
 case 'quit':process.exit()
 }}catch(e){out('info string '+e.message)}
 }).on('close',()=>process.exit())
}else module.exports=engine
