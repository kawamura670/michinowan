// Challenge progress comes from the same station records as the stamp book.
(()=>{
  const $=id=>document.getElementById(id);
  const box=document.createElement("section");
  box.className="trip-start";
  box.id="challenge";
  $("journey").after(box);
  const dialog=$("trip-dialog");
  function show(title,html){
    $("trip-title").textContent=title;
    $("trip-content").innerHTML=html;
    if(!dialog.open) dialog.showModal();
    dialog.scrollTop=0;
  }
  function challenge(){
    const s=calcStats();
    const count=Object.values(s.prefStats).filter(p=>p.visited).length;
    const next=[1,5,10,25,50,100,250,500,1000,s.total].find(n=>n>s.visited);
    box.innerHTML=`<h2 style="margin:0">全国制覇チャレンジ</h2>
      <p>訪問した都道府県　<strong>${count} / ${PREF_ORDER.length}</strong>　全駅達成 ${s.prefComplete}県</p>
      <progress style="width:100%;accent-color:#237054" value="${count}" max="${PREF_ORDER.length}"></progress>
      <p>${next?`次の目標は${next}駅。あと${next-s.visited}駅！`:"おめでとう！全国の登録駅を制覇しました。"}</p>
      <div class="trip-links"><button id="jp-regions">地域別の達成状況</button><button id="jp-backup">暗号化バックアップ</button></div>`;
    $("jp-backup").onclick=backup;
    $("jp-regions").onclick=()=>{
      show("全国制覇チャレンジ",`<p>スタンプを記録すると自動で参加。各都道府県を押すと、残りの駅を地図で探せます。</p>
      <div class="trip-links"><button id="jp-share">記録をシェア</button><button id="jp-next">未訪問駅へ</button></div>
      ${Object.entries(REGIONS).map(([region,prefs])=>{
        const entries=prefs.filter(p=>s.prefStats[p]);
        const done=entries.filter(p=>s.prefStats[p].visited===s.prefStats[p].total).length;
        return `<h3 style="margin-top:18px">${region}　${done===entries.length?"🏅 達成":done+" / "+entries.length}</h3><div class="trip-links">${entries.map(p=>{
          const a=s.prefStats[p];
          return `<button data-area="${p}">${a.visited===a.total?"🏅 ":""}${p}　${a.visited}/${a.total}</button>`;
        }).join("")}</div>`;
      }).join("")}`);
      $("jp-share").onclick=()=>{dialog.close();$("j-passport").click();};
      function go(pref){
        if(!$("n-visit")){alert("地図を読み込み中です。少し待ってからお試しください。");return;}
        dialog.close();$("n-open").click();$("n-reset").click();
        $("n-pref").value=pref;$("n-visit").value="new";
        $("n-visit").dispatchEvent(new Event("input",{bubbles:true}));
      }
      $("jp-next").onclick=()=>go("");
      dialog.querySelectorAll("[data-area]").forEach(b=>b.onclick=()=>go(b.dataset.area));
    };
  }
  challenge();
  window.addEventListener("journey-update",challenge);
  const enc=new TextEncoder();
  async function key(pass,salt){
    const raw=await crypto.subtle.importKey("raw",enc.encode(pass),"PBKDF2",false,["deriveKey"]);
    return crypto.subtle.deriveKey({name:"PBKDF2",salt,iterations:600000,hash:"SHA-256"},raw,
      {name:"AES-GCM",length:256},false,["encrypt","decrypt"]);
  }
  const magic=enc.encode("WANBK01");
  async function pack(password){
    const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));
    const data=createBackupData();
    delete data.license;
    const cipher=await crypto.subtle.encrypt({name:"AES-GCM",iv},await key(password,salt),enc.encode(JSON.stringify(data)));
    return new File([magic,salt,iv,cipher],"michinowan-"+Date.now()+".wan",{type:"application/octet-stream"});
  }
  async function unpack(file,password){
    if(!file||file.size>24000000)throw Error();
    let bytes=new Uint8Array(await file.arrayBuffer());
    if(file.name.endsWith(".txt"))bytes=Uint8Array.from(atob(new TextDecoder().decode(bytes).trim()),ch=>ch.charCodeAt(0));
    if(!magic.every((v,i)=>bytes[i]===v))throw Error();
    const plain=await crypto.subtle.decrypt({name:"AES-GCM",iv:bytes.slice(23,35)},await key(password,bytes.slice(7,23)),bytes.slice(35));
    const d=JSON.parse(new TextDecoder().decode(plain));
    if(!validateBackupData(d)||d.app!=="michinowan"||d.schemaVersion!==2||!d.manual||!d.travel||!Object.values(d.manual).every(isPlainObject))throw Error();
    return d;
  }
  function restore(data){
    const entries=[[MANUAL_KEY,data.manual],[DISMISS_KEY,data.dismissed],[SETTINGS_KEY,data.settings],
      [USER_CONTRIB_KEY,data.userContrib],["michinowan_trip_v1",data.travel]].filter(([,v])=>v!==undefined);
    const prior=entries.map(([k])=>[k,localStorage.getItem(k)]);
    try{
      for(const [k] of entries)localStorage.removeItem(k);
      for(const [k,v] of entries)localStorage.setItem(k,JSON.stringify(v));
    }catch{
      for(const [k] of entries)localStorage.removeItem(k);
      for(const [k,v] of prior)if(v!==null)localStorage.setItem(k,v);
      throw Error("capacity");
    }
    _manualCache=null;render();
  }
  function backup(){
    show("暗号化バックアップ",`<p>訪問記録・写真・プロフィール・お気に入り・施設メモ・設定をまとめます。購入コードは別に保管してください。</p>
    <p>iPhoneでは、作成後に「共有」→「ファイルに保存」→「iCloud Drive」を選びます。手動保存です。</p>
    <label>パスワード（10文字以上）<input id="jp-password" type="password" autocomplete="off"></label>
    <p>忘れると復元できません。別の場所に控えてください。</p>
    <div class="trip-links"><button id="jp-make">暗号化して作成</button><button id="jp-save" disabled>ファイルを保存</button></div>
    <button class="j-item" id="jp-send" hidden>共有してクラウドへ保存</button>
    <hr style="margin:18px 0"><label>復元する .wan または暗号化 .txt ファイル<input type="file" id="jp-file"></label>
    <button id="jp-restore" class="j-item">上のパスワードで復元</button>
    <p id="jp-report" role="status"></p>`);
    const password=$("jp-password"),report=$("jp-report"),make=$("jp-make"),load=$("jp-restore"),download=$("jp-save"),share=$("jp-send");
    let file;
    function clear(){download.disabled=true;share.hidden=true;file=null;}
    password.oninput=clear;
    async function run(isSave){
      if(password.value.length<10){report.textContent="10文字以上のパスワードを入力してください。";return;}
      clear();make.disabled=load.disabled=password.disabled=true;
      report.textContent="処理しています…";
      try{
        if(isSave){
          file=await pack(password.value);
          if(!report.isConnected)return;
          // iOS can reject an unknown extension in the share sheet. Wrap ciphertext only.
          if(navigator.share && !navigator.canShare?.({files:[file]})){
            const bytes=new Uint8Array(await file.arrayBuffer());
            let encoded="";
            for(let i=0;i<bytes.length;i+=24576)encoded+=btoa(String.fromCharCode(...bytes.subarray(i,i+24576)));
            file=new File([encoded],file.name+".txt",{type:"text/plain"});
          }
          download.disabled=false;share.hidden=!(navigator.share&&navigator.canShare?.({files:[file]}));
          report.textContent="ファイルを作成しました。保存先を選んでください。";
        }else{
          const data=await unpack($("jp-file").files[0],password.value);
          if(!report.isConnected)return;
          report.textContent="復元をキャンセルしました。";
          const n=Object.values(data.manual).filter(v=>v.visited).length;
          if(confirm(`${data.exportedAt?.slice(0,10)}の記録（手動訪問${n}駅）で現在のデータを置き換えますか？`)){
            restore(data);report.textContent="復元しました。";
          }
        }
      }catch(e){report.textContent=e.message==="capacity"?"保存容量が足りません。":isSave?"作成に失敗しました。":"パスワードとファイルを確認してください。";}
      finally{make.disabled=load.disabled=password.disabled=false;password.value="";}
    }
    make.onclick=()=>run(true);load.onclick=()=>run(false);
    download.onclick=()=>downloadBackupFile(file,file.name);
    share.onclick=async()=>{try{await navigator.share({files:[file]});}catch(e){if(e.name!=="AbortError")report.textContent="ファイル保存をご利用ください。";}};
    dialog.addEventListener("close",()=>{clear();password.value="";},{once:true});
  }
})();
