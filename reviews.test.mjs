import worker from './reviews-worker.mjs';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const db=new DatabaseSync(':memory:');db.exec(readFileSync('reviews.sql','utf8'));
const env={MOD_TOKEN:'z'.repeat(36),DB:{prepare:q=>({bind:(...a)=>({run:()=>db.prepare(q).run(...a),all:()=>({results:db.prepare(q).all(...a)})})})},LIMITER:{limit:()=>({success:true})}};
async function req(route,body,admin=false,status=200){
 const headers={Origin:'https://kawamura670.github.io'};
 if(admin)headers.Authorization='Bearer '+env.MOD_TOKEN;
 if(body){headers['Content-Length']=Buffer.byteLength(JSON.stringify(body));headers['Content-Type']='application/json';}
 const res=await worker.fetch(new Request('https://example.invalid/'+route+'?station=1',{method:body?'POST':'GET',headers,body:JSON.stringify(body)}),env);
 assert.equal(res.status,status);return res.json();
}
const payload={station:1,comment:'レビュー',photo:'',consent:true};
await req('reviews',{...payload,consent:false},false,400);
const {id}=await req('reviews',payload,false,201);
assert.equal((await req('reviews')).length,0);
assert.equal((await req('pending',undefined,true)).length,1);
await req('approve',{id},false,403);
await req('approve',{id},true);
assert.equal((await req('reviews')).length,1);
await req('delete',{id},true);
assert.equal((await req('reviews')).length,0);
console.log('moderation passed');
