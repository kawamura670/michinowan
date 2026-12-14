// Travel tools use existing visit records without duplicating or modifying them.
const travel=(()=>{
  const key="michinowan_trip_v1";
  const el=id=>document.getElementById(id);
  const sizes=["","小型犬","中型犬","大型犬","その他"];
  const empty=()=>({name:"",breed:"",birthday:"",size:"",photo:"",favorites:[]});
  function valid(t){
    return isPlainObject(t)&&["name","breed","birthday","size","photo"].every(k=>typeof t[k]==="string")
      &&t.name.length<=22&&t.breed.length<=32&&sizes.includes(t.size)
      &&(!t.birthday||/^\d{4}-\d{2}-\d{2}$/.test(t.birthday))
      &&(!t.photo||t.photo.length<900000&&safeImageDataUrl(t.photo)===t.photo)
      &&Array.isArray(t.favorites)&&t.favorites.every(Number.isSafeInteger);
  }
  function read(){
    try{
      const data=JSON.parse(localStorage.getItem(key));
      if(valid(data)) return data;
    }catch{}
    return empty();
  }
  function save(data){
    if(!valid(data)){alert("プロフィールの入力や写真を確認してください。");return false;}
    try{localStorage.setItem(key,JSON.stringify(data));return true;}
    catch{alert("保存できません。端末の空き容量をご確認ください。");return false;}
  }
  function panel(title,body){
    const dialog=el("trip-dialog");
    el("trip-title").textContent=title;
    el("trip-content").innerHTML=body;
    if(!dialog.open) dialog.showModal();
    dialog.scrollTop=0;
  }
  function portrait(t){
    return t.photo?`<img class="j-face" src="${t.photo}" alt="愛犬">`:'<span class="j-face">🐶</span>';
  }
  const prefCount=s=>Object.values(s.prefStats).filter(p=>p.visited>0).length;
  function home(s){
    const t=read();
    el("journey").innerHTML=`<div class="j-pass">
      <div class="j-top">MICHI NO WAN　/　旅日誌<button id="j-edit">${t.name?"編集":"愛犬を登録"}</button></div>
      <div class="j-pet">${portrait(t)}<div><h2>${escapeHtml(t.name||"うちの子")}の旅日誌</h2>
      <small>${escapeHtml(getLevel(s.visited).title)}　·　全${s.total}駅</small></div></div>
      <div class="j-counts"><span><strong>${s.visited}</strong>訪問駅</span><span><strong>${prefCount(s)}</strong>都道府県</span><span><strong>${s.photoCount}</strong>旅の写真</span></div></div>
      <div class="trip-links"><button id="j-passport">旅犬パスポート</button><button id="j-favs">♡ お気に入り　${t.favorites.length}</button><button id="j-share">旅の思い出カードを作る</button></div>`;
    el("j-edit").onclick=edit;
    el("j-favs").onclick=favorites;
    el("j-passport").onclick=()=>card(false);
    el("j-share").onclick=()=>card(true);
  }
  async function compress(file){
    const image=await createImageBitmap(file);
    const c=document.createElement("canvas");
    c.width=c.height=720;
    const w=Math.min(image.width,image.height);
    c.getContext("2d").drawImage(image,(image.width-w)/2,(image.height-w)/2,w,w,0,0,720,720);
    image.close();
    return c.toDataURL("image/jpeg",0.82);
  }
  function edit(){
    const t=read();
    panel("愛犬のプロフィール",`<form id="j-form">
      <div id="j-preview">${portrait(t)}</div>
      <label>写真（中央を正方形に切り抜きます）<input type="file" accept="image/*" id="j-file"></label>
      <label>名前<input required maxlength="22" name="pet" value="${escapeHtml(t.name)}"></label>
      <label>犬種<input maxlength="32" name="breed" value="${escapeHtml(t.breed)}"></label>
      <label>誕生日<input type="date" name="birthday" value="${t.birthday}" max="${localDay()}"></label>
      <label>大きさ<select name="size">${sizes.map(s=>`<option value="${s}" ${s===t.size?"selected":""}>${s||"未設定"}</option>`).join("")}</select></label>
      <p>この端末に1頭分を保存します。旅の記録はこれまでの全訪問分です。</p>
      <div class="trip-links"><button id="j-save">保存</button><button type="button" id="j-clear">写真を外す</button></div>
      <button class="j-item" type="button" id="j-delete">プロフィールを削除</button></form>`);
    const form=el("j-form");
    el("j-clear").onclick=()=>{t.photo="";el("j-file").value="";el("j-preview").innerHTML=portrait(t);};
    el("j-file").onchange=async e=>{
      const file=e.target.files[0];
      if(!file)return;
      const buttons=[...form.querySelectorAll("button,input[type=file]")];
      buttons.forEach(b=>b.disabled=true);
      try{t.photo=await compress(file);form.querySelector("#j-preview").innerHTML=portrait(t);}
      catch{alert("写真を読み込めません。別の画像を選んでください。");}
      finally{buttons.forEach(b=>b.disabled=false);}
    };
    function finish(next){
      if(save({...next,favorites:read().favorites})){el("trip-dialog").close();home(calcStats());}
    }
    el("j-delete").onclick=()=>{if(confirm("愛犬のプロフィールだけを削除しますか？"))finish(empty());};
    form.onsubmit=e=>{
      e.preventDefault();
      const fields=new FormData(form);
      const name=fields.get("pet").trim();
      if(!name){alert("名前を入力してください。");return;}
      finish({...t,name,breed:fields.get("breed").trim(),birthday:fields.get("birthday"),size:fields.get("size")});
    };
  }
  function favorites(){
    const ids=read().favorites;
    const list=ids.map(id=>MICHINOEKI_DATA.find(s=>s.id===id)).filter(Boolean);
    panel("お気に入り",list.length?list.map(st=>`<button class="j-item" data-station="${st.id}">${getVisitInfo(st.id)?.visited?"また行きたい":"行きたい"} · ${st.pref}<br><b>${escapeHtml(st.name)}</b> →</button>`).join(""):'<p>駅の詳細で「♡ 行きたい」を押すとここに保存できます。</p><button class="j-item" id="j-find">駅を探す →</button>');
    if(el("j-find"))el("j-find").onclick=()=>{el("trip-dialog").close();switchTab("list");el("search").focus();};
    document.querySelectorAll("[data-station].j-item").forEach(b=>b.onclick=()=>{
      el("trip-dialog").close();openStationDetail(Number(b.dataset.station));
    });
  }
  function actions(st){
    const destination=encodeURIComponent([st.pref,st.location,"道の駅",st.name].join(" "));
    return `<div class="trip-links j-actions"><button id="j-toggle"></button><a href="https://www.google.com/maps/dir/?api=1&amp;destination=${destination}&amp;travelmode=driving" target="_blank" rel="noopener noreferrer">Google マップで経路 ↗</a></div>`;
  }
  function bind(id){
    const btn=el("j-toggle");
    function update(){
      const on=read().favorites.includes(id);
      btn.setAttribute("aria-pressed",String(on));
      btn.textContent=on?"♥ 保存済み・解除":getVisitInfo(id)?.visited?"♡ また行きたい":"♡ 行きたい";
    }
    btn.onclick=()=>{
      const t=read();
      t.favorites=t.favorites.includes(id)?t.favorites.filter(n=>n!==id):[id,...t.favorites];
      if(save(t)){update();home(calcStats());}
    };
    update();
  }
  function localDay(){
    const d=new Date();
    return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10);
  }
  function card(story){
    const t=read(),s=calcStats(),dates=new Map();
    if(story) for(const st of MICHINOEKI_DATA){
      const visit=getVisitInfo(st.id);
      if(!visit?.visited||!/^\d{4}-\d{2}-\d{2}$/.test(visit.date)) continue;
      if(!dates.has(visit.date))dates.set(visit.date,[]);
      dates.get(visit.date).push(st);
    }
    const days=[...dates.keys()].sort().reverse();
    panel(story?"旅の思い出カード":"旅犬パスポート",`
      ${story?`<label>カードに載せる記録<select id="j-date">
        ${days.map(d=>`<option value="${d}">${d} · ${dates.get(d).length}駅</option>`).join("")}
        <option value="">通算のみ（駅名・日付なし）</option></select></label>`:""}
      <canvas width="1080" height="1920" id="j-art" role="img" aria-label="旅の記録のプレビュー"></canvas>
      <p>プレビューに写っている内容を共有します。${story?"駅名は最大5件です。":""}</p>
      <div class="trip-links"><button id="j-download" disabled>画像を保存</button><button id="j-send" disabled>共有する</button></div>
      <p id="j-msg" role="status"></p>`);
    const canvas=el("j-art"),ctx=canvas.getContext("2d");
    const download=el("j-download"),send=el("j-send"),msg=el("j-msg");
    const select=el("j-date");
    let version=0;
    async function draw(){
      const seq=++version;
      download.disabled=send.disabled=true;
      msg.textContent="";
      const day=select?.value,stations=dates.get(day)||[];
      const image=new Image();
      image.src=t.photo||"icon-512.png";
      try{await image.decode();}catch{}
      if(seq!==version||!canvas.isConnected)return;
      const green="#113f32",gold="#efcb85",cream="#fff9ec";
      function rect(x,y,w,h,r,color){
        ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();
      }
      function line(str,y,size,color=green,width=840){
        ctx.fillStyle=color;ctx.textAlign="center";
        ctx.font="700 "+size+"px system-ui,sans-serif";
        ctx.fillText(str,540,y,width);
      }
      rect(0,0,1080,1920,0,green);
      rect(44,46,992,1828,60,gold);
      rect(50,52,980,1816,54,green);
      line("M I C H I   N O   W A N",195,40,gold);
      line(story?"愛犬との旅の記録":"旅 犬 パ ス ポ ー ト",298,68,cream);
      rect(90,580,900,1060,62,cream);
      rect(285,348,510,510,255,gold);
      ctx.save();ctx.beginPath();ctx.arc(540,603,240,0,Math.PI*2);ctx.clip();
      if(image.naturalWidth)ctx.drawImage(image,300,363,480,480);
      ctx.restore();
      line(t.name||"うちの子",970,84);
      line(day||(!story&&[t.breed,t.size].filter(Boolean).join("  ·  "))||"全国 道の駅めぐり",1045,42,"#50695c");
      rect(165,1098,750,4,2,"#dacfb9");
      if(day){
        stations.slice(0,5).forEach((st,i)=>line(st.pref+"　"+st.name,1190+i*74,43,green,750));
        line("この日の記録　"+stations.length+"駅",1570,46);
      }else{
        line(getLevel(s.visited).title,1220,56);
        line(s.visited+" 駅　/　"+prefCount(s)+" 都道府県",1360,70);
        line("訪問した道の駅　"+s.visited+" / "+s.total,1490,41);
        rect(200,1540,680,18,9,"#e8dfcd");
        if(s.visited)rect(200,1540,680*s.visited/s.total,18,9,"#337e5c");
      }
      line("#みちのわん　 #愛犬旅",1750,45,gold);
      canvas.setAttribute("aria-label",(t.name||"うちの子")+" "+(day?day+" "+stations.map(st=>st.name).slice(0,5).join(" "):s.visited+"駅 "+prefCount(s)+"都道府県"));
      canvas.toBlob(blob=>{
        if(seq!==version||!canvas.isConnected)return;
        if(!blob){msg.textContent="画像を作れませんでした。";return;}
        const file=new File([blob],"michinowan-"+(day||(story?"story":"passport"))+".png",{type:"image/png"});
        download.disabled=false;
        download.onclick=()=>downloadBackupFile(file,file.name);
        if(navigator.share&&navigator.canShare?.({files:[file]})){
          send.disabled=false;
          send.onclick=async()=>{
            try{await navigator.share({files:[file],title:"みちのわん"});}
            catch(e){if(e.name!=="AbortError")msg.textContent="画像を保存してSNSに投稿してください。";}
          };
        }else{
          send.hidden=true;
          msg.textContent="このブラウザでは画像を保存してSNSに投稿してください。";
        }
      },"image/png");
    }
    if(select)select.onchange=draw;
    draw();
  }
  return {home,read,save,valid,actions,bind};
})();
