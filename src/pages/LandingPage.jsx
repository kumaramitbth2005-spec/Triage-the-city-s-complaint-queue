import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';

/* ─── Animated city canvas background ─────────────────────────────────────── */
function CityCanvas() {
  const canvasRef = useRef(null);
  const animRef   = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let W, H;

    const buildings = [
      {x:0.03,w:0.04,h:0.28},{x:0.08,w:0.03,h:0.38},{x:0.12,w:0.05,h:0.52},
      {x:0.18,w:0.04,h:0.42},{x:0.23,w:0.03,h:0.30},{x:0.27,w:0.06,h:0.65},
      {x:0.34,w:0.04,h:0.55},{x:0.39,w:0.07,h:0.72},{x:0.47,w:0.05,h:0.86},
      {x:0.53,w:0.04,h:0.68},{x:0.58,w:0.06,h:0.58},{x:0.65,w:0.05,h:0.44},
      {x:0.71,w:0.04,h:0.60},{x:0.76,w:0.03,h:0.36},{x:0.80,w:0.05,h:0.50},
      {x:0.86,w:0.04,h:0.42},{x:0.91,w:0.03,h:0.32},{x:0.95,w:0.04,h:0.26},
    ];

    let particles = [], cars = [], arcs = [];

    const resize = () => {
      W = canvas.width  = canvas.offsetWidth;
      H = canvas.height = canvas.offsetHeight;

      particles = Array.from({length:70}, () => ({
        x: Math.random()*W, y: Math.random()*H*0.65,
        r: Math.random()*1.4+0.4,
        pulse: Math.random()*Math.PI*2,
        speed: Math.random()*0.04+0.01,
      }));

      const roadYs = [0.74,0.82,0.90];
      cars = Array.from({length:20}, (_,i) => {
        const dir = Math.random()>0.5?1:-1;
        return {
          x: Math.random()*W,
          y: roadYs[i%3]*H + (Math.random()*6-3),
          speed: (Math.random()*1.5+0.7)*dir,
          color: dir>0?'#f8c65a':'#a0d4ff',
          len: Math.random()*20+10,
        };
      });

      arcs = Array.from({length:14}, () => {
        const a = buildings[Math.floor(Math.random()*buildings.length)];
        const b = buildings[Math.floor(Math.random()*buildings.length)];
        return {
          x1:(a.x+a.w/2)*W, y1:(1-a.h)*H,
          x2:(b.x+b.w/2)*W, y2:(1-b.h)*H,
          progress: Math.random(),
          speed: Math.random()*0.004+0.001,
          color: Math.random()>0.5?'#06b6d4':'#a855f7',
          alpha: Math.random()*0.5+0.2,
        };
      });
    };

    const draw = (ts) => {
      ctx.clearRect(0,0,W,H);

      // sky
      const sky = ctx.createLinearGradient(0,0,0,H*0.75);
      sky.addColorStop(0,'#070218'); sky.addColorStop(0.35,'#1a0a30');
      sky.addColorStop(0.65,'#2e1055'); sky.addColorStop(0.85,'#4a1a3a'); sky.addColorStop(1,'#1a0a1a');
      ctx.fillStyle=sky; ctx.fillRect(0,0,W,H*0.76);

      // horizon glow
      const hg=ctx.createRadialGradient(W*0.47,H*0.7,0,W*0.47,H*0.7,W*0.55);
      hg.addColorStop(0,'rgba(160,70,240,0.20)'); hg.addColorStop(1,'transparent');
      ctx.fillStyle=hg; ctx.fillRect(0,0,W,H);

      // ground
      const gr=ctx.createLinearGradient(0,H*0.72,0,H);
      gr.addColorStop(0,'#0d0820'); gr.addColorStop(1,'#060310');
      ctx.fillStyle=gr; ctx.fillRect(0,H*0.72,W,H*0.28);

      // roads
      [0.74,0.82,0.90].forEach(ry=>{
        ctx.strokeStyle='rgba(60,80,120,0.4)'; ctx.lineWidth=1;
        ctx.beginPath(); ctx.moveTo(0,ry*H); ctx.lineTo(W,ry*H); ctx.stroke();
      });

      // buildings
      buildings.forEach((b,idx)=>{
        const bx=b.x*W, bw=b.w*W, by=(1-b.h)*H, bh=b.h*H;
        const bg=ctx.createLinearGradient(bx,by,bx+bw,by+bh);
        if(idx===8){bg.addColorStop(0,'#2a0a4a');bg.addColorStop(1,'#0d0318');}
        else{bg.addColorStop(0,'#1a0828');bg.addColorStop(1,'#0a0314');}
        ctx.fillStyle=bg; ctx.fillRect(bx,by,bw,bh);
        ctx.strokeStyle=idx===8?'rgba(180,80,255,0.55)':'rgba(100,120,255,0.18)';
        ctx.lineWidth=idx===8?1.5:0.5; ctx.strokeRect(bx,by,bw,bh);

        // windows
        const cols=Math.max(2,Math.floor(bw/7)), rows=Math.max(3,Math.floor(bh/9));
        for(let r=0;r<rows;r++) for(let c=0;c<cols;c++){
          if(Math.sin(ts*0.0004+idx+r*0.4+c*0.9)>0.3){
            ctx.fillStyle=idx===8
              ?`rgba(220,160,255,${0.35+Math.sin(ts*0.001+r)*0.15})`
              :`rgba(190,210,255,${0.25+Math.random()*0.2})`;
            ctx.fillRect(bx+2+c*(bw-4)/cols, by+4+r*(bh-8)/rows, (bw-4)/cols-1, (bh-8)/rows-1);
          }
        }

        // tower beacon
        if(idx===8){
          const p=0.6+0.4*Math.sin(ts*0.002);
          const bc=ctx.createRadialGradient(bx+bw/2,by,0,bx+bw/2,by,22*p);
          bc.addColorStop(0,`rgba(200,80,255,${0.9*p})`); bc.addColorStop(1,'transparent');
          ctx.fillStyle=bc; ctx.beginPath(); ctx.arc(bx+bw/2,by,22*p,0,Math.PI*2); ctx.fill();
        }
      });

      // road reflections
      buildings.forEach(b=>{
        const bx=(b.x+b.w/2)*W, by=H*0.72;
        const ref=ctx.createLinearGradient(bx,by,bx,by+55);
        ref.addColorStop(0,'rgba(100,80,200,0.07)'); ref.addColorStop(1,'transparent');
        ctx.fillStyle=ref; ctx.fillRect(bx-b.w*W/2,by,b.w*W,55);
      });

      // arc data lines
      arcs.forEach(a=>{
        a.progress+=a.speed; if(a.progress>1) a.progress=0;
        const t=a.progress;
        const cp={x:(a.x1+a.x2)/2, y:Math.min(a.y1,a.y2)-55};
        const px=(1-t)*(1-t)*a.x1+2*(1-t)*t*cp.x+t*t*a.x2;
        const py=(1-t)*(1-t)*a.y1+2*(1-t)*t*cp.y+t*t*a.y2;
        const col=a.color==='#06b6d4'?`rgba(6,182,212,${a.alpha})`:`rgba(168,85,247,${a.alpha})`;
        ctx.beginPath(); ctx.arc(px,py,2,0,Math.PI*2); ctx.fillStyle=col; ctx.fill();
        const gw=ctx.createRadialGradient(px,py,0,px,py,7);
        gw.addColorStop(0,col); gw.addColorStop(1,'transparent');
        ctx.fillStyle=gw; ctx.beginPath(); ctx.arc(px,py,7,0,Math.PI*2); ctx.fill();
      });

      // cars
      cars.forEach(c=>{
        c.x+=c.speed; if(c.x>W+50) c.x=-50; if(c.x<-50) c.x=W+50;
        const g=ctx.createLinearGradient(c.x-c.len*Math.sign(c.speed),c.y,c.x,c.y);
        g.addColorStop(0,'transparent'); g.addColorStop(1,c.color);
        ctx.strokeStyle=g; ctx.lineWidth=1.5;
        ctx.beginPath(); ctx.moveTo(c.x-c.len*Math.sign(c.speed),c.y); ctx.lineTo(c.x,c.y); ctx.stroke();
        const hg2=ctx.createRadialGradient(c.x,c.y,0,c.x,c.y,5);
        hg2.addColorStop(0,c.color); hg2.addColorStop(1,'transparent');
        ctx.fillStyle=hg2; ctx.beginPath(); ctx.arc(c.x,c.y,4,0,Math.PI*2); ctx.fill();
      });

      // sensor particles
      particles.forEach(p=>{
        p.pulse+=p.speed;
        const a=0.25+0.3*Math.sin(p.pulse);
        ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,Math.PI*2);
        ctx.fillStyle=`rgba(100,220,255,${a})`; ctx.fill();
      });

      animRef.current=requestAnimationFrame(draw);
    };

    resize();
    animRef.current=requestAnimationFrame(draw);
    const ro=new ResizeObserver(resize); ro.observe(canvas);
    return ()=>{ cancelAnimationFrame(animRef.current); ro.disconnect(); };
  }, []);

  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full block" />;
}

/* ─── Live traffic chart ───────────────────────────────────────────────────── */
function LiveChart() {
  const [data, setData] = useState(()=>Array.from({length:30},()=>Math.random()*60+20));
  useEffect(()=>{
    const id=setInterval(()=>setData(p=>[...p.slice(1),Math.random()*60+20]),850);
    return ()=>clearInterval(id);
  },[]);
  const W=320, H=80, max=Math.max(...data), min=Math.min(...data);
  const pts=data.map((v,i)=>`${(i/(data.length-1))*W},${H-((v-min)/(max-min+1))*(H-10)-5}`);
  return (
    <div className="rounded-2xl border border-cyan-500/20 bg-black/50 backdrop-blur-md p-4">
      <div className="flex justify-between items-center mb-2">
        <span className="text-[11px] font-bold text-cyan-400 uppercase tracking-widest">Live Traffic Flow</span>
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"/>
          <span className="text-[10px] text-cyan-300">LIVE</span>
        </span>
      </div>
      <svg width="100%" viewBox={`0 0 ${W} ${H}`}>
        <defs>
          <linearGradient id="cg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.3"/>
            <stop offset="100%" stopColor="#06b6d4" stopOpacity="0"/>
          </linearGradient>
        </defs>
        <path d={`M0,${H} L${pts.join(' L')} L${W},${H} Z`} fill="url(#cg)"/>
        <path d={`M${pts.join(' L')}`} fill="none" stroke="#06b6d4" strokeWidth="2"/>
        <circle cx={pts[pts.length-1].split(',')[0]} cy={pts[pts.length-1].split(',')[1]} r="4" fill="#06b6d4"/>
      </svg>
      <div className="flex justify-between text-[10px] text-slate-500 mt-1">
        <span>−30s</span><span>now</span>
      </div>
    </div>
  );
}

/* ─── Animated counter ─────────────────────────────────────────────────────── */
function Counter({ to, suffix='', duration=1800 }) {
  const [val, setVal] = useState(0);
  const ref = useRef(null);
  const done = useRef(false);
  useEffect(()=>{
    const obs=new IntersectionObserver(([e])=>{
      if(e.isIntersecting && !done.current){
        done.current=true;
        const start=performance.now();
        const tick=(now)=>{ const p=Math.min((now-start)/duration,1); setVal(Math.round(p*to)); if(p<1) requestAnimationFrame(tick); };
        requestAnimationFrame(tick);
      }
    },{threshold:0.4});
    if(ref.current) obs.observe(ref.current);
    return ()=>obs.disconnect();
  },[to,duration]);
  return <span ref={ref}>{val.toLocaleString()}{suffix}</span>;
}

/* ─── Glass card ───────────────────────────────────────────────────────────── */
function GCard({ icon, title, desc, border, from }) {
  return (
    <div className={`rounded-2xl border ${border} bg-gradient-to-br ${from} to-transparent backdrop-blur-sm p-6 hover:scale-[1.02] transition-transform duration-300`}>
      <div className="text-3xl mb-4">{icon}</div>
      <h3 className="text-white font-bold text-lg mb-2">{title}</h3>
      <p className="text-slate-400 text-sm leading-relaxed">{desc}</p>
    </div>
  );
}

/* ─── MAIN PAGE ────────────────────────────────────────────────────────────── */
export function LandingPage() {
  const navigate = useNavigate();
  const [menu, setMenu] = useState(false);

  return (
    <div className="min-h-screen bg-[#060310] text-white overflow-x-hidden font-sans">

      {/* NAV */}
      <nav className="fixed top-0 left-0 right-0 z-50 border-b border-white/5 bg-black/60 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500 to-purple-600 flex items-center justify-center">
              <svg viewBox="0 0 24 24" fill="none" className="w-4 h-4" stroke="white" strokeWidth="2.5">
                <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/>
              </svg>
            </div>
            <span className="font-black text-lg">Smart<span className="text-cyan-400">City</span></span>
          </div>
          <div className="hidden md:flex gap-7 text-sm text-slate-400">
            {['Platform','Impact','Safety','Contact'].map(n=>(
              <a key={n} href={`#${n.toLowerCase()}`} className="hover:text-cyan-400 transition-colors">{n}</a>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <button onClick={()=>navigate('/login')} className="hidden md:block text-sm text-slate-400 hover:text-white transition-colors">Sign In</button>
            <button onClick={()=>navigate('/login')} className="px-4 py-2 text-sm font-bold rounded-xl bg-gradient-to-r from-cyan-600 to-purple-600 hover:from-cyan-500 hover:to-purple-500 transition-all shadow-lg shadow-cyan-900/30">
              Dashboard →
            </button>
            <button className="md:hidden p-1.5 text-slate-400" onClick={()=>setMenu(o=>!o)}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5"><path d="M4 6h16M4 12h16M4 18h16"/></svg>
            </button>
          </div>
        </div>
        {menu && (
          <div className="md:hidden border-t border-white/5 bg-black/80 px-5 py-4 space-y-3 text-sm text-slate-300">
            {['Platform','Impact','Safety','Contact'].map(n=>(
              <a key={n} href={`#${n.toLowerCase()}`} onClick={()=>setMenu(false)} className="block hover:text-cyan-400">{n}</a>
            ))}
            <button onClick={()=>navigate('/login')} className="text-cyan-400 font-bold">Dashboard →</button>
          </div>
        )}
      </nav>

      {/* HERO */}
      <section id="hero" className="relative min-h-screen flex flex-col justify-center overflow-hidden">
        <CityCanvas/>
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-[#060310]"/>
        <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-transparent to-black/60"/>
        {/* grid */}
        <div className="absolute inset-0 opacity-[0.07]"
          style={{backgroundImage:'linear-gradient(rgba(6,182,212,.4) 1px,transparent 1px),linear-gradient(90deg,rgba(6,182,212,.4) 1px,transparent 1px)',backgroundSize:'60px 60px'}}/>

        <div className="relative z-10 max-w-7xl mx-auto px-5 pt-32 pb-20">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left */}
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-cyan-500/30 bg-cyan-500/10 text-cyan-300 text-xs font-bold mb-6">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse"/>
                Next-Gen Municipal Intelligence Platform
              </div>
              <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black leading-[0.93] mb-6">
                <span className="block text-white">Your City.</span>
                <span className="block bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">Fully Alive.</span>
                <span className="block text-white text-4xl sm:text-5xl lg:text-6xl mt-1">Fully Smart.</span>
              </h1>
              <p className="text-slate-300 text-lg leading-relaxed mb-8 max-w-lg">
                Real-time AI complaint triage, adaptive traffic, smart grid management 
                and emergency dispatch — all in one operator dashboard.
              </p>
              <div className="flex flex-wrap gap-4">
                <button onClick={()=>navigate('/login')}
                  className="px-7 py-3.5 rounded-2xl bg-gradient-to-r from-cyan-500 to-purple-600 hover:from-cyan-400 hover:to-purple-500 font-bold text-base transition-all shadow-2xl shadow-cyan-900/40 hover:-translate-y-0.5">
                  🚀 Open Operator Dashboard
                </button>
                <a href="#impact"
                  className="px-7 py-3.5 rounded-2xl border border-white/15 bg-white/5 hover:bg-white/10 font-semibold text-base transition-all hover:-translate-y-0.5">
                  View Metrics ↓
                </a>
              </div>
              <div className="flex flex-wrap gap-7 mt-10 pt-8 border-t border-white/10">
                {[{v:'12,000+',l:'IoT Sensors'},{v:'32%',l:'Faster Commutes'},{v:'4 min',l:'Emergency Response'}].map(s=>(
                  <div key={s.l}><div className="text-2xl font-black text-cyan-400">{s.v}</div><div className="text-xs text-slate-400">{s.l}</div></div>
                ))}
              </div>
            </div>

            {/* Right — chart + HUD */}
            <div className="relative hidden lg:block">
              <LiveChart/>
              <div className="absolute -top-8 -right-4 w-44 rounded-2xl border border-purple-500/20 bg-black/60 backdrop-blur-md p-3 shadow-xl">
                <div className="text-[10px] text-purple-400 font-bold uppercase tracking-widest mb-1">Active Sensors</div>
                <div className="text-2xl font-black">12,847</div>
                <div className="text-[10px] text-emerald-400 mt-0.5">↑ 3 new online</div>
              </div>
              <div className="absolute -bottom-6 -left-4 w-48 rounded-2xl border border-amber-500/20 bg-black/60 backdrop-blur-md p-3 shadow-xl">
                <div className="text-[10px] text-amber-400 font-bold uppercase tracking-widest mb-1">AI Triaged Today</div>
                <div className="text-2xl font-black">1,284</div>
                <div className="text-[10px] text-slate-400 mt-0.5">Resolved: 94%</div>
              </div>
              <div className="absolute top-24 -right-6 w-40 rounded-2xl border border-cyan-500/20 bg-black/60 backdrop-blur-md p-3 shadow-xl">
                <div className="flex items-center gap-1.5 mb-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"/>
                  <span className="text-[10px] text-emerald-400 font-bold">ALL SYSTEMS</span>
                </div>
                <div className="text-xs font-bold">Operational</div>
                <div className="text-[10px] text-slate-400">99.8% uptime</div>
              </div>
            </div>
          </div>
        </div>
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 text-slate-500 animate-bounce">
          <span className="text-xs">Scroll</span>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4"><path d="M12 5v14M5 12l7 7 7-7"/></svg>
        </div>
      </section>

      {/* PLATFORM */}
      <section id="platform" className="py-24 px-5 relative z-10">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <div className="inline-block px-3 py-1 rounded-full border border-purple-500/30 bg-purple-500/10 text-purple-300 text-xs font-bold mb-4">Core Platform</div>
            <h2 className="text-4xl sm:text-5xl font-black mb-4">
              Three Pillars of{' '}
              <span className="bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">Smart Governance</span>
            </h2>
            <p className="text-slate-400 max-w-xl mx-auto text-sm">Every sensor, every complaint, every service — connected and intelligently managed from one platform.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6 mb-6">
            <GCard accent="cyan" icon="🚦" title="Adaptive Traffic Intelligence" border="border-cyan-500/20" from="from-cyan-500/5"
              desc="AI monitors intersections live, dynamically adjusting signal timings. Emergency corridors open automatically. Commute times cut by 32%."/>
            <GCard icon="⚡" title="Smart Grid & Water Network" border="border-purple-500/20" from="from-purple-500/5"
              desc="Predictive load balancing across power and water. Leak detection with 94% accuracy before breakage. 21% less water wasted."/>
            <GCard icon="🛡️" title="Public Safety Command" border="border-amber-500/20" from="from-amber-500/5"
              desc="Centralized incident triage with AI-prioritized routing. Field teams dispatched 4 minutes faster. 99.8% coverage uptime."/>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {['🧠 AI Complaint Triage','📡 12,000+ IoT Sensors','🗺️ Live Zone Heatmaps','📊 Real-time Analytics',
              '🔔 Instant SLA Alerts','♻️ Resource Optimization','📱 Citizen Mobile App','🔒 SOC 2 Compliant'].map(f=>(
              <div key={f} className="flex items-center gap-3 p-4 rounded-xl border border-white/5 bg-white/3 hover:bg-white/5 transition-colors">
                <span className="text-xl">{f.split(' ')[0]}</span>
                <span className="text-sm font-medium text-slate-300">{f.substring(f.indexOf(' ')+1)}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* IMPACT */}
      <section id="impact" className="py-24 px-5 relative z-10">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-purple-950/15 to-transparent pointer-events-none"/>
        <div className="max-w-7xl mx-auto relative">
          <div className="text-center mb-16">
            <div className="inline-block px-3 py-1 rounded-full border border-cyan-500/30 bg-cyan-500/10 text-cyan-300 text-xs font-bold mb-4">Pilot Results</div>
            <h2 className="text-4xl sm:text-5xl font-black mb-4">
              Real Numbers.{' '}
              <span className="bg-gradient-to-r from-cyan-400 to-pink-400 bg-clip-text text-transparent">Real Impact.</span>
            </h2>
            <p className="text-slate-400 max-w-xl mx-auto text-sm">Measured across 4 pilot districts over 18 months.</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
            {[
              {val:32,  suffix:'%',   label:'Reduction in Commute Time',    sub:'Across all pilot corridors',      grad:'from-cyan-500 to-cyan-700',    icon:'🚗'},
              {val:21,  suffix:'%',   label:'Less Water Wastage',            sub:'Leak detection + smart metering', grad:'from-blue-500 to-purple-600',   icon:'💧'},
              {val:4,   suffix:' min',label:'Faster Emergency Response',     sub:'AI-prioritized dispatch',         grad:'from-purple-500 to-pink-600',   icon:'🚨'},
              {val:12000,suffix:'+',  label:'IoT Sensors Deployed',          sub:'Traffic, water, air, safety',     grad:'from-amber-500 to-orange-600',  icon:'📡'},
            ].map((m,i)=>(
              <div key={i} className="rounded-2xl border border-white/8 bg-white/3 backdrop-blur-sm p-6 group hover:-translate-y-1 transition-transform duration-300">
                <div className="text-3xl mb-3">{m.icon}</div>
                <div className={`text-5xl font-black bg-gradient-to-r ${m.grad} bg-clip-text text-transparent`}>
                  <Counter to={m.val} suffix={m.suffix}/>
                </div>
                <div className="text-white font-bold mt-2 text-sm">{m.label}</div>
                <div className="text-slate-500 text-xs mt-1">{m.sub}</div>
              </div>
            ))}
          </div>
          <div className="rounded-2xl border border-white/8 bg-white/3 backdrop-blur-sm p-8">
            <h3 className="font-bold text-base mb-5">Pilot District Rollout</h3>
            <div className="space-y-3">
              {[
                {d:'Central Zone',     deployed:'Mar 2025',sensors:'3,200',live:true},
                {d:'North Corridor',   deployed:'Jun 2025',sensors:'2,850',live:true},
                {d:'West Industrial',  deployed:'Sep 2025',sensors:'3,100',live:true},
                {d:'South Residential',deployed:'Dec 2025',sensors:'2,850',live:true},
              ].map((r,i)=>(
                <div key={i} className="flex items-center gap-4 py-3 border-b border-white/5 last:border-0">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0"/>
                  <div className="flex-1"><div className="text-sm font-semibold">{r.d}</div><div className="text-xs text-slate-500">Deployed {r.deployed}</div></div>
                  <div className="text-xs text-right"><div className="font-mono font-bold">{r.sensors}</div><div className="text-slate-500">sensors</div></div>
                  <div className="text-xs font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400">Active</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SAFETY */}
      <section id="safety" className="py-24 px-5 relative z-10">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <div className="inline-block px-3 py-1 rounded-full border border-amber-500/30 bg-amber-500/10 text-amber-300 text-xs font-bold mb-6">Public Safety</div>
              <h2 className="text-4xl sm:text-5xl font-black mb-6 leading-tight">
                AI Triage That Never{' '}
                <span className="bg-gradient-to-r from-amber-400 to-orange-400 bg-clip-text text-transparent">Sleeps.</span>
              </h2>
              <p className="text-slate-300 leading-relaxed mb-8">Every complaint is instantly classified, prioritized, and routed to the right department — with SLA tracking, escalation alerts, and full audit trails.</p>
              <div className="space-y-4">
                {[
                  {i:'⚡',t:'Instant Classification',d:'Classified into 24 categories in <200ms'},
                  {i:'🎯',t:'Smart Routing',d:'Direct assignment to best-available field team'},
                  {i:'📈',t:'SLA Enforcement',d:'Auto-escalation before deadlines are missed'},
                  {i:'🔍',t:'Full Audit Trail',d:'Every action logged for accountability'},
                ].map(f=>(
                  <div key={f.t} className="flex gap-4">
                    <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-xl shrink-0">{f.i}</div>
                    <div><div className="font-bold text-sm">{f.t}</div><div className="text-slate-400 text-sm">{f.d}</div></div>
                  </div>
                ))}
              </div>
              <button onClick={()=>navigate('/login')} className="mt-8 px-6 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 font-bold text-sm transition-all">
                Access Dashboard →
              </button>
            </div>
            {/* Complaint feed mock */}
            <div className="rounded-2xl border border-white/8 bg-white/3 backdrop-blur-sm p-6">
              <div className="flex items-center justify-between mb-5">
                <span className="font-bold text-sm">Live Complaint Queue</span>
                <span className="flex items-center gap-1.5 text-xs text-emerald-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"/>Live
                </span>
              </div>
              <div className="space-y-2.5">
                {[
                  {id:'C-2847',type:'Road Damage',   zone:'Central',priority:'High',    tc:'text-red-400 bg-red-500/10'},
                  {id:'C-2846',type:'Water Leak',    zone:'North',  priority:'Critical',tc:'text-orange-400 bg-orange-500/10'},
                  {id:'C-2845',type:'Street Light',  zone:'West',   priority:'Medium',  tc:'text-yellow-400 bg-yellow-500/10'},
                  {id:'C-2844',type:'Garbage',       zone:'South',  priority:'High',    tc:'text-red-400 bg-red-500/10'},
                  {id:'C-2843',type:'Noise Complaint',zone:'Central',priority:'Low',   tc:'text-green-400 bg-green-500/10'},
                ].map(c=>(
                  <div key={c.id} className="flex items-center gap-3 p-3 rounded-xl bg-white/3 hover:bg-white/6 border border-white/5 transition-colors">
                    <div className="font-mono text-xs text-slate-500 w-14 shrink-0">{c.id}</div>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-semibold truncate">{c.type}</div>
                      <div className="text-[10px] text-slate-500">Zone: {c.zone}</div>
                    </div>
                    <div className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${c.tc}`}>{c.priority}</div>
                  </div>
                ))}
              </div>
              <div className="mt-4 text-center text-xs text-slate-600">1,284 triaged today · 94% resolved</div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section id="contact" className="py-24 px-5 relative z-10">
        <div className="max-w-4xl mx-auto text-center">
          <div className="relative rounded-3xl border border-white/10 bg-gradient-to-br from-white/5 to-white/2 backdrop-blur-sm p-12 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-cyan-900/20 via-purple-900/20 to-pink-900/10 rounded-3xl pointer-events-none"/>
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 rounded-full bg-cyan-600/10 blur-3xl pointer-events-none"/>
            <div className="relative">
              <div className="inline-block px-3 py-1 rounded-full border border-cyan-500/30 bg-cyan-500/10 text-cyan-300 text-xs font-bold mb-6">Request a Demo</div>
              <h2 className="text-4xl sm:text-5xl font-black mb-4">
                Ready to transform{' '}
                <span className="bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">your city?</span>
              </h2>
              <p className="text-slate-400 mb-8 max-w-lg mx-auto text-sm">Join 4+ pilot municipalities already running smarter. Access the operator dashboard or request a live city demo.</p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <button onClick={()=>navigate('/login')}
                  className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-gradient-to-r from-cyan-500 to-purple-600 hover:from-cyan-400 hover:to-purple-500 font-bold text-base transition-all shadow-2xl hover:-translate-y-0.5">
                  🚀 Open Operator Dashboard
                </button>
                <a href="mailto:hello@smartcity.gov"
                  className="w-full sm:w-auto px-8 py-4 rounded-2xl border border-white/15 bg-white/5 hover:bg-white/10 font-semibold text-base transition-all hover:-translate-y-0.5">
                  ✉️ Request City Demo
                </a>
              </div>
              <p className="mt-6 text-xs text-slate-600">hello@smartcity.gov · No credit card required · Setup in 24 hours</p>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-white/5 bg-black/40 py-8 px-5">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-600">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded bg-gradient-to-br from-cyan-500 to-purple-600"/>
            <span className="font-bold text-slate-400">SmartCity</span>
            <span>· Municipal Intelligence Platform</span>
          </div>
          <div className="flex gap-5">
            {['Privacy','Terms','Security','Docs'].map(l=>(<a key={l} href="#" className="hover:text-slate-400 transition-colors">{l}</a>))}
          </div>
          <span>© 2026 Smart City. All rights reserved.</span>
        </div>
      </footer>
    </div>
  );
}
