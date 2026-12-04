"""Bull-only public widget gateway over the verified Olivia 3.6 core."""
import base64,hashlib,hmac,json,os,re,threading,time,uuid
from collections import defaultdict,deque
from contextlib import asynccontextmanager
from datetime import datetime
from pathlib import Path
from zoneinfo import ZoneInfo
import httpx
from fastapi import FastAPI,Request,HTTPException
from fastapi.middleware.cors import CORSMiddleware
from starlette.concurrency import run_in_threadpool
from sqlalchemy import select
from .chat_engine import generate
from .db import engine,tenant_session
from .embeddings import get_provider
from .models import Audit,Conversation,Message
from .vector_store import PgVectorStore
from . import knowledge_runtime as knowledge
from .knowledge_protocol import factual_context,select_page_hits
TENANT='bullbear'
ORIGINS={'http://localhost:4321','http://127.0.0.1:4321','https://bullbear-academy-preview.vercel.app','https://bullbear-academy-dev.vercel.app','https://bullbear-academy-preview-git-dev-olivier-steineur.vercel.app'}
LANGUAGES={'es','en','fr','de','it','pt','ru','zh'}
KEY=os.environ['BULL_WIDGET_SECRET'].encode()
provider=get_provider();store=PgVectorStore();lock=threading.Lock();limits=defaultdict(deque);busy=set();knowledge_checked=0
legacy_identity='';legacy_until=0

def signature(text):return hmac.new(KEY,text.encode(),hashlib.sha256).hexdigest()
def issued(origin):
 body=base64.urlsafe_b64encode(json.dumps({'origin':origin,'exp':int(time.time())+3600}).encode()).decode().rstrip('=')
 return body+'.'+signature(body)
def authorize(request):
 origin=request.headers.get('origin','')
 if origin not in ORIGINS:raise HTTPException(403,'Bull site required')
 token=request.headers.get('x-olivia-widget-identity','');body,_,sig=token.partition('.')
 if not hmac.compare_digest(sig,signature(body)):raise HTTPException(401,'Session expired')
 try:claims=json.loads(base64.urlsafe_b64decode(body+'='*(-len(body)%4)))
 except Exception:raise HTTPException(401,'Session expired')
 if claims.get('origin')!=origin or claims.get('exp',0)<time.time():raise HTTPException(401,'Session expired')
 return origin

def reserve(visitor,ip):
 now=time.monotonic()
 with lock:
  for key in list(limits):
   while limits[key] and limits[key][0]<now-60:limits[key].popleft()
   if not limits[key]:del limits[key]
  if len(limits)>5000:raise HTTPException(429,'Please wait')
  caps=[('global',50),('visitor:'+visitor,10),('ip:'+ip,20)]
  if any(len(limits[key])>=cap for key,cap in caps) or visitor in busy or len(busy)>=3:raise HTTPException(429,'Please wait')
  for key,_ in caps:limits[key].append(now)
  busy.add(visitor)

def refresh_knowledge():
 global knowledge_checked
 if time.monotonic()-knowledge_checked<60:return
 knowledge_checked=time.monotonic()
 try:
  r=httpx.get('https://bullbear-academy-dev.vercel.app/charly-knowledge.json',timeout=6,follow_redirects=False)
  if r.status_code==200:knowledge.apply(r.json(),provider)
 except Exception:pass

@asynccontextmanager
async def lifespan(app):
 knowledge.initialize();knowledge.apply(json.loads(Path('/app/knowledge/manifest.json').read_text()),provider)
 yield
app=FastAPI(title='Charly IA · Olivia 3.6',version='3.6.0',lifespan=lifespan,docs_url=None,redoc_url=None,openapi_url=None)
app.add_middleware(CORSMiddleware,allow_origins=sorted(ORIGINS),allow_methods=['GET','POST','PATCH','OPTIONS'],allow_headers=['Content-Type','X-Olivia-Widget-Identity'],allow_credentials=False)

@app.get('/health')
@app.get('/api/widget/health')
def health():
 with engine.connect() as connection:connection.exec_driver_sql('SELECT 1')
 return {'clientCode':TENANT,'version':'3.6.0','available':bool(os.environ.get('OPENAI_API_KEY')),'mode':'olivia-v3.6','knowledge':knowledge.status()}

@app.get('/api/widget/identity')
def identity(request:Request):
 origin=request.headers.get('origin','')
 if origin not in ORIGINS:raise HTTPException(403,'Bull site required')
 return {'clientCode':TENANT,'version':'3.6.0','identity':issued(origin)}

async def payload(request):
 authorize(request)
 if request.method=='GET':data=dict(request.query_params)
 else:
  raw=await request.body()
  if len(raw)>24000:raise HTTPException(413,'Message too large')
  try:data=json.loads(raw)
  except Exception:raise HTTPException(400,'Invalid JSON')
 if not isinstance(data,dict) or data.get('clientCode')!=TENANT or not isinstance(data.get('visitorId'),str) or not re.fullmatch(r'[a-zA-Z0-9_-]{1,80}',data.get('visitorId','')) or not isinstance(data.get('language','es'),str) or data.get('language','es') not in LANGUAGES:raise HTTPException(400,'Invalid Bull request')
 if not isinstance(data.get('metadata',{}),dict):raise HTTPException(400,'Invalid metadata')
 if request.method!='GET' and data.get('metadata',{}).get('dataConsent') is not True and data.get('dataConsent') is not True:raise HTTPException(400,'Consent required')
 return data

def legacy(path,method='GET',data=None):
 global legacy_identity,legacy_until
 origin='https://bullbear-academy-preview.vercel.app'
 headers={'Origin':origin,'Content-Type':'application/json'}
 with httpx.Client(timeout=12) as client:
  if legacy_until<time.monotonic():
   r=client.get('https://olivia-ai.o7digital.com/api/widget/identity',headers=headers);r.raise_for_status();found=r.json()
   if found.get('clientCode')!=TENANT:raise ValueError('Wrong inbox tenant')
   legacy_identity=found['identity'];legacy_until=time.monotonic()+2400
  headers['X-Olivia-Widget-Identity']=legacy_identity
  r=client.request(method,'https://olivia-ai.o7digital.com'+path,headers=headers,json=data if method!='GET' else None,params=data if method=='GET' else None)
  if r.status_code==401:legacy_until=0
  r.raise_for_status();return r.json()

@app.get('/api/widget/conversations')
async def conversations(request:Request):
 data=await payload(request)
 try:return legacy('/api/widget/conversations',data={'clientCode':TENANT,'visitorId':data['visitorId']})
 except Exception:raise HTTPException(503,'Inbox temporarily unavailable')

@app.post('/api/widget/conversations')
async def register(request:Request):
 data=await payload(request)
 if not isinstance(data.get('content'),str) or not 1<=len(data['content'])<=4000:raise HTTPException(400,'Invalid message')
 try:return legacy('/api/widget/conversations','POST',{key:data[key] for key in ['clientCode','visitorId','language','source','metadata','content'] if key in data})
 except Exception:raise HTTPException(503,'Inbox temporarily unavailable')

@app.patch('/api/widget/conversations')
async def persisted(request:Request):
 await payload(request)
 return {'stored':True}

@app.post('/api/widget/leads')
async def lead(request:Request):
 data=await payload(request)
 if data.get('contactConsent') is not True:raise HTTPException(400,'Contact consent required')
 try:return legacy('/api/widget/leads','POST',{key:data[key] for key in ['clientCode','visitorId','submissionId','language','lead','interest','dataConsent','contactConsent'] if key in data})
 except Exception:raise HTTPException(503,'Contact request not confirmed')

@app.post('/api/olivia/chat')
async def chat(request:Request):
 data=await payload(request);message=data.get('message')
 if not isinstance(message,str) or not message.strip() or len(message)>4000:raise HTTPException(400,'Invalid message')
 return await run_in_threadpool(run_chat,data,request.headers.get('x-real-ip',request.client.host))

def run_chat(data,ip):
 message=data['message'];visitor=data['visitorId'];reserve(visitor,ip)
 try:
  try:
   status=legacy('/api/widget/conversations',data={'clientCode':TENANT,'visitorId':visitor})
   if status.get('status')=='manual':raise HTTPException(409,'The academy has taken over')
  except HTTPException:raise
  except Exception:pass
  refresh_knowledge();identifier=signature('conversation:'+visitor)[:48]
  with tenant_session(TENANT) as db:
   history=list(db.scalars(select(Message).where(Message.tenant_id==TENANT,Message.conversation_id==identifier).order_by(Message.id.desc()).limit(12)))[::-1]
   history_text='\n'.join(item.content for item in history if item.role=='user')[-2500:]
   today=datetime.now(ZoneInfo('America/Mexico_City')).date().isoformat();manifest=knowledge.snapshot()
   context=factual_context(manifest,today,data.get('language','es'))+select_page_hits(store.search(db,TENANT,provider.embed([message])[0],message,8,0.12),data.get('language','es'))
   answer,model,response_id,duration=generate('BALANCED',message,history,context,tenant=TENANT)
   if not db.get(Conversation,identifier):db.add(Conversation(id=identifier,tenant_id=TENANT));db.flush()
   db.add_all([Message(tenant_id=TENANT,conversation_id=identifier,role='user',content=message),Message(tenant_id=TENANT,conversation_id=identifier,role='assistant',content=answer)])
   db.add(Audit(tenant_id=TENANT,action='charly.chat',metadata_json=json.dumps({'model':model,'duration_ms':duration,'response_id':response_id})));db.commit()
  try:legacy('/api/widget/conversations','PATCH',{key:data[key] for key in ['clientCode','visitorId','language','source','metadata'] if key in data}|{'content':answer,'model':model})
  except Exception:pass
  contact=bool(re.search(r'contact|contato|contatt|kontakt|asesor|human|связ|联系',message,re.I))
  summary=history_text+'\n'+message
  return {'clientCode':TENANT,'version':'3.6.0','mode':'olivia-v3.6','language':data.get('language','es'),'reply':answer,'model':model,'knowledge_revision':manifest['revision'],'action':'show_lead_form' if contact else None,'academyRequestSummary':summary.strip() if contact else '', 'leadForm':{'initialDetails':summary.strip()} if contact else None}
 finally:
  with lock:busy.discard(visitor)
