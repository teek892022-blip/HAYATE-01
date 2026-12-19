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
const V=[0,100,315,340,465,545,815,980,0,570,560,560,570,0,1090,1250],H=[0,115,330,370,510,590,880,1040]
let A=new Uint8Array(162)
function evaluate(){
 A.fill(0);let v=0
 for(let i=0;i<81;i++)if(b[i]){
 let a=sg(b[i]),t=abs(b[i]),o=a>0?0:81,d=a>0?8-y(i):y(i),mob=0
 for(let r of rays[b[i]][i])for(let j of r){A[o+j]++;if(b[j]*a<=0)mob++;if(b[j])break}
 let score=V[t]+(t==8?0:mob*(t==6||t==7?4:2))+(t==1?d*4+(d==5?18:0):t==8? (d<3?abs(x(i)-4)*9-d*10:d*4):t==3||t==4?d*3+(4-abs(x(i)-4))*2:t>=9?d*4:0)
 if(t==4||t==5)score+=max(0,4-dist(i,k[+(a<0)]))*9
 if(t!=8)score+=max(0,4-dist(i,k[+(a>0)]))*(t>=9?14:6)
 v+=a*score
 }
 for(let a of [1,-1]){
 let o=a>0?0:81,K=k[+(a<0)],risk=0,esc=0,power=0
 for(let t=1;t<=7;t++){let n=h[hand(a,t)];v+=a*n*H[t];power+=min(2,h[hand(-a,t)])*(t>=5?3:1)}
 for(let r of rays[8][K]){
 let j=r[0],u=A[o+j],w=A[81-o+j]
 risk+=w*3+max(0,w-u)*3+(b[j]*a>0?-2:0)-min(2,u-1)
 if(!w&&b[j]*a<=0)esc++
 }
 v+=a*(esc*5-max(0,risk)*(3+power*.45)-max(0,risk-7)**2*.32)
 }
 for(let j=0;j<81;j++)if(b[j]&&abs(b[j])!=8){
 let a=sg(b[j]),o=a>0?0:81,u=A[o+j],w=A[81-o+j]
 v+=a*((u?5:0)-(w&&!u?V[abs(b[j])]*(a==s?.085:.34):w>u?18:0))}
 return Math.round(s*v)+8
}
function repetition(hist){
 let i=hist.length-1,n=1
 for(let j=i-2;j>=0;j-=2)if(hist[j].id==hist[i].id&&++n==4){
 let a=true,c=true
 for(let z=i;z>j;z-=2){a=a&&hist[z].ch;c=c&&hist[z-1].ch}
 return a?1:c?-1:0
 }return null
}
function search(opt,emit=()=>{}){
 load(opt.fen)
 const begin=performance.now(),limit=opt.ms||1e8,cap=opt.nodes||Infinity,tt=new Map(),kill=[],hist=new Int32Array(32768),path=opt.hist?.slice()||[{id:key(),ch:check()}],M=900000
 let nodes=0,ext=0,hits=0,matrix=null,plans=new Map(),root=moves(),best=root[0],score=0,depth=0,ranking=[],pv=[],before=0
 function tick(){
 if(++nodes>cap||(!(nodes&127)&&performance.now()-begin>limit))throw 'stop'
 }
 function order(ms,hash,p,plan){
 if(ms.length<2)return ms;let weights=Object.create(null)
 for(let m of ms){
 let t=abs(b[to(m)]),u=fr(m)>80?fr(m)-81:abs(b[fr(m)])
 weights[m]=(m==hash?1e7:0)+(plan?.get(m)||0)+(t?50000+V[t]*10-V[u]:0)+(up(m)?25000+V[u+8]-V[u]:0)+(kill[p]==m?15000:0)+min(10000,hist[m])+(fr(m)>80?max(0,5-dist(to(m),k[+(s>0)]))*35:0)
 }return ms.sort((a,c)=>weights[c]-weights[a])
 }
 function q(a,z,p,d){
 tick()
 let c=check(),v=c?-M+p:evaluate()
 if(!c&&(v>=z||d<=0))return v
 if(v>a)a=v
 let ms=order(moves(!c),0,p)
 if(c&&!ms.length)return -M+p
 if(d<=-2)return evaluate()
 for(let m of ms){
 let w=play(m),r=-q(-z,-a,p+1,d-1);undo(m,w)
 if(r>v)v=r;if(v>=z)break;if(v>a)a=v
 }return v
 }
 // Solve the exact minimum cover on the sampled rows by bit-mask dynamic programming.
 function cover(rows,cols){
 let vals=rows.map(r=>Math.min(...r.v.filter(v=>v!=null))),floor=max(...vals),cut=floor-36
 let masks=cols.map((_,j)=>rows.reduce((v,r,i)=>v|(r.v[j]!=null&&r.v[j]<=cut?1<<i:0),0))
 let target=masks.reduce((a,c)=>a|c,0),dp=new Map([[0,[]]])
 masks.forEach((m,j)=>{if(m)for(let [v,set] of [...dp]){
 let next=v|m;if(!dp.has(next)||dp.get(next).length>set.length+1)dp.set(next,set.concat(j))
 }})
 let chosen=dp.get(target)
 rows.forEach((r,i)=>{
 let P=new Map(),count=masks.filter(m=>m>>i&1).length
 r.floor=vals[i];r.unique=count==1
 cols.forEach((m,j)=>{
 if(masks[j]>>i&1)P.set(m,(count==1?300000:chosen.includes(j)?150000:70000)+min(40000,cut-r.v[j]))
 })
 plans.set(r.m,P)
 })
 return {rows,cols,cut,chosen,masks}
 }
 function build(){
 let rs=ranking.slice(0,8).map(e=>({m:e.m,name:label(e.m),v:[]})),pool=new Set()
 for(let r of rs){
 let w=play(r.m),opts=moves().map(m=>{
 tick();let c=play(m),v=evaluate()-(check()?85:0);undo(m,c)
 return {m,v}
 }).sort((a,c)=>a.v-c.v)
 r.legal=new Set(opts.map(e=>e.m));for(let e of opts.slice(0,3))pool.add(e.m)
 undo(r.m,w)
 }
 let cols=[...pool],names=[]
 for(let r of rs){
 let w=play(r.m)
 cols.forEach((m,j)=>{
 if(!r.legal.has(m)){r.v.push(null);return}
 names[j]=label(m)
 let c=play(m),v=q(-M,M,2,2);undo(m,c);r.v.push(v)
 });delete r.legal;undo(r.m,w)
 }
 let data=cover(rs,cols);data.names=names;return data
 }
 function neg(d,a,z,p,first,budget){
 if(p>=48)return evaluate()
 let id=key(),c=check()
 path.push({id,ch:c})
 let rep=repetition(path)
 let v=rep!=null?rep*(M-p):inner(d,a,z,p,first,budget,id,c)
 path.pop();return v
 }
 function inner(d,a,z,p,first,budget,id,c){
 if(d<=0)return q(a,z,p,3)
 tick()
 let entry=tt.get(id),orig=a,plan=p==1?plans.get(first):null
 if(entry&&entry.d>=d&&abs(entry.v)<M-1000&&entry.b==budget&&(!entry.f||entry.f==1&&entry.v>=z||entry.f==-1&&entry.v<=a)){hits++;return entry.v}
 let ms=order(moves(),entry?.m,p,plan),v=-M+p,bm=0,i=0
 for(let m of ms){
 let w=play(m),bonus=(plan?.get(m)||0)>=300000?1:0
 if(bonus)ext++
 let chk=check(),cx=chk&&budget>0&&d<=2&&!bonus?1:0,nd=d-1+bonus+cx
 let reduce=i>=5&&d>=3&&!w&&!up(m)&&!c&&!chk&&!plan?.has(m)&&kill[p]!=m?1:0
 let r=i?-neg(nd-reduce,-a-1,-a,p+1,first,budget-cx):-neg(nd,-z,-a,p+1,first,budget-cx)
 if(i&&r>a&&(reduce||r<z))r=-neg(nd,-z,-a,p+1,first,budget-cx)
 undo(m,w);i++
 if(r>v){v=r;bm=m}
 if(v>a)a=v
 if(a>=z){if(!w){kill[p]=m;hist[m]+=d*d}break}
 }
 if(tt.size<120000)tt.set(id,{m:bm,v,d,b:budget,f:v<=orig?-1:v>=z?1:0})
 return v
 }
 function result(){return {best,score,depth,pv,ranking,matrix,nodes:min(nodes,cap),ext,hits,ms:Math.round(performance.now()-begin),cost:before}}
 try{
 for(let m of root){
 let w=play(m),mate=check()&&!moves(false,true).length;undo(m,w)
 if(mate){best=m;depth=1;score=M-1;pv=[label(m)];return result()}
 }
 for(let d=1;d<=(opt.depth||30)&&root.length;d++){
 let table=[],alpha=-M
 for(let m of root){
 let name=label(m),w=play(m)
 let v=-neg(d-1,-M,d==1?M:-alpha,1,m,1)
 undo(m,w);table.push({m,v,name,bound:d>1&&v<=alpha});alpha=max(alpha,v);if(!depth&&v==alpha){best=m;score=v;pv=[name]}
 }
 ranking=table.sort((a,c)=>c.v-a.v);best=ranking[0].m;score=alpha;depth=d
 root=ranking.map(e=>e.m);pv=[];let seq=[]
 for(let m=best;m&&pv.length<d+2&&moves().includes(m);m=tt.get(key())?.m){pv.push(label(m));seq.push([m,play(m)])}
 while(seq.length)undo(...seq.pop())
 emit(result())
 if(abs(score)>M-1000||d==opt.depth)break
 if(d==1&&opt.on&&root.length>1){
 let n=nodes;matrix=build();before=nodes-n
 let floors=new Map(matrix.rows.map(r=>[r.m,r.floor]))
 root.sort((a,c)=>(floors.get(c)??-Infinity)-(floors.get(a)??-Infinity))
 emit(result())
 }
 }
 }catch(e){if(e!='stop')throw e}
 load(opt.fen);return result()
}
load(start)
return {b,h,k,N,D,start,fen,load,key,check,moves,play,undo,fr,to,up,usi,label,search,repetition,hand,evaluate,get side(){return s}}
}

const {Worker,isMainThread,parentPort,workerData}=require('node:worker_threads');
if(!isMainThread){const E=engine();try{const r=E.search(workerData,r=>{E.load(workerData.fen);parentPort.postMessage({u:r.best?E.usi(r.best):null,depth:r.depth,score:r.score,nodes:r.nodes});});E.load(workerData.fen);parentPort.postMessage({u:r.best?E.usi(r.best):null,done:true});}catch(e){parentPort.postMessage({done:true,error:String(e)});} }else{
const E=engine(), rl=require('node:readline').createInterface({input:process.stdin});let hist=[],job=null,on=true,maxms=10000,valid=true;const out=s=>console.log(s);function snapshot(){hist.push({id:E.key(),ch:E.check()});}snapshot();
function stop(send=true){if(!job)return;const j=job;job=null;clearTimeout(j.timer);j.w.terminate();if(send)out('bestmove '+(j.best||'resign'));}
function position(a){stop(false);let i=a.indexOf('moves');let p=i<0?a:a.slice(0,i);E.load(p[0]==='startpos'?E.start:p.slice(1).join(' '));hist=[];snapshot();if(i>=0)for(const u of a.slice(i+1)){let m=E.moves().find(m=>E.usi(m)===u);if(m===undefined)throw Error('illegal move '+u);E.play(m);snapshot();}}
function go(a){stop(false);if(!valid){out('bestmove resign');return;}let ms=E.moves();if(!ms.length){out('bestmove resign');return;}const get=(k,d)=>{let i=a.indexOf(k);return i<0?d:Number(a[i+1]);};let rem=get(E.side>0?'btime':'wtime',300000),inc=get(E.side>0?'binc':'winc',0),byo=get('byoyomi',0);let available=rem+inc+byo;let budget=Math.max(20,Math.min(maxms,get('movetime',Math.max(100,rem/40+inc*.8+byo*.8)),Math.max(20,available-700)));if(a.includes('infinite'))budget=86400000;let w=new Worker(__filename,{workerData:{fen:E.fen(),hist:hist.slice(),ms:budget,on,depth:get('depth',30),nodes:get('nodes',0)}});let j=job={w,best:E.usi(ms[0])};j.timer=setTimeout(()=>{if(job===j)stop()},budget+50);w.on('message',r=>{if(job!==j)return;if(r.u)j.best=r.u;if(r.depth)out('info depth '+r.depth+' nodes '+r.nodes+' score cp '+r.score+' pv '+j.best);if(r.error)out('info string '+r.error);if(r.done)stop();});w.on('error',e=>{if(job===j){out('info string '+e.message);stop();}});w.on('exit',()=>{if(job===j)stop();});}
rl.on('line',line=>{let [cmd,...a]=line.trim().split(/\s+/);try{switch(cmd){case 'usi':out('id name AYAME-01');out('id author AYAME Project');out('option name AYAMEPlan type check default true');out('option name MaxThinkMs type spin default 10000 min 100 max 60000');out('usiok');break;case 'isready':out('readyok');break;case 'setoption':{let n=a.slice(1,a.indexOf('value')).join(' '),v=a[a.indexOf('value')+1];if(n==='AYAMEPlan')on=v==='true';if(n==='MaxThinkMs')maxms=Math.max(100,Math.min(60000,Number(v)||10000));break;}case 'usinewgame':stop(false);valid=true;E.load(E.start);hist=[];snapshot();break;case 'position':valid=false;position(a);valid=true;break;case 'go':go(a);break;case 'stop':stop();break;case 'gameover':stop(false);break;case 'quit':stop(false);process.exit(0);}}catch(e){out('info string '+e.message);if(cmd==='go')out('bestmove resign');}});rl.on('close',()=>{stop(false);process.exit(0);});}
