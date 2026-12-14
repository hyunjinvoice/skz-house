(function(){
"use strict";

/* ================= data ================= */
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
var STAGES=[
  {id:"stage1", name:"스키즈 하우스 거실", tag:"LIVING ROOM", desc:"소파·화분·바구니 사이", time:60},
  {id:"stage2", name:"한옥 김장 마당",     tag:"KIMJANG YARD", desc:"장독대·배추·감나무 사이", time:60},
  {id:"stage3", name:"야외 피크닉 정원",   tag:"PICNIC GARDEN", desc:"돗자리·나무·꽃밭 사이", time:60}
];

/* stage art: file key + intrinsic size (px) of the trimmed sprite */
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
function artKey(stageId,ch){
  var a=ART[stageId];
  if(a&&a[ch]) return a[ch].s;
  return ch;
}

var $=function(s){return document.querySelector(s);};
var scene=$("#scene");
var state="select";
var cur=null;

function readBest(id){ try{ var v=read_("hidden.best."+id); return v?parseFloat(v):null; }catch(e){ return null; } }
function read_(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } }
function save(k,v){ try{ localStorage.setItem(k,v); }catch(e){} }

/* ================= svg helpers ================= */
function R(x,y,w,h,a,b,c){
  var f="#cccccc",rx=0,ex="";
  [a,b,c].forEach(function(v){
    if(v===undefined||v===null) return;
    if(typeof v==="number") rx=v;
    else if(/=/.test(v)) ex=v;
    else f=v;
  });
  return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rx+'" fill="'+f+'"'+(ex?" "+ex:"")+'/>';
}
function C(cx,cy,r,f,ex){ return '<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="'+f+'"'+(ex?" "+ex:"")+'/>'; }
function E(cx,cy,rx,ry,f,ex){ return '<ellipse cx="'+cx+'" cy="'+cy+'" rx="'+rx+'" ry="'+ry+'" fill="'+f+'"'+(ex?" "+ex:"")+'/>'; }
function P(d,f,ex){ return '<path d="'+d+'" fill="'+f+'"'+(ex?" "+ex:"")+'/>'; }
function L(x1,y1,x2,y2,st,w,ex){ return '<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="'+st+'" stroke-width="'+w+'"'+(ex?" "+ex:"")+'/>'; }
function G(rot,x,y,inner){ return '<g transform="rotate('+rot+' '+x+' '+y+')">'+inner+'</g>'; }

/* ================= scene 1 : living room ================= */
function scene1(){
  var b=[],f=[];
  b.push(R(0,0,800,712,"url(#gWall1)"));
  for(var x=26;x<800;x+=52) b.push(R(x,0,3,712,"#efd9bf",0,'opacity=".55"'));
  b.push(R(0,600,800,112,"#f5e3cf"));
  b.push(R(0,592,800,12,"#e4c5a5"));
  for(var x2=0;x2<800;x2+=100) b.push(R(x2,604,2,108,"#e9d0b3"));
  b.push(R(0,692,800,20,"#d6b390"));
  b.push(R(0,712,800,438,"url(#gFloor1)"));
  for(var y=746;y<1130;y+=54) b.push(R(0,y,800,2,"#bd9671",0,'opacity=".35"'));
  for(var i=0;i<9;i++) b.push(R(70+i*93,((i%2)?746:800),2,54,"#bd9671",0,'opacity=".25"'));

  /* window */
  b.push(R(64,64,292,346,10,"#fffaf2",'stroke="#e6cbad" stroke-width="4"'));
  b.push(R(78,78,264,318,"url(#gSky1)"));
  b.push(C(292,142,26,"#fff3c9"));
  b.push(E(140,150,38,15,"#ffffff",'opacity=".9"'),E(170,146,26,12,"#ffffff",'opacity=".9"'),E(120,158,22,10,"#ffffff",'opacity=".7"'));
  b.push(E(240,214,30,11,"#ffffff",'opacity=".8"'),E(212,210,18,9,"#ffffff",'opacity=".7"'));
  b.push(P("M78 330 C 140 300 180 340 240 316 C 280 300 320 320 342 306 L342 396 L78 396 Z","#cfe4c4",'opacity=".85"'));
  b.push(R(200,78,10,318,"#fffaf2"),R(78,228,264,10,"#fffaf2"));
  b.push(R(56,404,308,16,6,"#f7e7d3"),R(56,420,308,8,4,"#e3c8aa"));
  b.push(R(246,368,44,36,4,"#d98a63"),E(268,366,26,9,"#8fbf6e"),E(250,352,16,12,"#7fae5f"),E(288,350,16,12,"#8fbf6e"));
  /* curtain rod + left curtain */
  b.push(R(40,46,340,9,4,"#b98a62"),C(40,50,9,"#a97a52"),C(380,50,9,"#a97a52"));
  b.push(P("M46 52 C 34 160 56 330 44 486 L140 486 C 130 330 150 160 138 52 Z","#f2aaa2"));
  b.push(P("M74 52 C 66 170 82 330 74 486 L92 486 C 86 330 96 170 92 52 Z","#e79490",'opacity=".65"'));
  b.push(P("M108 52 C 104 180 114 330 108 486 L120 486 C 116 330 124 180 120 52 Z","#e79490",'opacity=".45"'));

  /* frames + clock */
  b.push(R(560,56,82,82,41,"#fffaf2",'stroke="#d8b795" stroke-width="5"'));
  b.push(C(601,97,30,"#fdf1dd"));
  b.push(L(601,97,601,79,"#8a6a4c",3,'stroke-linecap="round"'),L(601,97,614,103,"#8a6a4c",3,'stroke-linecap="round"'),C(601,97,3,"#8a6a4c"));
  b.push(R(430,120,152,114,6,"#fffdf7",'stroke="#c9a887" stroke-width="9"'));
  b.push(R(444,134,124,86,"url(#gSunset)"));
  b.push(C(536,164,15,"#ffd88a"));
  b.push(P("M444 208 C 470 190 492 206 514 196 C 536 186 552 200 568 192 L568 220 L444 220 Z","#c98a63"));
  b.push(R(616,150,118,94,6,"#fffdf7",'stroke="#c9a887" stroke-width="8"'));
  b.push(R(628,162,94,70,"url(#gNight)"));
  b.push(C(694,182,13,"#fdf3c4"),C(660,178,2.2,"#fff"),C(680,204,1.8,"#fff"),C(644,200,1.6,"#fff"));
  /* shelf */
  b.push(R(600,332,182,12,4,"#c9a887"),R(608,344,8,16,"#b08e6c"),R(766,344,8,16,"#b08e6c"));
  var books=[["#8fae9b",16],["#d9a05b",12],["#b6736b",14],["#7d92b0",10],["#c9b17a",15]];
  var bx=612;
  books.forEach(function(bk){ b.push(R(bx,332-bk[1]*6,18,bk[1]*6,2,bk[0])); bx+=21; });
  b.push(R(742,296,26,36,3,"#d98a63"),E(755,290,17,10,"#82b366"));

  /* sofa */
  b.push(E(430,706,250,16,"#c9a584",'opacity=".45"'));
  b.push(R(206,470,428,152,34,"#8cc9ba"));
  b.push(R(206,470,428,18,10,"#a6dccd"));
  b.push(R(190,596,460,78,28,"#9fd6c6"));
  b.push(R(300,600,4,70,"#84bdae"),R(440,600,4,70,"#84bdae"),R(560,600,4,70,"#84bdae"));
  b.push(R(174,534,60,142,26,"#7cb7a9"),R(624,534,60,142,26,"#7cb7a9"));
  b.push(E(204,542,30,14,"#8dc4b6"),E(654,542,30,14,"#8dc4b6"));
  b.push(R(214,668,16,38,4,"#8a6247"),R(606,668,16,38,4,"#8a6247"),R(330,676,16,30,4,"#8a6247"),R(490,676,16,30,4,"#8a6247"));

  /* rug */
  b.push(E(410,910,330,104,"#f7e0e4"),E(410,910,314,94,"none",'stroke="#e9bfc8" stroke-width="7"'));
  b.push(E(410,910,258,74,"none",'stroke="#f0cdd4" stroke-width="5"'));
  b.push(E(290,956,34,13,"#e8b7a7"),E(330,966,34,13,"#e8b7a7"));
  b.push(R(520,1010,86,14,3,"#fdf6ea"),R(526,996,72,12,3,"#8fae9b"),R(530,1024,70,12,3,"#d9b45e"));
  b.push(C(660,1046,17,"#f2c9a0"),P("M646 1046 C 652 1032 668 1032 674 1046","none",'stroke="#d9a85e" stroke-width="2"'));
  b.push(R(120,1030,96,12,4,"#c9a887"),R(120,1042,96,6,3,"#b08e6c"));
  b.push(R(0,1010,800,140,"url(#vign1)"));

  /* poster + console */
  b.push(R(36,506,124,152,6,"#fffaf2",'stroke="#c9a887" stroke-width="8"'));
  b.push(R(46,516,104,132,3,"#ffe9d2"));
  b.push(R(62,560,40,62,6,"#5e4a3c"),C(82,582,12,"#c9a887"),C(82,582,4,"#5e4a3c"),R(64,608,36,10,3,"#5e4a3c"));
  b.push(C(126,548,7,"#e2703a"),L(126,548,126,528,"#e2703a",4,'stroke-linecap="round"'),C(140,566,5,"#6f9d5b"),L(140,566,140,550,"#6f9d5b",4,'stroke-linecap="round"'));
  b.push(R(28,660,140,12,5,"#c9a887"),R(36,672,10,34,3,"#b08e6c"),R(150,672,10,34,3,"#b08e6c"));

  /* ---- characters layer is injected between these ---- */

  /* front props */
  f.push(R(182,616,470,66,26,"#9fd6c6"));
  f.push(R(300,620,4,58,"#84bdae"),R(440,620,4,58,"#84bdae"),R(560,620,4,58,"#84bdae"));
  f.push(E(430,684,236,10,"#8dc4b6",'opacity=".55"'));

  /* blanket on right arm */
  f.push(P("M540 640 C 520 686 552 730 588 752 L692 736 C 700 700 688 664 676 640 Z","#f7d2de"));
  f.push(P("M556 656 C 548 692 566 722 592 738 L606 730 C 586 712 574 684 580 656 Z","#efbccd"));
  f.push(L(596,750,592,766,"#e9b2c6",3),L(620,748,617,764,"#e9b2c6",3),L(646,746,644,762,"#e9b2c6",3),L(672,744,670,760,"#e9b2c6",3));

  /* right curtain (hides leebit) */
  f.push(P("M296 52 C 288 180 300 340 292 482 L374 482 C 366 340 378 180 372 52 Z","#eda099"));
  f.push(P("M320 52 C 314 190 324 340 318 482 L334 482 C 330 340 338 190 334 52 Z","#e28d88",'opacity=".6"'));
  f.push(P("M352 52 C 350 200 358 340 352 482 L360 482 C 358 340 364 200 362 52 Z","#e28d88",'opacity=".4"'));

  /* coffee table (hides dwaekki) */
  f.push(R(296,738,272,22,10,"#c08a5c"),R(296,760,272,10,4,"#a2764f"));
  f.push(R(310,770,14,64,4,"#a2764f"),R(540,770,14,64,4,"#a2764f"));
  f.push(R(322,800,224,10,4,"#b98a60"));
  f.push(E(352,726,20,8,"#fdf6ea"),R(334,700,36,26,6,"#fdf6ea"),E(352,700,18,6,"#e7cdb0"));
  f.push(R(468,714,64,12,3,"#c85f5a"),R(474,702,58,12,3,"#6f8fb0"));

  /* laundry basket (hides hanquokka) */
  f.push(P("M56 812 L166 812 L156 902 L66 902 Z","#e9cba6"));
  f.push(R(52,800,118,16,8,"#f3ddc2"));
  for(var yy=822;yy<900;yy+=16) f.push(L(58,yy,164,yy,"#d8b78e",2,'opacity=".7"'));
  f.push(P("M70 812 C 78 786 92 792 96 812 Z","#c9d9e8"),P("M104 812 C 112 780 130 786 134 812 Z","#f0c9d2"));

  /* book stack (hides bbokari) */
  f.push(R(186,828,112,16,3,"#c85f5a"),R(192,844,104,14,3,"#6f8fb0"),R(188,858,110,15,3,"#d9b45e"),R(196,873,98,14,3,"#8fae9b"),R(190,887,106,16,3,"#b6736b"));

  /* floor cushion (hides jiniret) */
  f.push(R(604,842,146,66,26,"#f4c3d1"),R(604,860,146,10,"#e7aebf"),C(677,874,5,"#e094aa"));

  /* beanbag (hides puppym) */
  f.push(E(500,880,76,34,"#e8b7a0"),E(500,872,70,28,"#f0c6b2"));

  /* plant (decoration) */
  f.push(P("M726 786 L798 786 L788 886 L736 886 Z","#d98a63"),R(720,776,84,16,8,"#e6a07a"));
  f.push(E(760,760,20,34,"#7fae5f"),E(736,752,16,30,"#8fbf6e"),E(784,752,16,30,"#6f9d5b"));
  f.push(P("M760 786 C 756 740 762 706 758 690","#6d9160",'stroke="#6d9160" stroke-width="4" fill="none"'));

  var hides=[
    {c:"wolfchan", x:322, y:694, dh:142, sprite:"full"},
    {c:"foxiny",   x:500, y:912, dh:116, sprite:"full"},
    {c:"leebit",   x:372, y:474, dh:150, sprite:"full"},
    {c:"dwaekki",  x:470, y:830, dh:128, sprite:"full"},
    {c:"jiniret",  x:700, y:874, dh:119, sprite:"full"},
    {c:"hanquokka",x:118, y:852, dh:78,  sprite:"head"},
    {c:"bbokari",  x:246, y:876, dh:84,  sprite:"head"},
    {c:"puppym",   x:650, y:912, dh:112, sprite:"full"}
  ];
  return {defs:defs1(), back:b.join(""), front:f.join(""), hides:hides};
}
function defs1(){
  return ''+
  '<linearGradient id="gWall1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fdf2e2"/><stop offset="1" stop-color="#f7e2c8"/></linearGradient>'+
  '<linearGradient id="gFloor1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dfbf9a"/><stop offset="1" stop-color="#caa27b"/></linearGradient>'+
  '<linearGradient id="gSky1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a9d7f0"/><stop offset="1" stop-color="#eaf6ff"/></linearGradient>'+
  '<linearGradient id="gSunset" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f9c9a4"/><stop offset=".6" stop-color="#f0a184"/><stop offset="1" stop-color="#8f6b7e"/></linearGradient>'+
  '<linearGradient id="gNight" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b4a7a"/><stop offset="1" stop-color="#8fa3c9"/></linearGradient>'+
  '<linearGradient id="vign1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a2f14" stop-opacity="0"/><stop offset="1" stop-color="#3b2410" stop-opacity=".26"/></linearGradient>';
}

/* ================= scene 2 : kimjang yard ================= */
function scene2(){
  var b=[],f=[];
  /* sky */
  b.push(R(0,0,800,332,"url(#gSky2)"));
  b.push(C(692,88,42,"#fff3c7"));
  b.push(E(190,84,58,19,"#ffffff",'opacity=".9"'),E(242,78,40,15,"#ffffff",'opacity=".9"'),E(150,92,28,13,"#ffffff",'opacity=".75"'));
  b.push(E(430,138,46,15,"#ffffff",'opacity=".75"'),E(470,132,30,12,"#ffffff",'opacity=".7"'));
  /* far hills */
  b.push(P("M0 286 C 120 240 240 276 340 254 C 460 228 560 268 660 250 C 730 238 782 258 800 250 L800 332 L0 332 Z","#a9bfa0",'opacity=".7"'));
  b.push(P("M0 306 C 100 274 200 298 300 282 C 410 264 520 292 620 278 C 700 268 770 286 800 280 L800 336 L0 336 Z","#8fa88c",'opacity=".55"'));

  /* roof */
  b.push(P("M-24 334 C 90 270 210 222 400 216 C 590 222 710 270 824 334 L806 356 C 700 308 560 288 400 288 C 240 288 100 308 -6 356 Z","#46434c"));
  b.push(P("M-6 332 C 100 278 214 242 400 236 C 586 242 700 278 806 332 L798 344 C 696 294 560 274 400 274 C 240 274 104 294 2 344 Z","#57545f"));
  for(var tx=30; tx<800; tx+=42){
    b.push(P("M"+tx+" 350 C "+(tx-4)+" 312 "+(tx-8)+" 282 "+(tx-12)+" 246","none",'stroke="#3b3841" stroke-width="3" opacity=".45"'));
  }
  b.push(P("M40 250 C 140 226 250 210 400 208 C 550 210 660 226 760 250","none",'stroke="#6b6873" stroke-width="6" opacity=".6"'));
  b.push(R(56,352,690,12,0,"#3a3238",'opacity=".22"'));
  b.push(P("M-24 344 C 30 320 60 300 96 288","none",'stroke="#57545f" stroke-width="10" stroke-linecap="round"'));
  b.push(P("M824 344 C 770 320 740 300 704 288","none",'stroke="#57545f" stroke-width="10" stroke-linecap="round"'));
  b.push(R(46,556,724,8,0,"#8d6a44",'opacity=".5"'));
  for(var pl=60; pl<760; pl+=46) b.push(L(pl,564,pl,590,"#b98f5d",2,'opacity=".45"'));

  /* hanok wall */
  b.push(R(70,360,660,196,"#f7ecd8"));
  b.push(R(70,360,660,12,0,"#e6d2b0"));
  [70,232,470,700].forEach(function(px){ b.push(R(px,360,20,196,"#a9744a")); b.push(R(px+3,360,4,196,"#c08b58",'opacity=".6"')); });
  /* paper door */
  b.push(R(96,388,120,152,3,"#efdfc4"));
  for(var dx=104; dx<216; dx+=22) b.push(L(dx,388,dx,540,"#cba87c",2));
  for(var dy=400; dy<540; dy+=22) b.push(L(96,dy,216,dy,"#cba87c",2));
  /* lattice window */
  b.push(R(500,388,190,152,3,"#efdfc4"));
  for(var dx2=508; dx2<690; dx2+=20) b.push(L(dx2,388,dx2,540,"#cba87c",2));
  for(var dy2=400; dy2<540; dy2+=20) b.push(L(500,dy2,690,dy2,"#cba87c",2));
  b.push(R(250,404,200,64,4,"#e9d6b8"),R(258,412,184,48,2,"#f7ecd8"));
  /* chili strings + garlic braid */
  b.push(L(300,358,300,486,"#8a6a4c",3),L(344,358,344,470,"#8a6a4c",3));
  for(var cy=378; cy<482; cy+=22){ b.push(E(300,cy,9,12,"#d5452f")); b.push(E(344,cy-8,8,11,"#cf3f2b")); }
  b.push(L(222,358,222,392,"#8a6a4c",3));

  /* veranda + steps + ground */
  b.push(R(50,556,724,34,6,"#c79e6a"),R(50,590,724,10,4,"#a97c4c"));
  b.push(P("M280 600 L520 600 L544 634 L256 634 Z","#cdb28a"));
  b.push(R(0,620,800,530,"url(#gGround2)"));
  for(var i=0;i<130;i++){ var gx=(i*97)%790+4, gy=640+((i*137)%480); b.push(E(gx,gy,2.6,1.7,"#c0a074",'opacity=".5"')); }
  b.push(P("M330 1000 L372 620 L410 620 L420 1000 Z","#d3bb92",'opacity=".45"'));

  /* persimmon tree */
  b.push(P("M40 820 C 46 700 36 600 52 470 L96 470 C 108 600 100 710 108 820 Z","#7d5539"));
  b.push(P("M52 700 C 40 660 30 620 24 580","none",'stroke="#7d5539" stroke-width="12" stroke-linecap="round"'));
  b.push(L(80,540,26,470,"#7d5539",11,'stroke-linecap="round"'),L(88,500,150,452,"#7d5539",9,'stroke-linecap="round"'));
  b.push(E(80,410,88,62,"#6f9d5b"),E(146,452,60,44,"#7fae5f"),E(18,458,52,40,"#639156"),E(66,344,58,42,"#7fae5f"),E(120,366,44,32,"#93c172"));
  b.push(C(40,408,9,"#ef8b3c"),C(104,366,8,"#ef8b3c"),C(124,430,7,"#ef8b3c"),C(62,462,8,"#ef8b3c"),C(166,470,7,"#ef8b3c"),C(14,432,7,"#e07a34"));

  /* jangdokdae */
  b.push(R(468,700,326,26,6,"#b7a894"),R(484,726,294,14,4,"#a89786"));
  b.push(E(468,700,10,6,"#9c8d7c"),E(794,700,10,6,"#9c8d7c"));
  function jar(cx,base,w,h){
    return P("M"+(cx-w/2)+" "+(base-h)+" C "+(cx-w/2-9)+" "+(base-h*0.42)+" "+(cx-w/2+2)+" "+(base-3)+" "+cx+" "+(base-3)+" C "+(cx+w/2-2)+" "+(base-3)+" "+(cx+w/2+9)+" "+(base-h*0.42)+" "+(cx+w/2)+" "+(base-h)+" Z","#8d5b3c")
      + E(cx,base-h,w/2-2,7,"#6f452c") + E(cx,base-h+11,w/2+1,8,"#a06b48")
      + P("M"+(cx-w/3)+" "+(base-h*0.7)+" C "+(cx-w/3+5)+" "+(base-h*0.55)+" "+(cx-w/3+5)+" "+(base-24)+" "+(cx-w/3+1)+" "+(base-14),"none",'stroke="#6f452c" stroke-width="3" opacity=".35"');
  }
  b.push(jar(510,742,92,150));
  b.push(jar(660,742,84,138));
  b.push(jar(752,742,70,112));

  /* bench */
  b.push(R(330,664,140,16,4,"#b3804f"),R(336,680,10,62,3,"#96683c"),R(454,680,10,62,3,"#96683c"));
  b.push(R(330,700,140,10,3,"#a97c4c"));

  /* straw mat + cabbages */
  b.push(E(276,840,150,62,"#d9c08d"),E(276,840,140,54,"none",'stroke="#c2a877" stroke-width="3"'));
  function cabbage(cx,cy,s){
    return E(cx,cy,26*s,22*s,"#7fae5f")+E(cx-9*s,cy+2*s,16*s,14*s,"#93c172")+E(cx+10*s,cy+2*s,14*s,12*s,"#6f9d5b")
      + P("M"+(cx-14*s)+" "+(cy+6*s)+" C "+(cx-6*s)+" "+(cy-5*s)+" "+(cx+5*s)+" "+(cy-6*s)+" "+(cx+13*s)+" "+(cy+4*s),"none",'stroke="#5f8a4c" stroke-width="2" opacity=".65"');
  }
  b.push(cabbage(200,826,1.05),cabbage(348,830,0.95));

  /* kimjang props */
  b.push(E(452,868,52,20,"#c9bfae"),E(452,862,46,17,"#b0a48f"),C(430,858,7,"#d5452f"),C(448,856,6,"#cf3f2b"),C(464,860,6,"#d5452f"));
  b.push(R(384,930,96,66,6,"#c08a5c"),R(384,930,96,10,4,"#a9744a"),L(394,944,394,992,"#a9744a",3),L(470,944,470,992,"#a9744a",3));
  b.push(P("M296 944 C 320 932 352 932 376 944 L376 988 L296 988 Z","#b98a60"));
  for(var sx=0;sx<14;sx++){ var sxx=60+((sx*73)%680), syy=930+((sx*131)%60); b.push(L(sxx,syy,sxx+16,syy-6,"#c9a86f",2,'opacity=".55"')); }
  for(var st2=0; st2<6; st2++){ b.push(E(330-st2*4, 950+st2*8, 26-st2*3, 8-st2, "#cbb08a", 'opacity=".5"')); }

  /* cart + jars by the steps */
  b.push(P("M170 690 L276 690 L268 726 L178 726 Z","#b98a60"),C(196,742,18,"none",'stroke="#8a6247" stroke-width="6"'),C(252,742,18,"none",'stroke="#8a6247" stroke-width="6"'));
  b.push(E(214,676,26,14,"#7fae5f"),E(244,678,20,12,"#93c172"));
  f.push(E(196,720,30,16,"#7fae5f"),E(238,724,26,14,"#93c172"),E(262,716,22,12,"#6f9d5b"));
  b.push(P("M96 700 C 88 726 92 744 98 758 L146 758 C 152 744 156 726 148 700 Z","#8d5b3c"),E(122,700,26,6,"#6f452c"));

  for(var fstraw=0; fstraw<18; fstraw++){ var fx2=40+((fstraw*89)%720), fy2=1010+((fstraw*53)%110); b.push(L(fx2,fy2,fx2+18,fy2-7,"#c9a86f",2,'opacity=".55"')); }
  b.push(R(0,1010,800,140,"url(#vign1)"));

  /* water jar + broom (decor) */
  b.push(P("M600 906 C 592 940 596 972 602 992 L668 992 C 676 972 680 940 672 906 Z","#96613f"),E(636,906,38,7,"#6f452c"));
  b.push(L(806,760,742,972,"#b99a6f",7,'stroke-linecap="round"'));

  /* ---------- front ---------- */
  /* roof ridge (hides wolfchan) */
  f.push(P("M196 216 C 250 210 300 210 348 216 L348 238 C 300 232 250 232 196 238 Z","#57545f"));
  f.push(P("M196 238 C 250 232 300 232 348 238","none",'stroke="#6b6873" stroke-width="3"'));
  /* garlic bunches (hides bbokari) */
  f.push(L(222,358,222,392,"#8a6a4c",3));
  for(var gy=372; gy<452; gy+=18) f.push(E(222,gy,15,11,"#f4ecd8",'stroke="#ded0b6" stroke-width="1"'));
  f.push(E(206,440,12,9,"#f7f0e0",'stroke="#ded0b6" stroke-width="1"'),E(238,446,11,9,"#f7f0e0",'stroke="#ded0b6" stroke-width="1"'));
  /* bench front (hides puppym) */
  f.push(R(330,676,140,20,5,"#b3804f"),R(330,696,140,12,3,"#a97c4c"));
  f.push(R(336,706,10,10,3,"#96683c"),R(454,706,10,10,3,"#96683c"));
  f.push(E(400,664,44,9,"#8d9aa8"),E(400,658,38,7,"#6f7d8c"));
  /* big jar front (hides dvaekki) */
  f.push(jar(585,742,104,158));
  /* cabbage pile front (hides jiniret) */
  f.push(cabbage(236,858,1.15),cabbage(300,868,1.05),cabbage(170,862,0.95),cabbage(348,858,0.9));
  f.push(cabbage(214,902,1.2),cabbage(276,914,1.15),cabbage(338,902,1.1),cabbage(250,930,1.0));
  /* basket front (hides hanquokka) */
  f.push(P("M74 902 L190 902 L180 978 L84 978 Z","#d9b071"),R(70,890,124,14,7,"#e6c58f"));
  for(var by=914;by<972;by+=14) f.push(L(76,by,188,by,"#c39a5e",2,'opacity=".65"'));
  /* crate front (hides foxiny) */
  f.push(R(648,884,112,78,6,"#c08a5c"),R(648,884,112,12,4,"#a9744a"));
  f.push(L(660,896,660,962,"#a9744a",3),L(748,896,748,962,"#a9744a",3),L(648,926,760,926,"#a9744a",3));
  /* trunk front (hides leebit) */
  f.push(P("M34 790 C 40 700 34 640 40 588 L104 588 C 108 640 100 700 108 790 Z","#7d5539"));
  f.push(P("M52 700 C 46 670 40 640 36 612","none",'stroke="#8c6244" stroke-width="4" opacity=".5"'));

  var hides=[
    {c:"wolfchan", x:272, y:252, dh:78,  sprite:"head"},
    {c:"bbokari",  x:214, y:770, dh:80,  sprite:"head"},
    {c:"puppym",   x:400, y:772, dh:114, sprite:"full"},
    {c:"dwaekki",  x:585, y:652, dh:150, sprite:"full"},
    {c:"jiniret",  x:286, y:926, dh:112, sprite:"full"},
    {c:"hanquokka",x:132, y:928, dh:118, sprite:"full"},
    {c:"foxiny",   x:690, y:945, dh:112, sprite:"full"},
    {c:"leebit",   x:100, y:790, dh:108, sprite:"full"}
  ];
  return {defs:defs2(), back:b.join(""), front:f.join(""), hides:hides};
}

function defs2(){
  return ''+
  '<linearGradient id="gSky2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a8cfe8"/><stop offset="1" stop-color="#f6efe0"/></linearGradient>'+
  '<linearGradient id="gGround2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e0c8a1"/><stop offset="1" stop-color="#cbb083"/></linearGradient>'+
  '<linearGradient id="vign1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a2f14" stop-opacity="0"/><stop offset="1" stop-color="#3b2410" stop-opacity=".26"/></linearGradient>';
}

/* ================= scene 3 : picnic garden ================= */

function scene3(){
  var b=[],f=[];
  /* sky */
  b.push(R(0,0,800,336,"url(#gSky3)"));
  b.push(C(104,88,44,"#fff6cf",'opacity=".95"'));
  b.push(E(320,104,56,19,"#ffffff",'opacity=".9"'),E(372,98,38,15,"#ffffff",'opacity=".9"'),E(280,110,28,13,"#ffffff",'opacity=".75"'));
  b.push(E(600,152,48,16,"#ffffff",'opacity=".8"'),E(648,146,30,12,"#ffffff",'opacity=".7"'));
  /* kite */
  b.push(P("M636 118 L678 84 L700 128 L658 162 Z","#f2955f"));
  b.push(L(636,118,700,128,"#d97d4a",2),L(678,84,658,162,"#d97d4a",2));
  b.push(P("M658 162 C 650 196 666 214 654 244","none",'stroke="#c98a63" stroke-width="3"'));
  b.push(P("M652 188 L638 200 M660 210 L676 220","none",'stroke="#c98a63" stroke-width="2.5"'));
  /* hills */
  b.push(P("M0 306 C 100 268 220 300 320 280 C 440 256 560 292 660 274 C 730 262 780 280 800 272 L800 380 L0 380 Z","#a9c79a",'opacity=".8"'));
  b.push(P("M0 348 C 110 316 210 340 310 324 C 420 306 520 336 620 320 C 700 308 770 328 800 320 L800 400 L0 400 Z","#93b884",'opacity=".75"'));
  /* fence */
  for(var fx=-10; fx<810; fx+=50) b.push(R(fx,392,10,74,3,"#cbb08a"));
  b.push(R(0,410,800,9,4,"#cbb08a"),R(0,440,800,9,4,"#cbb08a"));

  /* grass */
  b.push(R(0,436,800,714,"url(#gGrass3)"));
  for(var i=0;i<150;i++){
    var gx=(i*113)%790+4, gy=460+((i*167)%650);
    b.push(P("M"+gx+" "+(gy+10)+" C "+(gx-3)+" "+(gy+2)+" "+(gx-4)+" "+gy+" "+(gx-1)+" "+(gy-4),"none",'stroke="#7ba86a" stroke-width="2" opacity=".5"'));
  }

  /* big tree */
  b.push(P("M604 900 C 614 780 600 660 628 520 L706 520 C 730 660 716 780 728 900 Z","#8a5f3f"));
  b.push(P("M640 640 C 620 610 610 570 606 540","none",'stroke="#7a5236" stroke-width="7" opacity=".6"'));
  b.push(L(660,600,584,540,"#8a5f3f",14,'stroke-linecap="round"'),L(690,560,756,500,"#8a5f3f",12,'stroke-linecap="round"'));
  b.push(E(660,430,124,88,"#7fae5f"),E(748,486,76,58,"#6f9d5b"),E(566,494,70,52,"#8fbf6e"),E(668,352,80,56,"#6f9d5b"),E(742,404,62,46,"#7fae5f"),E(596,382,58,42,"#8fbf6e"));
  b.push(C(618,398,7,"#e0704a"),C(700,376,6,"#e0704a"),C(746,432,6,"#e0704a"),C(578,430,6,"#e0704a"));

  /* bushes */
  function bush(cx,cy,w,h){
    return E(cx,cy,w*0.5,h*0.62,"#6f9d5b")+E(cx-w*0.3,cy+h*0.16,w*0.34,h*0.44,"#7fae5f")
      + E(cx+w*0.3,cy+h*0.14,w*0.32,h*0.42,"#639156")+E(cx,cy-h*0.3,w*0.4,h*0.34,"#8fbf6e")
      + E(cx-w*0.1,cy-h*0.12,7,5,"#93c172",'opacity=".8"');
  }
  b.push(bush(120,556,200,124),bush(392,514,150,96),bush(30,606,140,92));

  /* picnic blanket */
  var blanket="M176 646 L640 636 L664 878 L206 892 Z";
  b.push(P(blanket,"#f4dcc8"));
  for(var r=0;r<6;r++){
    for(var c=0;c<9;c++){
      if((r+c)%2===0){
        var px=200+c*52, py=650+r*38;
        b.push(P("M"+px+" "+py+" L"+(px+52)+" "+py+" L"+(px+52)+" "+(py+38)+" L"+px+" "+(py+38)+" Z","#e8847f",'opacity=".48"'));
      }
    }
  }
  b.push(P(blanket,"none",'stroke="#d8b79f" stroke-width="5"'));

  /* food + basket */
  b.push(P("M232 646 L344 640 L336 704 L244 710 Z","#c99a5e"));
  b.push(R(228,632,124,18,9,"#d9ad74"));
  b.push(P("M244 646 L258 632 M282 644 L296 630 M320 642 L334 628","none",'stroke="#a97c4c" stroke-width="6"'));
  b.push(R(268,612,34,24,6,"#e8847f"),E(285,612,17,6,"#f7ded9"));
  b.push(P("M520 690 C 560 676 596 690 600 722 C 566 734 526 726 520 690 Z","#7fae5f"));
  b.push(P("M546 694 C 570 686 588 696 592 716 C 568 724 550 714 546 694 Z","#e8847f"));
  b.push(E(470,704,44,14,"#fdf6ea"),C(452,692,9,"#e8a06a"),C(488,690,9,"#cf6b4a"),C(470,686,7,"#f4d06a"));
  b.push(R(430,742,64,14,3,"#fdf6ea"),R(436,732,52,12,3,"#c85f5a"));
  b.push(C(516,782,17,"#f0c987"),P("M500 782 C 506 770 526 770 532 782","none",'stroke="#d9a85e" stroke-width="2"'));

  /* bicycle */
  b.push(C(96,806,42,"none",'stroke="#5f6f7d" stroke-width="7"'),C(208,806,42,"none",'stroke="#5f6f7d" stroke-width="7"'));
  b.push(L(96,806,152,730,"#7d8f9c",5),L(152,730,208,806,"#7d8f9c",5),L(152,730,118,748,"#7d8f9c",5));
  b.push(L(152,730,150,706,"#4f5b66",5),L(130,700,172,700,"#4f5b66",6));
  b.push(C(96,806,4,"#4f5b66"),C(208,806,4,"#4f5b66"));
  b.push(P("M152 730 L188 714 L192 720 L156 736 Z","#c9a06e"));
  for(var sp=0;sp<12;sp++) b.push(L(208+Math.cos(sp*0.52)*34,806+Math.sin(sp*0.52)*34,208+Math.cos(sp*0.52)*40,806+Math.sin(sp*0.52)*40,"#8fa0ad",1.6));

  /* flowers */
  function flower(cx,cy,c,s){
    s=s||1; var out="";
    for(var p=0;p<5;p++){ var a=p*Math.PI*2/5; out+=C(cx+Math.cos(a)*7*s,cy+Math.sin(a)*7*s,5.5*s,c); }
    out+=C(cx,cy,4*s,"#f7df8a");
    return out;
  }
  b.push(flower(64,700,"#f5a3c0"),flower(92,724,"#f7c46b",0.9),flower(360,600,"#f5a3c0",0.9),flower(600,584,"#c9a3e9",0.8),flower(470,918,"#f7c46b"),flower(770,700,"#f5a3c0",0.9));

  /* cooler + extra flowers */
  b.push(R(560,812,72,54,6,"#8fb2c9"),R(560,806,72,10,4,"#cfd9e2"),L(572,826,620,826,"#7fa1b8",2),L(572,850,620,850,"#7fa1b8",2));
  b.push(flower(40,880,"#c9a3e9",0.9),flower(230,940,"#f5a3c0",0.9),flower(660,860,"#f7c46b",0.8),flower(760,780,"#f5a3c0",0.8));
  b.push(P("M300 500 C 306 492 314 492 318 500 C 314 506 306 506 300 500 Z","#f7e3c4"),P("M318 500 C 322 494 330 494 334 500 C 330 506 322 506 318 500 Z","#f2b24a"));
  b.push(P("M296 604 C 292 592 300 584 308 590 C 312 598 306 606 296 604 Z","#e8847f",'opacity=".8"'));

  /* log + tufts */
  b.push(R(300,894,120,26,12,"#a9814f"),E(300,907,10,13,"#c2a06a"),C(318,906,3,"#8a6247"),C(340,908,3,"#8a6247"));
  b.push(P("M70 830 C 74 818 82 812 88 806","none",'stroke="#7ba86a" stroke-width="2.5"'));
  b.push(P("M86 836 C 90 822 98 816 104 810","none",'stroke="#7ba86a" stroke-width="2.5"'));

  b.push(R(0,1010,800,140,"url(#vign1)"));

  /* stone + mushroom */
  b.push(E(420,956,34,14,"#c9bfae"),E(446,960,22,10,"#b8ad9c"));
  b.push(R(766,938,8,14,3,"#f2e2cf"),P("M758 938 C 760 926 784 926 786 938 Z","#e8847f"));

  /* ---------- front ---------- */
  /* bush front (hides leebit) */
  f.push(bush(160,600,150,96));
  /* basket front (hides dvaekki) */
  f.push(P("M236 656 L344 650 L336 716 L246 722 Z","#c99a5e"),R(232,644,120,14,7,"#d9ad74"));
  f.push(P("M250 664 L262 652 M286 662 L298 650 M322 660 L334 648","none",'stroke="#a97c4c" stroke-width="5"'));
  /* tree trunk front (hides jiniret) */
  f.push(P("M612 800 C 620 740 612 700 618 664 L708 664 C 714 706 708 748 716 800 Z","#8a5f3f"));
  f.push(P("M636 780 C 630 740 634 706 630 676","none",'stroke="#7a5236" stroke-width="5" opacity=".55"'));
  /* blanket fold (hides wolfchan) */
  f.push(P("M372 812 C 420 786 490 790 512 820 L504 878 L376 884 Z","#f4dcc8"));
  f.push(P("M372 812 C 420 786 490 790 512 820","none",'stroke="#d8b79f" stroke-width="4"'));
  f.push(P("M388 848 C 430 830 470 832 496 848","none",'stroke="#e3c3b0" stroke-width="3"'));
  /* watermelon front (hides bbokari) */
  f.push(E(560,736,46,38,"#6f9d5b"));
  f.push(P("M518 736 C 538 764 582 764 602 736 C 582 714 538 714 518 736 Z","#e8847f"));
  f.push(C(546,738,3,"#5e3a3a"),C(562,742,3,"#5e3a3a"),C(578,738,3,"#5e3a3a"));
  /* flower bed (hides puppym) */
  f.push(bush(712,952,150,92),flower(672,932,"#f5a3c0",0.9),flower(724,946,"#f7c46b"),flower(752,928,"#c9a3e9",0.8));
  /* picnic hamper (hides hanquokka) */
  f.push(P("M338 906 L466 900 L458 980 L346 986 Z","#c99a5e"),R(334,892,136,16,8,"#d9ad74"));
  f.push(P("M352 912 L364 900 M386 910 L398 898 M420 908 L432 896","none",'stroke="#a97c4c" stroke-width="5"'));
  /* picnic bag (hides foxiny) */
  f.push(P("M62 902 L172 902 L162 978 L72 978 Z","#e0a86a"),R(58,890,118,16,8,"#efc48c"));
  f.push(P("M92 902 C 96 884 108 888 110 902 Z","#c98a63"),P("M126 902 C 130 884 142 888 144 902 Z","#c98a63"));

  var hides=[
    {c:"leebit",   x:158, y:622, dh:150, sprite:"full"},
    {c:"dwaekki",  x:290, y:722, dh:150, sprite:"full"},
    {c:"jiniret",  x:604, y:804, dh:124, sprite:"full"},
    {c:"wolfchan", x:444, y:832, dh:120, sprite:"full"},
    {c:"bbokari",  x:560, y:774, dh:92,  sprite:"head"},
    {c:"puppym",   x:726, y:960, dh:112, sprite:"full"},
    {c:"foxiny",   x:116, y:980, dh:114, sprite:"full"},
    {c:"hanquokka",x:356, y:986, dh:134, sprite:"full"}
  ];
  return {defs:defs3(), back:b.join(""), front:f.join(""), hides:hides};
}

function defs3(){
  return ''+
  '<linearGradient id="gSky3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a6d8f5"/><stop offset="1" stop-color="#eef8ea"/></linearGradient>'+
  '<linearGradient id="gGrass3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a4c98f"/><stop offset="1" stop-color="#89b477"/></linearGradient>'+
  '<linearGradient id="vign1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a2f14" stop-opacity="0"/><stop offset="1" stop-color="#3b2410" stop-opacity=".26"/></linearGradient>';
}

var SCENES={stage1:scene1, stage2:scene2, stage3:scene3};

/* ================= render ================= */
function buildStage(st){
  var sc=SCENES[st.id]();
  scene.innerHTML=sc.defs+'<g id="back">'+sc.back+'</g><g id="chars"></g><g id="front">'+sc.front+'</g>';
  var layer=scene.querySelector("#chars");
  var hides=sc.hides.map(function(h,i){
    var g=document.createElementNS("http://www.w3.org/2000/svg","g");
    g.setAttribute("class","cz");
    g.setAttribute("data-i",String(i));
    var art=artOf(st.id,h.c);
    var iw=art?art.w:h.w, ih=art?art.h:h.h;
    /* h.dh = target drawn height on the 800x1150 canvas */
    var dh=h.dh, dw=dh*(iw/ih);
    var left=h.x-dw/2, top=h.y-dh;
    var im=document.createElementNS("http://www.w3.org/2000/svg","image");
    im.setAttribute("href","img/"+artKey(st.id,h.c)+(h.sprite==="head"?"_head":"")+".png");
    im.setAttribute("x",String(left));
    im.setAttribute("y",String(top));
    im.setAttribute("width",String(dw));
    im.setAttribute("height",String(dh));
    im.setAttribute("preserveAspectRatio","none");
    g.appendChild(im);
    layer.appendChild(g);
    return {c:h.c, art:artKey(st.id,h.c), x:left+dw/2, y:top+dh/2, w:dw, h:dh, found:false, el:g};
  });
  return hides;
}

/* ================= screens ================= */
function thumb(id){
  if(id==="stage1") return '<svg viewBox="0 0 104 96" preserveAspectRatio="xMidYMid slice">'+
    '<rect width="104" height="96" fill="#f7e2c8"/><rect y="62" width="104" height="34" fill="#d9b48c"/>'+
    '<rect x="8" y="10" width="26" height="26" fill="#a9d7f0" stroke="#fff" stroke-width="3"/>'+
    '<rect x="36" y="46" width="58" height="26" rx="8" fill="#8cc9ba"/><rect x="32" y="58" width="66" height="14" rx="7" fill="#9fd6c6"/>'+
    '<rect x="30" y="66" width="8" height="10" fill="#8a6247"/><rect x="92" y="66" width="8" height="10" fill="#8a6247"/>'+
    '<circle cx="72" cy="24" r="10" fill="#f2aaa2"/><rect x="66" y="24" width="12" height="12" fill="none"/>'+
    '<ellipse cx="62" cy="88" rx="30" ry="7" fill="#f7e0e4"/>'+
    '</svg>';
  if(id==="stage2") return '<svg viewBox="0 0 104 96" preserveAspectRatio="xMidYMid slice">'+
    '<rect width="104" height="96" fill="#cfe2ee"/><rect y="40" width="104" height="56" fill="#e0c8a1"/>'+
    '<path d="M4 34 C 20 20 40 14 52 14 C 64 14 84 20 100 34 L96 38 C 80 28 64 24 52 24 C 40 24 24 28 8 38 Z" fill="#4d4a52"/>'+
    '<rect x="16" y="38" width="72" height="22" fill="#f6ead6"/>'+
    '<circle cx="34" cy="66" r="11" fill="#8d5b3c"/><rect x="28" y="56" width="12" height="4" fill="#6f452c"/>'+
    '<circle cx="64" cy="68" r="12" fill="#8d5b3c"/><rect x="57" y="58" width="14" height="4" fill="#6f452c"/>'+
    '<circle cx="86" cy="60" r="9" fill="#7fae5f"/><circle cx="86" cy="62" r="5" fill="#93c172"/>'+
    '</svg>';
  return '<svg viewBox="0 0 104 96" preserveAspectRatio="xMidYMid slice">'+
    '<rect width="104" height="96" fill="#a6d8f5"/><rect y="46" width="104" height="50" fill="#9cc48a"/>'+
    '<circle cx="18" cy="16" r="9" fill="#fff6cf"/>'+
    '<path d="M84 48 C 92 34 96 22 96 14 L74 20 C 78 30 80 40 84 48 Z" fill="#8a5f3f"/>'+
    '<circle cx="80" cy="18" r="16" fill="#7fae5f"/><circle cx="96" cy="26" r="10" fill="#6f9d5b"/>'+
    '<path d="M18 62 L66 60 L74 84 L24 86 Z" fill="#f2d9c4"/>'+
    '<path d="M30 66 L46 65 L50 82 L34 83 Z" fill="#e8847f" opacity=".55"/><path d="M52 64 L66 64 L72 82 L56 83 Z" fill="#e8847f" opacity=".55"/>'+
    '<rect x="24" y="60" width="20" height="12" rx="4" fill="#c99a5e"/>'+
    '</svg>';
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
      '<span class="best '+(best?"":"none")+'">'+(best?('BEST <b>'+best.toFixed(1)+'초</b>'):'아직 클리어 기록 없음')+'</span></span>';
    el.addEventListener("click",function(){ startStage(st); });
    host.appendChild(el);
  });
}

function renderShelf(hides){
  var host=$("#shelf"); host.innerHTML="";
  hides.forEach(function(h,i){
    var slot=document.createElement("div");
    slot.className="slot";
    slot.innerHTML='<i>✓</i><img src="img/'+h.art+'_head.png" alt=""><span>???</span>';
    slot.title=CHARS.filter(function(c){return c.k===h.c;})[0].n;
    host.appendChild(slot);
  });
}
function shelfMark(hides){
  var slots=$("#shelf").children;
  hides.forEach(function(h,i){
    if(h.found){
      slots[i].classList.add("on");
      slots[i].querySelector("span").textContent=CHARS.filter(function(c){return c.k===h.c;})[0].n;
    }
  });
}

/* ================= game ================= */
function startStage(st){
  var G={
    stage:st, hides:buildStage(st),
    time:st.time, penalty:0, wrong:0, hints:2, started:performance.now(),
    pausedSum:0, pauseAt:0, hintTimer:0, found:0, over:false, raf:0
  };
  cur=G;
  $("#scrSelect").hidden=true; $("#scrPlay").hidden=false; $("#ov").hidden=true;
  $("#hName").textContent=st.name;
  $("#hTag").textContent=st.tag;
  $("#hintN").textContent=G.hints;
  $("#btnHint").disabled=false;
  $("#hTime").textContent=st.time;
  $("#timeFill").style.width="100%";
  $("#timebox").classList.remove("low");
  renderShelf(G.hides);
  var ln=$("#leftN"); if(ln) ln.textContent="8";
  state="play";
  G.raf=requestAnimationFrame(function(){ tick(); });
}

function remaining(){
  if(!cur) return 0;
  var elapsed=(performance.now()-cur.started-cur.pausedSum)/1000;
  return cur.time - elapsed - cur.penalty;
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
  if(cur.hintTimer && performance.now()>cur.hintTimer){ endHint(); }
  cur.raf=requestAnimationFrame(tick);
}

function svgPoint(ev){
  var m=scene.getScreenCTM();
  if(!m) return null;
  var p=scene.createSVGPoint();
  p.x=ev.clientX; p.y=ev.clientY;
  return p.matrixTransform(m.inverse());
}

scene.addEventListener("pointerdown",function(ev){
  if(state!=="play"||!cur) return;
  var p=svgPoint(ev);
  if(!p) return;
  var best=null,bd=1e9;
  cur.hides.forEach(function(h){
    if(h.found) return;
    var rx=Math.max(h.w*0.62,30), ry=Math.max(h.h*0.6,30);
    var dx=(p.x-h.x)/rx, dy=(p.y-h.y)/ry;
    var d=dx*dx+dy*dy;
    if(d<1 && d<bd){ bd=d; best=h; }
  });
  if(best){ found(best); }
  else{
    cur.wrong++;
    cur.penalty+=2;
    floatText(ev, "-2초", "#d5452f");
    var wrap=$("#mat");
    wrap.classList.remove("shake");
    void wrap.offsetWidth;
    wrap.classList.add("shake");
  }
});

function floatText(ev,txt,color){
  var host=$("#mat");
  var r=host.getBoundingClientRect();
  var d=document.createElement("div");
  d.className="floaty";
  d.textContent=txt;
  d.style.color=color;
  d.style.left=(ev.clientX-r.left)+"px";
  d.style.top=(ev.clientY-r.top)+"px";
  host.appendChild(d);
  setTimeout(function(){ if(d.parentNode) d.parentNode.removeChild(d); },950);
}

function found(h){
  h.found=true; cur.found++;
  h.el.classList.add("found");
  var ring=document.createElementNS("http://www.w3.org/2000/svg","circle");
  ring.setAttribute("cx",h.x); ring.setAttribute("cy",h.y);
  ring.setAttribute("r",Math.max(h.w,h.h)*0.62);
  ring.setAttribute("fill","none"); ring.setAttribute("stroke","#e2703a");
  ring.setAttribute("stroke-width","5"); ring.setAttribute("opacity","0.9");
  scene.appendChild(ring);
  var t0=performance.now();
  (function anim(){
    var a=(performance.now()-t0)/620;
    if(a>=1){ if(ring.parentNode) ring.parentNode.removeChild(ring); return; }
    ring.setAttribute("r",String(Math.max(h.w,h.h)*(0.55+a*0.5)));
    ring.setAttribute("opacity",String(0.9*(1-a)));
    requestAnimationFrame(anim);
  })();
  shelfMark(cur.hides);
  var ln=$("#leftN"); if(ln) ln.textContent=String(8-cur.found);
  if(cur.hintTimer) endHint();
  if(cur.found>=8) setTimeout(clearStage,420);
}

function endHint(){
  var old=scene.querySelector("#hintring");
  if(old&&old.parentNode) old.parentNode.removeChild(old);
  if(cur) cur.hintTimer=0;
}

$("#btnHint").addEventListener("click",function(){
  if(state!=="play"||!cur||cur.hints<=0) return;
  var left=cur.hides.filter(function(h){ return !h.found; });
  if(!left.length) return;
  cur.hints--; $("#hintN").textContent=cur.hints;
  if(cur.hints<=0) this.disabled=true;
  var h=left[Math.floor(Math.random()*left.length)];
  endHint();
  var ring=document.createElementNS("http://www.w3.org/2000/svg","circle");
  ring.setAttribute("id","hintring");
  ring.setAttribute("cx",h.x); ring.setAttribute("cy",h.y);
  ring.setAttribute("r",String(Math.max(h.w,h.h)*0.6));
  ring.setAttribute("fill","none"); ring.setAttribute("stroke","#e2703a");
  ring.setAttribute("stroke-width","6"); ring.setAttribute("stroke-dasharray","10 8");
  ring.setAttribute("class","pulse");
  scene.appendChild(ring);
  cur.hintTimer=performance.now()+2300;
});

function clearStage(){
  if(!cur||cur.over) return;
  cur.over=true; state="done";
  cancelAnimationFrame(cur.raf);
  var used=cur.time-remaining();
  if(used<0) used=cur.time;
  used=Math.round(used*10)/10;
  var best=readBest(cur.stage.id);
  var isNew=!best||used<best;
  if(isNew) save("hidden.best."+cur.stage.id, String(used));
  var faces=cur.hides.map(function(h){ return '<img src="img/'+h.art+'_head.png" alt="">'; }).join("");
  var idx=STAGES.indexOf(cur.stage);
  var next=STAGES[idx+1];
  $("#ocard").innerHTML=
    '<div class="kicker">CLEAR!</div>'+
    '<h2>모두 찾았어요!</h2>'+
    '<div class="time">'+used.toFixed(1)+'<small>초</small></div>'+
    '<div class="sub">틀린 터치 '+cur.wrong+'번 · 힌트 '+(2-cur.hints)+'번</div>'+
    '<div class="faces">'+faces+'</div>'+
    '<div class="bestline'+(isNew?" new":"")+'">'+(isNew?"NEW RECORD · ":"")+'BEST '+(readBest(cur.stage.id)||used).toFixed(1)+'초</div>'+
    '<div class="acts">'+
      (next?'<button class="btn" data-act="next">다음 스테이지</button>':'<button class="btn" data-act="select">스테이지 선택</button>')+
      '<button class="btn alt" data-act="retry">다시 도전</button>'+
    '</div>'+
    '<div class="made">made by hyunjinvoice</div>';
  $("#ov").hidden=false;
}

function fail(){
  if(!cur||cur.over) return;
  cur.over=true; state="done";
  cancelAnimationFrame(cur.raf);
  var foundFaces=cur.hides.map(function(h){
    return h.found?'<img src="img/'+h.art+'_head.png" alt="">':'<img src="img/'+h.art+'_head.png" alt="" style="opacity:.22;filter:grayscale(1)">';
  }).join("");
  $("#ocard").innerHTML=
    '<div class="kicker">TIME UP</div>'+
    '<h2>시간 초과!</h2>'+
    '<div class="time">'+cur.found+' <small>/ 8 마리</small></div>'+
    '<div class="sub">틀린 터치 '+cur.wrong+'번 · 힌트 '+(2-cur.hints)+'번</div>'+
    '<div class="faces">'+foundFaces+'</div>'+
    '<div class="bestline">BEST '+(readBest(cur.stage.id)?readBest(cur.stage.id).toFixed(1)+'초':'아직 없음')+'</div>'+
    '<div class="acts">'+
      '<button class="btn" data-act="retry">다시 도전</button>'+
      '<button class="btn alt" data-act="select">스테이지 선택</button>'+
    '</div>'+
    '<div class="made">made by hyunjinvoice</div>';
  $("#ov").hidden=false;
}

function quitToSelect(){
  if(cur){ cur.over=true; cancelAnimationFrame(cur.raf); cur.hintTimer=0; }
  endHint();
  cur=null; state="select";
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

/* ================= boot ================= */
renderSelect();
})();
