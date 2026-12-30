// Key poses: head centre, shoulder, pelvis, knees, feet, elbows and hands.
const stand=[32,10,32,20,32,38,25,49,23,62,39,49,41,62,24,30,25,40,40,30,39,40]
const sitting=[32,10,32,20,32,39,27,43,27,59,37,43,37,59,23,30,24,39,41,30,40,39]
const arm=(a,b)=>[[...stand.slice(0,14),...a],[...stand.slice(0,14),...b]]
const low=stand.slice(14)
const lying=[12,48,20,51,37,52,45,39,53,53,48,40,56,53,28,54,36,54,28,54,36,54]
const push=[49,22,42,30,26,39,16,45,6,51,16,45,6,51,43,41,44,53,43,41,44,53]
const poses=[
 [/髋外展|腿内收|hip abductor|hip adductor/i,sitting,[...sitting.slice(0,6),16,43,14,59,48,43,50,59,...sitting.slice(14)]],
 [/腿弯举|腿屈伸|leg extension|seated leg curl/i,sitting,[...sitting.slice(0,6),32,42,48,39,42,42,57,39,...sitting.slice(14)]],
 [/弓步|分腿蹲|lunge/i,[32,9,32,19,32,37,20,48,9,58,44,47,50,61,25,28,25,37,39,28,39,37],[32,16,32,26,30,43,21,58,7,60,49,45,50,61,25,37,25,46,39,37,39,46]],
 [/深蹲|squat/i,[32,10,32,20,32,38,23,49,21,62,41,49,43,62,23,29,30,22,41,29,34,22],[32,20,32,30,32,47,16,48,21,62,48,48,43,62,23,39,30,32,41,39,34,32]],
 [/硬拉|deadlift/i,[34,10,34,20,32,38,33,50,34,63,36,50,37,63,35,30,36,40,37,30,38,40],[48,27,39,31,22,39,34,49,34,63,37,49,37,63,38,42,37,53,41,42,40,53]],
 [/臀推|臀桥|glute bridge|hip thrust/i,lying,[12,48,20,51,38,40,52,38,53,53,55,38,56,53,...lying.slice(14)]],
 [/俯卧撑|push-up|pushup/i,push,[52,39,43,42,25,46,16,49,6,51,16,49,6,51,33,45,44,53,33,45,44,53]],
 [/卧推|bench press/i,[...lying.slice(0,14),13,42,18,34,30,42,27,34],[...lying.slice(0,14),19,40,18,29,24,40,27,29]],
 [/弯举|biceps curl|hammer curl/i,...arm(low,[23,30,20,19,41,30,44,19])],
 [/侧平举|lateral raise/i,...arm(low,[19,21,6,23,45,21,58,23])],
 [/肩推|推举|shoulder press|高位下拉|pulldown/i,...arm([18,27,17,16,46,27,47,16],[24,12,23,3,40,12,41,3])],
 [/坐姿划船|坐姿绳索划船|seated cable row/i,[13,14,16,24,19,42,34,40,48,52,36,40,50,52,27,25,39,27,27,25,39,27],[13,14,16,24,19,42,34,40,48,52,36,40,50,52,9,33,21,32,9,33,21,32]],
 [/卷腹|crunch/i,lying,[19,36,25,43,37,52,...lying.slice(6,14),29,36,20,34,29,36,20,34]]
]
export function Animated({h,name}){
 const pose=poses.find(([test])=>test.test(name))
 if(!pose)return h('span',{className:'pose still','aria-hidden':true},'＋')
 const [,a,b]=pose
 const line=(indices,c,width)=>{
  const d=p=>indices.map((i,j)=>(j?'L':'M')+p[i*2]+' '+p[i*2+1]).join(' ')
  return h('path',{d:d(a),fill:'none',stroke:c,strokeWidth:width,strokeLinecap:'round',strokeLinejoin:'round'},h('animate',{attributeName:'d',dur:'2.8s',repeatCount:'indefinite',values:[d(a),d(b),d(a)].join(';')}))
 }
 const head=(dx,dy,r,fill)=>h('circle',{cx:a[0]+dx,cy:a[1]+dy,r,fill},...[0,1].map(i=>{const n=i?dy:dx;return h('animate',{key:i,attributeName:i?'cy':'cx',values:[a[i]+n,b[i]+n,a[i]+n].join(';'),dur:'2.8s',repeatCount:'indefinite'})}))
 return h('svg',{viewBox:'0 0 64 72',className:'pose moving','aria-label':name+' · 动作类型示意'},
 h('rect',{width:64,height:72,rx:13,fill:'#eee9e5'}),
 a===sitting&&line([2,2],'#c9b6a9',16),
 line([2,3,4],'#827078',6),line([2,5,6],'#51444a',6),line([1,7,8],'#bc856d',4),line([0,1],'#cc957b',4),line([1,2],'#a7756a',10),line([1,9,10],'#d0a08a',4),
 head(0,0,5.5,'#d6a68e'),head(-1,-3,4.8,'#503d38'),head(-5,-5,3,'#503d38'))
}
