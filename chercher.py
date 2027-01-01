# Cherche, parmi des photos libres de droits (PD12M, Openverse, Wikimedia), de vrais plats vus de dessus, assiette entière.
import json,re,io,os,time,concurrent.futures as cf,requests,torch,open_clip
from PIL import Image,ImageDraw
P=json.load(open('plats.json'));os.makedirs('s',exist_ok=True);S=requests.Session();S.headers.update({'User-Agent':'maison-famille/1.0 (projet familial; github.com/Calaveraaa54/maison-famille)'})
C=[]
def pd12m():
    try:
        import duckdb
        L=[x['path'] for x in S.get('https://huggingface.co/api/datasets/Spawning/PD12M/tree/main/metadata?limit=1000',timeout=60).json() if x['path'].endswith('.parquet')];print('pd12m',len(L),flush=True)
        rx='(plate|bowl|dish|skillet|pizza|pie|tart|cake|soup|salad|stew|curry|pasta|dessert)';rh='(top.down|overhead|top view|from above|flat lay|bird.s.eye)'
        duckdb.connect().execute('install httpfs')
        def un(p):
            err=''
            for k in range(3):
                try: return duckdb.connect().execute(f"load httpfs;select id,url,caption,width,height from read_parquet('https://huggingface.co/datasets/Spawning/PD12M/resolve/main/{p}') where regexp_matches(lower(caption),'{rx}') and regexp_matches(lower(caption),'{rh}') and least(width,height)>=900").fetchall()
                except Exception as e: err=str(e)[:140];time.sleep(4)
            print('rate',p,err,flush=True);return []
        with cf.ThreadPoolExecutor(8) as X:
            for r in X.map(un,L):
                for i,u,c,w,h in r: C.append(dict(id='pd-'+str(i),u=u,l='CC0',a='',p='',c=c))
    except Exception as e: print('pd12m KO',e,flush=True)
    print('apres pd12m',len(C),flush=True)
def openv(p):
    R=[]
    try:
        j=S.get('https://api.openverse.org/v1/images/',params={'q':p['en']+' plate','license_type':'commercial,modification','page_size':20},timeout=40)
        if j.status_code!=200: print('openverse',j.status_code,flush=True);return R
        for x in j.json().get('results',[]):R.append(dict(id='ov-'+x['id'][:10],u=x['url'],l=f"{x['license']} {x.get('license_version') or ''}",a=x.get('creator') or '',p=x.get('foreign_landing_url') or '',c=x.get('title') or '',pour=p['id']))
    except Exception as e: print('ov',str(e)[:80])
    time.sleep(3.2);return R
def wiki(p):
    R=[]
    for q in {p['en'],p['n']}:
        try:
            j=S.get('https://commons.wikimedia.org/w/api.php',params={'action':'query','format':'json','generator':'search','gsrsearch':q+' filetype:bitmap','gsrnamespace':6,'gsrlimit':40,'prop':'imageinfo','iiprop':'url|extmetadata|size','iiurlwidth':1280},timeout=40).json()
            for x in (j.get('query',{}).get('pages') or {}).values():
                y=x['imageinfo'][0];m=y['extmetadata'];l=m.get('LicenseShortName',{}).get('value','')
                if min(y['width'],y['height'])<900 or 'GFDL' in l and 'CC' not in l: continue
                R.append(dict(id='wm-'+str(x['pageid']),u=y['thumburl'],l=l,a=re.sub('<[^>]+>','',m.get('Artist',{}).get('value',''))[:60],p=y['descriptionurl'],c=x['title'][5:],pour=p['id']))
        except Exception as e: print('wm',str(e)[:80])
        time.sleep(1.2)
    return R
for p in P:
    if p['ph'] and p['ph'].get('u'): C.append(dict(id='un-'+p['id'],u=f"https://images.unsplash.com/photo-{p['ph']['u']}?w=1000&q=80&auto=format",l='Unsplash',a=p['ph']['a'],p='',c=p['en'],pour=p['id']))
pd12m()
with cf.ThreadPoolExecutor(2) as X:
    a=X.submit(lambda:[y for p in P for y in openv(p)]);b=X.submit(lambda:[y for p in P for y in wiki(p)]);C+=a.result()+b.result()
D={}
for c in C:D.setdefault(c['u'],c)
C=list(D.values());print('candidats',len(C),flush=True)
M,_,pre=open_clip.create_model_and_transforms('ViT-L-14',pretrained='openai');T=open_clip.get_tokenizer('ViT-L-14');M.eval()
def charge(c):
    h=re.sub(r'^https?://([^/]+).*',r'\1',c['u']);doux='wikimedia' in h
    for k in range(3):
        try:
            if doux: time.sleep(.5)
            r=S.get(c['u'],timeout=40)
            if r.status_code==429: time.sleep(8);continue
            r.raise_for_status();im=Image.open(io.BytesIO(r.content)).convert('RGB');im.thumbnail((720,720));c['im']=im;return c
        except Exception: time.sleep(2)
    return None
E=[];ok=[]
with torch.inference_mode(),cf.ThreadPoolExecutor(8) as X:
    for z in range(0,len(C),64):
        L=[c for c in X.map(charge,C[z:z+64]) if c]
        if L:
            v=M.encode_image(torch.stack([pre(c['im']) for c in L]));E.append(v/v.norm(dim=-1,keepdim=True))
            for c in L:
                b=io.BytesIO();c['im'].save(b,'JPEG',quality=86);c['b']=b.getvalue();del c['im'];ok.append(c)
        if z%640==0: print(z,len(ok),flush=True)
    E=torch.cat(E)
    def t(L):
        v=M.encode_text(T(L));v=v/v.norm(dim=-1,keepdim=True);v=v.mean(0);return v/v.norm()
    haut=t(['a photo taken directly from above of a whole round plate of food on a table','top-down flat lay of one plate of food, entire plate visible']);cote=t(['a close-up photo of food from the side','a photo of food at an angle, plate cropped','a person eating','raw ingredients','a painting'])
    beau=t(['delicious appetizing professional food photography, natural light','award winning food photo']);laid=t(['ugly blurry amateur photo of food with flash','unappetizing dish, bad lighting'])
    g=(E@haut-E@cote)*1.6+(E@beau-E@laid)*1.1;R={}
    for p in P:
        s=(E@t([f"a photo of {p['en']}",f"{p['en']} on a plate, top view"]))*2+g+torch.tensor([.02 if c.get('pour')==p['id'] else 0. for c in ok]);R[p['id']]=[ok[i]['id'] for i in s.topk(min(18,len(ok))).indices.tolist()]
    for n,L in {'_vide':['an empty white plate on a wooden table with cutlery seen from above','top view of an empty plate, fork and knife on a rustic table'],'_table':['a rustic wooden kitchen table top seen from above, empty','top view wooden table with linen napkin and herbs, copy space']}.items(): R[n]=[ok[i]['id'] for i in (E@t(L)).topk(min(36,len(ok))).indices.tolist()]
B={c['id']:c for c in ok};garde=set()
def planche(nom,L,titre):
    W=6;s=230;im=Image.new('RGB',(W*s,((len(L)+W-1)//W)*(s+16)+18),'white');d=ImageDraw.Draw(im);d.text((4,3),titre.encode('latin-1','ignore').decode('latin-1'),fill='black')
    for k,i in enumerate(L):
        x=Image.open(io.BytesIO(B[i]['b']));x.thumbnail((s-6,s-6));im.paste(x,((k%W)*s+3,18+(k//W)*(s+16)));d.text(((k%W)*s+4,18+(k//W)*(s+16)+s-6),f"{k+1} {i[:22]} {B[i]['l'][:12]}".encode('latin-1','ignore').decode('latin-1'),fill='black');garde.add(i)
    im.save(f's/{nom}.jpg',quality=80)
for p in P: planche(p['id'],R[p['id']],p['n'])
planche('_vide',R['_vide'],'assiettes vides');planche('_table',R['_table'],'tables')
json.dump({'R':R,'C':{i:{k:v for k,v in B[i].items() if k!='b'} for i in garde}},open('s/choix.json','w'),ensure_ascii=False);print('fini',len(garde))
