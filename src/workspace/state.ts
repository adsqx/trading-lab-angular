import { DestroyRef, Injectable, inject } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { SignalStore } from '@adsq/angular-signal-store';
import { formatContract } from '../../ui/market-catalog';
import { catalog, marketSnapshot } from '../../ui/simulator';
import { bySymbol, catalogQuery, lastQuery, selectRows } from '../../ui/market-queries';
import { marketPath, readMarketRoute, routeTitle, workspacePaths, type MarketRoute } from '../../ui/market-route';
import { isEdgeLayout, layoutForViewport, layoutValue, layoutVariantUrl, layoutWidthUrl, rememberLayout, resolveLayout, type LayoutVariant } from '../../ui/layout-variant';
import { workspaceHeadingFor } from '../../ui/workspace-heading-copy';
import { createHeaderMotion } from '../../ui/mobile-header-motion';
import type { ChartInterval } from '../../ui/market-stream';

const railKey = 'trading-lab-left-rail';
const pageSize = 48;
export const symbols = catalog.map(instrument => instrument.symbol);
export const listed = new Set(symbols);
export const destinations = [
  {kind:'home',label:'Panel'}, {kind:'markets',label:'Rynki'}, {kind:'chat',label:'Czat'},
  {kind:'orders',label:'Zlecenia'}, {kind:'analytics',label:'Analityka'},
] as const;

type WorkspaceState = {
  route:MarketRoute; phone:boolean; compact:boolean; theme:'dark'|'light'; search:string;
  limit:number; interval:ChartInterval; layout:LayoutVariant; fullWidth:boolean; rail:'wide'|'icons';
};
function getStorage() { try { return window.localStorage; } catch { return undefined; } }

@Injectable({providedIn:'root'})
export class Workspace {
  private readonly angularRouter = inject(Router);
  private readonly destroy = inject(DestroyRef);
  private readonly storage = getStorage();
  private readonly media = matchMedia('(max-width:620px)');
  private readonly prefs = resolveLayout(location.search,this.storage);
  readonly store = inject(SignalStore).createStore<WorkspaceState>({
    route:{kind:'home'},phone:this.media.matches,compact:false,theme:'dark',search:'',limit:pageSize,
    interval:'5m',layout:this.prefs.value,fullWidth:this.prefs.fullWidth,
    rail:this.storage?.getItem(railKey)==='icons'?'icons':'wide',
  },'trading-lab');
  private readonly draft = this.store.$draft;
  private readonly motion = createHeaderMotion(compact=>{this.draft.compact=compact;});
  private readonly directory = lastQuery(catalogQuery(catalog).query);
  private readonly find = lastQuery((symbol:string)=>bySymbol(catalog,symbol));
  private readonly snapshot = lastQuery(marketSnapshot);
  readonly symbols = symbols;
  readonly popular = selectRows(['BTCUSDT','ETHUSDT','SOLUSDT'],symbol=>listed.has(symbol));
  readonly destinations = destinations;
  readonly marketPath = marketPath;
  readonly paths = workspacePaths;
  panel?:HTMLDivElement;
  header?:HTMLElement;
  private focusToken=0;
  private initialized=false;

  constructor(){
    const sub=this.angularRouter.events.subscribe(event=>{
      if(event instanceof NavigationEnd) this.commit(event.urlAfterRedirects);
    });
    const resize=()=>{this.draft.phone=this.media.matches;this.motion.snap(false)};
    const syncRail=(e:StorageEvent)=>{if(e.key===railKey) this.draft.rail=e.newValue==='icons'?'icons':'wide';};
    this.media.addEventListener('change',resize);
    window.addEventListener('storage',syncRail);
    this.destroy.onDestroy(()=>{sub.unsubscribe();this.motion.clear();this.media.removeEventListener('change',resize);window.removeEventListener('storage',syncRail);});
  }

  private commit(raw:string){
    const url=new URL(raw,location.origin);
    const route=readMarketRoute(url.pathname)??{kind:'home'};
    const prev=this.store.route();
    const same=prev.kind===route.kind && (route.kind!=='instrument'||(prev.kind==='instrument'&&prev.symbol===route.symbol));
    this.draft.route=route;
    const prefs=resolveLayout(url.search,this.storage);
    this.draft.layout=prefs.value;
    this.draft.fullWidth=prefs.fullWidth;
    document.title=routeTitle(route);
    const initialized=this.initialized;
    this.initialized=true;
    if(!initialized||same)return;
    this.motion.snap(false);
    this.panel?.scrollTo({top:0,behavior:'instant'});
    const target=this.heading().id;
    const token=++this.focusToken;
    if(target) requestAnimationFrame(()=>{if(token===this.focusToken)document.getElementById(target)?.focus({preventScroll:true});});
  }

  kind = ()=>this.store.route().kind;
  symbol = ()=>{const route=this.store.route();return route.kind==='instrument'?route.symbol:'BTCUSDT';};
  selected = ()=>this.find(this.symbol());
  market = ()=>this.snapshot(this.symbol());
  matches = ()=>this.directory(this.store.search());
  sheet = ()=>this.store.phone()&&this.kind()==='instrument';
  expanded = ()=>this.store.layout()!=='wczesniejszy';
  mode = ()=>layoutForViewport(this.store.layout(),this.store.phone());
  edge = ()=>isEdgeLayout(this.mode());
  heading = () => {
    const instrument = this.selected();
    return workspaceHeadingFor(this.kind(), this.symbol(), instrument ? formatContract(instrument.contractType) : 'Instrument', this.sheet());
  };
  isActive = (kind:keyof typeof workspacePaths)=>(this.kind()==='instrument'?'markets':this.kind())===kind;
  href = (path:string)=>{
    const u=new URL(path,location.origin);
    for(const [key,value] of new URLSearchParams(location.search)) u.searchParams.append(key,value);
    u.searchParams.set('uklad',this.store.layout());
    u.searchParams.set('szerokosc',this.store.fullWidth()?'pelna':'marginesy');
    return u.pathname+u.search+u.hash;
  };
  open = (event:MouseEvent,path:string)=>{
    if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
    event.preventDefault();
    void this.navigate(path);
  };
  navigate = (path:string)=>path===location.pathname?Promise.resolve(false):this.angularRouter.navigateByUrl(this.href(path),{state:{tradingFrom:location.pathname}});
  close = ()=>{
    if(history.state?.tradingFrom===workspacePaths.markets){history.back();return;}
    void this.angularRouter.navigateByUrl(this.href(workspacePaths.markets),{replaceUrl:true});
  };
  selectLayout(next:LayoutVariant){
    if(!layoutValue(next))return;
    if(this.store.phone()&&(isEdgeLayout(next)||this.edge()))this.motion.snap(false);
    rememberLayout(this.storage,{value:next});
    if(next===this.store.layout())return;
    this.draft.layout=next;
    this.persistUrl(layoutVariantUrl(location.href,next));
  }
  toggleWidth(){
    const next=!this.store.fullWidth();
    rememberLayout(this.storage,{fullWidth:next});
    this.draft.fullWidth=next;
    this.persistUrl(layoutWidthUrl(location.href,next));
  }
  private persistUrl(url:URL){
    history.replaceState(history.state,"",url);
    void this.angularRouter.navigateByUrl(url.pathname+url.search+url.hash,{replaceUrl:true,state:{tradingFrom:history.state?.tradingFrom}});
  }
  onScroll(){
    const panel=this.panel;
    if(!panel||!this.store.phone()||this.edge()||this.sheet())return;
    if(panel.scrollTop>=12&&!this.motion.desired())void this.motion.animate(true,this.header,panel);
    else if(panel.scrollTop<=2&&this.motion.desired())void this.motion.animate(false,this.header,panel);
  }
  toggleTheme(){this.draft.theme=this.store.theme()==='dark'?'light':'dark';}
  toggleRail(){const rail=this.store.rail()==='icons'?'wide':'icons';this.draft.rail=rail;try{this.storage?.setItem(railKey,rail);}catch{}}
  setInterval(interval:ChartInterval){this.draft.interval=interval;}
  search(value:string){this.draft.search=value;this.draft.limit=pageSize;}
  more(){this.draft.limit+=pageSize;}
  async showSearch(query?:string){
    if(query!==undefined)this.search(query);
    await this.navigate(workspacePaths.markets);
    requestAnimationFrame(()=>document.getElementById('public-market-search')?.focus());
  }
}
