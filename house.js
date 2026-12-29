/* Casa Roja: the drawn house. scene(at(hour)) gives the same view at any hour of the day */
const PH={water:'https://images.unsplash.com/photo-1760533534729-99400f7f4bd7?w=1600&q=80&fm=jpg',wall:'https://images.unsplash.com/photo-1579492450119-80542d516179?w=1600&q=80&fm=jpg',leaf:'https://images.unsplash.com/photo-1789302557554-cd305f6b0ae8?w=1600&q=80&fm=jpg',timber:'https://images.unsplash.com/photo-1621295693450-080546d2ec8e?w=1600&q=80&fm=jpg',stone:'https://images.unsplash.com/photo-1648639035105-6bce23c55b67?w=1600&q=80&fm=jpg'};
const TAU=Math.PI*2,rnd=s=>()=>(s=(s*16807)%2147483647)/2147483647;
const dot=(c,f,x,y,r,r2=r)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,r,r2,0,0,TAU);c.fill()};
/* palm drawing taken from the portfolio artwork */
function palm(c,x,y,h,col,seed=7,lean=0){
  const r=rnd(seed),tx=x+lean,ty=y-h,w=h*.03;c.fillStyle=c.strokeStyle=col;
  c.beginPath();c.moveTo(x-w,y);c.quadraticCurveTo(x+lean*.2-w*.4,y-h*.5,tx-w*.4,ty);c.lineTo(tx+w*.4,ty);c.quadraticCurveTo(x+lean*.2+w*.7,y-h*.5,x+w,y);c.fill();
  dot(c,col,tx,ty+h*.03,h*.045,h*.07);
  for(let i=0;i<19;i++){
    const a=-Math.PI*1.18+Math.PI*1.36*i/18+(r()-.5)*.12,l=h*(.3+r()*.12);
    const mx=tx+Math.cos(a)*l*.62,my=ty+Math.sin(a)*l*.72,ex=tx+Math.cos(a)*l*1.05,ey=ty+Math.sin(a)*l*.55+l*.42;
    c.lineWidth=h*.006;c.beginPath();c.moveTo(tx,ty);c.quadraticCurveTo(mx,my,ex,ey);c.stroke();
    c.lineWidth=h*.0055;
    for(let k=3;k<17;k++){const t=k/16,u=1-t,px=u*u*tx+2*u*t*mx+t*t*ex,py=u*u*ty+2*u*t*my+t*t*ey,q=h*.085*Math.sin(Math.PI*Math.min(1,t*.85+.12));
      const dx=Math.cos(a)>0?1:-1;c.beginPath();c.moveTo(px,py);c.lineTo(px+dx*q*.5,py+q);c.moveTo(px,py);c.lineTo(px+dx*q*.95,py-q*.1);c.stroke()}
  }
}
const pc={};const palmImg=(col,seed,lean)=>pc[col+seed]||(pc[col+seed]=(()=>{const c=document.createElement('canvas');c.width=1000;c.height=1200;palm(c.getContext('2d'),500,1200,1000,col,seed,lean);const b=atob(c.toDataURL().split(',')[1]);return URL.createObjectURL(new Blob([Uint8Array.from(b,q=>q.charCodeAt(0))],{type:'image/png'}))})());
/* the light through the day; everything between two hours is blended. dy roof shadow, side tower shadow (minus is left), n night */
const NIGHT={s0:'#081a1c',s1:'#12393a',word:'#f6e9d8',wash:'#24464f',wo:.86,dy:0,side:0,leaf:.2,lx:0,plant:'#06100f',d:1,lit:1,n:1,water:'#1c9c94',wa:.2,ground:'#b79f8a'};
const KF=[[4.5,NIGHT],
[6,{s0:'#c98f8a',s1:'#f3c7a4',word:'#0b0504',wash:'#c98a7c',wo:.6,dy:14,side:150,leaf:.6,lx:-80,plant:'#1f4541',d:.35,lit:.35,n:.1,water:'#e8b49c',wa:.35,ground:'#dfc0a4'}],
[7,{s0:'#f7dcc6',s1:'#fbeee0',word:'#0b0504',wash:'#ffc9a0',wo:.55,dy:26,side:120,leaf:.62,lx:-60,plant:'#23504c',d:0,lit:0,n:0,water:'#8fd0c4',wa:.25,ground:'#e6cdb4'}],
[13,{s0:'#f6e9d8',s1:'#f6e9d8',word:'#0b0504',wash:'#ffffff',wo:0,dy:104,side:0,leaf:.5,lx:0,plant:'#1c5450',d:0,lit:0,n:0,water:'#8fd0c4',wa:.12,ground:'#dfc6ab'}],
[17,{s0:'#f5dcba',s1:'#f8e6cc',word:'#0b0504',wash:'#ffd9a8',wo:.4,dy:52,side:-90,leaf:.62,lx:50,plant:'#24504a',d:0,lit:0,n:0,water:'#a5cdb8',wa:.2,ground:'#e0c4a2'}],
[19.5,{s0:'#e98a55',s1:'#f5c48a',word:'#470f0c',wash:'#e0703c',wo:.62,dy:18,side:-170,leaf:.8,lx:90,plant:'#3a1a17',d:1,lit:.55,n:0,water:'#ff9a75',wa:.42,ground:'#d9a878'}],
[20.2,{s0:'#4a2c3c',s1:'#c4603f',word:'#f6e9d8',wash:'#7d4a50',wo:.75,dy:4,side:-190,leaf:.5,lx:90,plant:'#1a1012',d:1,lit:.85,n:.35,water:'#b0675f',wa:.4,ground:'#c39478'}],
[21.2,NIGHT],[28.5,NIGHT]];
const hex=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),mix=(a,b,u)=>typeof a=='number'?+(a+(b-a)*u).toFixed(3):'#'+hex(a).map((v,i)=>Math.round(v+(hex(b)[i]-v)*u).toString(16).padStart(2,'0')).join('');
const GEO={wide:{cx:700,rx:640,ry:286,y0:430,r:52},tall:{cx:700,rx:232,ry:226,y0:306,r:38}};
/* the sun is up from 6 to 20, the moon from 20 to 6 */
function at(h,tall){h=((h%24)+24)%24;const q=h<4.5?h+24:h,i=KF.findIndex((k,j)=>q>=k[0]&&q<=KF[j+1]?.[0]),[a,A]=KF[i],[b,B]=KF[i+1],u=(q-a)/(b-a),t={h};for(const k in A)t[k]=mix(A[k],B[k],u);
 t.word=h>=19.75||h<6?'#f6e9d8':h>18?mix('#0b0504','#470f0c',(h-18)/1.75):'#0b0504';const g=GEO[tall?'tall':'wide'];t.moon=h>=20||h<6;t.p=t.moon?((h+4)%24)/10:(h-6)/14;t.x=+(g.cx-g.rx*Math.cos(Math.PI*t.p)).toFixed(1);t.y=+(g.y0-g.ry*Math.sin(Math.PI*t.p)).toFixed(1);t.g=g;t.up=Math.min(1,Math.min(t.p,1-t.p)/.03);
 t.sun=t.moon?'#f6e9d8':mix('#ff2314','#ff6a4a',Math.max(0,1-(h-6)/3));const m=Math.round(h*12)*5%1440;t.clock=`${m/60|0}:${String(m%60).padStart(2,'0')}`;return t}
const T={morning:at(7),midday:at(13),sunset:at(19.5),night:at(23)};
/* redraw by changing only what is different, so dragging stays smooth */
function morph(el,html){const d=document.createElement('template');d.innerHTML=html;const n=d.content.firstElementChild,a=[el,...el.querySelectorAll('*')],b=[n,...n.querySelectorAll('*')];if(a.length!=b.length){el.replaceWith(n);return n}
 b.forEach((x,i)=>{const o=a[i];for(const t of x.attributes)if(o.getAttribute(t.name)!==t.value)o.setAttribute(t.name,t.value);if(!x.children.length&&o.textContent!==x.textContent)o.textContent=x.textContent});return el}
let hid=0;
const STARS=(()=>{const r=rnd(11);return[...Array(90)].map(()=>`<circle cx="${-500+r()*2400|0}" cy="${-60+r()*440|0}" r="${(1+r()*1.6).toFixed(1)}" fill="#f6e9d8" opacity="${(.25+r()*.5).toFixed(2)}"/>`).join('')})();
const agave=(x,y,s,c)=>`<g transform="translate(${x} ${y}) scale(${s})" fill="${c}">${[-78,-60,-42,-24,-8,10,27,45,62,79].map((a,i)=>`<path transform="rotate(${a})" d="M-7 0Q-11 -${40+i%3*9} 0 -${88+i%3*14}Q11 -${40+i%3*9} 7 0Z"/>`).join('')}</g>`;
function scene(time,o={}){const t=typeof time=='object'?time:T[time],n=o.id||'h'+(++hid),R=(x,y,w,h,f,e='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${e}/>`,vb=o.box||'0 0 1400 1000';
const lamp='#ffcf87',mul='style="mix-blend-mode:multiply"';
const house=`<g id="${n}">
${R(-1500,592,1730,98,'#cdb196')}${R(1240,592,1660,98,'#cdb196')}${R(-1500,586,1730,9,'#e6d0b8')}${R(1240,586,1660,9,'#e6d0b8')}
${R(230,455,395,235,'#cf4039')}
<rect x="775" y="455" width="315" height="235" fill="#7d2620"/>${R(775,640,315,50,'#4b120f')}${R(888,492,78,98,'#f6e9d8')}<circle cx="927" cy="541" r="24" fill="#ff2314"/>
<path d="M815 634q0 -26 20 -26h84q20 0 20 26v24h-124z" fill="#1c615d"/>${R(808,628,138,34,'#2b827b')}${R(822,662,8,14,'#0b0504')}${R(926,662,8,14,'#0b0504')}
<path d="M1032 676V560" stroke="#0b0504" stroke-width="4"/><path d="M1010 562l10 -34h24l10 34z" fill="#f6e9d8"/>
${R(1090,455,150,235,'#a8312c')}${R(1122,520,70,170,'#470f0c')}
${[300,362,424].map(x=>R(x,500,24,150,'#2c0a08')).join('')}
<g clip-path="url(#${n}w)"><rect x="180" y="455" width="1100" height="${(t.dy+7).toFixed(1)}" fill="#2a0705" opacity="${t.dy?.5:0}"/><path d="M${t.side>0?775:625} 455h${t.side}v235h${-t.side}z" fill="#2a0705" opacity="${t.side?.5:0}"/></g>
${R(870,455,5,235,'#0b0504')}${R(980,455,5,235,'#0b0504')}${R(775,455,6,235,'#0b0504')}${R(1084,455,6,235,'#0b0504')}
<path d="M790 690L900 455h50L840 690z" fill="#fff" opacity="${(.09-.06*t.lit).toFixed(3)}"/>
${R(1222,455,13,235,'#c43a33')}
<path d="M180 462H1290L1262 474H208Z" fill="#3a0b08"/>${R(180,426,1110,38,'#d1433a')}${R(180,426,1110,6,'#ea6a57')}
${R(625,300,150,390,'#dc4a40')}${R(625,300,150,6,'#ea6a57')}${R(672,560,56,130,'#2c0a08')}${R(716,622,4,16,'#e3a55a')}
<image href="${PH.wall}" x="150" y="250" width="1160" height="773" preserveAspectRatio="xMidYMid slice" clip-path="url(#${n}t)" ${mul}/>
<image href="${PH.leaf}" x="${130+t.lx}" y="290" width="600" height="900" clip-path="url(#${n}l)" ${mul} opacity="${t.leaf}"/>
</g>`;
const light=`<g opacity="${t.lit}">${R(781,460,303,226,lamp,`opacity=".34"`)}<circle cx="1032" cy="552" r="210" fill="url(#${n}g)" clip-path="url(#${n}r)"/>${[300,362,424].map(x=>R(x,500,24,150,'#ffc06a')).join('')}${R(672,560,56,130,'#ffc06a','opacity=".85"')}<path d="M781 690H1084L1190 742H690Z" fill="url(#${n}f)"/></g>`;
const pool='M250 748H1150L1306 934H94Z';
return`<svg viewBox="${vb}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="The red house at ${t.clock}" ${o.at||''}><defs>
<linearGradient id="${n}s" gradientUnits="userSpaceOnUse" x1="0" y1="-100" x2="0" y2="620"><stop stop-color="${t.s0}"/><stop offset="1" stop-color="${t.s1}"/></linearGradient>
<radialGradient id="${n}g"><stop stop-color="#fff0c9" stop-opacity=".9"/><stop offset=".25" stop-color="#ffc46e" stop-opacity=".55"/><stop offset="1" stop-color="#ff9a45" stop-opacity="0"/></radialGradient>
<linearGradient id="${n}f" x2="0" y2="1"><stop stop-color="#ffbf6b" stop-opacity=".6"/><stop offset="1" stop-color="#ffbf6b" stop-opacity="0"/></linearGradient>
<radialGradient id="${n}p"><stop stop-color="#b8fff2" stop-opacity=".95"/><stop offset="1" stop-color="#2fd0c0" stop-opacity="0"/></radialGradient>
<linearGradient id="${n}d" x2="0" y2="1"><stop stop-color="#0c3c3c" stop-opacity=".55"/><stop offset=".5" stop-color="#0c3c3c" stop-opacity="0"/></linearGradient>
<clipPath id="${n}w"><path d="M230 455H625V300H775V455H1240V690H230Z"/></clipPath><clipPath id="${n}t"><path d="M230 464H625V300H775V690H728V560H672V690H230ZM1090 464H1240V690H1090Z"/></clipPath><clipPath id="${n}l"><path d="M230 464H625V690H230Z"/></clipPath><clipPath id="${n}r"><rect x="781" y="464" width="303" height="226"/></clipPath><clipPath id="${n}c"><path d="${pool}"/></clipPath></defs>
${R(-1500,-1500,4400,2300,`url(#${n}s)`)}
<g opacity="${t.n}">${STARS}</g>
${o.arc?`<path d="M${t.g.cx-t.g.rx} ${t.g.y0}A${t.g.rx} ${t.g.ry} 0 0 1 ${t.g.cx+t.g.rx} ${t.g.y0}" fill="none" stroke="${t.word}" stroke-width="2" stroke-dasharray="2 11" stroke-linecap="round" opacity=".6"/>`:''}
${o.sun===0?'':`<g class="sun" opacity="${t.up.toFixed(2)}"><circle cx="${t.x}" cy="${t.y}" r="${(o.arc?t.g.r:62)*(t.moon?.82:1)}" fill="${t.sun}"/>${o.arc?`<circle cx="${t.x}" cy="${t.y}" r="${t.g.r*(t.moon?.82:1)+13}" fill="#fff" fill-opacity="0" stroke="${t.sun}" stroke-width="3"/>${(()=>{const side=t.g.rx>300&&t.x>250&&t.x<1150;return`<text x="${side?t.x+t.g.r+32:t.x}" y="${side?t.y+11:t.y-t.g.r-28}" text-anchor="${side?'start':'middle'}" font-family="Inter Tight" font-weight="600" font-size="30" fill="${t.word}">${t.clock}</text>`})()}`:''}</g>`}
${o.word===0?'':t.g.rx<300?`<g font-family="Inter Tight" font-weight="600" font-size="99" fill="${t.word}" letter-spacing="-3.5"><text x="613" y="412" text-anchor="end">casa</text><text x="786" y="412">roja</text></g>`:`<g font-family="Inter Tight" font-weight="600" font-size="262" fill="${t.word}" letter-spacing="-9"><text x="609" y="402" text-anchor="end">casa</text><text x="792" y="402">roja</text></g>`}
${[['#1c5450',1-t.d],['#120b0b',t.d]].map(([c,a])=>`<g opacity="${a.toFixed(2)}"><image href="${palmImg(c,5,-30)}" x="1168" y="236" width="380" height="456"/><image href="${palmImg(c,9,40)}" x="-38" y="384" width="256" height="308"/></g>`).join('')}
${R(-1500,690,4400,1900,t.ground)}${R(-1500,690,4400,5,'#0b0504','opacity=".18"')}
${house}
<g>${agave(262,694,.62,t.plant)}${agave(560,694,.5,t.plant)}${agave(1306,694,.8,t.plant)}${agave(88,694,.72,t.plant)}</g>
<g ${mul}><path d="M180 690H1290V700H180Z" fill="#470f0c" opacity=".35"/></g>
<path d="M236 738H1164L1334 948H66Z" fill="#f3e2cd"/><path d="${pool}" fill="${t.water}"/>
<g clip-path="url(#${n}c)"><image href="${PH.water}" x="80" y="700" width="1240" height="698" preserveAspectRatio="none" transform="translate(0 374) scale(1 .5)"/><path d="${pool}" fill="${t.water}" opacity="${t.wa}"/>
<use href="#${n}" transform="translate(0 1159) scale(1 -.6)" opacity=".5"/><path d="${pool}" fill="url(#${n}d)"/></g>
<rect x="-1500" y="-300" width="4400" height="2900" fill="${t.wash}" opacity="${t.wo}" ${mul} clip-path="url(#${n}m)"/><clipPath id="${n}m"><path d="M-1500 590H230V464H180V426H625V300H775V426H1290V464H1240V590H2900V2600H-1500Z"/></clipPath>
<g opacity="${t.n}" clip-path="url(#${n}c)"><ellipse cx="420" cy="860" rx="330" ry="120" fill="url(#${n}p)"/><ellipse cx="980" cy="860" rx="330" ry="120" fill="url(#${n}p)"/><path d="M800 748H1066L1090 934H790Z" fill="#ffbf6b" opacity=".22"/></g>
${light}${o.over||''}${o.hit?`<circle class="hit" cx="${t.x}" cy="${t.y}" r="${t.g.r+16}" fill="#fff" fill-opacity="0"/>`:''}</svg>`}

/* the rooms: name, best hour, what happens there, drawing */
const ROOMS={
living:['Living room',19.5,'The whole wall slides open to the pool. At half past seven the sun comes in flat and the room turns orange.'],
kitchen:['Kitchen',7,'Three tall windows catch the first sun, so breakfast has stripes across it.'],
bedroom:['Bedroom',7,'It faces east on purpose. You won’t need an alarm.'],
study:['Study',13,'Dark green walls and one square window. It stays cool when the rest of the house is hot.'],
bath:['Bath',13,'The light comes from above, straight down on the water, for about an hour a day.'],
tower:['Tower',13,'The front door, a skylight, and the stairs up to the roof.'],
pool:['Pool',23,'Lit from inside after dark. The house is on the water twice.']};
function room(id,t,o={}){const n='r'+(++hid),R=(x,y,w,h,f,e='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${e}/>`,mul='style="mix-blend-mode:multiply"',A=`class="${o.cls||''}" preserveAspectRatio="xMidYMid slice"`;
if(id=='pool')return scene(t,{word:0,box:'60 372 1280 731',at:A});
const W=(x,y,w,h,m=[],hz=.62)=>`<g><clipPath id="${n}w${x}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath><g clip-path="url(#${n}w${x})">${R(x,y,w,h,`url(#${n}s)`)}<g opacity="${t.n}">${[...Array(9)].map((_,i)=>`<circle cx="${x+w*((i*.37+.1)%1)}" cy="${y+h*((i*.23+.06)%.5)}" r="2" fill="#f6e9d8"/>`).join('')}</g><circle cx="${x+w*(.12+.76*t.p)}" cy="${y+h*(.62-.42*Math.sin(Math.PI*t.p))}" r="${Math.min(46,w*.3)}" fill="${t.sun}"/>${R(x,y+h*hz,w,h,'#cdb196')}${R(x,y+h*hz,w,7,'#e6d0b8')}${R(x,y+h*.88,w,h,t.ground)}${hz>1?'':agave(x+w*.78,y+h*.9,Math.min(1.1,w/260),t.plant)}${R(x,y+h*hz,w,h,t.wash,`opacity="${t.wo}" ${mul}`)}</g>${m.map(v=>R(x+w*v-3,y,6,h,'#0b0504')).join('')}<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="#0b0504" stroke-width="8"/></g>`;
const k=(t.h-13)*-26,op=(1-t.n)*(t.wo>.6?.55:.62),beam=t.h>17?'#ffb070':t.h<9?'#ffe0b8':'#fff6e4';
/* a window's light lands on the floor and slides through the day */
const L=(x,w,y=640,d=150)=>`<path d="M${x+k*.4} ${y}h${w}l${k} ${d}h${-w}z" fill="${beam}" opacity="${t.moon?0:op.toFixed(2)}"/>`;
const G=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="url(#${n}g)" opacity="${t.lit}"/>`;
const D={
living:{c:'#cf4039',f:'#c79a72',b:()=>`${R(96,170,210,260,'#f6e9d8')}<circle cx="201" cy="292" r="66" fill="#ff2314"/>`,w:()=>W(420,96,880,524,[.333,.667]),l:()=>L(440,840),
 m:()=>`<ellipse cx="640" cy="716" rx="430" ry="42" fill="#942a27"/><path d="M340 520q0-54 46-54h420q46 0 46 54v70H340z" fill="#1c615d"/>${R(310,560,574,104,'#2b827b','rx="16"')}<path d="M596 560v52" stroke="#1c615d" stroke-width="5"/>${R(350,664,16,34,'#0b0504')}${R(828,664,16,34,'#0b0504')}<path d="M1010 690v-44h210v44" fill="none" stroke="#0b0504" stroke-width="10"/>${R(990,632,250,18,'#6b2a17')}${agave(1120,634,.62,'#1c5450')}<path d="M212 716V470" stroke="#0b0504" stroke-width="7"/><path d="M164 474l20-66h56l20 66z" fill="#f6e9d8"/>`,g:()=>G(212,450,300)},
kitchen:{c:'#f0dfca',f:'#b98a66',b:()=>R(820,150,460,16,'#6b2a17')+R(820,268,460,16,'#6b2a17')+[850,905,960,1050,1105,1190].map((x,i)=>R(x,150-[54,70,46,62,62,40][i],38,[54,70,46,62,62,40][i],['#942a27','#1c615d','#e3a55a','#8fd0c4','#8fd0c4','#ff2314'][i],'rx="6"')).join('')+[870,960,1060,1170].map((x,i)=>`<path d="M${x} 268v-${[40,26,40,26][i]}h52v${[40,26,40,26][i]}z" fill="${['#1c615d','#942a27','#c79a72','#1c615d'][i]}"/>`).join('')+R(780,430,540,20,'#942a27')+R(790,450,520,172,'#cf4039')+[960,1130].map(x=>R(x,450,4,172,'#942a27')).join(''),w:()=>[130,320,510].map(x=>W(x,90,120,470)).join(''),l:()=>[130,320,510].map(x=>L(x,120)).join(''),
 m:()=>`${R(250,540,800,26,'#d3c5b3')}${R(280,566,740,170,'#b8a895')}<path d="M520 540q-70 0-78-46h156q-8 46-78 46z" fill="#1c615d"/>${[480,520,560].map((x,i)=>`<circle cx="${x}" cy="${484-(i==1?20:0)}" r="25" fill="#f08a2c"/>`).join('')}${R(800,462,44,78,'#942a27','rx="8"')}<path d="M844 478h20v36h-20" fill="none" stroke="#942a27" stroke-width="8"/>${[470,820].map(x=>`<path d="M${x} 0v250" stroke="#0b0504" stroke-width="4"/><path d="M${x-52} 292q6-46 52-46t52 46z" fill="#ff2314"/>`).join('')}${[380,860].map(x=>`${R(x-46,646,92,14,'#0b0504')}<path d="M${x-34} 660l-14 116M${x+34} 660l14 116" stroke="#0b0504" stroke-width="7"/>`).join('')}`,g:()=>G(470,300,210)+G(820,300,210)},
bedroom:{c:'#eec0a6',f:'#c79a72',b:()=>'',w:()=>W(120,120,430,420,[.5]),l:()=>L(140,400),
 m:()=>`${R(690,400,600,190,'#942a27','rx="14"')}${R(720,540,560,110,'#fffaf2','rx="14"')}${R(740,486,190,76,'#fffaf2','rx="26"')}${R(950,486,190,76,'#f6e9d8','rx="26"')}<path d="M720 590h560v74H720z" fill="#1c615d"/><path d="M720 590h560v14H720z" fill="#2b827b"/>${R(740,664,16,30,'#0b0504')}${R(1244,664,16,30,'#0b0504')}${R(590,560,80,110,'#6b2a17')}<path d="M630 560v-60" stroke="#0b0504" stroke-width="6"/><circle cx="630" cy="478" r="34" fill="#f6e9d8"/><path d="M100 104v470q46-20 40-470zM574 104v470q-46-20-40-470z" fill="#fffaf2" opacity=".85"/>${R(80,96,512,10,'#0b0504')}`,g:()=>G(630,478,260)},
study:{c:'#1c615d',f:'#8a5a3c',b:()=>[130,250,370].map(y=>R(820,y+70,460,12,'#6b2a17')).join('')+[130,250,370].map((y,j)=>[...Array(13)].map((_,i)=>(i+j*3)%7==6?'':R(832+i*34,y+70-(44+(i*17+j*11)%26),28,44+(i*17+j*11)%26,['#f6e9d8','#942a27','#e3a55a','#cf4039','#8fd0c4'][(i*3+j)%5])).join('')).join(''),w:()=>W(200,120,360,360),l:()=>L(220,340),
 m:()=>`${R(180,560,620,20,'#c79a72')}<path d="M210 580v150M770 580v150" stroke="#0b0504" stroke-width="10"/><path d="M280 560h140l-18-12h-104z" fill="#f6e9d8"/><path d="M660 560v-70l-60-60" fill="none" stroke="#0b0504" stroke-width="7"/><path d="M566 452l40-54 40 30-24 50z" fill="#ff2314"/><path d="M430 640q0-24 24-24h110q24 0 24 24v26H430z" fill="#cf4039"/><path d="M450 616v-96q0-16 16-16h86q16 0 16 16v96" fill="#cf4039"/><path d="M509 666v50M460 740l49-28 49 28" fill="none" stroke="#0b0504" stroke-width="8"/>${agave(1180,668,.95,'#8fd0c4')}<path d="M1130 660h100l-14 88h-72z" fill="#f6e9d8"/>`,g:()=>G(592,456,250)},
bath:{c:'#a9d6cb',f:'#e6d0b8',b:()=>[...Array(12)].map((_,i)=>R(i*118,0,2,610,'#7dbdb0')).join('')+[...Array(6)].map((_,i)=>R(0,i*102,1400,2,'#7dbdb0')).join('')+`<circle cx="1110" cy="300" r="104" fill="#f6e9d8"/><circle cx="1110" cy="300" r="92" fill="#d6ebe5"/>${R(970,480,280,20,'#6b2a17')}<path d="M1046 480q4-46 64-46t64 46z" fill="#fffaf2"/><path d="M1110 434v-34h34" fill="none" stroke="#0b0504" stroke-width="7"/>`,w:()=>W(330,0,470,84,[],3),l:()=>`<path d="M330 84H800L${860+k} 760H${270+k}Z" fill="${beam}" opacity="${t.moon?0:(op*.6).toFixed(2)}"/>`,
 m:()=>`<path d="M250 520h620q0 170-110 170H360q-110 0-110-170z" fill="#cf4039"/>${R(232,500,656,26,'#dc4a40','rx="13"')}<path d="M262 512h596" stroke="#8fd0c4" stroke-width="8"/>${R(400,690,20,34,'#0b0504')}${R(700,690,20,34,'#0b0504')}<path d="M150 724V360h46" fill="none" stroke="#0b0504" stroke-width="8"/><path d="M196 360v40" stroke="#0b0504" stroke-width="14"/><path d="M900 610h70v114h-70z" fill="#6b2a17"/><path d="M905 610q30-50 62 0z" fill="#fffaf2"/>${agave(1240,700,1.1,'#1c5450')}`,g:()=>G(1110,300,240)},
tower:{c:'#dc4a40',f:'#c79a72',b:()=>'',w:()=>W(520,0,360,84,[],3),l:()=>`<path d="M520 84H880L${1010+k} 800H${390+k}Z" fill="${beam}" opacity="${t.moon?0:(op*.55).toFixed(2)}"/>`,
 m:()=>`${[...Array(9)].map((_,i)=>R(760+i*66,632-i*62,170,20,i%2?'#f6e9d8':'#f0dfca')).join('')}<path d="M770 520L1330-20" stroke="#0b0504" stroke-width="8"/>${[...Array(8)].map((_,i)=>`<path d="M${800+i*66} ${632-i*62}V${492-i*63.6}" stroke="#0b0504" stroke-width="4"/>`).join('')}${R(180,250,220,370,'#2c0a08')}${R(200,270,180,350,'#6b2a17')}<circle cx="356" cy="452" r="8" fill="#e3a55a"/><path d="M700 0v330" stroke="#0b0504" stroke-width="4"/><circle cx="700" cy="370" r="46" fill="#f6e9d8"/><path d="M470 690h90l-12 72h-66z" fill="#1c615d"/>${agave(515,696,.9,'#0f3a37')}`,g:()=>G(700,370,340)}}[id];
return`<svg viewBox="0 0 1400 800" ${A} role="img" aria-label="${ROOMS[id][0]} at ${t.clock}"><defs><linearGradient id="${n}s" x2="0" y2="1"><stop stop-color="${t.s0}"/><stop offset="1" stop-color="${t.s1}"/></linearGradient><radialGradient id="${n}g"><stop stop-color="#fff0c9" stop-opacity=".95"/><stop offset=".25" stop-color="#ffc46e" stop-opacity=".5"/><stop offset="1" stop-color="#ff9a45" stop-opacity="0"/></radialGradient></defs>
${R(0,0,1400,620,D.c)}${id=='living'||id=='tower'?`<image href="${PH.wall}" width="1400" height="934" ${mul} preserveAspectRatio="none" clip-path="inset(0 0 314px 0)"/>`:''}${R(0,620,1400,180,D.f)}${R(0,612,1400,8,'#0b0504','opacity=".25"')}${D.b()}${D.l()}${D.m0?D.m0():''}
<g ${mul}>${R(0,0,1400,800,t.wash,`opacity="${(t.wo*.6).toFixed(2)}"`)}</g>${D.w()}<g>${D.m()}</g><g ${mul}>${R(0,440,1400,360,t.wash,`opacity="${(t.n*.55).toFixed(2)}"`)}</g>${D.g()}</svg>`}
