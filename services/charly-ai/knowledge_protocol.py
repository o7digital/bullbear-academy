import hashlib,json
from datetime import datetime
from types import SimpleNamespace

def canonical(value):return json.dumps(value,ensure_ascii=False,sort_keys=True,separators=(',',':'))
def publication(manifest):return datetime.fromisoformat(manifest['publishedAt'].replace('Z','+00:00'))
def validate_manifest(manifest):
 if not isinstance(manifest,dict) or manifest.get('schemaVersion')!=1 or manifest.get('clientCode')!='bullbear':raise ValueError('Bull knowledge required')
 docs=manifest.get('documents')
 if not isinstance(docs,list) or not 1<=len(docs)<=500 or len(canonical(manifest).encode())>2500000:raise ValueError('Invalid documents')
 publication(manifest)
 ids=set()
 for doc in docs:
  if not isinstance(doc.get('id'),str) or doc['id'] in ids or not doc.get('content') or len(doc['content'])>200000 or not isinstance(doc.get('metadata'),dict):raise ValueError('Invalid knowledge document')
  if not doc.get('source','').startswith('https://bullbear-academy-dev.vercel.app/'):raise ValueError('Invalid source')
  ids.add(doc['id'])
 if not isinstance(manifest.get('catalog'),dict) or not isinstance(manifest.get('revision'),str) or len(manifest['revision'])!=64:raise ValueError('Invalid catalogue')
 return manifest

def statistics(manifest):return {'documents':len(manifest['documents']),'courses':len(manifest['catalog'].get('courses',[])),'events':len(manifest['catalog'].get('events',[])),'webinars':len(manifest['catalog'].get('webinars',[]))}
def factual_context(manifest,today,language):
 content='Today in Mexico City: '+today+'. These are the complete published course, event and webinar catalogues. Dates before today are ARCHIVES. Prices are published references, never a current checkout quote. Do not invent dates, availability, returns or personal investment recommendations.\n'+canonical(manifest['catalog'])
 return [SimpleNamespace(kind='document',source='https://bullbear-academy-dev.vercel.app/',content=content,metadata={'kind':'catalogue'})]
def select_page_hits(hits,language,limit=6):return [hit for hit in hits if hit.kind=='document'][:limit]
