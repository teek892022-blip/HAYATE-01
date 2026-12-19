// Independent validator. Coordinates are rank-major, file 9 on the left.
const fs=require('fs'),path=require('path'),assert=require('assert/strict')
process.chdir(path.join(__dirname,'..'))
const X=i=>i%9,Y=i=>Math.floor(i/9),side=t=>t?(t===t.toUpperCase()?1:-1):0
const cell=u=>9-Number(u[0])+9*(u.charCodeAt(1)-97)
const outside=(d,t)=>d===0&&['P','L'].includes(t)||d<2&&t==='N'
function reach(b,i,j){
 if(i===j||!b[i])return false
 const s=side(b[i]),dx=X(j)-X(i),dy=Y(j)-Y(i),x=Math.abs(dx),y=-dy*s,a=Math.abs(y),one=Math.max(x,a)===1,t=b[i].toUpperCase()
 switch(t){
 case 'P':return x===0&&y===1
 case 'N':return x===1&&y===2
 case 'S':return one&&(y===1||x===1&&y===-1)
 case 'K':return one
 case 'G':case '+P':case '+N':case '+L':case '+S':return one&&(y!==-1||!x)
 case 'L':if(x||y<=0)return false;break
 case '+B':if(one)return true
 case 'B':if(x!==a)return false;break
 case '+R':if(one)return true
 case 'R':if(x&&a)return false;break
 default:throw Error(t)
 }
 const step=Math.sign(dx)+9*Math.sign(dy)
 for(let q=i+step;q!==j;q+=step)if(b[q])return false
 return true
}
function check(b,s){
 const k=b.indexOf(s===1?'K':'k');assert.ok(k>=0)
 return b.some((v,i)=>side(v)===-s&&reach(b,i,k))
}
function tryMove(b,h,s,i,j,up,drop){
 if(side(b[j])===s||b[j].toUpperCase()==='K')return
 let d=s===1?Y(j):8-Y(j),t=drop||b[i].toUpperCase()
 if(drop){
 if(b[j]||!h[s][t]||up)return
 if(t==='P'&&b.some((v,l)=>X(l)===X(j)&&side(v)===s&&v.toUpperCase()==='P'))return
 }else{
 if(side(b[i])!==s||!reach(b,i,j))return
 if(up){if(t.length>1||!'PLNSBR'.includes(t)||d>2&&(s===1?Y(i):8-Y(i))>2)return;t='+'+t}
 }
 if(outside(d,t))return
 let c=b.slice();if(!drop)c[i]='';c[j]=s===1?t:t.toLowerCase()
 if(check(c,s))return
 return c
}
function escape(b,h,s){
 for(let j=0;j<81;j++){
 for(let i=0;i<81;i++)if(side(b[i])===s&&(tryMove(b,h,s,i,j,false)||tryMove(b,h,s,i,j,true)))return true
 for(let t of 'PLNSGBR')if(tryMove(b,h,s,-1,j,false,t))return true
 }return false
}
let count=0,plies=0
for(let f of fs.readdirSync('results').filter(f=>f.endsWith('.json'))){
 let g=JSON.parse(fs.readFileSync('results/'+f)),b=Array.from('lnsgkgsnl.r.....b.ppppppppp' + '.'.repeat(27)+'PPPPPPPPP.B.....R.LNSGKGSNL',v=>v==='.'?'':v),h={1:{},'-1':{}},s=1
 assert.equal(b.length,81)
 for(let u of g.moves){
 let drop=u[1]==='*'?u[0]:null,i=drop?-1:cell(u),j=cell(u.slice(2)),c=tryMove(b,h,s,i,j,u.endsWith('+'),drop)
 assert.ok(c,f+' '+u)
 if(drop)h[s][drop]--
 if(b[j]){let t=b[j].toUpperCase().slice(-1);h[s][t]=(h[s][t]||0)+1}
 b=c;s=-s;plies++
 if(drop==='P'&&check(b,s))assert.ok(escape(b,h,s),'pawn-drop mate')
 }
 if(g.reason==='mate'){assert.ok(check(b,s));assert.ok(!escape(b,h,s),f+' escape')}
 count++
}
console.log('Independent replay passed:',count,'games',plies,'plies')
