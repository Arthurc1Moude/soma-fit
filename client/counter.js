const base='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.22-rc.20250304'
const model='https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task'
export function angle(a,b,c){
 const u=[a.x-b.x,a.y-b.y],v=[c.x-b.x,c.y-b.y]
 const ratio=(u[0]*v[0]+u[1]*v[1])/(Math.hypot(...u)*Math.hypot(...v))
 return Math.acos(Math.max(-1,Math.min(1,ratio)))*180/Math.PI
}
export function countRep(state,degrees,curl){
 if(!Number.isFinite(degrees)){state.phase=0;state.frames=0;return}
 const target=state.phase===1?degrees<(curl?65:110):degrees>153
 state.frames=target?state.frames+1:0
 if(state.frames<3)return
 state.frames=0
 if(state.phase===2){state.total++;state.phase=1}
 else state.phase++
}
export function Counter({react:R,curl,apply}){
 const h=R.createElement,[open,show]=R.useState(false),[total,count]=R.useState(0),[hint,set]=R.useState(''),camera=R.useRef(null)
 R.useEffect(()=>{
  if(!open)return
  let stop=false,stream,detector,frame,time=0,last=-1,side
  const state={phase:0,frames:0,total:0}
  const close=()=>{stop=true;cancelAnimationFrame(frame);stream?.getTracks().forEach(t=>t.stop());detector?.close();detector=null}
  const hide=()=>{if(document.hidden){close();show(false)}}
  document.addEventListener('visibilitychange',hide)
  const fail=()=>{close();show(false);set('相机或模型不可用，请检查权限和联网状态，仍可手动输入。')}
  async function begin(){
   try{
    count(0);set('正在加载本机姿态模型…')
    const {FilesetResolver,PoseLandmarker}=await import(base+'/vision_bundle.mjs')
    const files=await FilesetResolver.forVisionTasks(base+'/wasm')
    if(stop)return
    detector=await PoseLandmarker.createFromOptions(files,{baseOptions:{modelAssetPath:model},runningMode:'VIDEO',numPoses:1})
    if(stop){close();return}
    stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:'user',width:{ideal:640}}})
    if(stop){close();return}
    const el=camera.current
    el.srcObject=stream;await el.play()
    function tick(now){
     if(stop)return
     try{
      if(now-time>65&&el.readyState>=2&&last!==el.currentTime){
       last=el.currentTime;time=now
       const pose=detector.detectForVideo(el,now).landmarks[0]
       const path=curl?[11,13,15]:[23,25,27]
       const quality=s=>Math.min(...path.map(i=>pose?.[i+s]?.visibility??0))
       if(side==null||quality(side)<.6){side=quality(1)>quality(0)?1:0;state.phase=0;state.frames=0}
       if(quality(side)>.6){
        const points=path.map(i=>({x:pose[i+side].x*el.videoWidth,y:pose[i+side].y*el.videoHeight}))
        countRep(state,angle(...points),curl);count(state.total)
        set(state.phase===0?'先自然伸直，侧面对镜头':'正在计数 · 完整回到起始姿势算一次')
       }else set(curl?'请让肩、肘、手腕入镜':'请让髋、膝、脚踝入镜')
      }
      frame=requestAnimationFrame(tick)
     }catch{fail()}
    }
    if(!stop)frame=requestAnimationFrame(tick)
   }catch{if(!stop)fail()}
  }
  begin()
  return ()=>{document.removeEventListener('visibilitychange',hide);close()}
 },[open,curl])
 return h('details',{className:'repCounter',onToggle:e=>{if(!e.currentTarget.open)show(false)}},h('summary',null,'相机计次 · 测试版'),
 h('p',null,'侧身完整入镜。启动后从 Google 和 jsDelivr 加载 MediaPipe，视频只在本机处理，不录制。识别可能有误，请核对。'),
 open&&h('video',{ref:camera,playsInline:true,muted:true}),
 h('strong',null,total+' 次'),h('small',{role:'status'},hint),
 h('button',{type:'button',onClick:()=>{show(!open);set('')}},open?'停止相机':'启动计次'),
 total>0&&h('button',{type:'button',onClick:()=>{if(!apply(total))return;show(false);count(0);set('已填入末组，可手动修改')}},'填入最后一组'))
}
