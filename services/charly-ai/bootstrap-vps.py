"""Bull-only credentials received on stdin; never printed or copied from another tenant."""
import json,os,secrets,shutil,subprocess,sys
from pathlib import Path
root=Path('/opt/o7/apps/bullbear-olivia36');source=Path('/opt/o7/apps/nathalie-olivia36/core')
assert (source/'REVISION').read_text().strip()=='3453702'
assert not subprocess.check_output(['ss','-H','-lnt','sport = :8148'],text=True).strip() or (root/'.env').exists()
shutil.copytree(source,root/'core',dirs_exist_ok=True,ignore=shutil.ignore_patterns('._*','__pycache__','.env*'))
values=json.load(sys.stdin);assert values.get('OPENAI_API_KEY')
if not (root/'.env').exists():
 password=secrets.token_urlsafe(36)
 settings={'OPENAI_API_KEY':values['OPENAI_API_KEY'],'OPENAI_MODEL_FAST':'gpt-5.4-mini','OPENAI_MODEL_BALANCED':'gpt-5.4-mini','OPENAI_MODEL_POWERFUL':'gpt-5.4-mini','EMBEDDING_PROVIDER':'openai','EMBEDDING_MODEL':'text-embedding-3-small','EMBEDDING_DIMENSIONS':'1536','DATABASE_URL':f'postgresql+psycopg://bullbear:{password}@postgres:5432/bullbear','BULL_WIDGET_SECRET':secrets.token_hex(32),'LOCAL_LLM_ENABLED':'false','CHAT_TIMEOUT_SECONDS':'45','TZ':'America/Mexico_City'}
 for path,data in [(root/'.env',settings),(root/'.env.db',{'POSTGRES_USER':'bullbear','POSTGRES_PASSWORD':password,'POSTGRES_DB':'bullbear'})]:
  fd=os.open(path,os.O_WRONLY|os.O_CREAT|os.O_EXCL,0o600)
  with os.fdopen(fd,'w') as f:f.write('\n'.join(f'{key}={value}' for key,value in data.items())+'\n')
registry=Path('/opt/o7/apps/PORTS.md')
if 'bullbear-olivia36' not in registry.read_text():
 with registry.open('a') as f:f.write('\n| 8148 | bullbear-olivia36 · Bull Academy Charly 3.6 | 127.0.0.1 only |\n')
print('Bull-only Olivia 3.6 core and dedicated credentials ready.')
