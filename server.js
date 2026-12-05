/* Dead by Night Project - servidor da loja (projeto de fãs, sem dinheiro real). Requer Node 18+. Rodar: node server.js
   Variáveis de ambiente (todas opcionais):
     PORT                       porta (o Render define sozinho)
     START_CREDIT               saldo fictício inicial em centavos (padrão 10000 = R$ 100,00)
     UPSTASH_REDIS_REST_URL     }  banco gratuito que NÃO se apaga quando o Render reinicia
     UPSTASH_REDIS_REST_TOKEN   }  (sem eles, as contas ficam num arquivo db.json e somem a cada reinício no plano grátis)
     DB_FILE                    caminho do arquivo (padrão db.json) */
const http=require("http"),fs=require("fs"),path=require("path"),crypto=require("crypto");
const makeCore=require("./core.js");
const PORT=process.env.PORT||3000,DBF=process.env.DB_FILE||path.join(__dirname,"db.json");
const UP=(process.env.UPSTASH_REDIS_REST_URL||"").replace(/\/$/,""),UT=process.env.UPSTASH_REDIS_REST_TOKEN,KEY="dbnp_db";
const cat=JSON.parse(fs.readFileSync(path.join(__dirname,"catalog.json"),"utf8"));

async function loadDb(){
  if(UP){ // se o banco remoto falhar, NÃO começa vazio (senão apagaria tudo ao salvar)
    try{const r=await fetch(UP+"/get/"+KEY,{headers:{Authorization:"Bearer "+UT}}),j=await r.json();if(j.error)throw new Error(j.error);return j.result?JSON.parse(j.result):null}
    catch(e){console.error("Falha ao ler o banco remoto:",e.message);process.exit(1)}
  }
  try{return JSON.parse(fs.readFileSync(DBF,"utf8"))}catch(e){return null}
}
let db,tm,busy=false,dirty=false;
function flush(){
  if(busy){dirty=true;return}
  busy=true;dirty=false;const s=JSON.stringify(db),end=()=>{busy=false;if(dirty)flush()};
  if(UP)fetch(UP+"/set/"+KEY,{method:"POST",headers:{Authorization:"Bearer "+UT},body:s}).then(end,end);
  else fs.writeFile(DBF+".tmp",s,e=>e?end():fs.rename(DBF+".tmp",DBF,end));
}
const save=()=>{clearTimeout(tm);tm=setTimeout(flush,400)};
const hash=p=>{const s=crypto.randomBytes(16);return s.toString("hex")+":"+crypto.scryptSync(p,s,32).toString("hex")};
const verify=(p,h)=>{try{const[s,k]=h.split(":");return crypto.timingSafeEqual(crypto.scryptSync(p,Buffer.from(s,"hex"),32),Buffer.from(k,"hex"))}catch(e){return false}};
const send=(r,s,j)=>{r.writeHead(s,{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store"});r.end(JSON.stringify(j))};
const body=async q=>{let b="";for await(const c of q){b+=c;if(b.length>2e4)throw new Error("big")}return b};
const hits={};setInterval(()=>{for(const k in hits)delete hits[k]},6e4);

(async()=>{
  db=await loadDb()||{users:{},tokens:{},codes:{}};
  const core=makeCore({db,catalog:cat.items,missions:cat.missions,now:Date.now,save,hash,verify,rand:n=>crypto.randomBytes(n),
    startCredit:process.env.START_CREDIT?+process.env.START_CREDIT:10000});
  http.createServer(async(q,r)=>{
    try{
      const u=new URL(q.url,"http://x");
      if(u.pathname==="/api/ping")return send(r,200,{ok:true});
      if(u.pathname.startsWith("/api/")){
        const ip=q.headers["x-forwarded-for"]||q.socket.remoteAddress;
        if(/login|register/.test(u.pathname)&&(hits[ip]=(hits[ip]||0)+1)>20)return send(r,429,{error:"Muitas tentativas. Aguarde um minuto."});
        let b={};try{const raw=await body(q);b=raw?JSON.parse(raw):{}}catch(e){return send(r,400,{error:"Pedido inválido."})}
        const t=(q.headers.authorization||"").replace("Bearer ","");
        const res=await core.route(q.method,u.pathname,b,t);
        return send(r,res.s,res.j);
      }
      fs.readFile(path.join(__dirname,"index.html"),(e,d)=>e?r.writeHead(404).end("index.html não encontrado"):r.writeHead(200,{"Content-Type":"text/html; charset=utf-8"}).end(d));
    }catch(e){try{send(r,500,{error:"Erro interno."})}catch(x){}}
  }).listen(PORT,()=>console.log("Loja rodando na porta "+PORT+(UP?" (banco: Upstash)":" (banco: arquivo, some ao reiniciar no plano grátis)")));
})();
