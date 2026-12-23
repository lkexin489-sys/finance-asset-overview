import { useEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import {
  ActivityLogIcon, ArrowUpIcon, BarChartIcon, CaretDownIcon, CardStackIcon,
  ChevronRightIcon, DashboardIcon, LockClosedIcon,
} from "@radix-ui/react-icons";
import { MobileScroll, useKeyboard } from "./mobile";

type RiskLevel = "低" | "中" | "高";
const series30 = [85172,85260,85310,85285,85370,85410,85380,85485,85610,85570,85620,85730,85690,85830,85890,85820,85950,86110,86030,86120,86280,86220,86310,86280,86370,86400,86350,86410,86490,86452];
const series7 = [85810,85960,85890,86120,86080,86320,86452];
const riskCopy: Record<RiskLevel,{title:string;drawdown:string;summary:string}> = {
  低:{title:"低波动风险",drawdown:"1.8%",summary:"近30天资产最多回落约 1.8%，整体变化较平缓；现金管理类资产占比较高，短期起伏相对有限。"},
  中:{title:"波动风险分析",drawdown:"4.2%",summary:""},
  高:{title:"较高波动风险",drawdown:"8.6%",summary:"近30天资产最多回落约 8.6%，近期波动较明显；股票与基金涨跌带来的影响更大。"},
};
const navItems = [
  {id:"overview",label:"总览",Icon:DashboardIcon},
  {id:"trend",label:"趋势",Icon:ActivityLogIcon},
  {id:"risk",label:"风险",Icon:LockClosedIcon},
  {id:"assets",label:"资产",Icon:CardStackIcon},
] as const;

export default function Prototype() {
  const [period,setPeriod] = useState<7|30>(30);
  const [risk,setRisk] = useState<RiskLevel>("中");
  const [riskOpen,setRiskOpen] = useState(false);
  const [causeOpen,setCauseOpen] = useState(false);
  const [guideOpen,setGuideOpen] = useState(false);
  const [activeNav,setActiveNav] = useState("overview");
  const [refreshCount,setRefreshCount] = useState(0);
  const keyboard = useKeyboard();
  const sectionRefs = useRef<Record<string,HTMLElement|null>>({});
  const values = period === 30 ? series30 : series7;
  const currentAmount = 86452 + refreshCount * 18;
  const delta = period === 30 ? 1280 + refreshCount * 18 : 642 + refreshCount * 6;
  const money = (value:number) => value.toLocaleString("en-US");
  useEffect(() => {
    if (keyboard.visible) keyboard.hide();
  }, [activeNav, causeOpen, guideOpen, keyboard, period, refreshCount, risk, riskOpen]);
  const goTo = (id:string) => {
    setActiveNav(id);
    sectionRefs.current[id]?.scrollIntoView({behavior:"smooth",block:"start"});
  };
  const jumpToRisk = () => {
    setRiskOpen(true);
    window.setTimeout(() => goTo("risk"),40);
  };

  return <>
    <MobileScroll className="app-screen">
      <main className="screen-content finance-home" aria-label="金融资产总览">
        <section className="home-heading" id="overview" ref={(node)=>{sectionRefs.current.overview=node;}}>
          <div>
            <p className="eyebrow">资产趋势 · 看懂变化与风险</p>
            <h1>金融资产总览</h1>
            <p className="subtitle">今天的资产，也看得明白</p>
          </div>
          <button className="guide-link" type="button" onClick={()=>setGuideOpen(true)}>新手指南 <ChevronRightIcon aria-hidden="true"/></button>
        </section>

        <section className="asset-hero" aria-labelledby="total-assets-title">
          <div className="hero-copy">
            <p id="total-assets-title" className="hero-label">当前总资产</p>
            <strong className="hero-amount">¥ {money(currentAmount)}.90</strong>
            <div className="hero-change"><span className="trend-icon"><ArrowUpIcon aria-hidden="true"/></span><span>近{period}天</span><strong>+¥{money(delta)}</strong></div>
            <p className="hero-footnote">行情 +¥980 <span>·</span> 转入净额 +¥300</p>
          </div>
          <img className="wallet-art" src="/assets/wallet-illustration.png" alt="" aria-hidden="true"/>
        </section>

        <section className="panel trend-panel" id="trend" ref={(node)=>{sectionRefs.current.trend=node;}} aria-labelledby="trend-title">
          <div className="panel-heading trend-heading">
            <div><h2 id="trend-title">近{period}天资产趋势</h2><p className="trend-status"><span className="status-dot"/> 稳步上行</p></div>
            <div className="trend-controls" role="group" aria-label="选择趋势周期">
              {[7,30].map(days=><button className={"period-button "+(period===days?"selected":"")} type="button" aria-pressed={period===days} key={days} onClick={()=>setPeriod(days as 7|30)}>{days}天</button>)}
            </div>
          </div>
          <div className="chart-value"><strong>¥{money(currentAmount)}</strong></div>
          <TrendChart values={values.map((value,index)=>value+(index/values.length)*refreshCount*18)}/>
          <div className="chart-axis"><span>{period===30?"11/24":"12/17"}</span><span>{period===30?"12/08":"12/20"}</span><span>12/23</span></div>
          <div className="trend-footer"><span>虚线为期初资产基准</span><button className="refresh-button" type="button" onClick={()=>setRefreshCount(count=>count+1)}><ActivityLogIcon aria-hidden="true"/> 刷新</button></div>
        </section>

        <section className={"panel risk-panel risk-"+(risk==="中"?"medium":risk==="低"?"low":"high")} id="risk" ref={(node)=>{sectionRefs.current.risk=node;}} aria-labelledby="risk-title">
          <div className="panel-heading"><h2 id="risk-title"><span className="risk-accent"/>{riskCopy[risk].title}</h2><span className="risk-pill">{risk}风险</span></div>
          <div className="risk-levels" role="group" aria-label="模拟风险等级">
            {(["低","中","高"] as RiskLevel[]).map(level=><button className={"risk-level "+(risk===level?"selected":"")} type="button" aria-pressed={risk===level} onClick={()=>setRisk(level)} key={level}>{level}</button>)}
          </div>
          <p className="risk-summary">{risk==="中"?<>近{period}天最大回撤约 <strong>{riskCopy[risk].drawdown}</strong>，近期起伏明显，股票与基金是主要原因。</>:riskCopy[risk].summary.replace("近30天","近"+period+"天")}</p>
          <button className="inline-link" type="button" onClick={()=>setRiskOpen(open=>!open)}>风险是什么？ <span>{riskOpen?"收起":"›"}</span></button>
          {riskOpen&&<div className="risk-explainer"><p><strong>最大回撤</strong>是观察期内资产从阶段高点回落的幅度，不代表未来一定亏损。</p><p>股票类约占总资产16%，单只基金约占14%；现金管理类资产较平稳，但不能消除其他资产的波动。</p><p className="muted">这里展示的是模拟数据，仅用于解释资产变化。</p></div>}
        </section>

        <section className="panel cause-panel" ref={(node)=>{sectionRefs.current.causes=node;}} aria-labelledby="cause-title">
          <div className="panel-heading"><h2 id="cause-title">这次变化从哪里来？</h2><span className="net-change">净变化 +¥{money(delta)}</span></div>
          <p className="cause-intro">把市场涨跌和自己的资金操作分开看</p>
          <div className="cause-cards">
            <button className="cause-card market" type="button" onClick={()=>setCauseOpen(true)}><BarChartIcon aria-hidden="true"/><span>市场盈亏</span><strong>+¥980</strong></button>
            <button className="cause-card deposit" type="button" onClick={()=>setCauseOpen(true)}><ActivityLogIcon aria-hidden="true"/><span>净转入</span><strong>+¥300</strong></button>
          </div>
          {causeOpen&&<div className="cause-detail"><div><span>基金投资收益</span><strong>+¥610</strong></div><div><span>股票投资收益</span><strong>+¥315</strong></div><div><span>现金收益</span><strong>+¥55</strong></div><div><span>主动转入</span><strong>+¥800</strong></div><div><span>转出 / 赎回</span><strong>−¥500</strong></div></div>}
          <button className="disclosure-link" type="button" onClick={()=>setCauseOpen(open=>!open)}>{causeOpen?"收起波动明细":"查看波动明细"} <CaretDownIcon aria-hidden="true"/></button>
        </section>

        <section className="allocation-panel" id="assets" ref={(node)=>{sectionRefs.current.assets=node;}} aria-label="资产构成">
          <div className="allocation-title"><span>资产构成</span><strong>¥{money(currentAmount)}</strong></div>
          <div className="allocation-bar" aria-label="现金管理 42%，基金 24%，股票 16%，其他 18%"><span className="cash"/><span className="fund"/><span className="stock"/><span className="other"/></div>
          <div className="allocation-legend"><span><i className="cash"/>现金管理 42%</span><span><i className="fund"/>基金 24%</span><span><i className="stock"/>股票 16%</span><span><i className="other"/>其他 18%</span></div>
          <p className="disclaimer">模拟数据仅用于展示，不构成投资建议。</p>
        </section>
      </main>
    </MobileScroll>

    <nav className="bottom-nav" aria-label="主要模块导航">
      {navItems.map(({id,label,Icon})=><button className={"nav-item "+(activeNav===id?"active":"")} type="button" onClick={()=>goTo(id)} aria-current={activeNav===id?"page":undefined} key={id}><span className="nav-icon"><Icon aria-hidden="true"/></span><span>{label}</span></button>)}
    </nav>

    {guideOpen&&<div className="modal-scrim" role="presentation" onClick={()=>setGuideOpen(false)}>
      <section className="guide-sheet" role="dialog" aria-modal="true" aria-labelledby="guide-title" onClick={event=>event.stopPropagation()}>
        <div className="sheet-handle"/><div className="sheet-heading"><div><p className="eyebrow">资产知识 · 新手易懂</p><h2 id="guide-title">一文读懂风险信息</h2></div><button className="close-button" type="button" aria-label="关闭新手指南" onClick={()=>setGuideOpen(false)}>×</button></div>
        <p className="guide-lead">看懂资产变化，可以先记住这三件事：</p>
        <ol className="guide-steps"><li><span>01</span><div><strong>先看总资产</strong><p>它反映账户当前的大致规模。</p></div></li><li><span>02</span><div><strong>分清涨跌和转入</strong><p>市场收益与自己存取的钱不是一回事。</p></div></li><li><span>03</span><div><strong>回撤代表曾经的起伏</strong><p>它是回看指标，不是未来结果的保证。</p></div></li></ol>
        <button className="primary-action" type="button" onClick={()=>{setGuideOpen(false);jumpToRisk();}}>查看风险说明</button>
      </section>
    </div>}
  </>;
}

function TrendChart({values}:{values:number[]}) {
  const canvasRef = useRef<HTMLCanvasElement|null>(null);
  const [activeIndex,setActiveIndex] = useState<number|null>(null);
  const chartValues = useMemo(()=>values,[values]);
  useEffect(()=>{
    const canvas=canvasRef.current;
    if(!canvas)return;
    const context=canvas.getContext("2d");
    if(!context)return;
    const draw=()=>{
      const rect=canvas.getBoundingClientRect();
      const ratio=window.devicePixelRatio||1;
      canvas.width=Math.max(1,Math.round(rect.width*ratio));
      canvas.height=Math.max(1,Math.round(rect.height*ratio));
      context.setTransform(ratio,0,0,ratio,0,0);
      context.clearRect(0,0,rect.width,rect.height);
      const top=9,bottom=rect.height-9;
      const min=Math.min(...chartValues)-100,max=Math.max(...chartValues)+100;
      const xAt=(index:number)=>(index/(chartValues.length-1))*rect.width;
      const yAt=(value:number)=>bottom-((value-min)/(max-min))*(bottom-top);
      context.save();context.strokeStyle="#f2dfd3";context.lineWidth=1;context.setLineDash([3,5]);
      [0.15,0.5,0.85].forEach(fraction=>{const y=top+(bottom-top)*fraction;context.beginPath();context.moveTo(0,y);context.lineTo(rect.width,y);context.stroke();});
      context.setLineDash([]);
      const area=context.createLinearGradient(0,top,0,bottom);area.addColorStop(0,"rgba(255,65,47,.22)");area.addColorStop(1,"rgba(255,109,71,.015)");
      context.beginPath();chartValues.forEach((value,index)=>{const x=xAt(index),y=yAt(value);if(index===0)context.moveTo(x,y);else context.lineTo(x,y);});
      context.lineTo(rect.width,bottom);context.lineTo(0,bottom);context.closePath();context.fillStyle=area;context.fill();
      context.beginPath();chartValues.forEach((value,index)=>{const x=xAt(index),y=yAt(value);if(index===0)context.moveTo(x,y);else context.lineTo(x,y);});
      context.strokeStyle="#ff402d";context.lineWidth=2.5;context.lineJoin="round";context.lineCap="round";context.stroke();
      const highlight=activeIndex??chartValues.length-1;
      context.beginPath();context.arc(xAt(highlight),yAt(chartValues[highlight]),4,0,Math.PI*2);context.fillStyle="#ff402d";context.fill();context.lineWidth=2;context.strokeStyle="#fff";context.stroke();context.restore();
    };
    draw();const observer=new ResizeObserver(draw);observer.observe(canvas);return()=>observer.disconnect();
  },[chartValues,activeIndex]);
  const selectPoint=(event:PointerEvent<HTMLCanvasElement>)=>{const canvas=canvasRef.current;if(!canvas)return;const rect=canvas.getBoundingClientRect();const index=Math.round(((event.clientX-rect.left)/rect.width)*(chartValues.length-1));setActiveIndex(Math.max(0,Math.min(chartValues.length-1,index)));};
  const shownValue=activeIndex===null?chartValues[chartValues.length-1]:chartValues[activeIndex];
  return <div className="chart-wrap">
    {activeIndex!==null&&<output className="chart-tooltip" aria-live="polite">当日资产 ¥{Math.round(shownValue).toLocaleString("en-US")}</output>}
    <canvas ref={canvasRef} className="trend-chart" role="img" aria-label={"资产趋势图，当前资产约"+Math.round(shownValue).toLocaleString("en-US")+"元。点按图表查看每日资产。"} onPointerDown={selectPoint} onPointerMove={event=>{if(event.buttons>0)selectPoint(event);}} onPointerLeave={()=>setActiveIndex(null)}/>
  </div>;
}
