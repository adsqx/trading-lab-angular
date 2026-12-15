import type {AnalyticsPoint} from "./analytics-source";

const tick=new Intl.DateTimeFormat("pl-PL",{hour:"2-digit",minute:"2-digit"});
const dailyTick=new Intl.DateTimeFormat("pl-PL",{month:"numeric",day:"numeric"});
export function drawTrend(el:HTMLCanvasElement,points:AnalyticsPoint[],theme:string,fmt:Intl.NumberFormat){
  const w=el.clientWidth,h=el.clientHeight;
  const ctx=el.getContext("2d");if(!ctx||w<1||h<1)return;
  const dpr=Math.min(2,devicePixelRatio||1);
  if(el.width!==Math.round(w*dpr))el.width=Math.round(w*dpr);
  if(el.height!==Math.round(h*dpr))el.height=Math.round(h*dpr);
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
  if(points.length<2)return;
  const light=theme==="light", fg=light?"#5f5371":"#c4b8dc", line=light?"#6a36c3":"#ba94ff";
  const fill=ctx.createLinearGradient(0,12,0,h-26);
  fill.addColorStop(0,light?"#8b4ddb3d":"#ab78f549");fill.addColorStop(1,"transparent");
  const min=Math.min(...points.map(x=>x.price)),max=Math.max(...points.map(x=>x.price));
  const pad=max>min?(max-min)*.09:Math.max(Math.abs(min)*.003,.000001);
  const ceiling=max+pad,floor=min-pad;
  const latest=points.at(-1)!,earliest=points[0]!;
  const elapsed=Math.max(1,latest.time-earliest.time);
  ctx.font="11px system-ui";ctx.textAlign="left";
  const right=Math.max(56,Math.min(w*.38,Math.max(ctx.measureText(fmt.format(ceiling)).width,ctx.measureText(fmt.format(floor)).width)+12));
  const x=(t:number)=>6+(w-right-10)*(t-earliest.time)/elapsed;
  const y=(v:number)=>12+(h-38)*(ceiling-v)/(ceiling-floor);
  for(let i=0;i<4;i++){const value=ceiling-(ceiling-floor)*i/3, pos=y(value);ctx.strokeStyle=light?"#6c4a9226":"#bc9def33";ctx.beginPath();ctx.moveTo(6,pos);ctx.lineTo(w-right,pos);ctx.stroke();ctx.fillStyle=fg;ctx.fillText(fmt.format(value),w-right+5,pos+4,right-5);}
  const trace=()=>{points.forEach((p,i)=>{if(i===0)ctx.moveTo(x(p.time),y(p.price));else ctx.lineTo(x(p.time),y(p.price));});};
  ctx.beginPath();trace();ctx.lineTo(x(latest.time),h-26);ctx.lineTo(x(earliest.time),h-26);ctx.closePath();ctx.fillStyle=fill;ctx.fill();
  ctx.beginPath();trace();ctx.lineWidth=2;ctx.strokeStyle=line;ctx.stroke();
  const axisTick=elapsed>86_400_000?dailyTick:tick;
  ctx.fillStyle=fg;ctx.fillText(axisTick.format(earliest.time),6,h-6);
  ctx.textAlign="right";ctx.fillText(axisTick.format(latest.time),w-right,h-6);
 }
