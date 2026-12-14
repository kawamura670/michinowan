// Optional Cloudflare Worker. No token or personal data is embedded in the app.
const origin="https://kawamura670.github.io";
export default {
  async fetch(req,env){
    const headers={"Access-Control-Allow-Origin":origin,"Access-Control-Allow-Methods":"GET, POST, OPTIONS",
      "Access-Control-Allow-Headers":"Authorization, Content-Type","Cache-Control":"no-store","Vary":"Origin"};
    const reply=(data,status=200)=>Response.json(data,{headers,status});
    if(req.headers.get("Origin")!==origin)return reply({},403);
    if(req.method==="OPTIONS")return new Response(null,{headers});
    const url=new URL(req.url),route=url.pathname;
    const admin=env.MOD_TOKEN?.length>=32&&req.headers.get("Authorization")==="Bearer "+env.MOD_TOKEN;
    const station=Number(url.searchParams.get("station"));
    const valid=i=>Number.isInteger(i)&&i>0&&i<=1231;
    if(req.method==="GET"&&["/reviews","/pending"].includes(route)){
      if(route==="/pending"&&!admin)return reply({},403);
      if(!valid(station))return reply({},400);
      const result=await env.DB.prepare("SELECT id,created,comment,photo FROM reviews WHERE station=? AND approved=? ORDER BY created DESC LIMIT 10").bind(station,route==="/reviews"?1:0).all();
      return reply(result.results);
    }
    if(req.method!=="POST"||!req.headers.get("Content-Type")?.startsWith("application/json"))return reply({},400);
    if(!req.headers.has("Content-Length")||Number(req.headers.get("Content-Length"))>810000)return reply({},413);
    let d;
    try{d=await req.json();if(!d)throw Error();}catch{return reply({},400);}
    if(route==="/reviews"){
      if(!valid(d.station)||d.consent!==true||typeof d.comment!=="string"||!d.comment.trim()||d.comment.length>400||
        typeof d.photo!=="string"||d.photo.length>800000||
        (d.photo&&!/^data:image\/jpeg;base64,\/9j\/[a-zA-Z0-9+/]+=*$/.test(d.photo)))return reply({},400);
      if(!(await env.LIMITER.limit({key:req.headers.get("CF-Connecting-IP")||"unknown"})).success)return reply({},429);
      const id=crypto.randomUUID();
      await env.DB.prepare("INSERT INTO reviews (id,station,created,comment,photo) VALUES (?,?,?,?,?)")
        .bind(id,d.station,new Date().toISOString(),d.comment.trim(),d.photo).run();
      return reply({id},201);
    }
    if(!admin)return reply({},403);
    if(route!=="/approve"&&route!=="/delete")return reply({},404);
    const sql=route==="/approve"?"UPDATE reviews SET approved=1 WHERE id=?":"DELETE FROM reviews WHERE id=?";
    await env.DB.prepare(sql).bind(d.id).run();
    return reply({ok:true});
  },
  async scheduled(event,env){
    await env.DB.prepare("DELETE FROM reviews WHERE approved=0 AND created < ?").bind(new Date(Date.now()-30*86400000).toISOString()).run();
  }
};
