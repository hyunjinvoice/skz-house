/* =====================================================================
   숨은 스키주 찾기 — 무대 그림(scenes)
   800 x 1150 좌표계.
     back  : 스키주 뒤에 깔리는 배경/가구
     front : 스키주를 가리는 소품 (앞겹)
   가림이 자연스럽도록 '가구 몸통은 back, 앞판·쿠션은 front'로 나눠 그린다.
   ===================================================================== */
(function(){
"use strict";

/* ---------------- svg helpers ---------------- */
function rc(x,y,w,h,a,b,c){
  var f="#cccccc",r=0,ex="",args=[a,b,c];
  for(var i=0;i<3;i++){
    var v=args[i];
    if(v===undefined||v===null||v==="") continue;
    if(typeof v==="number") r=v;
    else if(/=/.test(v)) ex=v;
    else f=v;
  }
  return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'"'+(r?' rx="'+r+'"':'')+' fill="'+f+'"'+(ex?' '+ex:'')+'/>';
}
function ci(cx,cy,r,f,ex){return '<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="'+f+'"'+(ex?' '+ex:'')+'/>';}
function el(cx,cy,rx,ry,f,ex){return '<ellipse cx="'+cx+'" cy="'+cy+'" rx="'+rx+'" ry="'+ry+'" fill="'+f+'"'+(ex?' '+ex:'')+'/>';}
function pa(d,f,ex){return '<path d="'+d+'" fill="'+f+'"'+(ex?' '+ex:'')+'/>';}
function ln(x1,y1,x2,y2,st,w,ex){return '<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="'+st+'" stroke-width="'+w+'"'+(ex?' '+ex:'')+'/>';}
function gp(pts,f,ex){return '<polygon points="'+pts+'" fill="'+f+'"'+(ex?' '+ex:'')+'/>';}
function gr(tr,inner){return '<g transform="'+tr+'">'+inner+'</g>';}
function rnd(seed){var s=(seed*2654435761)%2147483647; if(s<=0)s+=2147483646; return function(){s=(s*16807)%2147483647; return (s-1)/2147483646;};}

/* ---------------- 덮개(가림막) 공통 ----------------
   덮개는 한 번 누르면 열리고, 열린 덮개를 다시 누르면 제자리로 돌아온다(토글).
   아래 CV 의 tx/ty/rot = '열렸을 때 놓일 자리'. 그 자리는 스키주·다른 덮개를 가리지 않는
   빈 자리로 골라 둔 것이니, 값을 바꿀 때는 화면에서 겹침을 꼭 다시 확인한다.
   x,y,w,h = 닫혀 있을 때의 자리(요소를 못 잴 때의 대비값). */
function covStyle(c){ return '--tx:'+c.tx+'px;--ty:'+c.ty+'px;--rot:'+c.rot+'deg'; }
function coverOf(id,c){ c.id=id; return c; }

function cloud(cx,cy,s,op){
  return el(cx,cy,42*s,15*s,"#ffffff",'opacity="'+op+'"')
    +el(cx+30*s,cy-7*s,26*s,12*s,"#ffffff",'opacity="'+op+'"')
    +el(cx-28*s,cy+2*s,22*s,10*s,"#ffffff",'opacity="'+op+'"');
}
function bird(cx,cy,s,c){
  return pa("M"+cx+" "+cy+" q "+(5*s)+" "+(-5*s)+" "+(10*s)+" 0 q "+(5*s)+" "+(-5*s)+" "+(10*s)+" 0","none",'stroke="'+c+'" stroke-width="'+(2*s)+'" fill="none" stroke-linecap="round"');
}
function bookRow(x,y,w,seed,pal){
  var r=rnd(seed),out="",cx=x;
  pal=pal||["#c06b57","#6f8fb0","#d9b45e","#7fae7a","#a97cb0","#d98a63","#8fae9b","#b6738a","#5f7f8f"];
  while(cx<x+w-9){
    var bw=7+r()*9, bh=24+r()*36;
    out+=rc(cx,y-bh,bw,bh,pal[Math.floor(r()*pal.length)],1.4);
    out+=ln(cx+1.6,y-bh+5,cx+bw-1.6,y-bh+5,"#ffffff",1,'opacity=".26"');
    if(r()>.6) out+=ln(cx+bw*0.5,y-bh+9,cx+bw*0.5,y-4,"#000000",1,'opacity=".1"');
    cx+=bw+2;
  }
  return out;
}
function potPlant(cx,baseY,s,pot,leaf){
  s=s||1;
  var out="";
  out+=pa("M"+(cx-19*s)+" "+(baseY-32*s)+" L"+(cx+19*s)+" "+(baseY-32*s)+" L"+(cx+14*s)+" "+baseY+" L"+(cx-14*s)+" "+baseY+" Z",pot);
  out+=rc(cx-23*s,baseY-38*s,46*s,9*s,pot,3.5);
  out+=el(cx,baseY-58*s,7*s,20*s,leaf);
  out+=el(cx-13*s,baseY-50*s,7*s,15*s,leaf,'transform="rotate(-32 '+(cx-13*s)+' '+(baseY-50*s)+')"');
  out+=el(cx+13*s,baseY-50*s,7*s,15*s,leaf,'transform="rotate(32 '+(cx+13*s)+' '+(baseY-50*s)+')"');
  out+=el(cx-4*s,baseY-70*s,5.5*s,13*s,leaf,'transform="rotate(-12 '+(cx-4*s)+' '+(baseY-70*s)+')"');
  out+=el(cx+6*s,baseY-66*s,5*s,12*s,leaf,'transform="rotate(16 '+(cx+6*s)+' '+(baseY-66*s)+')"');
  return out;
}
function curtain(x,y,w,h,main,shade,dark){
  var d="M"+x+" "+y+" C "+(x-7)+" "+(y+h*.3)+" "+(x+7)+" "+(y+h*.66)+" "+x+" "+(y+h)
       +" L"+(x+w)+" "+(y+h)+" C "+(x+w-9)+" "+(y+h*.66)+" "+(x+w+5)+" "+(y+h*.3)+" "+(x+w)+" "+y+" Z";
  var out=pa(d,main);
  out+=pa("M"+(x+w*.3)+" "+y+" C "+(x+w*.22)+" "+(y+h*.36)+" "+(x+w*.36)+" "+(y+h*.68)+" "+(x+w*.3)+" "+(y+h),"none",'stroke="'+shade+'" stroke-width="8" fill="none" opacity=".6"');
  out+=pa("M"+(x+w*.62)+" "+y+" C "+(x+w*.56)+" "+(y+h*.4)+" "+(x+w*.68)+" "+(y+h*.72)+" "+(x+w*.62)+" "+(y+h),"none",'stroke="'+shade+'" stroke-width="5" fill="none" opacity=".45"');
  out+=pa("M"+(x+w*.86)+" "+y+" C "+(x+w*.8)+" "+(y+h*.42)+" "+(x+w*.9)+" "+(y+h*.74)+" "+(x+w*.86)+" "+(y+h),"none",'stroke="'+shade+'" stroke-width="4" fill="none" opacity=".35"');
  if(dark) out+=rc(x,y,w,14,dark,0,'opacity=".5"');
  return out;
}
function cushion(cx,cy,w,h,fill,accent){
  var out=rc(cx-w/2,cy-h/2,w,h,fill,Math.min(w,h)*0.34);
  out+=rc(cx-w/2+4,cy-h/2+4,w-8,5,accent||"#ffffff",2.5,'opacity=".4"');
  out+=ci(cx,cy,3.2,accent||"#ffffff",'opacity=".7"');
  return out;
}
function starField(n,seed,w,maxY){
  var r=rnd(seed),out="";
  for(var i=0;i<n;i++){
    var x=r()*w, y=r()*(maxY||1150), s=0.5+r()*2.1, o=(0.3+r()*0.65).toFixed(2);
    out+=ci(x,y,s,"#ffffff",'opacity="'+o+'"');
    if(r()>.88) out+=pa("M"+(x-4)+" "+y+" L"+(x+4)+" "+y+" M"+x+" "+(y-4)+" L"+x+" "+(y+4),"none",'stroke="#ffffff" stroke-width="1" opacity=".5"');
  }
  return out;
}
function pine(x,base,h,f){
  var out="",w=h*0.46;
  for(var i=0;i<3;i++){
    var yy=base-h*0.30*i, hh=h*0.52, ww=w*(1-i*0.2);
    out+=gp((x-ww/2)+","+yy+" "+(x+ww/2)+","+yy+" "+x+","+(yy-hh),f);
  }
  out+=rc(x-4,base-h*0.05,8,h*0.08,f);
  return out;
}
function sleepingCat(cx,cy,s){
  var out=el(cx,cy,44*s,20*s,"#f0d3b0");
  out+=el(cx-30*s,cy-6*s,16*s,14*s,"#f0d3b0");
  out+=gp((cx-42*s)+","+(cy-18*s)+" "+(cx-34*s)+","+(cy-6*s)+" "+(cx-46*s)+","+(cy-4*s),"#f0d3b0");
  out+=gp((cx-32*s)+","+(cy-10*s)+" "+(cx-22*s)+","+(cy-6*s)+" "+(cx-32*s)+","+(cy-2*s),"#f0d3b0");
  out+=el(cx-36*s,cy+2*s,5*s,3.6*s,"#e8b7a0");
  out+=pa("M"+(cx-40*s)+" "+(cy+2*s)+" q "+(4*s)+" "+(4*s)+" "+(8*s)+" 0","none",'stroke="#b98a63" stroke-width="2" fill="none"');
  out+=pa("M"+(cx+34*s)+" "+(cy+6*s)+" C "+(cx+56*s)+" "+(cy+2*s)+" "+(cx+54*s)+" "+(cy-18*s)+" "+(cx+40*s)+" "+(cy-14*s),"none",'stroke="#e8b7a0" stroke-width="8" fill="none" stroke-linecap="round"');
  out+=el(cx+8*s,cy+4*s,22*s,9*s,"#f7e6cf",'opacity=".7"');
  return out;
}

/* =====================================================================
   STAGE 1 — 복작복작 숙소 거실 (낮)
   ===================================================================== */
function scene1(){
  var B=[],F=[];
  var CV={
    box:     {x:392, y:952, w:180, h:64,  tx:-88, ty:104,  rot:6},
    cushions:{x:544, y:982, w:186, h:130, tx:-8,  ty:-264, rot:0}
  };
  /* ---- 벽지 ---- */
  B.push(rc(0,0,800,652,"url(#gW1)"));
  for(var wy=20;wy<584;wy+=46){
    for(var wx=10;wx<796;wx+=46){
      var ox=(Math.floor(wy/46)%2)?23:0;
      B.push(ci(wx+ox,wy,2.1,"#f0d5b6",'opacity=".45"'));
    }
  }
  B.push(rc(0,588,800,14,"#eccfae"));
  B.push(rc(0,602,800,42,"#f9e9d4"));
  for(var wx2=0;wx2<800;wx2+=62) B.push(ln(wx2+31,606,wx2+31,644,"#ead4b8",2,'opacity=".8"'));
  B.push(rc(0,644,800,12,"#d9b694"));
  /* ---- 마루 ---- */
  B.push(rc(0,656,800,494,"url(#gF1)"));
  for(var fy=690;fy<1150;fy+=56) B.push(ln(0,fy,800,fy,"#c39b75",2,'opacity=".28"'));
  for(var row=0,fy2=634;fy2<1150;row++,fy2+=56){
    for(var fx=(row%2?58:0);fx<800;fx+=116) B.push(ln(fx,fy2,fx,fy2+56,"#c39b75",1.6,'opacity=".16"'));
  }
  /* ---- 러그 ---- */
  B.push(el(408,940,334,152,"#f7dfe4"));
  B.push(el(408,940,334,152,"none",'stroke="#e9bfc9" stroke-width="7"'));
  B.push(el(408,940,298,130,"none",'stroke="#f1ccd4" stroke-width="5"'));
  B.push(el(408,940,254,106,"none",'stroke="#f1ccd4" stroke-width="3"'));
  B.push(el(408,940,182,76,"#fbebee",'opacity=".75"'));
  for(var t=0;t<30;t++){
    var a=t*Math.PI*2/30, tx=408+Math.cos(a)*332, ty=940+Math.sin(a)*150;
    B.push(ln(tx,ty,tx+Math.cos(a)*11,ty+Math.sin(a)*7,"#eccdd5",2.4,'opacity=".85"'));
  }
  /* ---- 창문 ---- */
  B.push(rc(34,42,316,354,12,"#fffaf2",'stroke="#e8cdae" stroke-width="5"'));
  B.push(rc(48,56,288,326,0,"url(#gSky1)"));
  B.push(ci(292,110,24,"#fff4c8",'opacity=".95"'));
  B.push(ci(292,110,44,"#fff4c8",'opacity=".18"'));
  B.push(cloud(120,96,.8,".9"));
  B.push(cloud(200,168,.62,".8"));
  B.push(bird(104,150,.7,"#8fa4b2")+bird(122,142,.6,"#8fa4b2"));
  B.push(pa("M48 288 C 100 270 140 284 190 272 C 240 260 290 280 336 266 L336 382 L48 382 Z","#cfe3c2"));
  B.push(pa("M48 318 C 100 302 160 314 220 300 C 270 288 312 302 336 296 L336 382 L48 382 Z","#b6d3a4"));
  B.push(rc(96,262,34,34,"#e7d6c2")+gp("62,262 130,262 96,240","#c98a70"));
  B.push(rc(200,270,42,30,"#e7d6c2")+gp("190,270 252,270 221,248","#b87a62"));
  B.push(pa("M60 296 L74 296 L74 282 L88 282 L88 296 L100 296","none",'stroke="#a9c49a" stroke-width="3" fill="none"'));
  B.push(rc(188,56,10,326,"#fffaf2"));
  B.push(rc(48,210,288,10,"#fffaf2"));
  B.push(rc(48,56,288,326,"none",'stroke="#f2e0c8" stroke-width="3"'));
  B.push(rc(24,384,336,15,6,"#f9e9d5"));
  B.push(rc(24,399,336,9,4,"#e5caac"));
  /* 창턱 화분 */
  B.push(potPlant(186,384,.76,"#d98a63","#7fae5f"));
  B.push(potPlant(248,384,.6,"#c9a06e","#93c172"));
  B.push(rc(300,350,26,32,4,"#b8cdd9")+el(313,338,9,14,"#8fbf6e")+el(305,342,7,11,"#7fae5f"));
  /* 커튼 봉 + 커튼 */
  B.push(rc(22,24,356,10,5,"#c09368"));
  B.push(ci(24,29,10,"#a97a52")+ci(376,29,10,"#a97a52"));
  B.push('<g class="sway">'+curtain(26,36,94,372,"#f2aaa2","#e08e88")+'</g>');
  B.push('<g class="sway b">'+curtain(292,36,84,368,"#eda099","#dd8a84")+'</g>');
  /* ---- 갤러리 월 ---- */
  B.push(ci(430,110,44,"#fdf3e2",'stroke="#d8b795" stroke-width="7"'));
  B.push(ci(430,110,33,"#f9e4c9"));
  B.push(ci(430,110,17,"#f0bb92")+ci(422,104,5,"#e8a67c"));
  B.push(rc(492,52,134,106,6,"#fffdf7",'stroke="#c9a887" stroke-width="8"'));
  B.push(rc(504,64,110,82,0,"url(#gSunset)"));
  B.push(ci(590,92,11,"#ffd88a"));
  B.push(pa("M504 124 C 528 106 550 122 572 112 C 588 104 602 116 614 110 L614 146 L504 146 Z","#c98a63"));
  B.push(rc(640,46,108,142,6,"#fffdf7",'stroke="#c9a887" stroke-width="8"'));
  B.push(rc(652,58,84,118,0,"url(#gNight)"));
  B.push(ci(714,86,10,"#fdf3c4")+ci(676,84,1.8,"#fff")+ci(700,118,1.6,"#fff")+ci(664,114,1.4,"#fff")+ci(720,130,1.6,"#fff"));
  B.push(rc(380,174,96,74,4,"#fffdf7",'stroke="#c9a887" stroke-width="7"'));
  B.push(rc(390,184,76,54,3,"#e8efdc"));
  B.push(ci(428,208,10,"#8fbf6e")+rc(420,214,16,14,2,"#c9a06e"));
  B.push(ci(562,234,35,"#fdf3e2",'stroke="#d8b795" stroke-width="6"'));
  B.push(ci(562,234,28,"#fffaf2"));
  B.push(ln(562,234,562,217,"#8a6a4c",3,'stroke-linecap="round"')+ln(562,234,574,240,"#8a6a4c",3,'stroke-linecap="round"')+ci(562,234,3,"#8a6a4c"));
  for(var tk=0;tk<12;tk++){var ta=tk*Math.PI/6;B.push(ci(562+Math.sin(ta)*22,234-Math.cos(ta)*22,1.6,"#c9a887"));}
  /* 폴라로이드 줄 */
  B.push(pa("M366 46 C 388 100 392 140 386 170","none",'stroke="#c9a887" stroke-width="2" fill="none"'));
  [[366,70],[380,112],[386,152]].forEach(function(p,i){
    B.push(gr("rotate("+(-8+i*6)+" "+p[0]+" "+p[1]+")",rc(p[0]-22,p[1],44,38,3,"#fffdf7",'stroke="#e3d2bd" stroke-width="2"')+rc(p[0]-17,p[1]+5,34,24,0,["#e8efdc","#f9e4c9","#dfe7f2"][i])));
    B.push(ci(p[0],p[1]-2,3,"#c98a70",'opacity=".8"'));
  });
  /* 벽 선반 */
  B.push(rc(376,318,286,12,4,"#c9a887"));
  B.push(rc(384,330,9,18,"#b08e6c")+rc(646,330,9,18,"#b08e6c"));
  B.push(bookRow(388,318,108,3));
  B.push(potPlant(528,318,.5,"#c08a5c","#8fbf6e"));
  B.push(rc(566,294,26,24,3,"#d98a63")+ci(579,294,4,"#c96f4a"));
  B.push(rc(604,298,20,20,3,"#8fae9b")+rc(628,302,14,16,2,"#d9b45e"));
  /* ---- 소파 ---- */
  B.push(el(370,700,262,18,"#c9a584",'opacity=".32"'));
  B.push(rc(120,426,480,152,34,"#8fc9ba"));
  B.push(rc(120,426,480,16,10,"#a9dfd0"));
  B.push(cushion(214,412,144,54,"#f6cf9e","#e8b878"));
  B.push(cushion(364,406,128,46,"#f0c0cb","#dd9fae"));
  B.push(cushion(506,410,132,50,"#cfe0c2","#a9c49a"));
  B.push(rc(96,496,66,154,26,"#7cb7a9"));
  B.push(rc(578,496,66,154,26,"#7cb7a9"));
  B.push(el(129,502,33,15,"#8fc9ba")+el(611,502,33,15,"#8fc9ba"));
  B.push(rc(104,562,496,80,26,"#9fd6c6"));
  B.push(ln(272,572,272,628,"#8ac4b5",3)+ln(430,572,430,628,"#8ac4b5",3));
  B.push(el(352,640,236,10,"#8ac4b5",'opacity=".35"'));
  B.push(rc(150,668,18,34,4,"#8a6247")+rc(316,668,18,34,4,"#8a6247")+rc(508,668,18,34,4,"#8a6247")+rc(600,668,18,30,4,"#8a6247"));
  /* 소파 위 고양이 */
  B.push(sleepingCat(520,404,1));
  /* 팔걸이에 걸친 담요 */
  B.push(pa("M574 516 C 566 556 570 600 578 646 L648 646 C 656 600 660 556 652 516 Z","#f7d2de"));
  B.push(pa("M592 520 C 588 566 590 606 594 644","none",'stroke="#efbccd" stroke-width="4" fill="none"'));
  B.push(pa("M612 520 C 610 566 612 606 614 644","none",'stroke="#efbccd" stroke-width="3" fill="none" opacity=".7"'));
  for(var fr=0;fr<4;fr++) B.push(ln(584+fr*17,646,582+fr*17,662,"#efbccd",3,'stroke-linecap="round"'));
  /* ---- 책장(뒤) ---- */
  B.push(rc(662,352,132,446,8,"#c9a887"));
  B.push(rc(670,360,116,430,4,"#a2764f"));
  /* ---- 옷걸이 봉(뒤) ---- */
  B.push(ln(28,758,214,758,"#b08e6c",9,'stroke-linecap="round"'));
  B.push(ln(34,758,34,958,"#b08e6c",7)+ln(208,758,208,958,"#b08e6c",7));
  B.push(el(34,962,16,6,"#a2764f")+el(208,962,16,6,"#a2764f"));
  /* ---- 커피 테이블 상판(뒤: 스키주가 올라앉음) ---- */
  B.push(el(386,742,158,16,"#c08a5c",'opacity=".28"'));
  B.push(rc(232,724,308,24,11,"#c08a5c"));
  B.push(rc(240,726,292,7,4,"#d5a071",'opacity=".7"'));

  /* ================= 앞겹 ================= */
  /* 소파 앞 쿠션 (울프찬 가림) */
  F.push(cushion(262,512,112,70,"#f6cf9e","#e8b878"));
  F.push(rc(210,548,104,7,3,"#e0b98a",'opacity=".7"'));
  /* 옷걸이 옷 (리빗) */
  F.push(ln(60,758,60,772,"#9b8571",2.4)+ln(96,758,96,772,"#9b8571",2.4)+ln(176,758,176,772,"#9b8571",2.4)+ln(196,758,196,772,"#9b8571",2.4));
  F.push(pa("M52 770 L104 770 L98 902 L58 902 Z","#cfe0c2"));
  F.push(pa("M100 776 L140 776 L134 918 L106 918 Z","#f0c0cb"));
  F.push(pa("M172 774 L204 774 L198 890 L178 890 Z","#c9d9e8"));
  F.push(pa("M164 772 L178 772 L176 884 L166 884 Z","#f6cf9e"));
  F.push(ln(78,902,78,920,"#b89a7a",2)+ln(106,918,106,932,"#b89a7a",2)+ln(178,890,178,904,"#b89a7a",2));
  F.push(pa("M110 790 C 126 806 128 860 118 900","none",'stroke="#e2aebc" stroke-width="3" fill="none" opacity=".6"'));
  /* 책장 선반 (뽁아리) */
  F.push(rc(662,352,132,16,6,"#d9b795"));
  for(var sh=0;sh<4;sh++){
    var sy=440+sh*104;
    F.push(rc(670,sy,116,12,4,"#c9a887"));
    F.push(bookRow(676,sy-12,104,20+sh*7));
    if(sh===0) F.push(rc(730,sy-34,28,22,3,"#b6738a")+ci(744,sy-40,6,"#8fae9b"));
    if(sh===1) F.push(potPlant(722,sy-10,.38,"#c08a5c","#93c172"));
    if(sh===2) F.push(rc(700,sy-40,44,28,4,"#e8dcc2")+rc(706,sy-34,32,16,2,"#f7ecd8"));
    if(sh===3) F.push(ci(700,sy-46,10,"#d9b45e")+ci(700,sy-58,5,"#e8d08a"));
  }
  F.push(rc(662,352,8,446,4,"#d9b795")+rc(786,352,8,446,4,"#d9b795"));
  F.push(rc(664,798,128,10,4,"#b08e6c"));
  /* 테이블 다리·앞판 */
  F.push(rc(232,748,308,10,5,"#a2764f"));
  F.push(rc(250,758,15,72,5,"#a2764f")+rc(508,758,15,72,5,"#a2764f"));
  F.push(rc(258,808,258,10,4,"#b98a60"));
  /* 테이블 위 소품 */
  F.push(el(300,722,22,7,"#fdf6ea")+rc(282,700,36,24,6,"#fdf6ea")+el(300,700,18,5.5,"#e7cdb0")+ci(300,690,3.2,"#d9b79a"));
  F.push(ci(300,676,4,"#e8dcc2",'opacity=".8"')+ci(292,668,3,"#e8dcc2",'opacity=".6"'));
  F.push(rc(392,706,58,11,3,"#c85f5a")+rc(398,695,52,11,3,"#6f8fb0")+rc(394,684,54,11,3,"#d9b45e"));
  F.push(el(470,716,30,11,"#fdf6ea")+ci(458,708,8,"#f0a34a")+ci(480,705,7,"#e8847f")+ci(470,700,6,"#d9b45e"));
  F.push(rc(348,806,44,10,3,"#efe2cd",'transform="rotate(-6 370 811)"'));
  F.push(rc(524,700,26,20,3,"#8fae9b")+ci(537,700,3,"#6f8a7e"));
  /* 빨래 바구니 (한쿼카) */
  F.push(pa("M300 936 L420 936 L410 1056 L310 1056 Z","#e9cba6"));
  F.push(rc(294,926,132,16,8,"#f3ddc2"));
  for(var by=950;by<1052;by+=15) F.push(ln(302,by,418,by,"#d8b78e",2,'opacity=".6"'));
  for(var bx2=312;bx2<418;bx2+=26) F.push(ln(bx2,938,bx2-4,1054,"#d8b78e",1.6,'opacity=".4"'));
  F.push(pa("M320 926 C 328 902 344 908 348 926 Z","#c9d9e8")+pa("M356 926 C 364 896 382 902 386 926 Z","#f0c9d2"));
  /* 종이 상자 (퍼핌) — 뚜껑 덮개 */
  F.push(rc(400,1000,164,98,6,"#d9b071"));
  F.push(rc(400,1000,164,14,5,"#e6c58f"));
  F.push(ln(412,1018,412,1090,"#c39a5e",3)+ln(552,1018,552,1090,"#c39a5e",3));
  F.push(rc(466,1024,34,22,3,"#fdf6ea")+ln(472,1030,494,1030,"#d9c9b0",2)+ln(472,1037,488,1037,"#d9c9b0",2));
  F.push('<g id="sh-box" class="cover" style="'+covStyle(CV.box)+'">'
    +pa("M398 1004 L566 1004 L536 958 L428 958 Z","#c9a05e")
    +pa("M398 1004 L566 1004 L544 984 L420 984 Z","#d9b071")
    +ln(482,958,482,1004,"#b08643",2.4)
    +rc(452,966,60,14,4,"#f4ecd8",'transform="rotate(-2 482 973)"')
    +'</g>');
  /* 노란 쿠션·종이봉투 더미 (뽁아리) — 종이상자 위 */
  F.push(rc(438,884,124,34,14,"#f0d878"));
  F.push(rc(446,890,108,10,5,"#f8e8a8",'opacity=".8"'));
  F.push(rc(456,852,96,34,12,"#e8c860"));
  F.push(ln(464,858,464,884,"#d9b44a",2,'opacity=".55"'));
  F.push(ln(496,858,496,884,"#d9b44a",2,'opacity=".55"'));
  F.push(pa("M436 918 L470 906 L470 934 L436 934 Z","#e6d6b8"));
  F.push(pa("M436 918 L470 906 L470 912 L436 924 Z","#d3c0a0"));
  /* 바닥 방석 (폭시니) */
  F.push(el(628,944,74,34,"#e0a86a")+el(628,936,68,28,"#efc48c"));
  F.push(pa("M574 932 C 590 916 612 914 628 922","none",'stroke="#d99a5e" stroke-width="3" fill="none"'));
  F.push(ci(690,940,4,"#d99a5e",'opacity=".6"'));
  /* 쿠션 더미 = 덮개 (지니렛) */
  F.push('<g id="sh-cushions" class="cover" style="'+covStyle(CV.cushions)+'">'
    +cushion(612,1010,104,58,"#cfe0c2","#a9c49a")
    +cushion(668,1044,108,60,"#f0c0cb","#dd9fae")
    +cushion(596,1058,96,54,"#f6cf9e","#e8b878")
    +cushion(670,1090,100,46,"#c9d9e8","#a9bccd")
    +'</g>');
  /* 큰 화분 */
  F.push(pa("M726 962 L796 962 L786 1088 L736 1088 Z","#d98a63"));
  F.push(rc(718,948,86,18,9,"#e6a07a"));
  F.push(el(760,908,22,44,"#7fae5f")+el(730,920,17,36,"#8fbf6e")+el(790,916,17,34,"#6f9d5b")+el(748,876,14,30,"#93c172")+el(776,872,13,28,"#7fae5f"));
  F.push(pa("M760 950 C 754 906 762 872 756 846","none",'stroke="#6d9160" stroke-width="4" fill="none"'));
  /* 빈백 */
  F.push(el(110,1054,74,50,"#e8b7a0"));
  F.push(el(110,1042,66,42,"#f0c6b2"));
  F.push(pa("M70 1030 C 84 1012 108 1008 122 1016","none",'stroke="#e0a98e" stroke-width="3" fill="none"'));
  /* 바닥 소품(빈 곳 메우기) */
  F.push(rc(96,962,86,46,6,"#c9a06e")+rc(96,956,86,10,4,"#d9b071"));
  F.push(gr("rotate(-8 120 944)",rc(104,910,34,50,2,"#fdf6ea")+rc(108,916,26,38,0,"#cfe0c2")));
  F.push(gr("rotate(6 152 946)",rc(132,912,32,46,2,"#fff8ef")+rc(136,918,24,34,0,"#f0c0cb")));
  F.push(ci(246,986,13,"#8fae9b")+ci(246,986,6,"#e8efdc"));
  F.push(pa("M330 1074 C 356 1062 384 1064 400 1078","none",'stroke="#c9a584" stroke-width="3" fill="none" opacity=".6"'));
  /* 잔소품 */
  F.push(el(300,1106,30,12,"#cfd9e2")+ci(300,1100,20,"#8fa0ad")+ci(300,1100,7,"#cfd9e2"));
  F.push(el(600,1112,18,9,"#e8847f")+el(636,1116,18,9,"#e8847f"));
  F.push(rc(240,1116,26,18,4,"#8fae9b")+rc(268,1112,22,22,4,"#d9b45e"));
  F.push(ci(212,1108,10,"#f0c0cb")+pa("M206 1108 q 6 -6 12 0","none",'stroke="#dd9fae" stroke-width="2" fill="none"'));
  F.push(ci(486,1104,11,"#c9a3e9")+ci(486,1104,5,"#e6d2f5"));
  F.push(rc(716,1130,60,10,3,"#fdf6ea",'transform="rotate(-4 746 1135)"'));
  F.push(rc(560,1136,64,10,3,"#cfe0c2",'transform="rotate(3 592 1141)"'));
  F.push(rc(0,1010,800,140,"url(#vign)"));

  var hides=[
    {c:"wolfchan", x:716, y:660, dh:72, rot:-4, hit:{x:690,y:581,w:52,h:73}},
    {c:"dwaekki",  x:604, y:1022, dh:60, rot:-6, covered:"sh-cushions", hit:{x:570,y:966,w:61,h:63}},
    {c:"leebit",   x:176, y:906, dh:78, rot:5, hit:{x:151,y:837,w:58,h:76}},
    {c:"hanquokka",x:340, y:972, dh:84, rot:-3, hit:{x:307,y:879,w:56,h:42}},
    {c:"bbokari",  x:492, y:912, dh:80, rot:3, hit:{x:468,y:820,w:57,h:42}},
    {c:"puppym",   x:474, y:1052, dh:72, rot:3, covered:"sh-box", hit:{x:447,y:968,w:59,h:42}},
    {c:"jiniret",  x:640, y:960, dh:84, rot:-4, hit:{x:599,y:870,w:83,h:52}},
    {c:"foxiny",   x:262, y:534, dh:78, rot:4, hit:{x:233,y:447,w:71,h:46}}
  ];
  var covers=[
    coverOf("sh-box",      CV.box),
    coverOf("sh-cushions", CV.cushions)
  ];
  return {defs:defs1(), back:B.join(""), front:F.join(""), hides:hides, covers:covers};
}

function defs1(){
  return ''
  +'<linearGradient id="gW1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fdf3e4"/><stop offset="1" stop-color="#f8e4cb"/></linearGradient>'
  +'<linearGradient id="gF1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e2c29b"/><stop offset="1" stop-color="#c9a077"/></linearGradient>'
  +'<linearGradient id="gSky1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a6d6f2"/><stop offset="1" stop-color="#eef8ff"/></linearGradient>'
  +'<linearGradient id="gSunset" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f9c9a4"/><stop offset=".6" stop-color="#f0a184"/><stop offset="1" stop-color="#8f6b7e"/></linearGradient>'
  +'<linearGradient id="gNight" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b4a7a"/><stop offset="1" stop-color="#8fa3c9"/></linearGradient>'
  +'<linearGradient id="vign" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a2f14" stop-opacity="0"/><stop offset="1" stop-color="#3b2410" stop-opacity=".2"/></linearGradient>';
}

/* =====================================================================
   STAGE 2 — 북적북적 김장 마당 (해질녘)
   ===================================================================== */
function scene2(){
  var B=[],F=[],r2=rnd(29);
  var CV={
    onggi:  {x:556, y:548, w:146, h:74,  tx:0,   ty:-80,  rot:-14},
    cabbage:{x:92,  y:836, w:208, h:150, tx:-16, ty:-152, rot:-10},
    kimchi: {x:288, y:852, w:130, h:70,  tx:0,   ty:144,  rot:-8}
  };
  /* ---- 하늘 ---- */
  B.push(rc(0,0,800,364,"url(#gSky2)"));
  B.push(ci(660,112,40,"#fff0b8",'opacity=".92"'));
  B.push(ci(660,112,66,"#ffd98a",'opacity=".22"'));
  B.push(ci(660,112,98,"#ffc2a0",'opacity=".13"'));
  B.push(cloud(170,86,1.05,".85"));
  B.push(cloud(420,138,.66,".68"));
  B.push(cloud(300,58,.46,".55"));
  B.push(bird(250,118,.7,"#c8a2a0")+bird(272,110,.6,"#c8a2a0")+bird(540,78,.6,"#c8a2a0"));
  for(var s2=0;s2<16;s2++) B.push(ci(40+((s2*137)%720),24+((s2*71)%120),1.1+r2()*1.1,"#fff8e0",'opacity=".45"'));
  /* ---- 먼 산 ---- */
  B.push(pa("M0 300 C 110 252 210 292 320 268 C 440 240 540 286 650 262 C 720 248 776 268 800 258 L800 372 L0 372 Z","#b4a9b8",'opacity=".7"'));
  B.push(pa("M0 322 C 90 296 190 318 290 300 C 400 280 500 312 610 296 C 700 284 770 304 800 296 L800 384 L0 384 Z","#9c93a6",'opacity=".6"'));
  /* ---- 기와지붕 ---- */
  B.push(pa("M-30 340 C 90 268 210 216 400 208 C 590 216 710 268 830 340 L800 366 C 700 314 560 292 400 292 C 240 292 100 314 -14 366 Z","#45424f"));
  B.push(pa("M-14 338 C 100 282 214 244 400 238 C 586 244 700 282 814 338 L800 352 C 700 300 560 280 400 280 C 240 280 100 300 0 352 Z","#5b5866"));
  for(var tx=6;tx<800;tx+=40) B.push(pa("M"+tx+" 360 C "+(tx-6)+" 318 "+(tx-12)+" 286 "+(tx-16)+" 244","none",'stroke="#3a3844" stroke-width="3" opacity=".45"'));
  B.push(pa("M40 246 C 140 220 250 204 400 202 C 550 204 660 220 760 246","none",'stroke="#75727f" stroke-width="7" opacity=".55"'));
  for(var mw=40;mw<790;mw+=58) B.push(ci(mw,352,6,"#3a3844",'opacity=".5"'));
  /* ---- 한옥 벽 ---- */
  B.push(rc(64,356,672,206,"#f8ecd6"));
  B.push(rc(64,356,672,12,"#e9d5b4"));
  [64,236,470,716].forEach(function(px){
    B.push(rc(px,356,22,206,"#a9744a"));
    B.push(rc(px+3,356,4,206,"#c08b58",'opacity=".5"'));
  });
  B.push(rc(96,384,120,158,3,"#efdfc4"));
  for(var dx=104;dx<216;dx+=22) B.push(ln(dx,384,dx,542,"#cba87c",2));
  for(var dy=396;dy<542;dy+=22) B.push(ln(96,dy,216,dy,"#cba87c",2));
  B.push(rc(500,384,192,158,3,"#efdfc4"));
  for(var dx2=508;dx2<692;dx2+=20) B.push(ln(dx2,384,dx2,542,"#cba87c",2));
  for(var dy2=396;dy2<542;dy2+=20) B.push(ln(500,dy2,692,dy2,"#cba87c",2));
  B.push(rc(258,398,196,62,4,"#7a5236"));
  B.push(rc(264,404,184,50,2,"#e8d2ae"));
  B.push(rc(276,414,52,30,3,"#8a3a2a",'opacity=".8"')+rc(338,414,40,30,3,"#8a3a2a",'opacity=".8"')+rc(388,414,40,30,3,"#8a3a2a",'opacity=".8"'));
  /* 매달린 것들(뒤) */
  B.push(ln(222,356,222,560,"#8a6a4c",3));
  B.push(ln(700,356,700,452,"#8a6a4c",3));
  for(var cz=372;cz<448;cz+=13) B.push(el(700,cz,7,11,"#e8b247")+el(700,cz+4,7,6,"#c99a2e"));
  B.push(ln(480,356,480,394,"#7a5236",3)+ci(480,406,14,"#f6d38a",'opacity=".95"')+ci(480,406,24,"#f6d38a",'opacity=".22"'));
  /* ---- 마루·디딤돌 ---- */
  B.push(rc(48,562,720,34,6,"#c79e6a"));
  B.push(rc(48,596,720,10,4,"#a97c4c"));
  B.push(pa("M280 606 L520 606 L546 642 L254 642 Z","#cdb28a"));
  /* ---- 흙마당 ---- */
  B.push(rc(0,626,800,524,"url(#gG2)"));
  for(var i=0;i<170;i++){var gx=(i*97)%792+2, gy=642+((i*137)%492);B.push(el(gx,gy,2.6,1.7,"#b89a6e",'opacity=".4"'));}
  for(var st=0;st<30;st++){var sx=(st*113)%780+10, sy=1000+((st*67)%130);B.push(ln(sx,sy,sx+16,sy-6,"#c9a86f",2,'opacity=".45"'));}
  /* ---- 감나무 ---- */
  B.push(pa("M38 830 C 44 706 34 600 50 468 L98 468 C 110 600 102 712 110 830 Z","#7d5539"));
  B.push(pa("M52 700 C 40 660 30 620 24 578","none",'stroke="#7d5539" stroke-width="12" fill="none" stroke-linecap="round"'));
  B.push(ln(78,544,24,470,"#7d5539",11,'stroke-linecap="round"')+ln(88,502,152,450,"#7d5539",9,'stroke-linecap="round"'));
  B.push(el(78,406,90,62,"#6f9d5b")+el(148,450,60,44,"#7fae5f")+el(16,456,52,40,"#639156")+el(64,342,58,42,"#7fae5f")+el(122,364,44,32,"#93c172"));
  B.push(ci(38,404,9,"#ef8b3c")+ci(102,364,8,"#ef8b3c")+ci(122,428,7,"#ef8b3c")+ci(60,460,8,"#ef8b3c")+ci(164,470,7,"#ef8b3c")+ci(14,430,7,"#e07a34"));
  /* 나무 껍질 */
  for(var bk=0;bk<7;bk++) B.push(pa("M"+(58+((bk*37)%34))+" "+(520+bk*44)+" C "+(66+((bk*37)%30))+" "+(546+bk*44)+" "+(60+((bk*37)%34))+" "+(568+bk*44)+" "+(64+((bk*41)%30))+" "+(592+bk*44),"none",'stroke="#6b462e" stroke-width="3" opacity=".45" fill="none"'));
  B.push(ci(74,600,7,"#6b462e",'opacity=".35"')+ci(88,660,5,"#6b462e",'opacity=".3"'));
  /* 지붕 위 까치 */
  B.push(pa("M262 208 C 268 198 282 198 288 206","none",'stroke="#2f2c36" stroke-width="3" fill="none"'));
  B.push(el(276,204,9,5,"#2f2c36")+ci(285,199,3.6,"#2f2c36")+gp("288,198 295,196 288,201","#d9b45e"));
  /* ---- 장독대 ---- */
  B.push(rc(452,760,344,24,6,"#b7a894"));
  B.push(rc(466,784,316,14,4,"#a89786"));
  B.push(el(452,760,10,6,"#9c8d7c")+el(796,760,10,6,"#9c8d7c"));
  function onggi(cx,base,w,h,f1,f2){
    var d="M"+(cx-w/2)+" "+(base-h)+" C "+(cx-w/2-10)+" "+(base-h*0.45)+" "+(cx-w/2+5)+" "+(base-4)+" "+cx+" "+(base-2)
      +" C "+(cx+w/2-5)+" "+(base-4)+" "+(cx+w/2+10)+" "+(base-h*0.45)+" "+(cx+w/2)+" "+(base-h)+" Z";
    return pa(d,f1)+el(cx,base-h,w/2-2,8,f2)+el(cx,base-h+11,w/2+2,9,"#a06b48",'opacity=".4"')
      +pa("M"+(cx-w/3)+" "+(base-h*0.72)+" C "+(cx-w/3+6)+" "+(base-h*0.5)+" "+(cx-w/3+6)+" "+(base-26)+" "+(cx-w/3)+" "+(base-12),"none",'stroke="#6f452c" stroke-width="3" opacity=".26" fill="none"');
  }
  B.push(onggi(500,762,78,128,"#8d5b3c","#6f452c"));
  B.push(onggi(728,762,70,110,"#96613f","#75492e"));
  B.push(onggi(788,762,46,80,"#8d5b3c","#6f452c"));
  B.push(el(500,634,40,7,"#6f452c")+el(500,628,26,5,"#8a6247"));
  /* ---- 긴 상 (뒤: 상판) ---- */
  B.push(rc(240,646,320,18,4,"#b3804f"));
  B.push(rc(240,660,320,12,3,"#c95f4a"));
  B.push(rc(246,664,10,52,3,"#96683c")+rc(544,664,10,52,3,"#96683c"));
  B.push(rc(240,700,320,10,3,"#a97c4c"));
  /* ---- 마당 소품(빈 틈 메우기) ---- */
  B.push(el(168,828,62,22,"#b8ad9c")+el(168,818,52,18,"#c9bfae")+ci(168,816,9,"#8a7d6a"));
  B.push(pa("M290 776 C 284 800 288 822 292 838 L340 838 C 344 822 348 800 342 776 Z","#a9744a"));
  B.push(el(316,776,28,7,"#8a5c34"));
  B.push(ci(120,792,22,"none",'stroke="#c9a86f" stroke-width="5"')+ci(120,792,12,"none",'stroke="#c9a86f" stroke-width="4"'));
  B.push(el(232,794,40,12,"#d9c08d")+ci(212,788,7,"#d5452f")+ci(240,786,6,"#cf3f2b")+ci(256,792,6,"#d5452f"));
  B.push(rc(560,806,54,44,6,"#b98a60")+rc(556,800,62,10,4,"#c9a06e"));
  B.push(pa("M576 806 C 578 794 596 794 598 806","none",'stroke="#8a6247" stroke-width="3" fill="none"'));
  /* 오른쪽 빈 땅 메우기 */
  B.push(el(668,836,64,20,"#cbb08a")+el(668,832,54,16,"#d9c08d"));
  B.push(rc(636,806,52,26,4,"#c9a06e")+rc(644,812,36,12,2,"#b08643"));
  B.push(pa("M760 830 C 752 860 756 890 762 912 L816 912 C 822 890 826 860 818 830 Z","#f0eadd"));
  B.push(rc(772,860,36,16,3,"#c85f5a",'opacity=".8"'));
  B.push(ci(700,884,17,"none",'stroke="#c9a86f" stroke-width="4"')+ci(700,884,9,"none",'stroke="#c9a86f" stroke-width="3"'));
  B.push(rc(596,868,42,32,5,"#8d5b3c")+el(617,868,20,6,"#6f452c"));
  /* ---- 수레 ---- */
  B.push(ci(190,762,18,"none",'stroke="#8a6247" stroke-width="6"')+ci(258,762,18,"none",'stroke="#8a6247" stroke-width="6"'));
  B.push(el(206,690,26,14,"#7fae5f")+el(240,692,20,12,"#93c172"));
  /* ---- 멍석 + 배추 ---- */
  B.push(el(252,880,152,64,"#d9c08d")+el(252,880,140,54,"none",'stroke="#c2a877" stroke-width="3"'));
  /* ---- 나무 수레(앞) ---- */
  B.push(rc(690,940,116,72,6,"#c08a5c"));
  B.push(rc(690,940,116,12,4,"#a9744a"));
  B.push(ln(702,952,702,1006,"#a9744a",3)+ln(794,952,794,1006,"#a9744a",3)+ln(690,976,808,976,"#a9744a",3));
  B.push(ci(716,1028,16,"#8a6247")+ci(716,1028,6,"#c9a06e")+ci(786,1028,16,"#8a6247")+ci(786,1028,6,"#c9a06e"));
  /* ---- 빗자루 ---- */
  B.push(ln(806,742,748,972,"#b99a6f",7,'stroke-linecap="round"'));
  for(var br=0;br<6;br++) B.push(ln(748,972,736+br*5,1000,"#c9a86f",3,'stroke-linecap="round"'));

  /* ================= 앞겹 ================= */
  /* 마늘 엮음 (뽁아리) */
  for(var gb=-1;gb<2;gb++){
    var gx3=222+gb*22;
    F.push(ln(gx3,356,gx3,400,"#8a6a4c",3));
    for(var gy=386;gy<560;gy+=16) F.push(el(gx3,gy,15,11,"#f4ecd8",'stroke="#ded0b6" stroke-width="1"'));
  }
  F.push(el(206,516,12,9,"#f7f0e0",'stroke="#ded0b6" stroke-width="1"')+el(238,524,11,9,"#f7f0e0",'stroke="#ded0b6" stroke-width="1"')+el(222,550,10,8,"#f7f0e0",'stroke="#ded0b6" stroke-width="1"'));
  /* 고추 줄 (한쿼카) */
  for(var cs=0;cs<5;cs++){
    var cx2=292+cs*20;
    F.push(ln(cx2,356,cx2,558,"#8a6a4c",3));
    for(var cy2=372;cy2<550;cy2+=18) F.push(el(cx2,cy2,7,11,"#d5452f")+el(cx2+3,cy2+6,5.5,8,"#c23a26"));
  }
  F.push(el(280,430,6,9,"#8fbf6e")+el(372,474,6,9,"#8fbf6e"));
  /* 상 앞판 (돼끼) */
  F.push(rc(240,660,320,12,4,"#b3804f"));
  /* 상 위 김장 그릇들 */
  for(var k=0;k<3;k++){
    var kx=336+k*76;
    F.push(el(kx,644,24,9,"#efe6d2")+el(kx,639,18,6,"#d9cfba"));
    F.push(ci(kx-8,634,4,"#d5452f")+ci(kx+6,632,3.4,"#cf3f2b")+ci(kx,638,3,"#8fbf6e"));
  }
  F.push(ln(596,668,640,668,"#8a6a4c",5,'stroke-linecap="round"')+ln(596,668,592,682,"#8a6a4c",5,'stroke-linecap="round"'));
  F.push(rc(340,676,84,10,3,"#e8dcc2",'transform="rotate(-3 382 681)"'));
  /* 큰 독 (울프찬) */
  F.push(onggi(624,762,120,164,"#8d5b3c","#6f452c"));
  /* 독 뚜껑 (울프찬) — 기대 세워 어깨를 가림 */
  F.push('<g id="sh-onggi" class="cover" style="'+covStyle(CV.onggi)+'">'
    +'<ellipse cx="626" cy="584" rx="70" ry="23" fill="#96683c" stroke="#7a5236" stroke-width="3" transform="rotate(-12 626 584)"/>'
    +'<ellipse cx="626" cy="580" rx="45" ry="12" fill="#b3804f" transform="rotate(-12 626 580)"/>'
    +'<circle cx="626" cy="552" r="7" fill="#7a5236"/>'
    +'<path d="M602 556 C 602 544 650 544 650 556" fill="none" stroke="#7a5236" stroke-width="5"/>'
    +'</g>');
  /* 김치통 (지니렛) — 뒤에 숨고, 앞에 기대 세운 뚜껑으로 가림 */
  F.push(rc(300,900,104,72,7,"#c08a5c")+rc(300,900,104,11,5,"#a9744a"));
  F.push(ln(312,918,312,966,"#a9744a",3)+ln(392,918,392,966,"#a9744a",3));
  F.push(rc(326,920,52,10,3,"#e8dcc2",'transform="rotate(-2 352 925)"'));
  /* 물동이 */
  F.push(pa("M596 900 C 588 936 592 972 598 1000 L672 1000 C 680 972 684 936 676 900 Z","#8d5b3c"));
  F.push(el(636,900,40,9,"#6f452c")+el(636,906,34,7,"#6f8a5e",'opacity=".5"'));
  /* 짚단 (퍼핌) */
  F.push(rc(40,988,158,104,10,"#d9c08d"));
  for(var sb=996;sb<1086;sb+=13) F.push(ln(44,sb,194,sb,"#c2a877",2,'opacity=".55"'));
  for(var tw=0;tw<10;tw++) F.push(ln(56+tw*15,988,52+tw*15,962,"#c9a86f",3,'opacity=".7"'));
  /* 수레 (폭시니) */
  F.push(pa("M676 936 L812 936 L800 1012 L688 1012 Z","#b98a60"));
  F.push(pa("M676 936 L812 936 L806 954 L682 954 Z","#c9a06e"));
  F.push(ln(700,954,700,1012,"#96683c",2.4)+ln(786,954,786,1012,"#96683c",2.4));
  F.push(ci(704,1026,15,"#8a6247")+ci(704,1026,6,"#c9a06e")+ci(790,1026,15,"#8a6247")+ci(790,1026,6,"#c9a06e"));
  /* 배추 더미 (리빗) */
  function cabbage(cx,cy,s){
    return el(cx,cy,26*s,21*s,"#7fae5f")+el(cx-10*s,cy+2*s,15*s,13*s,"#93c172")+el(cx+10*s,cy+2*s,13*s,11*s,"#6f9d5b")
      +pa("M"+(cx-15*s)+" "+(cy+5*s)+" C "+(cx-7*s)+" "+(cy-6*s)+" "+(cx+6*s)+" "+(cy-7*s)+" "+(cx+14*s)+" "+(cy+3*s),"none",'stroke="#5f8a4c" stroke-width="2" opacity=".5" fill="none"');
  }
  /* 배추 더미 (리빗) — 통째로 밀쳐야 열림 */
  F.push('<g id="sh-cabbage" class="cover" style="'+covStyle(CV.cabbage)+'">'
    +cabbage(210,872,1.15)+cabbage(276,880,1.05)+cabbage(146,876,.95)+cabbage(330,874,.9)
    +cabbage(186,918,1.2)+cabbage(252,928,1.15)+cabbage(316,916,1.1)+cabbage(222,946,1.0)+cabbage(288,952,.95)
    +cabbage(120,912,.95)+cabbage(348,940,.9)
    +'</g>');
  /* 김치통 앞 (지니렛) */
  F.push(rc(300,932,104,4,2,"#a9744a",'opacity=".5"'));
  F.push(ln(312,936,312,968,"#a9744a",3)+ln(392,936,392,968,"#a9744a",3));
  /* 김치통 뚜껑 (지니렛) — 기대 세워 앞을 가림 */
  F.push('<g id="sh-kimchi" class="cover" style="'+covStyle(CV.kimchi)+'">'
    +'<ellipse cx="352" cy="884" rx="62" ry="22" fill="#e8dcc2" stroke="#c9b48e" stroke-width="3" transform="rotate(-15 352 884)"/>'
    +'<ellipse cx="352" cy="882" rx="39" ry="12" fill="#d7c6a4" transform="rotate(-15 352 882)"/>'
    +'<rect x="334" y="860" width="36" height="10" rx="5" fill="#b08643" transform="rotate(-15 352 884)"/>'
    +'</g>');
  /* 광주리 (한쿼카 자리 아님: 소품) */
  F.push(pa("M420,930 L520,930 L512,978 L428,978 Z","#d9b071")+rc(416,918,108,14,7,"#e6c58f"));
  for(var by2=940;by2<974;by2+=12) F.push(ln(424,by2,516,by2,"#c39a5e",2,'opacity=".6"'));
  F.push(pa("M436 918 C 442 900 456 902 460 918 Z","#8fbf6e")+pa("M468 918 C 476 894 494 898 498 918 Z","#7fae5f"));
  /* 소금 자루 (지니렛 옆 소품) */
  F.push(pa("M406 840 C 396 868 400 898 408 920 L470 920 C 478 898 482 868 472 840 Z","#e8d9bb"));
  F.push(pa("M416 846 C 428 838 450 838 462 846","none",'stroke="#d3c1a0" stroke-width="3" fill="none"'));
  F.push(rc(416,872,44,20,3,"#b8734a",'opacity=".9"'));
  /* 고춧가루 대야 */
  F.push(el(512,846,54,20,"#c9bfae")+el(512,840,48,17,"#b0a48f")+ci(488,836,7,"#d5452f")+ci(506,834,6,"#cf3f2b")+ci(524,838,6,"#d5452f")+ci(540,834,5,"#e0503a"));
  /* 고추 멍석(앞) */
  F.push(pa("M560 884 L700 878 L712 940 L568 948 Z","#d9c08d"));
  for(var pc=0;pc<12;pc++){var px=578+((pc*37)%116), py=892+((pc*23)%40); F.push(el(px,py,7,10,"#d5452f",'transform="rotate('+((pc*29)%50-25)+' '+px+' '+py+')"'));}
  /* 무더기·대파 */
  F.push(pa("M196 1000 C 216 984 258 984 276 1000 L276 1040 L196 1040 Z","#b98a60"));
  for(var rd=0;rd<7;rd++) F.push(pa("M"+(206+rd*10)+" 1000 q 4 18 0 36","none",'stroke="#cbb08a" stroke-width="3" opacity=".55" fill="none"'));
  F.push(pa("M96 1008 C 112 994 150 994 166 1008 L160 1026 L102 1026 Z","#7fae5f"));
  for(var pg=0;pg<6;pg++) F.push(ln(104+pg*11,1026,100+pg*11,1062,"#8fbf6e",4,'stroke-linecap="round"'));
  F.push(rc(0,1010,800,140,"url(#vign)"));

  var hides=[
    {c:"wolfchan", x:626, y:664, dh:96, rot:-3, covered:"sh-onggi", hit:{x:601,y:561,w:55,h:64}},
    {c:"leebit",   x:206, y:968, dh:84, rot:4, covered:"sh-cabbage", hit:{x:175,y:876,w:65,h:84}},
    {c:"jiniret",  x:352, y:958, dh:84, rot:-3, covered:"sh-kimchi", hit:{x:325,y:866,w:59,h:77}},
    {c:"dwaekki",  x:236, y:1021, dh:52, rot:-4, hit:{x:209,y:962,w:56,h:65}},
    {c:"hanquokka",x:744, y:988, dh:72, rot:3, hit:{x:725,y:904,w:50,h:42}},
    {c:"puppym",   x:500, y:978, dh:82, rot:-2, hit:{x:468,y:887,w:63,h:42}},
    {c:"bbokari",  x:120, y:1043, dh:76, rot:5, hit:{x:106,y:956,w:52,h:42}},
    {c:"foxiny",   x:636, y:940, dh:84, rot:-3, hit:{x:589,y:847,w:69,h:42}}
  ];
  var covers=[
    coverOf("sh-onggi",   CV.onggi),
    coverOf("sh-cabbage", CV.cabbage),
    coverOf("sh-kimchi",  CV.kimchi)
  ];
  return {defs:defs2(), back:B.join(""), front:F.join(""), hides:hides, covers:covers};
}

function defs2(){
  return ''
  +'<linearGradient id="gSky2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c8b0d8"/><stop offset=".45" stop-color="#f3c3a8"/><stop offset="1" stop-color="#f8e2c4"/></linearGradient>'
  +'<linearGradient id="gG2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e3c9a0"/><stop offset="1" stop-color="#c6a87c"/></linearGradient>'
  +'<linearGradient id="vign" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a2f14" stop-opacity="0"/><stop offset="1" stop-color="#3b2410" stop-opacity=".24"/></linearGradient>';
}

/* =====================================================================
   STAGE 3 — 반짝반짝 별빛 캠핑 (한밤중)
   ===================================================================== */
function scene3(){
  var B=[],F=[];
  var CV={
    tent:  {x:250, y:634, w:100, h:240, tx:118, ty:0, rot:6},
    pack:  {x:242, y:904, w:72,  h:68,  tx:-80, ty:0, rot:8},
    cooler:{x:646, y:906, w:112, h:40,  tx:-80, ty:0, rot:-13}
  };
  /* ---- 밤하늘 ---- */
  B.push(rc(0,0,800,480,"url(#gSky3)"));
  B.push(pa("M-20 300 C 160 210 320 150 470 92 C 590 46 720 30 830 12 L830 44 C 700 62 580 84 470 126 C 330 182 160 246 -20 336 Z","#8fa8e0",'opacity=".16"'));
  B.push(pa("M-20 330 C 180 250 340 196 500 146 C 610 112 720 96 830 84 L830 110 C 720 124 610 140 500 176 C 340 230 180 286 -20 366 Z","#b9c8f0",'opacity=".11"'));
  B.push(starField(160,71,800,450));
  var bigStars=[[86,64,3.4],[190,150,2.6],[318,74,3],[452,168,2.4],[560,60,3.2],[700,196,2.6],[760,96,3],[240,236,2.2],[640,262,2.2],[110,280,2],[500,300,2.4],[380,220,2]];
  bigStars.forEach(function(s,i){
    B.push(ci(s[0],s[1],s[2],"#fffbe8",'opacity=".95"'));
    B.push(ci(s[0],s[1],s[2]*2.6,"#fffbe8",'opacity=".12"'));
    if(i%2===0) B.push(pa("M"+(s[0]-s[2]*2.6)+" "+s[1]+" L"+(s[0]+s[2]*2.6)+" "+s[1]+" M"+s[0]+" "+(s[1]-s[2]*2.6)+" L"+s[0]+" "+(s[1]+s[2]*2.6),"none",'stroke="#fffbe8" stroke-width="1" opacity=".4"'));
  });
  B.push(ln(120,120,168,152,"#cdd8ff",1.2,'opacity=".35"')+ln(168,152,206,128,"#cdd8ff",1.2,'opacity=".35"')+ln(206,128,246,160,"#cdd8ff",1.2,'opacity=".35"'));
  B.push(ci(120,120,2,"#e8eeff")+ci(168,152,1.8,"#e8eeff")+ci(206,128,2,"#e8eeff")+ci(246,160,1.6,"#e8eeff"));
  B.push(ci(648,120,46,"#fff6d2",'opacity=".14"'));
  B.push(ci(648,120,34,"#fdf3c4"));
  B.push(ci(636,110,5,"#efe0a8",'opacity=".75"')+ci(658,132,4,"#efe0a8",'opacity=".65"')+ci(650,104,3,"#efe0a8",'opacity=".55"'));
  B.push(pa("M300 60 L246 104","none",'stroke="#fff6d2" stroke-width="3" opacity=".75" stroke-linecap="round"'));
  B.push(pa("M300 60 L272 82","none",'stroke="#fff6d2" stroke-width="1.6" opacity=".35" stroke-linecap="round"'));
  /* ---- 산·숲 ---- */
  B.push(pa("M0 424 C 90 370 170 400 260 364 C 350 328 430 376 520 352 C 610 328 700 370 800 340 L800 484 L0 484 Z","#243a52"));
  B.push(pa("M0 456 C 80 424 150 448 240 422 C 330 396 410 432 500 414 C 600 394 700 428 800 404 L800 504 L0 504 Z","#1b2c40"));
  var pines=[[56,474,120],[104,482,92],[158,476,104],[700,470,112],[748,482,96],[792,474,118],[262,466,86],[600,474,90]];
  pines.forEach(function(p){B.push(pine(p[0],p[1],p[2],"#16253a"));});
  /* ---- 호수 ---- */
  B.push(rc(0,474,800,124,"url(#gLake3)"));
  for(var lr=0;lr<9;lr++) B.push(ln(60+lr*16,490+lr*9,740-lr*10,490+lr*9,"#8fb0d8",1.4,'opacity=".28"'));
  B.push(el(648,524,30,4,"#fdf3c4",'opacity=".4"'));
  for(var rf=0;rf<26;rf++){var rx=(rf*97)%760+20, ry=494+((rf*53)%88); B.push(ln(rx,ry,rx+10,ry,"#e8f0ff",1.2,'opacity=".22"'));}
  /* ---- 잔디 ---- */
  B.push(rc(0,556,800,594,"url(#gField3)"));
  for(var i2=0;i2<170;i2++){
    var gx2=(i2*113)%790+4, gy2=584+((i2*167)%540);
    B.push(pa("M"+gx2+" "+(gy2+10)+" C "+(gx2-3)+" "+(gy2+2)+" "+(gx2-4)+" "+gy2+" "+(gx2-1)+" "+(gy2-5),"none",'stroke="#3f6b57" stroke-width="2" opacity=".5" fill="none"'));
  }
  /* ---- 큰 나무 ---- */
  B.push(pa("M48 780 C 60 690 50 620 56 540 L108 540 C 114 620 106 690 116 780 Z","#20303f"));
  B.push(el(80,318,112,76,"#1a2b3c")+el(14,362,64,48,"#16253a")+el(148,356,62,46,"#1d3143"));
  B.push(pa("M720 820 C 732 730 722 660 728 580 L780 580 C 786 660 778 730 788 820 Z","#20303f"));
  B.push(el(752,398,102,68,"#1a2b3c")+el(686,440,58,44,"#16253a")+el(806,436,56,42,"#1d3143"));
  /* ---- 큰 텐트 ---- */
  B.push(pa("M96 868 L300 592 L504 868 Z","#2f4a63"));
  B.push(pa("M300 592 L504 868 L446 868 Z","#26405a"));
  B.push(pa("M96 868 L300 592 L196 868 Z","#2a4260"));
  B.push(pa("M256 868 L300 636 L344 868 Z","#f6b96a"));
  B.push(pa("M268 868 L300 696 L332 868 Z","#ffd79a"));
  B.push(ci(300,788,46,"#ffd79a",'opacity=".2"'));
  B.push(ln(300,592,300,868,"#203950",2,'opacity=".45"'));
  B.push(pa("M196 868 L300 592","none",'stroke="#3d5a74" stroke-width="2" opacity=".45" fill="none"'));
  B.push(pa("M404 868 L300 592","none",'stroke="#3d5a74" stroke-width="2" opacity=".45" fill="none"'));
  B.push(pa("M300 592 L504 868 L540 868 L300 576 Z","#3a5872",'opacity=".85"'));
  B.push(rc(292,584,16,10,3,"#c9a86f"));
  /* ---- 작은 돔텐트 ---- */
  B.push(pa("M566 880 C 566 800 634 758 690 758 C 746 758 776 800 776 880 Z","#3b5f6e"));
  B.push(pa("M690 758 C 726 758 752 800 756 880 L700 880 C 700 818 696 782 690 758 Z","#31525f"));
  B.push(pa("M648 880 C 650 826 668 792 690 782 C 712 792 730 826 732 880 Z","#22424f"));
  B.push(pa("M654 880 C 656 838 670 812 690 804 C 710 812 724 838 726 880 Z","#f0b978",'opacity=".85"'));
  B.push(ln(566,880,776,880,"#22424f",4));
  /* ---- 해먹(뒷면) ---- */
  B.push(pa("M60 636 C 130 716 230 722 300 642","none",'stroke="#8a7d6a" stroke-width="7" fill="none" stroke-linecap="round"'));
  B.push(ln(60,636,44,606,"#6f6252",5)+ln(300,642,316,612,"#6f6252",5));
  B.push(pa("M58 640 C 112 720 248 726 302 644 C 300 706 250 758 180 758 C 112 758 68 706 58 640 Z","#cdb894"));
  B.push(pa("M76 668 C 126 726 236 730 286 668","none",'stroke="#b8a37e" stroke-width="3" fill="none" opacity=".7"'));
  /* ---- 모닥불 ---- */
  B.push(ci(468,930,88,"#f6b96a",'opacity=".12"'));
  B.push(ci(468,930,58,"#f6b96a",'opacity=".18"'));
  B.push(el(468,944,64,18,"#3a2b1e"));
  B.push(ln(430,946,506,930,"#6f5540",11,'stroke-linecap="round"'));
  B.push(ln(430,930,506,946,"#7d6148",11,'stroke-linecap="round"'));
  B.push(pa("M468 848 C 492 888 500 914 486 938 C 478 950 458 950 450 938 C 436 914 444 888 468 848 Z","#f08a3c"));
  B.push(pa("M468 870 C 484 898 488 916 478 934 C 472 942 462 942 458 934 C 450 916 456 896 468 870 Z","#ffc46a"));
  B.push(pa("M468 894 C 478 912 478 924 472 934 C 468 940 464 940 462 934 C 458 924 460 910 468 894 Z","#fff0c2"));
  for(var em=0;em<9;em++){var ea=em*0.7, er=44+((em*37)%40); B.push(ci(468+Math.cos(ea)*er*0.7, 888-Math.sin(ea)*er, 1.6,"#ffd79a",'opacity=".65"'));}
  /* ---- 전구 줄 ---- */
  function lights(x1,y1,x2,y2,sag,n){
    var out=pa("M"+x1+" "+y1+" Q "+((x1+x2)/2)+" "+(y1+sag*2)+" "+x2+" "+y2,"none",'stroke="#5b5145" stroke-width="2" fill="none"');
    for(var i3=1;i3<n;i3++){
      var t=i3/n, bx=(1-t)*(1-t)*x1+2*(1-t)*t*((x1+x2)/2)+t*t*x2, by=(1-t)*(1-t)*y1+2*(1-t)*t*(y1+sag*2)+t*t*y2;
      out+=ci(bx,by+7,4.6,"#ffd79a")+ci(bx,by+7,12,"#ffd79a",'opacity=".2"');
    }
    return out;
  }
  B.push(lights(40,700,320,668,26,7));
  B.push(lights(504,676,762,704,24,6));
  function lantern(cx,cy,s){
    return ln(cx,cy-18*s,cx,cy-8*s,"#5b5145",2)
      +pa("M"+(cx-9*s)+" "+(cy-8*s)+" L"+(cx+9*s)+" "+(cy-8*s)+" L"+(cx+7*s)+" "+(cy+10*s)+" L"+(cx-7*s)+" "+(cy+10*s)+" Z","#f6d38a")
      +ci(cx,cy+1*s,10*s,"#ffe9b0",'opacity=".3"')
      +pa("M"+(cx-11*s)+" "+(cy-9*s)+" L"+(cx+11*s)+" "+(cy-9*s)+" L"+(cx+8*s)+" "+(cy-14*s)+" L"+(cx-8*s)+" "+(cy-14*s)+" Z","#6f6252");
  }
  B.push(lantern(352,742,1.1));
  B.push(lantern(806,760,.9));
  /* ---- 소품 ---- */
  function chair(cx,base,s,fill){
    return pa("M"+(cx-26*s)+" "+(base-46*s)+" L"+(cx+26*s)+" "+(base-46*s)+" L"+(cx+20*s)+" "+base+" L"+(cx-20*s)+" "+base+" Z",fill)
      +pa("M"+(cx-26*s)+" "+(base-46*s)+" L"+(cx-30*s)+" "+(base-78*s)+" L"+(cx+22*s)+" "+(base-78*s)+" L"+(cx+26*s)+" "+(base-46*s)+" Z",fill)
      +ln(cx-22*s,base,cx+22*s,base-8*s,"#5b5145",2.4);
  }
  B.push(chair(586,948,.95,"#4b6b5f"));
  B.push(chair(742,1000,.9,"#4b6b5f"));
  /* 돗자리 */
  B.push(pa("M400 1000 L560 992 L572 1068 L408 1078 Z","#d9c9a8"));
  B.push(pa("M400 1000 L560 992 L568 1026 L404 1036 Z","#e8dcbf"));
  B.push(rc(430,1012,52,34,2,"#f4ecd8",'transform="rotate(-4 456 1029)"'));
  B.push(ci(446,1024,2,"#8a7d6a")+ci(462,1032,1.8,"#8a7d6a")+ci(470,1020,1.6,"#8a7d6a")+ln(446,1024,462,1032,"#8a7d6a",1)+ln(462,1032,470,1020,"#8a7d6a",1));
  B.push(rc(516,1008,20,26,3,"#e8dcc2")+pa("M536 1014 q 8 4 0 12","none",'stroke="#e8dcc2" stroke-width="3" fill="none"'));
  /* 보온병·부츠 */
  B.push(rc(560,1054,26,52,7,"#c9a86f")+rc(564,1044,18,12,4,"#8a7d6a"));
  B.push(pa("M300 1058 L316 1058 L318 1096 L296 1098 Z","#5b4630")+pa("M332 1060 L348 1060 L350 1098 L328 1100 Z","#5b4630"));
  /* 망원경 */
  B.push(ln(646,1042,682,992,"#4f5b66",6,'stroke-linecap="round"')+gp("676,986 706,972 716,988 686,1002","#5f6f7d"));
  /* 바위 */
  B.push(el(400,1120,60,22,"#3a4a52")+el(430,1124,36,16,"#32424a"));
  B.push(el(640,1118,44,18,"#3a4a52")+el(664,1120,26,12,"#32424a"));

  /* ================= 앞겹 ================= */
  /* 해먹 앞면 (지니렛) */
  F.push(pa("M62 652 C 118 742 246 746 298 656 C 296 716 246 786 178 786 C 116 786 72 716 62 652 Z","#d9c8a6"));
  F.push(pa("M78 690 C 130 762 232 764 282 690","none",'stroke="#c2ae86" stroke-width="4" fill="none" opacity=".8"'));
  F.push(pa("M92 744 C 132 776 228 778 268 744","none",'stroke="#c2ae86" stroke-width="3" fill="none" opacity=".55"'));
  /* 텐트 문 앞자락 (뽁아리) — 통째로 젖혀야 열림 */
  F.push('<g id="sh-tent" class="cover" style="'+covStyle(CV.tent)+'">'
    +pa("M300 640 L344 868 L256 868 Z","#31526d")
    +pa("M236 868 L300 640 L312 868 Z","#2f4d68")
    +pa("M236 868 L300 640 L262 868 Z","#2a4660")
    +pa("M236 868 L300 640","none",'stroke="#3f627f" stroke-width="2" opacity=".6" fill="none"')
    +pa("M300 640 L344 868","none",'stroke="#3f627f" stroke-width="2" opacity=".55" fill="none"')
    +ln(300,700,306,700,"#8aa8bf",3)+ln(300,760,308,760,"#8aa8bf",3)+ln(300,820,306,820,"#8aa8bf",3)
    +'</g>');
  /* 통나무 의자 (한쿼카) */
  F.push(rc(300,978,180,34,16,"#6f5540")+el(300,995,12,17,"#8a6d52")+ci(322,994,3,"#5b4630")+ci(350,996,3,"#5b4630")+ci(424,996,3,"#5b4630"));
  F.push(pa("M470 978 q 14 -20 0 -34","none",'stroke="#8a6d52" stroke-width="4" fill="none"'));
  /* 장작 더미 (울프찬) */
  for(var wd=0;wd<3;wd++){
    F.push(rc(486,986+wd*18,120,17,8,"#7d6148")+el(488,994+wd*18,9,9,"#c9a86f")+el(604,994+wd*18,9,9,"#c9a86f"));
  }
  /* 쿨러 (돼끼) — 뚜껑을 들어야 열림 */
  F.push(rc(654,940,96,64,6,"#5f7f8f")+ln(666,958,738,958,"#4f6b7a",2)+ln(666,980,738,980,"#4f6b7a",2));
  F.push('<g id="sh-cooler" class="cover" style="'+covStyle(CV.cooler)+'">'
    +rc(650,926,104,15,6,"#cfd9e2")+rc(658,930,88,7,3,"#eef4f6")
    +rc(674,910,16,15,4,"#cfd9e2")+rc(712,910,16,15,4,"#cfd9e2")
    +ln(660,940,746,940,"#a9bac4",2)+'</g>');
  /* 의자 (폭시니) */
  F.push(chair(742,1000,.9,"#4b6b5f"));
  /* 배낭 (퍼핌) — 덮개를 잡아당겨야 열림 */
  F.push(pa("M250 968 C 250 934 306 934 306 968 L306 1040 L250 1040 Z","#8a5f4a"));
  F.push(ln(266,984,294,984,"#5f4030",2)+ln(266,1004,294,1004,"#5f4030",2));
  F.push(rc(312,982,44,58,6,"#c9a06e")+ln(320,1012,348,1012,"#8a7d6a",2)+ci(334,984,3,"#8a7d6a"));
  F.push('<g id="sh-pack" class="cover" style="'+covStyle(CV.pack)+'">'
    +pa("M246 948 C 246 898 310 898 310 948 L310 970 L246 970 Z","#a9744a")
    +pa("M252 944 C 252 914 304 914 304 944","none",'stroke="#8a5f4a" stroke-width="3" fill="none"')
    +rc(266,952,24,11,5,"#5f4030")
    +'</g>');
  /* 풀숲 (리빗) */
  F.push(el(120,1044,86,48,"#2b4a41")+el(86,1056,34,28,"#26443b")+el(158,1050,34,28,"#26443b")+el(120,1018,44,30,"#315246"));
  F.push(el(760,1012,78,44,"#2b4a41")+el(726,1022,30,24,"#26443b")+el(792,1018,30,24,"#26443b"));
  /* 모닥불 앞 잔돌 */
  F.push(ci(430,970,7,"#4a5a5f")+ci(512,976,6,"#4a5a5f")+ci(470,984,5,"#4a5a5f"));

  var hides=[
    {c:"bbokari",  x:300, y:866, dh:96, rot:2, covered:"sh-tent", hit:{x:259,y:763,w:86,h:109}},
    {c:"puppym",   x:278, y:994, dh:88, rot:-2, covered:"sh-pack", hit:{x:234,y:899,w:87,h:99}},
    {c:"dwaekki",  x:702, y:992, dh:80, rot:3, covered:"sh-cooler", hit:{x:679,y:904,w:51,h:42}},
    {c:"jiniret",  x:112, y:778, dh:82, rot:-4, hit:{x:65,y:688,w:91,h:97}},
    {c:"hanquokka",x:390, y:1012, dh:52, rot:3, hit:{x:372,y:947,w:48,h:42}},
    {c:"wolfchan", x:546, y:1026, dh:56, rot:-3, hit:{x:524,y:956,w:48,h:42}},
    {c:"foxiny",   x:792, y:1020, dh:64, rot:4, hit:{x:762,y:943,w:48,h:42}},
    {c:"leebit",   x:112, y:1040, dh:64, rot:-5, hit:{x:83,y:962,w:48,h:42}}
  ];
  var covers=[
    coverOf("sh-tent",   CV.tent),
    coverOf("sh-pack",   CV.pack),
    coverOf("sh-cooler", CV.cooler)
  ];
  return {defs:defs3(), back:B.join(""), front:F.join(""), hides:hides, covers:covers, night:true};
}

function defs3(){
  return ''
  +'<linearGradient id="gSky3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1430"/><stop offset=".55" stop-color="#17274d"/><stop offset="1" stop-color="#2b4467"/></linearGradient>'
  +'<linearGradient id="gLake3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f5172"/><stop offset="1" stop-color="#1c3049"/></linearGradient>'
  +'<linearGradient id="gField3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#274a41"/><stop offset="1" stop-color="#183029"/></linearGradient>'
  +'<radialGradient id="gHole"><stop offset="0" stop-color="#ffffff"/><stop offset=".52" stop-color="#ffffff"/><stop offset="1" stop-color="#000000"/></radialGradient>'
  +'<mask id="torchLit" maskUnits="userSpaceOnUse" x="0" y="0" width="800" height="1150">'
  +'<rect x="0" y="0" width="800" height="1150" fill="#000000"/>'
  +'<circle id="torchHole" cx="400" cy="620" r="118" fill="url(#gHole)"/>'
  +'</mask>';
}

window.SKZ_SCENES={stage1:scene1, stage2:scene2, stage3:scene3};
})();
