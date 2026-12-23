// Bootstrap passwords live in deployment secrets; owner changes are stored as salted, peppered digests. Signed sessions are identity-bound.
const lockEncoder=new TextEncoder();
const lockCookies={site:'__Host-news_site_lock',admin:'__Host-news_admin_lock'};
function lockHex(a){return Array.from(new Uint8Array(a),x=>x.toString(16).padStart(2,'0')).join('')}
async function lockHash(value){return lockHex(await crypto.subtle.digest('SHA-256',lockEncoder.encode(String(value))))}
function lockEqual(a,b){if(a.length!==b.length)return false;let diff=0;for(let i=0;i<a.length;i++)diff|=a.charCodeAt(i)^b.charCodeAt(i);return diff===0}
function lockSecret(env,kind){return kind==='admin'?env.ADMIN_LOCK_PASSWORD:env.SITE_LOCK_PASSWORD}
async function lockRecord(env,kind){return env.DB.prepare('SELECT salt,digest FROM password_locks WHERE kind=?').bind(kind).first()}
function lockUnhex(s){return Uint8Array.from(s.match(/.{2}/g)||[],x=>parseInt(x,16))}
async function lockDerive(env,password,salt){
 const material=await crypto.subtle.importKey('raw',lockEncoder.encode(password+'|'+env.LOCK_SESSION_KEY),{name:'PBKDF2'},false,['deriveBits']);
 return lockHex(await crypto.subtle.deriveBits({name:'PBKDF2',salt:lockUnhex(salt),iterations:100000,hash:'SHA-256'},material,256))
}
async function lockVerify(env,kind,password){
 if(typeof password!=='string'||password.length>200)return false;
 const r=await lockRecord(env,kind);
 return r?lockEqual(await lockDerive(env,password,r.salt),r.digest):!!lockSecret(env,kind)&&lockEqual(await lockHash(password),await lockHash(lockSecret(env,kind)))
}
async function changeLockPassword(req,env){
 if((await roleFor(req,env)).role!=='owner' )return err(403,'केवळ मुख्य ॲडमिन पासवर्ड बदलू शकतात.');
 if(!env.LOCK_SESSION_KEY||!env.SITE_LOCK_PASSWORD||!env.ADMIN_LOCK_PASSWORD)return err(503,'पासवर्ड सुरक्षा उपलब्ध नाही.');
 let q;try{q=await req.json()}catch{return err(400,'अवैध विनंती.')}
 const kind=q.kind,password=q.password;
 if(kind==='site'&&env.SITE_PASSWORD_DISABLED!=='0')return err(400,'वेबसाइटचा पासवर्ड सध्या बंद आहे.');
 if(!['site','admin'].includes(kind)||typeof password!=='string'||password.length<12||password.length>128||password.trim()!==password||password!==q.confirm)return err(400,'नवीन पासवर्ड १२ ते १२८ अक्षरांचा असावा आणि दोन्ही नोंदी जुळल्या पाहिजेत.');
 if(!await lockVerify(env,'admin',q.current))return err(403,'सध्याचा Admin पासवर्ड चुकीचा आहे.');
 if(await lockVerify(env,kind,password))return err(400,'जुन्या पासवर्डपेक्षा वेगळा पासवर्ड निवडा.');
 if(await lockVerify(env,kind==='site'?'admin':'site',password))return err(400,'वेबसाइट आणि Admin साठी वेगळे पासवर्ड आवश्यक आहेत.');
 const salt=lockHex(crypto.getRandomValues(new Uint8Array(16))),digest=await lockDerive(env,password,salt);
 await env.DB.prepare('INSERT INTO password_locks(kind,salt,digest,updated_at) VALUES(?,?,?,?) ON CONFLICT(kind) DO UPDATE SET salt=excluded.salt,digest=excluded.digest,updated_at=excluded.updated_at').bind(kind,salt,digest,now()).run();
 return json({ok:true,unlock:'/unlock?kind='+kind+'&next=%2Fadmin'});
}

async function lockSignature(env,req,kind,expiry,nonce){
 const key=await crypto.subtle.importKey('raw',lockEncoder.encode(env.LOCK_SESSION_KEY),{name:'HMAC',hash:'SHA-256'},false,['sign']);
 const record=await lockRecord(env,kind);
 const fingerprint=record?record.salt+':'+record.digest:await lockHash(lockSecret(env,kind));
 const user=kind==='admin'?'local-owner:'+email(env.OWNER_EMAIL):'local-site-visitor';
 return lockHex(await crypto.subtle.sign('HMAC',key,lockEncoder.encode(['local-v1',kind,expiry,nonce,user,fingerprint].join('|'))))
}
async function lockValid(req,env,kind){
 if(kind==='site'&&env.SITE_PASSWORD_DISABLED!=='0')return true;
 if(!lockSecret(env,kind))return true;
 if(!env.LOCK_SESSION_KEY)return false;
 const match=(req.headers.get('Cookie')||'').split(';').map(s=>s.trim()).find(s=>s.startsWith(lockCookies[kind]+'='));
 if(!match)return false;
 const [expiry,nonce,signature,...other]=match.slice(lockCookies[kind].length+1).split('.');
 if(other.length||!/^\d{10}$/.test(expiry)||!(/^[0-9a-f]{32}$/.test(nonce))||!(/^[0-9a-f]{64}$/.test(signature)))return false;
 const now=Math.floor(Date.now()/1000);
 if(+expiry<=now||+expiry>now+43200)return false;
 return lockEqual(signature,await lockSignature(env,req,kind,expiry,nonce))
}
function safeLockNext(next,kind){
 const fallback=kind==='admin'?'/admin':'/';
 if(typeof next!=='string'||!next.startsWith('/')||next.startsWith('//')||next.includes('\\')||/[\r\n]/.test(next)||next.length>1000)return fallback;
 try{const u=new URL(next,'https://portal.invalid');if(u.origin!=='https://portal.invalid'||u.pathname.startsWith('/api/')||u.pathname==='/lock'||u.pathname==='/unlock'||u.pathname.startsWith('/_pdfjs/'))return fallback;return u.pathname+u.search}catch{return fallback}
}
function lockCookie(kind,value,seconds){return lockCookies[kind]+'='+value+'; Path=/; Max-Age='+seconds+'; HttpOnly; Secure; SameSite=Lax'}
function lockRedirect(path,cookie){
 const h=new Headers({'Location':path,'Cache-Control':'no-store','Referrer-Policy':'no-referrer'});if(cookie)h.append('Set-Cookie',cookie);
 return new Response(null,{status:303,headers:h})
}
function lockPage(kind,next,error='',status=200){
 const admin=kind==='admin',title=admin?'संपादकीय प्रवेश':'लोकसाक्षी';
 const desc=admin?'Admin Panel उघडण्यासाठी स्वतंत्र संपादकीय पासवर्ड टाका.':'हे न्यूज पोर्टल पासवर्डने संरक्षित आहे.';
 const html='<!doctype html><html lang="mr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>'+title+'</title><style>*{box-sizing:border-box}body{font-family:system-ui,"Noto Sans Devanagari",sans-serif;background:#f5f6f7;color:#172d40;margin:0;min-height:100svh;display:grid;place-items:center;padding:20px}main{width:min(100%,420px);background:#fff;border:1px solid #e1e5e8;padding:32px;border-radius:12px;box-shadow:0 8px 40px #172d4015}.mark{width:48px;height:48px;display:grid;place-items:center;background:#b92b35;color:#fff;border-radius:8px;font-weight:900;font-size:25px}h1{font-size:28px;margin:12px 0 3px}p{line-height:1.6;color:#66717c}label{display:block;margin-top:20px;font-weight:700}input{display:block;width:100%;padding:13px 12px;margin:8px 0 15px;border:1px solid #bfc8d1;border-radius:6px;font-size:17px}button{width:100%;border:0;background:#b92b35;color:white;border-radius:6px;padding:13px;font-size:16px;font-weight:700;cursor:pointer}a{display:inline-block;margin-top:20px;color:#34495e}.error{color:#b92b35;background:#fff0f0;padding:9px;border-radius:4px}.hint{font-size:13px}</style></head><body><main><div class="mark">ल</div><h1>'+title+'</h1><p>'+desc+'</p>'+(error?'<p class="error" role="alert">'+error+'</p>':'')+'<form method="post" action="/unlock"><input type="hidden" name="kind" value="'+kind+'"><input type="hidden" name="next" value="'+escAttr(safeLockNext(next,kind))+'">'+(admin?'<label for="loginEmail">Admin ई-मेल</label><input id="loginEmail" name="email" type="email" autocomplete="username" required maxlength="254">':'')+'<label for="password">पासवर्ड</label><input id="password" name="password" type="password" autocomplete="current-password" required maxlength="200" autofocus><button type="submit">प्रवेश करा</button></form>'+(admin?'<a href="/">मुख्य वेबसाइटवर परत</a>':'')+'<p class="hint">पासवर्ड इतरांशी अनधिकृतपणे शेअर करू नका.</p></main></body></html>';
 return new Response(html,{status,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'same-origin','Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'"}});
}
function lockSameOrigin(req,url){
 const origin=req.headers.get('origin');
 if(!origin||origin===url.origin)return true;
 // Some browser privacy settings serialize same-origin HTML form navigation as null.
 return origin==='null'&&req.headers.get('sec-fetch-site')==='same-origin'&&req.headers.get('sec-fetch-mode')==='navigate'&&req.headers.get('sec-fetch-dest')==='document';
}
async function accessGate(req,env,url){
 const p=url.pathname,m=req.method;
 if(!env.SITE_LOCK_PASSWORD||!env.ADMIN_LOCK_PASSWORD||!env.OWNER_EMAIL){if(env.REQUIRE_PASSWORDS==='1'||env.SITE_LOCK_PASSWORD||env.ADMIN_LOCK_PASSWORD)return err(503,'पासवर्ड सुरक्षा उपलब्ध नाही.');return null;}
 if(!env.LOCK_SESSION_KEY)return err(503,'पासवर्ड सुरक्षा कॉन्फिगर केलेली नाही.');
 if(p==='/lock'&&m==='POST'){
   if(!lockSameOrigin(req,url))return err(403,'अवैध विनंती.');
   const h=new Headers({'Location':'/','Cache-Control':'no-store'});h.append('Set-Cookie',lockCookie('site','',0));h.append('Set-Cookie',lockCookie('admin','',0));return new Response(null,{status:303,headers:h});
 }
 if(p==='/unlock'){
   if(m==='GET'){
     const kind=url.searchParams.get('kind')==='admin'?'admin':'site',next=safeLockNext(url.searchParams.get('next'),kind);
     if(kind==='admin'&&!await lockValid(req,env,'site'))return lockPage('site',next);
     if(await lockValid(req,env,kind))return lockRedirect(next);
     return lockPage(kind,next);
   }
   if(m!=='POST')return err(405,'विनंती अमान्य.');
   if(!lockSameOrigin(req,url))return err(403,'अवैध विनंती.');
   let f;try{f=await req.formData()}catch{return err(400,'अवैध विनंती.')}
   const kind=f.get('kind')==='admin'?'admin':'site',next=safeLockNext(f.get('next'),kind);
   if(kind==='admin'&&!await lockValid(req,env,'site'))return lockPage('site',next);
   if(!lockSecret(env,kind)||(kind==='site'&&env.SITE_PASSWORD_DISABLED!=='0'))return lockRedirect(next);

   const bucket=await loginBucket(req,env,kind);
   if(!await loginAttempt(env,bucket))return lockPage(kind,next,'अनेक चुकीचे प्रयत्न झाले. काही मिनिटांनी पुन्हा प्रयत्न करा.',429);
   const password=f.get('password');
   if((kind==='admin'&&email(f.get('email'))!==email(env.OWNER_EMAIL))||!await lockVerify(env,kind,password))return lockPage(kind,next,'ई-मेल किंवा पासवर्ड चुकीचा आहे. पुन्हा प्रयत्न करा.',401);
   await env.DB.prepare('DELETE FROM login_attempts WHERE bucket=?').bind(bucket).run();
   const seconds=kind==='admin'?7200:43200,expiry=Math.floor(Date.now()/1000)+seconds,nonce=lockHex(crypto.getRandomValues(new Uint8Array(16))),signature=await lockSignature(env,req,kind,expiry,nonce);
   return lockRedirect(next,lockCookie(kind,[expiry,nonce,signature].join('.'),seconds));
 }
 const apiRoute=p.startsWith('/api/'),next=safeLockNext(p+url.search,'site');
 if(!await lockValid(req,env,'site'))return apiRoute?json({error:'वेबसाइटचा पासवर्ड आवश्यक आहे.',unlock:'/unlock?kind=site'},423):lockPage('site',next);
 const adminRoute=p==='/admin'||p.startsWith('/admin/')||url.searchParams.get('preview')==='1'||(apiRoute&&p!=='/api/public'&&!p.startsWith('/api/media/')&&p!=='/api/view');
 if(adminRoute&&!await lockValid(req,env,'admin'))return apiRoute?json({error:'Admin पासवर्ड आवश्यक आहे.',unlock:'/unlock?kind=admin&next=%2Fadmin'},423):lockPage('admin',safeLockNext(p+url.search,'admin'));
 return null;
}

// A shared database-backed limit for each source and gate; never retain the raw IP.
async function loginBucket(req,env,kind){
 const source=req.headers.get('cf-connecting-ip')||'unknown';
 return lockHash(env.LOCK_SESSION_KEY+'|'+kind+'|'+source);
}
async function loginAttempt(env,bucket){
 const now=Math.floor(Date.now()/1000),expiry=now+600;
 const r=await env.DB.prepare("INSERT INTO login_attempts(bucket,count,expires) VALUES(?,1,?) ON CONFLICT(bucket) DO UPDATE SET count=CASE WHEN expires<=? THEN 1 ELSE count+1 END,expires=CASE WHEN expires<=? THEN excluded.expires ELSE expires END RETURNING count").bind(bucket,expiry,now,now).first();
 if(Math.random()<.02)await env.DB.prepare('DELETE FROM login_attempts WHERE expires<?').bind(now).run();
 return !!r&&r.count<=8;
}
