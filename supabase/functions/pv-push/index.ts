import push from 'npm:web-push@3.6.7'
import {createClient} from 'npm:@supabase/supabase-js@2'
const env=(k:string)=>Deno.env.get(k)!
Deno.serve(async req=>{
 if(req.method==='GET'&&new URL(req.url).searchParams.get('public')==='1'){
  const headers={'Access-Control-Allow-Origin':'*','Cache-Control':'no-store'}
  try{
   if(!env('PV_JOB'))throw Error()
   push.setVapidDetails(env('PV_CONTACT'),env('PV_PUBLIC'),env('PV_PRIVATE'))
   return Response.json({publicKey:env('PV_PUBLIC')},{headers})
  }catch{return new Response(null,{status:503,headers})}
 }
 if(req.method!=='POST'||!env('PV_JOB')||req.headers.get('x-pv-job')!==env('PV_JOB'))return new Response(null,{status:403})
 const db=createClient(env('SUPABASE_URL'),env('SUPABASE_SERVICE_ROLE_KEY'))
 push.setVapidDetails(env('PV_CONTACT'),env('PV_PUBLIC'),env('PV_PRIVATE'))
 const {data,error}=await db.rpc('pv_push_batch')
 if(error)return new Response(null,{status:500})
 const done:string[]=[],gone:string[]=[]
 for(const event of data){
  let retry=false
  for(const {id,sub} of event.devices){
   try{
    if(!['fcm.googleapis.com','updates.push.services.mozilla.com','web.push.apple.com'].includes(new URL(sub.endpoint).hostname))continue
    await push.sendNotification(sub,sub.role==='admin'?'admin':sub.rider?'rider':'account',{TTL:600,timeout:5000})
   }catch(e){if([404,410].includes((e as any).statusCode))gone.push(id);else retry=true}
  }
  if(!retry)done.push(event.id)
 }
 const result=await db.rpc('pv_push_batch',{done,gone})
 return Response.json({processed:done.length},{status:result.error?500:200})
})
