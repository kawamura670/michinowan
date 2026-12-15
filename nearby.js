// The map and distance calculations stay on the device. Never persist GPS fixes.
(()=>{
  const el=id=>document.getElementById(id);
  const root=document.createElement("section");
  root.id="nearby";
  el("tab-map").prepend(root);
  root.innerHTML=`<style>
  #nearby{scroll-margin-top:64px;padding:16px;margin:14px auto;max-width:760px;color:#143f35;background:white;border-radius:20px}
  #nearby header,#nearby .n-grid,#nearby .n-row{display:flex;gap:8px;align-items:center;justify-content:space-between}
  #nearby .n-grid{flex-wrap:wrap;margin:10px 0}
  #nearby h2{font-size:19px}
  #nearby button,#nearby select,#nearby input[type=search]{font:600 14px system-ui;cursor:pointer;border:1px solid #ceded6;border-radius:12px;background:#f5faf6;color:#124e39;padding:9px;min-height:42px;min-width:0}
  #nearby button:disabled,#nearby select:disabled{opacity:.56}
  #nearby #n-gps,#nearby #n-next{background:#14563e;color:white}
  #nearby select{flex:1}
  #nearby #n-q{width:100%;font-size:16px;cursor:text}
  #nearby label{font-size:13px;padding:7px 9px;border-radius:10px;background:#f5f7f3;display:flex;gap:5px;align-items:center}
  #nearby label:has(:checked){background:#d2efdd}
  #nearby input{accent-color:#12634a}
  #nearby #n-filters{justify-content:flex-start;gap:5px}
  #nearby p,#nearby details{font-size:12px;line-height:1.6;margin:8px 0}
  #nearby .n-board{position:relative}
  #nearby canvas{background:#e0eff3;border-radius:16px;display:block;width:100%;height:clamp(250px,37vh,400px);touch-action:none}
  #nearby .n-tools{position:absolute;right:8px;top:8px;display:grid;gap:4px}
  #nearby .n-tools button{background:white;font-size:16px;box-shadow:0 1px 4px #16372920}
  #nearby .n-row{width:100%;text-align:left;background:white;border:none;border-radius:0;border-bottom:1px solid #dee9e1;padding:12px 3px;line-height:1.5}
  #nearby small{display:block;font-size:12px;color:#526c60;font-weight:400}
  #nearby .n-row b{white-space:nowrap;font-size:13px}
  #nearby #n-next{width:100%;margin-top:8px}
  #nearby a{color:#14563e}
  #nearby [hidden]{display:none}
  </style>
  <header><h2>道の駅マップ</h2><button id="n-reset">条件をクリア</button></header>
  <p>無料で全国を検索。現在地はボタンを押したときだけ取得し、端末内で直線距離の計算と表示に使います。</p>
  <div class="n-grid"><button id="n-gps">現在地から探す</button><select id="n-radius" aria-label="検索半径" disabled><option value="0">距離指定なし</option>${[10,30,50].map(k=>`<option value="${k}">${k} km以内</option>`).join("")}</select></div>
  <div class="n-grid"><small role="status" id="n-status">位置情報なしでも検索できます</small><button hidden id="n-clear">位置を消去</button></div>
  <input type="search" id="n-q" aria-label="駅名または市区町村" placeholder="駅名・市区町村を入力">
  <div class="n-grid"><select id="n-pref" aria-label="都道府県"><option value="">全国</option>${PREF_ORDER.map(p=>`<option>${p}</option>`).join("")}</select>
  <select id="n-visit" aria-label="訪問状況"><option value="">すべての駅</option><option value="new">未訪問</option><option value="done">訪問済み</option><option value="fav">お気に入り</option></select></div>
  <div id="n-filters" class="n-grid">${["駅併設のドッグラン","大型犬対応","サイズ別","無料ドッグラン"].map((s,i)=>`<label><input type="checkbox" id="n-f${i}">${s}</label>`).join("")}</div>
  <p>絞り込みは公式案内を確認した併設駅が対象です。</p><a class="dog-map-link" id="n-run" target="_blank" rel="noopener noreferrer"></a>
  <div class="n-board"><canvas id="n-map" aria-label="道の駅の概略図。下の一覧からも駅を選べます"></canvas>
  <div class="n-tools"><button id="n-in" aria-label="拡大">＋</button><button id="n-out" aria-label="縮小">−</button><button id="n-fit">全体</button></div></div>
  <p>🟢 未訪問　🟠 訪問済み　🔵 現在地<br>数字をタップして拡大、点をタップして駅の詳細へ。</p>
  <details><summary>地図の範囲と出典</summary><p id="n-info"></p>
  座標は日本語版Wikipediaの各記事の執筆者による位置情報を抽出・丸め処理（2026年12月、<a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a>）。むつざわは施設公式案内。境界はNatural Earthを簡略化した概略図です。<a href="stations-map.json" target="_blank" rel="noopener">地図データ</a></details>
  <strong id="n-count" aria-live="polite"></strong><div id="n-list"></div>
  <button id="n-next" hidden>さらに表示</button>`;
  const canvas=el("n-map"),ctx=canvas.getContext("2d");
  let points={},land=[],origin=null,request=0,rows=[],page=30,markers=[];
  let cx=0,cy=0,scale=10,w=0,h=0;
  const rad=Math.PI/180;
  const project=(lat,lon)=>[lon,-Math.asinh(Math.tan(Math.max(-85,Math.min(85,lat))*rad))/rad];
  function km([a,b],[c,d]){
    const k=Math.sin((c-a)*rad/2)**2+Math.cos(a*rad)*Math.cos(c*rad)*Math.sin((d-b)*rad/2)**2;
    return 12742*Math.asin(Math.sqrt(Math.min(1,k)));
  }
  const pretty=s=>s.normalize("NFKC").toLowerCase().replace(/[\s・]/g,"");
  function filter(){
    const q=pretty(el("n-q").value),pref=el("n-pref").value,visit=el("n-visit").value;
    const area=[pref,el("n-q").value.trim()].filter(Boolean).join(" ");
    el("n-run").href=dogMap(area||"現在地周辺");
    el("n-run").textContent=(area||"現在地周辺")+"のドッグランをGoogle マップで探す ↗";
    const radius=origin?Number(el("n-radius").value):0;
    const checks=[0,1,2,3].map(i=>el("n-f"+i).checked);
    const fav=new Set(travel.read().favorites);
    rows=[];
    for(const st of MICHINOEKI_DATA){
      if(pref&&pref!==st.pref||q&&!pretty(st.name+st.location+st.pref).includes(q))continue;
      const done=!!getVisitInfo(st.id)?.visited,dog=getStationFacilities(st).dog;
      if(visit==="new"&&done||visit==="done"&&!done||visit==="fav"&&!fav.has(st.id))continue;
      if(checks[0]&&!dog.hasRun||checks[1]&&!dog.largeDog||checks[2]&&!dog.separated||checks[3]&&dog.fee!=="無料")continue;
      const p=points[st.id],distance=origin&&p?km(origin,p):Infinity;
      if(radius&&distance>radius)continue;
      rows.push({st,done,dog,distance,xy:p?project(...p):null});
    }
    if(origin)rows.sort((a,b)=>a.distance-b.distance);
    page=30;list();fit();
  }
  function list(){
    const mapped=rows.filter(r=>r.xy).length;
    el("n-count").textContent=rows.length?`${rows.length}駅　地図上 ${mapped}駅${origin?" · 直線距離順":""}`:"確認できた駅がありません。未調査の駅もあります。条件を広げてください。";
    el("n-list").innerHTML=rows.slice(0,page).map(({st,distance,done,xy,dog})=>{
      const tags=[done?"訪問済み":"未訪問",dog.hasRun?"ドッグラン":"",dog.largeDog?"大型犬可":"",dog.fee==="無料"?"無料":"",xy?"":"位置未確認"].filter(Boolean);
      return `<button class="n-row" data-id="${st.id}"><span>${escapeHtml(st.name)}<small>${st.pref} ${escapeHtml(st.location)} · ${tags.join(" / ")}</small></span><b>${Number.isFinite(distance)?distance.toFixed(1)+" km":""} ›</b></button>`;
    }).join("");
    el("n-next").hidden=rows.length<=page;
  }
  el("n-list").onclick=e=>{
    const btn=e.target.closest("[data-id]");
    if(btn) openStationDetail(Number(btn.dataset.id));
  };
  el("n-next").onclick=()=>{page+=30;list();};
  function fit(selection=rows){
    w=canvas.clientWidth;h=canvas.clientHeight;if(!w||!h)return;
    const dpr=Math.min(devicePixelRatio||1,3);
    canvas.width=w*dpr;canvas.height=h*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
    const coords=selection.filter(r=>r.xy).map(r=>r.xy);
    if(!coords.length)coords.push(project(24,123),project(46,146));
    const xs=coords.map(p=>p[0]),ys=coords.map(p=>p[1]);
    const lo=Math.min(...xs),hi=Math.max(...xs),top=Math.min(...ys),bottom=Math.max(...ys);
    scale=Math.min(2200,(w-96)/Math.max(.01,hi-lo),(h-56)/Math.max(.01,bottom-top));
    cx=(hi+lo)/2+18/scale;cy=(top+bottom)/2;
    draw();
  }
  const pixel=([x,y])=>[(x-cx)*scale+w/2,(y-cy)*scale+h/2];
  function dot(x,y,r,color){
    ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();ctx.strokeStyle="#fff";ctx.lineWidth=2;ctx.stroke();
  }
  function draw(){
    ctx.clearRect(0,0,w,h);
    ctx.fillStyle="#faf9e9";ctx.strokeStyle="#b5c7b1";ctx.lineWidth=1;
    for(const ring of land){
      ctx.beginPath();
      for(const p of ring)ctx.lineTo(...pixel(p));
      ctx.closePath();ctx.fill();ctx.stroke();
    }
    // Use a local scale bar because Mercator distances vary with latitude.
    const kmPerPixel=111.195/Math.cosh(cy*rad)/scale;
    const kmStep=[0.1,0.2,0.5,1,2,5,10,20,50,100,200,500,1000].filter(d=>d/kmPerPixel<=84).pop()||0.1;
    const step=kmStep/kmPerPixel;
    ctx.beginPath();ctx.strokeStyle="rgba(70,117,109,.12)";
    for(let x=(w/2-cx*scale)%step;x<w;x+=step){ctx.moveTo(x,0);ctx.lineTo(x,h);}
    for(let y=(h/2-cy*scale)%step;y<h;y+=step){ctx.moveTo(0,y);ctx.lineTo(w,y);}
    ctx.stroke();
    ctx.fillStyle="#294c46";ctx.font="bold 11px system-ui";ctx.textAlign="left";
    ctx.fillText(kmStep+" km",12,h-18);ctx.fillRect(12,h-11,step,2);
    markers=[];
    for(const row of rows){
      if(!row.xy)continue;
      const [x,y]=pixel(row.xy);
      if(x<0||y<0||x>w||y>h)continue;
      // Combine markers until all touch targets are separate.
      const m={x,y,items:[row]};
      let i;
      while((i=markers.findIndex(a=>Math.hypot(a.x-m.x,a.y-m.y)<35))!==-1){
        const a=markers.splice(i,1)[0],n=a.items.length,k=m.items.length;
        m.x=(a.x*n+m.x*k)/(n+k);m.y=(a.y*n+m.y*k)/(n+k);
        m.items.push(...a.items);
      }
      markers.push(m);
    }
    if(markers.length<14){
      ctx.font="bold 11px system-ui";ctx.textAlign="center";ctx.textBaseline="middle";
      const labels=[];
      for(const m of markers){
        const st=m.items[0].st;
        const label=m.items.length===1?st.name:m.items.every(a=>a.st.pref===st.pref)?st.pref:"";
        if(!label)continue;
        const width=Math.min(130,ctx.measureText(label).width)+10;
        const x=Math.max(width/2,Math.min(w-width/2,m.x)),y=m.y+26;
        if(y>h-15||markers.some(a=>Math.abs(a.y-y)<23&&Math.abs(a.x-x)<width/2+15)
           ||labels.some(a=>Math.abs(a.y-y)<18&&Math.abs(a.x-x)<(width+a.width)/2))continue;
        labels.push({x,y,width});
        ctx.fillStyle="#ffffffeb";ctx.fillRect(x-width/2,y-9,width,18);
        ctx.fillStyle="#14473b";ctx.fillText(label,x,y,130);
      }
    }
    ctx.textAlign="center";ctx.textBaseline="middle";ctx.font="bold 12px system-ui";
    for(const m of markers){
      const n=m.items.length;
      dot(m.x,m.y,n>1?15:9,n>1?"#154336":m.items[0].done?"#d67d24":"#27965c");
      if(n>1){ctx.fillStyle="white";ctx.fillText(n,m.x,m.y);}
    }
    if(origin)dot(...pixel(project(...origin)),6,"#1365ec");
  }
  function zoom(f){scale=Math.min(18000,Math.max(4,scale*f));draw();}
  el("n-in").onclick=()=>zoom(2);
  el("n-out").onclick=()=>zoom(.5);
  el("n-fit").onclick=filter;
  let drag;
  canvas.onpointerdown=e=>{
    canvas.setPointerCapture(e.pointerId);
    drag={x:e.clientX,y:e.clientY,cx,cy};
  };
  canvas.onpointermove=e=>{
    if(!drag)return;
    cx=drag.cx-(e.clientX-drag.x)/scale;cy=drag.cy-(e.clientY-drag.y)/scale;draw();
  };
  canvas.onpointercancel=()=>drag=null;
  canvas.onpointerup=e=>{
    const start=drag;drag=null;
    if(!start||Math.hypot(e.clientX-start.x,e.clientY-start.y)>7)return;
    const dist=m=>Math.hypot(m.x-e.offsetX,m.y-e.offsetY);
    const m=markers.filter(m=>dist(m)<21).sort((a,b)=>dist(a)-dist(b))[0];
    if(!m)return;
    if(m.items.length===1){openStationDetail(m.items[0].st.id);return;}
    if(scale>=18000){
      rows=m.items;page=30;list();el("n-count").scrollIntoView({block:"center"});return;
    }
    const prev=scale;
    fit(m.items);
    if(scale<=prev)zoom(prev*2/scale);
  };
  new ResizeObserver(()=>fit()).observe(canvas);
  function clearGPS(message){
    request++;origin=null;el("n-radius").value="0";el("n-radius").disabled=true;
    el("n-clear").hidden=true;el("n-gps").disabled=false;
    el("n-status").textContent=message;filter();
  }
  el("n-clear").onclick=()=>clearGPS("現在地を消去しました。");
  el("n-gps").onclick=()=>{
    if(!navigator.geolocation||!window.isSecureContext)return clearGPS("現在地を利用できません。地域を選択してください。");
    const id=++request;
    el("n-gps").disabled=true;el("n-clear").hidden=false;el("n-status").textContent="現在地を確認中…";
    const fail=err=>{
      if(id===request)clearGPS(err.code===1?"位置情報がオフです。地域を選ぶか、ブラウザの設定で許可してください。":"現在地を取得できませんでした。地域で検索できます。");
    };
    try{
      navigator.geolocation.getCurrentPosition(({coords})=>{
        if(id!==request)return;
        origin=[coords.latitude,coords.longitude];
        el("n-radius").disabled=false;el("n-radius").value="30";
        el("n-gps").disabled=false;
        el("n-status").textContent=`測位精度 約${Math.round(coords.accuracy)}m · 道のりとは異なります`;
        el("n-pref").value="";el("n-q").value="";
        filter();
      },fail,{timeout:12000,maximumAge:0,enableHighAccuracy:true});
    }catch{fail({});}
  };
  el("n-reset").onclick=()=>{
    root.querySelectorAll("select").forEach(s=>s.selectedIndex=0);
    root.querySelectorAll("input[type=checkbox]").forEach(c=>c.checked=false);
    el("n-q").value="";filter();
  };
  root.oninput=filter;
  window.addEventListener("pagehide",()=>clearGPS("現在地は保存していません。"));
  function open(){
    switchTab("map");root.scrollIntoView({block:"start"});
  }
  el("n-open").onclick=open;
  el("n-open").disabled=false;
  document.addEventListener("click",e=>{
    if(e.target.closest('[data-tab="map"],#j-toggle,#station-detail-close,#station-detail-save'))filter();
  });
  window.addEventListener("journey-update",filter);
  filter();el("n-gps").disabled=true;
  async function loadMap(){
    try{
      const res=await fetch("stations-map.json?v=1");
      if(!res.ok)throw Error();
      const data=await res.json();
      el("n-gps").disabled=false;
      points=data.points;land=data.land.map(r=>r.map(([lon,lat])=>project(lat,lon)));
      const count=Object.keys(points).length;
      el("n-info").textContent=`全${MICHINOEKI_DATA.length}駅のうち${count}駅に概略座標があります。位置未確認の${MICHINOEKI_DATA.length-count}駅は半径指定時に除外します。到着前に公式情報をご確認ください。`;
      function source(){
        const target=el("n-source"),p=points[_detailStationId];
        if(!target||target.childNodes.length)return;
        if(!p){target.textContent="位置未確認。経路の目的地をご確認ください。";return;}
        const link=document.createElement("a");
        link.href=p[2]?"https://ja.wikipedia.org/?curid="+p[2]:"https://mutsuzawa-swt.jp/";
        link.target="_blank";link.rel="noopener";
        link.textContent="概略位置の出典 ↗";target.append(link);
      }
      window.addEventListener("station-open",source);source();
      filter();
    }catch{
      el("n-status").textContent="地図の読み込みに失敗しました。再読み込みするか駅名で検索してください。";
      el("n-gps").disabled=true;
    }
  }
  loadMap();
})();
