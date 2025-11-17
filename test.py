# tiny fake-news verifier
# pip install -q sentence-transformers newsapi-python
from newsapi import NewsApiClient
from sentence_transformers import SentenceTransformer, util
import datetime, re, numpy as np, pandas as pd

KEY = "a6a0531048e44d5296d2bbb90ccfea6f"          # keep secret / env var recommended
api, model = NewsApiClient(api_key=KEY), SentenceTransformer('all-MiniLM-L6-v2')

kw = lambda t,n=8: sorted({w.lower():t.count(w) for w in re.sub(r'[^A-Za-z0-9 ]+',' ',t).split() if len(w)>=4}.keys(),
                         key=lambda k:(-t.count(k),-len(k)))[:n]
claim_line = lambda s: next((ln.strip()[:500] for ln in s.splitlines() if ln.strip()), s[:500])

def search(q,days=7,ps=50):
    since = (datetime.datetime.now(datetime.timezone.utc)-datetime.timedelta(days=days)).strftime("%Y-%m-%d")
    try:
        r = api.get_everything(q=q, language='en', sort_by='publishedAt', page_size=ps, from_param=since)
        return r.get('articles',[]) if isinstance(r,dict) and r.get('status')=='ok' else []
    except Exception as e:
        
        print("NewsAPI error:", e); return []

def rank(claim,arts,k=5,dbg=False):
    txts,docs = [],[]
    for a in arts:
        t = " ".join(filter(None,[a.get('title',''),a.get('description',''),a.get('content','')])).strip()
        if t: txts.append(t); docs.append(a)
    if not txts: 
        if dbg: print("no article text"); return [], np.array([])
    ce = model.encode(claim, convert_to_tensor=True); de = model.encode(txts, convert_to_tensor=True)
    scores = util.pytorch_cos_sim(ce,de)[0].cpu().numpy()
    if dbg: print(f"min/max/mean: {scores.min():.3f}/{scores.max():.3f}/{scores.mean():.3f}")
    idx = np.argsort(-scores)[:k]
    out = [{'score':float(scores[i]), 'title':docs[i].get('title'),'source':docs[i].get('source',{}).get('name'),
            'publishedAt':docs[i].get('publishedAt'),'description':docs[i].get('description'),'url':docs[i].get('url')} for i in idx]
    return out, scores

if __name__=="__main__":
    text = """a car blast in delhi blast, 10 dead"""
    c = claim_line(text); print("Claim:",c)
    q = " ".join(kw(c,8)); print("Query keywords:", q or "(none)")
    arts = search(q, days=14, ps=50); print("Articles found:", len(arts))
    if not arts:
        print("False. No articles — broaden keywords or increase from_days.")
    else:
        ranked, raw = rank(c, arts, k=5, dbg=True)
        if not ranked: print("No semantically matching articles found.")
        else:
            df = pd.DataFrame(ranked)
            top = float(raw.max()) if raw.size else 0.0
            support = int((raw>=0.50).sum()) if raw.size else 0
            T_THRESH, S_THRESH = 0.62, 2
            verdict = "True" if (top>=T_THRESH or support>=S_THRESH) else "False"
            df['verdict'] = verdict; df['top_score_overall']=top; df['support_count_>=0.50']=support
            print(df[['score','title','source','publishedAt','url','verdict','top_score_overall','support_count_>=0.50']].to_string(index=False))
            print(f"\nFinal verdict: {verdict}  (top_score={top:.3f}, supporting={support})")