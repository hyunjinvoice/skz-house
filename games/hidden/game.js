(function(){
"use strict";

/* ==================== 데이터 ==================== */
var CHARS=[
  {k:"wolfchan", n:"울프찬"},
  {k:"leebit",   n:"리빗"},
  {k:"dwaekki",  n:"돼끼"},
  {k:"jiniret",  n:"지니렛"},
  {k:"hanquokka",n:"한쿼카"},
  {k:"bbokari",  n:"뽁아리"},
  {k:"puppym",   n:"퍼핌"},
  {k:"foxiny",   n:"폭시니"}
];
var CH={}; CHARS.forEach(function(c){ CH[c.k]=c; });
function nm(k){ return (CH[k]||{n:k}).n; }

var STAGES=[
  {id:"stage1", name:"복작복작 숙소 거실", tag:"COZY DORM",     desc:"커튼·소파·옷걸이 사이",   gim:"push",  gimName:"🖐 밀쳐서 찾기",  time:50, tip:"상자·쿠션을 눌러 밀치면 안쪽이 드러나요"},
  {id:"stage2", name:"북적북적 김장 마당", tag:"KIMJANG YARD",  desc:"장독대·배추·감나무 사이", gim:"combo", gimName:"⚡ 콤보 · 🖐 뒤집기", time:55, tip:"배추 더미·뚜껑을 눌러 뒤집고, 4초 안에 연달아 찾으면 콤보!"},
  {id:"stage3", name:"반짝반짝 별빛 캠핑", tag:"STARLIGHT CAMP", desc:"텐트·모닥불·별빛 사이",   gim:"torch", gimName:"🔦 손전등 · 🖐 열기", time:65, tip:"손전등으로 비추고, 텐트 문·배낭·쿨러를 열어 보세요"}
];

/* stage art: file key + intrinsic size(px) of the trimmed sprite */
var ART={
  stage1:{
    wolfchan:{s:"s1_wolfchan", w:172, h:280}, leebit:{s:"s1_leebit", w:157, h:280},
    dwaekki:{s:"s1_dwaekki", w:220, h:280},   jiniret:{s:"s1_jiniret", w:286, h:280},
    hanquokka:{s:"s1_hanquokka", w:178, h:280}, bbokari:{s:"s1_bbokari", w:168, h:280},
    puppym:{s:"s1_puppym", w:179, h:280},     foxiny:{s:"s1_foxiny", w:224, h:280}
  },
  stage2:{
    wolfchan:{s:"s2_wolfchan", w:206, h:280}, leebit:{s:"s2_leebit", w:161, h:280},
    dwaekki:{s:"s2_dwaekki", w:274, h:280},   jiniret:{s:"s2_jiniret", w:201, h:280},
    hanquokka:{s:"s2_hanquokka", w:246, h:280}, bbokari:{s:"s2_bbokari", w:224, h:280},
    puppym:{s:"s2_puppym", w:186, h:280},     foxiny:{s:"s2_foxiny", w:238, h:280}
  },
  stage3:{
    wolfchan:{s:"s3_wolfchan", w:190, h:280}, leebit:{s:"s3_leebit", w:220, h:280},
    dwaekki:{s:"s3_dwaekki", w:135, h:280},   jiniret:{s:"s3_jiniret", w:267, h:280},
    hanquokka:{s:"s3_hanquokka", w:204, h:280}, bbokari:{s:"s3_bbokari", w:206, h:280},
    puppym:{s:"s3_puppym", w:232, h:280},     foxiny:{s:"s3_foxiny", w:198, h:280}
  }
};
function artOf(stageId,ch){ var a=ART[stageId]; return (a&&a[ch])||null; }
function artKey(stageId,ch){ var a=ART[stageId]; return (a&&a[ch])?a[ch].s:ch; }

/* ==================== util ==================== */
var NS="http://www.w3.org/2000/svg";
var $=function(s){ return document.querySelector(s); };
var scene=$("#scene");
var state="select", cur=null;
var VB={x:0,y:0,w:800,h:1150};
var ZOOM_W=430;
var REDUCE=!!(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches);

function read_(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } }
function save(k,v){ try{ localStorage.setItem(k,v); }catch(e){} }
function readBest(id){ var v=read_("hidden.best."+id); return v?parseFloat(v):null; }
function readScore(id){ var v=read_("hidden.score."+id); return v?parseInt(v,10):null; }
function fmt(n){ return String(n).replace(/\B(?=(\d{3})+(?!\d))/g,","); }

/* ==================== 무대 그리기 ==================== */
function buildStage(st){
  var sc=SKZ_SCENES[st.id]();
  var body='<g id="back">'+sc.back+'</g><g id="chars"></g><g id="front">'+sc.front+'</g>';
  var html;
  if(sc.night){
    /* 어둠 → 달빛만 남긴 흐린 배경 → 손전등 구멍 안에서만 밝게 */
    html=sc.defs
      +'<rect x="0" y="0" width="800" height="1150" fill="#060c1e"/>'
      +'<g id="ambient" opacity="0.15">'+sc.back+'</g>'
      +'<g id="lit" mask="url(#torchLit)">'+body+'</g>'
      +'<g id="fx"></g>';
  } else {
    html=sc.defs+body+'<g id="fx"></g>';
  }
  scene.innerHTML=html;

  var layer=scene.querySelector("#chars");
  var hides=sc.hides.map(function(h){
    var art=artOf(st.id,h.c);
    var iw=art?art.w:160, ih=art?art.h:280;
    var dh=h.dh, dw=dh*(iw/ih);
    var g=document.createElementNS(NS,"g");
    g.setAttribute("class","cz");
    var inner=document.createElementNS(NS,"g");
    inner.setAttribute("transform","rotate("+(h.rot||0)+" "+h.x+" "+h.y+")");
    var im=document.createElementNS(NS,"image");
    im.setAttribute("href","img/"+artKey(st.id,h.c)+(h.sprite==="head"?"_head":"")+".png");
    im.setAttribute("x",String(h.x-dw/2));
    im.setAttribute("y",String(h.y-dh));
    im.setAttribute("width",String(dw));
    im.setAttribute("height",String(dh));
    im.setAttribute("preserveAspectRatio","none");
    inner.appendChild(im);
    g.appendChild(inner);
    layer.appendChild(g);
    return {c:h.c, art:artKey(st.id,h.c), x:h.x, y:h.y, w:dw, h:dh,
            found:false, covered:!!h.covered, cover:h.covered||null, el:g,
            peek:0, tw:performance.now()+1200+Math.random()*2600};
  });
  return {hides:hides, covers:(sc.covers||[]).map(function(c){ c.open=false; return c; }), night:!!sc.night};

}

/* 시야(확대/이동) */
function applyView(){
  scene.setAttribute("viewBox",VB.x.toFixed(1)+" "+VB.y.toFixed(1)+" "+VB.w.toFixed(1)+" "+VB.h.toFixed(1));
}
function resetView(){ VB={x:0,y:0,w:800,h:1150}; applyView(); scene.classList.remove("zoomed"); }

/* 좌표 변환 */
function svgPoint(ev){
  var r=scene.getBoundingClientRect();
  var scale=Math.min(r.width/VB.w, r.height/VB.h);
  var offX=(r.width-VB.w*scale)/2, offY=(r.height-VB.h*scale)/2;
  return {x:VB.x+(ev.clientX-r.left-offX)/scale, y:VB.y+(ev.clientY-r.top-offY)/scale};
}

/* ==================== 화면 ==================== */
function thumb(id){
  if(id==="stage1") return '<svg viewBox="0 0 104 96" preserveAspectRatio="xMidYMid slice">'
    +'<rect width="104" height="96" fill="#f9e6cd"/><rect y="62" width="104" height="34" fill="#dcbb94"/>'
    +'<rect x="6" y="8" width="34" height="30" rx="2" fill="#a9d7f0" stroke="#fffaf2" stroke-width="3"/>'
    +'<rect x="6" y="8" width="10" height="30" fill="#f2aaa2"/><rect x="34" y="8" width="7" height="30" fill="#eda099"/>'
    +'<rect x="22" y="8" width="4" height="30" fill="#fffaf2"/>'
    +'<circle cx="72" cy="16" r="8" fill="#fdf3e2" stroke="#d8b795" stroke-width="3"/>'
    +'<rect x="46" y="30" width="46" height="24" rx="8" fill="#8fc9ba"/><rect x="40" y="44" width="60" height="16" rx="8" fill="#9fd6c6"/>'
    +'<rect x="44" y="58" width="8" height="8" rx="2" fill="#8a6247"/><rect x="88" y="58" width="8" height="8" rx="2" fill="#8a6247"/>'
    +'<ellipse cx="52" cy="82" rx="34" ry="11" fill="#f7dfe4"/>'
    +'<rect x="60" y="70" width="26" height="10" rx="3" fill="#d9b071"/>'
    +'</svg>';
  if(id==="stage2") return '<svg viewBox="0 0 104 96" preserveAspectRatio="xMidYMid slice">'
    +'<rect width="104" height="96" fill="#c8b0d8"/><rect y="26" width="104" height="20" fill="#f3c3a8"/>'
    +'<circle cx="82" cy="16" r="9" fill="#fff0b8"/>'
    +'<path d="M-2 30 C 16 18 34 12 52 12 C 70 12 88 18 106 30 L102 36 C 86 26 70 22 52 22 C 34 22 18 26 2 36 Z" fill="#4d4a52"/>'
    +'<rect x="8" y="36" width="88" height="18" fill="#f8ecd6"/>'
    +'<rect x="16" y="36" width="5" height="18" fill="#a9744a"/><rect x="83" y="36" width="5" height="18" fill="#a9744a"/>'
    +'<rect y="54" width="104" height="8" fill="#c79e6a"/><rect y="62" width="104" height="34" fill="#e0c69f"/>'
    +'<path d="M26 62 C 20 70 21 78 24 82 L40 82 C 43 78 44 70 38 62 Z" fill="#8d5b3c"/>'
    +'<ellipse cx="32" cy="62" rx="6" ry="2.4" fill="#6f452c"/>'
    +'<path d="M48 62 C 42 70 43 78 46 82 L62 82 C 65 78 66 70 60 62 Z" fill="#96613f"/>'
    +'<ellipse cx="54" cy="62" rx="6" ry="2.4" fill="#75492e"/>'
    +'<circle cx="80" cy="76" r="9" fill="#7fae5f"/><circle cx="80" cy="78" r="5" fill="#93c172"/>'
    +'<circle cx="92" cy="70" r="7" fill="#6f9d5b"/>'
    +'</svg>';
  return '<svg viewBox="0 0 104 96" preserveAspectRatio="xMidYMid slice">'
    +'<rect width="104" height="96" fill="#0e1a36"/><rect y="52" width="104" height="44" fill="#23463d"/>'
    +'<circle cx="82" cy="16" r="8" fill="#fdf3c4"/><circle cx="79" cy="14" r="2" fill="#efe0a8"/>'
    +'<circle cx="18" cy="12" r="1.4" fill="#fff"/><circle cx="34" cy="22" r="1.2" fill="#fff"/><circle cx="52" cy="10" r="1.5" fill="#fff"/><circle cx="64" cy="28" r="1.1" fill="#fff"/><circle cx="26" cy="34" r="1" fill="#fff"/>'
    +'<path d="M-2 46 C 14 34 30 30 46 30 C 62 30 78 34 106 46 L100 52 L2 52 Z" fill="#1a2b3c"/>'
    +'<path d="M14 74 L38 44 L62 74 Z" fill="#2f4a63"/><path d="M38 44 L62 74 L52 74 Z" fill="#26405a"/>'
    +'<path d="M32 74 L38 54 L44 74 Z" fill="#ffd79a"/>'
    +'<path d="M70 74 C 70 64 78 60 84 60 C 90 60 94 64 94 74 Z" fill="#3b5f6e"/>'
    +'<path d="M84 62 C 87 62 90 67 90 74 L84 74 Z" fill="#f0b978"/>'
    +'<ellipse cx="55" cy="82" rx="9" ry="4" fill="#f08a3c"/><ellipse cx="55" cy="80" rx="5" ry="5" fill="#ffc46a"/>'
    +'<circle cx="55" cy="82" r="13" fill="#f6b96a" opacity=".18"/>'
    +'</svg>';
}

function renderSelect(){
  state="select";
  $("#scrSelect").hidden=false; $("#scrPlay").hidden=true; $("#ov").hidden=true;
  var host=$("#stageList"); host.innerHTML="";
  STAGES.forEach(function(st,i){
    var best=readBest(st.id);
    var el=document.createElement("button");
    el.className="stage";
    el.innerHTML='<span class="thumb">'+thumb(st.id)+'</span>'+
      '<span class="body"><span class="no">STAGE '+(i+1)+'</span><b>'+st.name+'</b>'+
      '<span class="desc">'+st.desc+'</span>'+
      '<span class="gim">'+st.gimName+'</span>'+
      '<span class="best '+(best?"":"none")+'">'+(best?('BEST <b>'+best.toFixed(1)+'초</b>'):'아직 클리어 기록 없음')+'</span></span>';
    el.addEventListener("click",function(){ startStage(st); });
    host.appendChild(el);
  });
}

function renderShelf(hides){
  var host=$("#shelf"); host.innerHTML="";
  hides.forEach(function(h){
    var slot=document.createElement("div");
    slot.className="slot";
    slot.innerHTML='<i>✓</i><img src="img/'+h.art+'_head.png" alt=""><span>???</span>';
    host.appendChild(slot);
  });
}
function shelfMark(hides){
  var slots=$("#shelf").children;
  hides.forEach(function(h,i){
    if(h.found && slots[i]){
      slots[i].classList.add("on");
      slots[i].querySelector("span").textContent=nm(h.c);
    }
  });
}

/* ==================== 게임 시작 ==================== */
function startStage(st){
  var G={
    stage:st, time:st.time, penalty:0, wrong:0, hints:2,
    started:performance.now(), pausedSum:0, pauseAt:0,
    found:0, over:false, raf:0, hintTimer:0, hintEls:[],
    combo:0, comboUntil:0, maxCombo:0, score:0,
    zoom:false, tap:null, torch:{x:400,y:620}, coverGuard:0
  };
  cur=G;
  resetView();
  hideSpot();
  $("#scrSelect").hidden=true; $("#scrPlay").hidden=false; $("#ov").hidden=true;
  G.data=buildStage(st);

  $("#hName").textContent=st.name;
  $("#hTag").textContent=st.tag;
  $("#hintN").textContent=G.hints;
  $("#btnHint").disabled=false;
  $("#hTime").textContent=st.time;
  $("#timeFill").style.width="100%";
  $("#timebox").classList.remove("low");
  $("#btnZoom").classList.remove("on");
  $("#btnZoom").innerHTML='🔍 <span>확대</span>';
  $("#cmbbox").classList.remove("on");
  $("#comboTxt").textContent="COMBO ×2";
  $("#leftN").textContent="8";
  $("#tipline").innerHTML=st.tip+' · 남은 스키주 <b id="leftN">8</b>마리';
  renderShelf(G.data.hides);
  if(G.data.night) setTorch(400,620);
  state="play";
  G.raf=requestAnimationFrame(tick);
}

function remaining(){
  if(!cur) return 0;
  var el=(performance.now()-cur.started-cur.pausedSum)/1000;
  return cur.time-el-cur.penalty;
}

function tick(){
  if(!cur||state!=="play") return;
  var left=remaining();
  if(left<=0){
    $("#hTime").textContent="0";
    $("#timeFill").style.width="0%";
    fail(); return;
  }
  $("#hTime").textContent=Math.ceil(left);
  $("#timeFill").style.width=(left/cur.time*100).toFixed(1)+"%";
  $("#timebox").classList.toggle("low",left<=10);
  /* 콤보 게이지 */
  if(cur.stage.gim==="combo" && cur.combo>1){
    var rem=(cur.comboUntil-performance.now())/4000;
    if(rem<=0){ cur.combo=0; $("#cmbbox").classList.remove("on"); }
    else $("#comboFill").style.width=Math.max(0,rem*100).toFixed(1)+"%";
  }
  /* 손전등 잔불 흔들림 */
  if(cur.data.night){
    var g=scene.querySelector("#torchGlow");
    if(g) g.setAttribute("opacity",(0.13+Math.sin(performance.now()/420)*0.035).toFixed(3));
  }
  if(cur.hintTimer && performance.now()>cur.hintTimer) endHint();
  cur.raf=requestAnimationFrame(tick);
}

/* ==================== 터치 ==================== */
function charAt(p){
  var best=null,bd=1e9;
  cur.data.hides.forEach(function(h){
    if(h.found||h.covered) return;
    var d;
    if(h.hit){
      /* 보이는 부분만 겨냥하는 사각 판정 */
      var r=h.hit, pad=7;
      var x0=r.x-pad, y0=r.y-pad, x1=r.x+r.w+pad, y1=r.y+r.h+pad;
      if(p.x<x0||p.x>x1||p.y<y0||p.y>y1) return;
      var nx=(p.x-(r.x+r.w/2))/(r.w/2+pad), ny=(p.y-(r.y+r.h/2))/(r.h/2+pad);
      d=0.5+nx*nx+ny*ny;
    } else {
      var cx=h.x, cy=h.y-h.h/2;
      var rx=Math.max(h.w*0.58,30), ry=Math.max(h.h*0.56,30);
      var dx=(p.x-cx)/rx, dy=(p.y-cy)/ry;
      d=dx*dx+dy*dy;
      if(d>=1) return;
    }
    if(d<bd){ bd=d; best=h; }
  });
  return best;
}
/* 덮개 위치 — 열려 있으면 지금(옮겨간) 자리, 닫혀 있으면 제자리.
   실제로 그려진 자리를 재서 쓰므로 옮기는 거리·회전을 바꾸어도 판정이 따라온다. */
function coverRect(c){
  var el=scene.querySelector("#"+c.id);
  if(el){
    var er=el.getBoundingClientRect(), r=scene.getBoundingClientRect();
    if(er.width>0&&er.height>0&&r.width>0&&r.height>0){
      var scale=Math.min(r.width/VB.w, r.height/VB.h);
      var offX=(r.width-VB.w*scale)/2, offY=(r.height-VB.h*scale)/2;
      return {x:VB.x+(er.left-r.left-offX)/scale, y:VB.y+(er.top-r.top-offY)/scale,
              w:er.width/scale, h:er.height/scale};
    }
  }
  /* 못 쟀을 때의 대비값 */
  return {x:c.x+(c.open?(c.tx||0):0), y:c.y+(c.open?(c.ty||0):0), w:c.w, h:c.h};
}
function coverAt(p){
  var list=cur.data.covers;
  /* 위에 그려진 덮개부터 집는다 — 화면에서 보이는 순서와 같게 */
  for(var i=list.length-1;i>=0;i--){
    var c=list[i], r=coverRect(c), pad=c.open?2:6;
    if(p.x>=r.x-pad&&p.x<=r.x+r.w+pad&&p.y>=r.y-pad&&p.y<=r.y+r.h+pad) return c;
  }
  return null;
}
function hideUnder(c){
  var list=cur.data.hides;
  for(var i=0;i<list.length;i++) if(list[i].cover===c.id) return list[i];
  return null;
}
/* 덮개 열기/닫기 — 열면 아래 스키주가 드러나고, 닫으면 다시 가려진다(토글) */
function setCover(c,open){
  if(!!c.open===open) return;
  c.open=open;
  cur.coverGuard=performance.now()+450;   /* 덮개가 움직이는 동안의 헛터치는 벌점 없음 */
  var el=scene.querySelector("#"+c.id);
  if(el){ if(open) el.classList.add("shifted"); else el.classList.remove("shifted"); }
  var h=hideUnder(c);
  if(h){ if(open) h.covered=false; else if(!h.found) h.covered=c.id; }
  var cx=c.x+c.w/2, cy=c.y+c.h*0.5;
  if(open){
    var word=(cur.stage.id==="stage1")?"밀쳤다!":(cur.stage.id==="stage2"?"뒤집었다!":"열었다!");
    if(h){ burst(h.x,h.y-h.h*0.5,"#f0a04a",10); floatAt(cx,cy,word,"#c96f4a"); }
    else { floatAt(cx,cy,"텅 비었어!","#9b8571"); }
  } else {
    floatAt(cx,cy,"제자리로!","#6f8d5b");
  }
}
function openCover(c){ setCover(c,true); }
function toggleCover(c){ setCover(c,!c.open); }
function setTorch(x,y){
  if(!cur||!cur.data.night) return;
  cur.torch.x=x; cur.torch.y=y;
  var hole=scene.querySelector("#torchHole");
  var glow=scene.querySelector("#torchGlow");
  if(hole){ hole.setAttribute("cx",x); hole.setAttribute("cy",y); }
  if(glow){ glow.setAttribute("cx",x); glow.setAttribute("cy",y); }
}

var drag=null;
function onDown(ev){
  if(state!=="play"||!cur) return;
  var p=svgPoint(ev);
  drag={sx:ev.clientX, sy:ev.clientY, t:performance.now(), moved:0, p:p, vb:{x:VB.x,y:VB.y}, panning:false,
        old:{x:cur.torch.x,y:cur.torch.y}};
  if(cur.data.night) setTorch(p.x,p.y);
  if(cur.zoom) scene.classList.add("panning");
}
function onMove(ev){
  if(state!=="play"||!cur) return;
  var p=svgPoint(ev);
  if(cur.data.night && (!drag || ev.pointerType==="mouse" || drag)) setTorch(p.x,p.y);
  if(!drag) return;
  var dx=ev.clientX-drag.sx, dy=ev.clientY-drag.sy;
  var d=Math.sqrt(dx*dx+dy*dy);
  if(d>drag.moved) drag.moved=d;
  if(cur.zoom && d>7){
    drag.panning=true;
    var r=scene.getBoundingClientRect();
    var scale=Math.min(r.width/VB.w, r.height/VB.h);
    VB.x=clamp(drag.vb.x-dx/scale, 0, 800-VB.w);
    VB.y=clamp(drag.vb.y-dy/scale, 0, 1150-VB.h);
    applyView();
  }
}
function onUp(ev){
  if(state!=="play"||!cur){ drag=null; return; }
  var d=drag||{moved:999,t:0};
  var wasPan=d.panning;
  drag=null;
  scene.classList.remove("panning");
  if(wasPan||d.moved>13||performance.now()-d.t>900) return;
  var p=svgPoint(ev);
  var far=cur.data.night && d.old && Math.hypot(p.x-d.old.x,p.y-d.old.y)>170;
  if(cur.data.night) setTorch(p.x,p.y);
  /* 손전등을 멀리 옮기려고 누른 것이면 벌점 없이 불빛만 이동 */
  if(far) return;
  tap(p, ev);
}
function clamp(v,a,b){ return v<a?a:(v>b?b:v); }

function tap(p,ev){
  var h=charAt(p);
  if(h){ found(h,ev); return; }
  /* 이미 찾은 스키주를 다시 눌러도 벌점 없음 */
  var again=false;
  cur.data.hides.forEach(function(x){
    if(!x.found) return;
    var rx=Math.max(x.w*0.58,30), ry=Math.max(x.h*0.56,30);
    var dx=(p.x-x.x)/rx, dy=(p.y-(x.y-x.h/2))/ry;
    if(dx*dx+dy*dy<1) again=true;
  });
  if(again) return;
  var c=coverAt(p);
  if(c){ toggleCover(c); return; }
  /* 덮개가 막 움직인 직후의 헛터치(두 번 누름 등)는 벌점 없이 넘긴다 */
  if(cur.coverGuard && performance.now()<cur.coverGuard) return;
  /* 빈 곳 */
  cur.wrong++;
  cur.penalty+=2;
  if(cur.stage.gim==="combo" && cur.combo>1){ cur.combo=0; $("#cmbbox").classList.remove("on"); }
  floatAt(p.x,p.y,"-2초","#d5452f");
  var mat=$("#mat");
  mat.classList.remove("shake"); void mat.offsetWidth; mat.classList.add("shake");
  if(navigator.vibrate){ try{ navigator.vibrate(18); }catch(e){} }
}

scene.addEventListener("pointerdown",onDown);
scene.addEventListener("pointermove",onMove);
scene.addEventListener("pointerup",onUp);
scene.addEventListener("pointercancel",function(){ drag=null; scene.classList.remove("panning"); });
scene.addEventListener("pointerleave",function(){ if(!drag) scene.classList.remove("panning"); });
scene.addEventListener("contextmenu",function(ev){ ev.preventDefault(); });

/* ==================== 이펙트 ==================== */
function floatAt(x,y,txt,color){
  var host=$("#mat");
  var r=host.getBoundingClientRect();
  var scale=Math.min(r.width/VB.w, r.height/VB.h);
  var offX=(r.width-VB.w*scale)/2, offY=(r.height-VB.h*scale)/2;
  var d=document.createElement("div");
  d.className="floaty";
  d.textContent=txt;
  d.style.color=color;
  d.style.left=(offX+(x-VB.x)*scale)+"px";
  d.style.top=(offY+(y-VB.y)*scale)+"px";
  host.appendChild(d);
  setTimeout(function(){ if(d.parentNode) d.parentNode.removeChild(d); },980);
}

function burst(x,y,color,n){
  var fx=scene.querySelector("#fx"); if(!fx) return;
  var g=document.createElementNS(NS,"g");
  var parts=[];
  for(var i=0;i<n;i++){
    var a=Math.PI*2*i/n+Math.random()*0.6;
    var c=document.createElementNS(NS,"circle");
    c.setAttribute("cx",x); c.setAttribute("cy",y);
    c.setAttribute("r",(3+Math.random()*3).toFixed(1));
    c.setAttribute("fill", i%3===0?"#ffd782":color);
    g.appendChild(c);
    parts.push({el:c,a:a,d:26+Math.random()*34});
  }
  var ring=document.createElementNS(NS,"circle");
  ring.setAttribute("cx",x); ring.setAttribute("cy",y);
  ring.setAttribute("r","10"); ring.setAttribute("fill","none");
  ring.setAttribute("stroke",color); ring.setAttribute("stroke-width","5");
  g.appendChild(ring);
  fx.appendChild(g);
  var t0=performance.now();
  (function anim(){
    var t=(performance.now()-t0)/680;
    if(t>=1){ if(g.parentNode) g.parentNode.removeChild(g); return; }
    parts.forEach(function(pp){
      pp.el.setAttribute("cx",(x+Math.cos(pp.a)*pp.d*t*1.35).toFixed(1));
      pp.el.setAttribute("cy",(y+Math.sin(pp.a)*pp.d*t*1.35+22*t*t).toFixed(1));
      pp.el.setAttribute("opacity",(1-t).toFixed(2));
    });
    ring.setAttribute("r",(10+64*t).toFixed(1));
    ring.setAttribute("opacity",(0.85*(1-t)).toFixed(2));
    requestAnimationFrame(anim);
  })();
}

/* ==================== 발견 ==================== */
var spotTimer=0;
function spotlight(h){
  var box=$("#spot"), inner=$("#spotBox"), halo=$("#spotHalo");
  if(!box||!inner) return;
  var art=h.art||artKey(cur.stage.id,h.c);
  $("#spotImg").src="img/"+art+".png";
  $("#spotName").textContent="🎉 "+nm(h.c)+" 발견!";
  $("#spotCount").textContent="도감 "+cur.found+" / 8";
  box.hidden=false;
  inner.classList.remove("run"); if(halo) halo.classList.remove("run");
  void inner.offsetWidth;
  if(!REDUCE){ inner.classList.add("run"); if(halo) halo.classList.add("run"); }
  clearTimeout(spotTimer);
  spotTimer=setTimeout(function(){ box.hidden=true; },920);
}
function hideSpot(){
  clearTimeout(spotTimer);
  var box=$("#spot"); if(box) box.hidden=true;
}

function found(h,ev){
  if(h.found) return;
  h.found=true; cur.found++;
  h.el.classList.add("found");
  if(REDUCE){ h.el.style.display="none"; }
  else setTimeout(function(){ h.el.style.display="none"; },640);
  var cy=h.y-h.h/2;
  burst(h.x,cy,"#e2703a",12);
  shelfMark(cur.data.hides);
  spotlight(h);
  var left=8-cur.found;
  var ln=$("#leftN"); if(ln) ln.textContent=String(left);

  if(cur.stage.gim==="combo"){
    var now=performance.now();
    if(cur.comboUntil && now<cur.comboUntil) cur.combo++;
    else cur.combo=1;
    cur.comboUntil=now+4000;
    cur.score+=100+(cur.combo-1)*60;
    if(cur.combo>cur.maxCombo) cur.maxCombo=cur.combo;
    var box=$("#cmbbox");
    if(cur.combo>1){
      $("#comboTxt").textContent="COMBO ×"+cur.combo;
      $("#comboFill").style.width="100%";
      box.classList.add("on");
      box.classList.remove("on"); void box.offsetWidth; box.classList.add("on");
      floatAt(h.x,cy-h.h*0.4,"+"+(100+(cur.combo-1)*60),"#d98324");
    } else {
      box.classList.remove("on");
      floatAt(h.x,cy-h.h*0.4,"+"+100,"#d98324");
    }
  } else {
    floatAt(h.x,cy-h.h*0.4,nm(h.c)+" 발견!","#6f9d5b");
  }
  if(navigator.vibrate){ try{ navigator.vibrate([12,30,12]); }catch(e){} }
  if(cur.hintTimer) endHint();
  if(cur.found>=8){
    cur.finishLeft=remaining();
    setTimeout(clearStage,1000);
  }
}

/* ==================== 힌트 ==================== */
function endHint(){
  if(!cur) return;
  cur.hintTimer=0;
  (cur.hintEls||[]).forEach(function(e){ if(e.parentNode) e.parentNode.removeChild(e); });
  cur.hintEls=[];
  var lit=scene.querySelector("#lit");
  if(lit) lit.setAttribute("mask","url(#torchLit)");
}
function ringAt(h,id,cls){
  var ring=document.createElementNS(NS,"circle");
  if(id) ring.setAttribute("id",id);
  if(cls) ring.setAttribute("class",cls);
  ring.setAttribute("cx",h.x);
  ring.setAttribute("cy",h.y-h.h*0.5);
  ring.setAttribute("r",String(Math.max(40,Math.max(h.w,h.h)*0.62)));
  ring.setAttribute("fill","none");
  ring.setAttribute("stroke","#ffb648");
  ring.setAttribute("stroke-width","7");
  ring.setAttribute("stroke-dasharray","12 10");
  ring.setAttribute("stroke-linecap","round");
  scene.querySelector("#fx").appendChild(ring);
  return ring;
}
$("#btnHint").addEventListener("click",function(){
  if(state!=="play"||!cur||cur.hints<=0) return;
  var left=cur.data.hides.filter(function(h){ return !h.found; });
  if(!left.length) return;
  cur.hints--; $("#hintN").textContent=cur.hints;
  if(cur.hints<=0) this.disabled=true;
  endHint();
  if(cur.data.night){
    /* 캠핑: 잠깐 전체를 밝히고 남은 스키주 반짝 */
    var lit=scene.querySelector("#lit");
    if(lit) lit.removeAttribute("mask");
    var pick=left[Math.floor(Math.random()*left.length)];
    if(pick.covered && pick.cover){
      var cc=cur.data.covers.filter(function(x){ return x.id===pick.cover; })[0];
      if(cc) openCover(cc);
    }
    cur.hintEls=[ringAt(pick,"hintring","pulse")];
    cur.hintTimer=performance.now()+1700;
  } else {
    var h=left[Math.floor(Math.random()*left.length)];
    if(h.covered && h.cover){
      var c=cur.data.covers.filter(function(cc){ return cc.id===h.cover; })[0];
      if(c) openCover(c);
    }
    cur.hintEls=[ringAt(h,"hintring","pulse")];
    cur.hintTimer=performance.now()+2400;
  }
});

/* ==================== 확대 ==================== */
$("#btnZoom").addEventListener("click",function(ev){
  ev.stopPropagation();
  if(!cur) return;
  if(!cur.zoom){
    cur.zoom=true;
    var cx=VB.x+VB.w/2, cy=VB.y+VB.h/2;
    VB.w=ZOOM_W; VB.h=ZOOM_W*1150/800;
    VB.x=clamp(cx-VB.w/2,0,800-VB.w);
    VB.y=clamp(cy-VB.h/2,0,1150-VB.h);
    scene.classList.add("zoomed");
    this.classList.add("on");
    this.innerHTML='↔ <span>이동</span>';
  } else {
    cur.zoom=false;
    VB.w=800; VB.h=1150; VB.x=0; VB.y=0;
    scene.classList.remove("zoomed");
    this.classList.remove("on");
    this.innerHTML='🔍 <span>확대</span>';
  }
  applyView();
});

/* ==================== 클리어 / 실패 ==================== */
function confetti(){
  var colors=["#e2703a","#f0a04a","#6f9d5b","#8fc4dd","#c9a3e9","#d9b45e","#f0c0cb"];
  var out="";
  for(var i=0;i<26;i++){
    out+='<i style="left:'+(Math.random()*100).toFixed(1)+'%;background:'+colors[i%colors.length]
      +';animation-delay:'+(Math.random()*0.9).toFixed(2)+'s;transform:rotate('+(Math.random()*180).toFixed(0)+'deg)"></i>';
  }
  return '<div class="confetti">'+out+'</div>';
}
function clearStage(){
  if(!cur||cur.over) return;
  cur.over=true; state="done";
  cancelAnimationFrame(cur.raf);
  endHint();
  hideSpot();
  var left=(cur.finishLeft!=null)?cur.finishLeft:remaining();
  var used=cur.time-left;
  if(used<0) used=cur.time;
  used=Math.round(used*10)/10;
  var best=readBest(cur.stage.id);
  var isNew=!best||used<best;
  if(isNew) save("hidden.best."+cur.stage.id,String(used));
  var scoreLine="";
  if(cur.stage.gim==="combo"){
    var bs=readScore(cur.stage.id)||0;
    if(cur.score>bs) save("hidden.score."+cur.stage.id,String(cur.score));
    scoreLine='<div class="bestline">점수 <b>' +fmt(cur.score)+'</b> · 최고 콤보 ×'+cur.maxCombo+'</div>';
  }
  var faces=cur.data.hides.map(function(h){ return '<img src="img/'+h.art+'_head.png" alt="">'; }).join("");
  var idx=STAGES.indexOf(cur.stage), next=STAGES[idx+1];
  $("#ocard").innerHTML=confetti()+
    '<div class="kicker">CLEAR!</div>'+
    '<h2>모두 찾았어요!</h2>'+
    '<div class="time">'+used.toFixed(1)+'<small>초</small></div>'+
    '<div class="sub">틀린 터치 '+cur.wrong+'번 · 힌트 '+(2-cur.hints)+'번</div>'+
    '<div class="faces">'+faces+'</div>'+
    '<div class="bestline'+(isNew?" new":"")+'">'+(isNew?"NEW RECORD · ":"")+'BEST '+(readBest(cur.stage.id)||used).toFixed(1)+'초</div>'+
    scoreLine+
    '<div class="acts">'+
      (next?'<button class="btn" data-act="next">다음 스테이지</button>':'<button class="btn" data-act="select">스테이지 선택</button>')+
      '<button class="btn alt" data-act="retry">다시 도전</button>'+
    '</div>'+
    '<div class="made">made by hyunjinvoice</div>';
  $("#ov").hidden=false;
}

function fail(){
  if(!cur||cur.over) return;
  if(cur.found>=8){ clearStage(); return; }
  cur.over=true; state="done";
  cancelAnimationFrame(cur.raf);
  endHint();
  hideSpot();
  var faces=cur.data.hides.map(function(h){
    return h.found?'<img src="img/'+h.art+'_head.png" alt="">'
                  :'<img src="img/'+h.art+'_head.png" alt="" style="opacity:.22;filter:grayscale(1)">';
  }).join("");
  var reveal=cur.data.hides.filter(function(h){ return !h.found; })
    .map(function(h){ return nm(h.c); }).join(" · ");
  var best=readBest(cur.stage.id);
  $("#ocard").innerHTML=
    '<div class="kicker">TIME UP</div>'+
    '<h2>시간 초과!</h2>'+
    '<div class="time">'+cur.found+' <small>/ 8 마리</small></div>'+
    '<div class="sub">틀린 터치 '+cur.wrong+'번 · 힌트 '+(2-cur.hints)+'번</div>'+
    '<div class="faces">'+faces+'</div>'+
    (reveal?'<div class="sub">못 찾은 스키주: '+reveal+'</div>':'')+
    '<div class="bestline">BEST '+(best?best.toFixed(1)+'초':'아직 없음')+'</div>'+
    '<div class="acts">'+
      '<button class="btn" data-act="retry">다시 도전</button>'+
      '<button class="btn alt" data-act="select">스테이지 선택</button>'+
    '</div>'+
    '<div class="made">made by hyunjinvoice</div>';
  $("#ov").hidden=false;
}

function quitToSelect(){
  if(cur){ cur.over=true; cancelAnimationFrame(cur.raf); }
  endHint();
  hideSpot();
  cur=null; state="select"; drag=null;
  resetView();
  renderSelect();
}

$("#ocard").addEventListener("click",function(ev){
  var b=ev.target.closest("[data-act]");
  if(!b) return;
  var act=b.getAttribute("data-act");
  if(act==="retry") startStage(cur.stage);
  else if(act==="select") quitToSelect();
  else if(act==="next"){
    var idx=STAGES.indexOf(cur.stage);
    startStage(STAGES[Math.min(STAGES.length-1,idx+1)]);
  }
});
$("#btnBack").addEventListener("click",function(){
  if(state==="play"||state==="done"||state==="paused") quitToSelect();
});

document.addEventListener("visibilitychange",function(){
  if(!cur||state!=="play") return;
  if(document.hidden){ cur.pauseAt=performance.now(); state="paused"; }
  else if(state==="paused"){ cur.pausedSum+=performance.now()-cur.pauseAt; state="play"; cur.raf=requestAnimationFrame(tick); }
});

window.addEventListener("resize",function(){ if(cur) applyView(); });

/* ==================== 시작 ==================== */
resetView();
renderSelect();
})();
