# Relevés de prix publics (Open Prices, Open Food Facts) : le calcul, relancé chaque mois par un robot GitHub. Aucun service payant, aucune IA.
import datetime
J=datetime.date.today();DEPUIS=str(J-datetime.timedelta(days=545));DEPUIS2=str(J-datetime.timedelta(days=365))
import duckdb,urllib.request,json
urllib.request.urlretrieve('https://huggingface.co/datasets/openfoodfacts/open-prices/resolve/main/prices.parquet','/tmp/prix.parquet')
c=duckdb.connect()
c.sql(("""create table p as select category_tag cat, product_categories_tags cats, product_product_name nom, product_brands mq, product_labels_tags lab, product_product_quantity q, product_product_quantity_unit qu, price::double prix, price_per per, price_is_discounted promo, date, location_osm_brand br, location_osm_name ln, location_osm_id oid, location_osm_type ot, location_osm_address_city ville, location_osm_lat la, location_osm_lon lo, product_code code, labels_tags lt from '/tmp/prix.parquet' where location_osm_address_country_code='FR' and currency='EUR' and date>='"+DEPUIS+"' and duplicate_of is null and price>0""").replace('"+DEPUIS+"',DEPUIS))
print(c.sql("select count(*) from p").fetchall())
def ens(b,n):
    t=((b or '')+' '+(n or '')).lower()
    for k,v in (('leclerc','E.Leclerc'),('intermarch','Intermarché'),('netto','Netto'),('carrefour','Carrefour'),('auchan','Auchan'),('lidl','Lidl'),('aldi','Aldi'),('monoprix','Monoprix'),('franprix','Franprix'),('casino','Casino'),('super u','Super U'),('hyper u','Super U'),('u express','Super U'),('système u','Super U'),('biocoop','Biocoop'),('grand frais','Grand Frais'),('picard','Picard'),('vie claire','La Vie Claire'),('naturalia','Naturalia'),('cora','Cora'),('match','Match'),('leader price','Leader Price'),('spar','Spar'),('thiriet','Thiriet')):
        if k in t: return v
    return (b or n or '?')[:30]

import statistics as S,re,unicodedata
def med(L): return round(S.median(L),3)
def cut(t):
    d=0
    for k,ch in enumerate(t):
        if ch in '([': d+=1
        elif ch in ')]': d-=1
        elif ch=='|' and d==0: return t[:k],t[k+1:]
    return t,'NON'
RE={}
for l in open('moteur/prix/tri.txt',encoding='utf8'):
    l=l.rstrip('\n')
    if '|' in l:
        k,r=l.split('|',1);o,n=cut(r);RE[k]=(re.compile(o,re.I),re.compile(n,re.I))
GEN='chips|sandwich|salade|pizza|quiche|gratin|pur[ée]e|p[âa]tes?|gnoc|raviol|tortel|nouille|soupe|velout|\\bplat|\\bbox|cuisin|po[êe]l[ée]e|parmentier|boulette|galette|v[ée]g[ée]|tarte|tartine|biscuit|cookie|g[âa]teau|yaourt|activia|dessert|cr[èe]me|glace|sauce|vinaigrette|houmous|rillette|maquereau|cake|muesli|c[ée]r[ée]al|barre|granola|brioche|pop.?corn|snack|ap[ée]r|ramen|curry|tajine|couscous|fondue|knorr|pommes|[ée]cras|garni|torsade|haricot|gaufre|cr[êe]pe|sabl[ée]|panettone|canel[ée]|teurg|milanais|nugget|pan[ée]|saveur|go[ûu]t|fa[çc]on|boisson|panini|risotto|taboul|riz|lentille|poulet|dinde|porc|jambon|b[œo]e?uf|saumon|thon|crevette|surimi|fromage|chocolat|citron|olives?|m[ée]lange|kit|coffret|plateau|assortiment|bonbon|gressin|cracker|cur[ée]|pancake|waffle|menu|mini|r[ée]duit|infusion|th[ée]|tisane|sirop|compote|confiture|bi[èe]re|vinaigre|moutarde|mayo|pesto|toast|croque|wrap|court.?bouillon|bapt|b[ée]b[ée]|chien|chat|croquette|raclette'.split('|')
PAQ={'fl':(80,3000),'bv':(90,3000),'po':(80,2000),'fr':(40,1100),'sg':(150,1600),'ep':(60,5100),'co':(8,5100),'su':(7,5100),'bo':(100,1200),'bs':(180,1600)}
RAW=[r for r in c.execute("select cat,per,prix,lt,date,br,ln,promo,oid,ot,ville,la,lo from p where cat is not null").fetchall()]
PR=[r for r in c.execute("select nom,mq,lab,q,qu,prix,date,br,ln,promo,oid,ot,ville,la,lo,code,cats from p where cat is null and nom is not null and q>=5").fetchall()]
Z={'ris':(48.6516,2.4167,.20,.30),'paulhan':(43.5386,3.4586,.27,.37),'lombers':(43.8036,2.1444,.27,.37)}
def zone(la,lo):
    if la is None: return None
    for k,(a,b,x,y) in Z.items():
        if abs(la-a)<x and abs(lo-b)<y: return k
out={}
def stat(L):
    v=sorted(o[0] for o in L);E={}
    for o in L:E.setdefault(o[2],[]).append(o)
    return {'n':len(v),'m':med(v),'q1':round(v[len(v)//4],3),'q3':round(v[3*len(v)//4],3),'d':max(o[1] for o in L),'ens':{e:[len(z),med([o[0] for o in z]),max(o[1] for o in z)] for e,z in E.items() if len(z)>=1}}
for l in open('moteur/prix/ingredients.txt',encoding='utf8'):
    f=l.rstrip('\n').split('|')
    if len(f)!=9: continue
    id=f[0];tg=set(f[4].split(','));o={}
    g={}
    for cat,per,px,lt,dt,br,ln,promo,oid,ot,ville,la,lo in RAW:
        if cat in tg and not promo:
            k=('kg' if per=='KILOGRAM' else 'p')+('b' if 'en:organic' in (lt or []) else '');g.setdefault(k,[]).append((px,str(dt),ens(br,ln)))
    for k,L in g.items(): o[k]=stat(L)
    if id in RE:
        y,n=RE[id];src=y.pattern.lower();G=re.compile('|'.join(t for t in GEN if not re.search(t,re.sub(r'[()|.*?\\[\\]]',' ',src+' '+f[1].lower()),re.I)),re.I);lo_,hi_=PAQ.get(f[2],(5,6000));g={};noms={};paq={}
        for nom,mq,lab,q,qu,px,dt,br,ln,promo,oid,ot,ville,la,lo,code,cats in PR:
            if promo or not y.search(nom) or n.search(nom) or G.search(nom) or len(nom.split())>8 or not (lo_<=q<=hi_ or id=='lait'): continue
            b='b' if ('en:organic' in (lab or []) or re.search(r'\bbio\b',nom,re.I)) else ''
            g.setdefault('kg'+b,[]).append((px/q*1000,str(dt),ens(br,ln)))
            z=noms.setdefault(code,[nom[:46],(mq or '')[:20],q,[],b,{}]);z[3].append(px);z[5].setdefault(ens(br,ln),[]).append((px,str(dt)))
            paq[q]=paq.get(q,0)+1
        for k,L in g.items():
            if k in o and o[k]['n']>=8: continue
            o[k]=stat(L)
        o['paq']=sorted(paq.items(),key=lambda t:-t[1])[:4]
        o['top']=[[z[0],z[1],z[2],med(z[3]),len(z[3]),z[4],{e:[med([p for p,_ in w]),max(d for _,d in w)] for e,w in z[5].items()}] for z in sorted(noms.values(),key=lambda z:-len(z[3]))[:8]]
    out[id]=o
json.dump(out,open('/tmp/prix.json','w'),ensure_ascii=False)
print('sans',[k for k,v in out.items() if not any(x in v for x in('kg','p','kgb','pb'))])


# Produits strictement identiques (même code-barres) relevés dans deux enseignes : le seul écart de prix incontestable.
import itertools,collections
Q=c.execute("select code,prix,location_x,br,ln,date,nom,q from (select product_code code, price::double prix, 0 location_x, location_osm_brand br, location_osm_name ln, date, product_product_name nom, product_product_quantity q from '/tmp/prix.parquet' where location_osm_address_country_code='FR' and currency='EUR' and date>='"+DEPUIS2+"' and duplicate_of is null and price>0 and product_code is not null and not coalesce(price_is_discounted,false))").fetchall()
D=collections.defaultdict(lambda:collections.defaultdict(list));NM={}
for code,px,_,br,ln,dt,nom,q in Q: D[code][ens(br,ln)].append((px,str(dt)));NM[code]=(nom,q)
G=['E.Leclerc','Carrefour','Auchan','Intermarché','Super U','Lidl','Aldi','Monoprix','Franprix','Casino','Netto','Biocoop','Grand Frais','Picard','Naturalia','La Vie Claire','Match','Chronodrive','Spar']
R={}
for x,y in itertools.combinations(G,2):
    r=[];
    for code,E in D.items():
        if x in E and y in E:
            p,q=S.median([v for v,_ in E[x]]),S.median([v for v,_ in E[y]])
            if .4<p/q<2.5: r.append(p/q)
    if len(r)>=8: R[x+'|'+y]=[len(r),round(S.median(r),4),round(sum(1 for v in r if v<.995)/len(r),3),round(sum(1 for v in r if v>1.005)/len(r),3)]
json.dump({'paires':R,'n':len(Q),'maj':max(str(q[5]) for q in Q)},open('/tmp/paires.json','w'),ensure_ascii=False)
print(len(Q),len(R));print(json.dumps(R,ensure_ascii=False)[:3000])
