import {env} from "cloudflare:workers";
import {getChatGPTUser} from "../../chatgpt-auth";
export const dynamic="force-dynamic";
const json=(data:unknown,status=200)=>Response.json(data,{status,headers:{"Cache-Control":"no-store"}});
async function isAdmin(){const u=await getChatGPTUser();const email=(env as unknown as {ADMIN_EMAIL?:string}).ADMIN_EMAIL;return !!email&&!!u&&u.email.toLowerCase()===email.trim().toLowerCase()}
export async function GET(){try{const rows=await env.DB!.prepare("SELECT id,name,body,rating,created_at AS createdAt FROM reviews ORDER BY created_at DESC LIMIT 100").all();return json({reviews:rows.results,admin:await isAdmin()})}catch{return json({error:"تعذر تحميل التقييمات. حاول مرة أخرى."},503)}}
export async function POST(req:Request){
 if(req.headers.get("origin")!==new URL(req.url).origin)return json({error:"طلب غير مسموح"},403);
 if(Number(req.headers.get("content-length")||0)>12000)return json({error:"التعليق أطول من المسموح"},413);
 try{const raw=await req.text();if(raw.length>6000)return json({error:"التعليق أطول من المسموح"},413);const d=JSON.parse(raw);
 const name=typeof d.name==="string"?d.name.trim():"",body=typeof d.body==="string"?d.body.trim():"";
 if(name.length<2||name.length>60||body.length<5||body.length>1000||!Number.isInteger(d.rating)||d.rating<1||d.rating>5||!/^[-a-zA-Z0-9]{20,64}$/.test(d.id||""))return json({error:"راجع الاسم والتعليق واختار تقييمًا من ١ إلى ٥."},400);
 if(d.website)return json({error:"طلب غير مسموح"},400);
 const ip=req.headers.get("cf-connecting-ip")||"local";const digest=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(ip+new Date().toISOString().slice(0,10)));const hash=Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,"0")).join("");
 const existing=await env.DB!.prepare("SELECT id FROM reviews WHERE id=?").bind(d.id).first();if(existing)return json({ok:true});
 const now=Date.now();const result=await env.DB!.prepare("INSERT INTO reviews(id,name,body,rating,created_at,client_hash) SELECT ?,?,?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM reviews WHERE client_hash=? AND created_at>?)").bind(d.id,name,body,d.rating,now,hash,hash,now-60000).run();if(!result.meta.changes)return json({error:"انتظر دقيقة قبل إرسال تقييم آخر."},429);return json({ok:true},201);
 }catch{return json({error:"لم نتأكد من حفظ التقييم. حاول مجددًا بنفس البيانات."},503)}
}
export async function DELETE(req:Request){if(req.headers.get("origin")!==new URL(req.url).origin)return json({error:"طلب غير مسموح"},403);if(!await isAdmin())return json({error:"الحذف متاح لحساب د. ماير المعتمد فقط."},403);try{const {id}=await req.json() as {id?:unknown};if(typeof id!=="string")return json({error:"تقييم غير صالح"},400);await env.DB!.prepare("DELETE FROM reviews WHERE id=?").bind(id).run();return json({ok:true})}catch{return json({error:"تعذر حذف التقييم."},503)}}