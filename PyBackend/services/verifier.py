from sentence_transformers import SentenceTransformer, util
from newsapi import NewsApiClient
import numpy as np
import datetime, re
import os

model = SentenceTransformer('paraphrase-multilingual-MiniLM-L12-v2')

api = NewsApiClient(api_key="ae5706d173df4cf88a7886c7afe3856b") ## set env later

def kw(text, n=10):
    words = re.findall(r'\b\w+\b', text.lower())
    
    words = [w for w in words if len(w) > 2]
    
    seen = set() # Remove duplicates while preserving order
    filtered = []
    for w in words:
        if w not in seen:
            seen.add(w)
            filtered.append(w)
    
    return filtered[:n]

def claim_line(s):
    for ln in s.splitlines():
        if ln.strip():
            return ln.strip()[:500]
    return s[:500]



## Tried to insert this for Indian News bias kinda dont work tbh gotta look into it 
def search(q, days=7, ps=50):
    since = (
        datetime.datetime.now(datetime.timezone.utc)
        - datetime.timedelta(days=days)
    ).strftime("%Y-%m-%d")

    enriched_query = f"{q} India OR Indian OR Delhi OR Mumbai OR UP OR सरकार OR भारत"

    try:
        r = api.get_everything(
            q=enriched_query,
            language='en',
            sort_by='publishedAt',
            page_size=ps,
            from_param=since
        )
        return r.get('articles', []) if r.get('status') == 'ok' else []
    except Exception:
        return []

def rank(claim, arts, k=5):
    txts, docs = [], []

    for a in arts:
        t = " ".join(filter(None, [
            a.get('title', ''),
            a.get('description', ''),
            a.get('content', '')
        ])).strip()

        if t:
            txts.append(t)
            docs.append(a)

    if not txts:
        return [], np.array([])

    ce = model.encode(claim, convert_to_tensor=True)
    de = model.encode(txts, convert_to_tensor=True)

    scores = util.pytorch_cos_sim(ce, de)[0].cpu().numpy()

    idx = np.argsort(-scores)[:k]

    out = [{
        'score': float(scores[i]),
        'title': docs[i].get('title'),
        'source': docs[i].get('source', {}).get('name'),
        'url': docs[i].get('url')
    } for i in idx]

    return out, scores


## Pipeline starts here
def verify_pipeline(text: str):
    c = claim_line(text)

    query = " ".join(kw(c, 10))

    arts = search(query, days=7, ps=50)

    if not arts:
        arts = search(c, days=14, ps=50)

    if not arts:
        return {
            "verdict": "Uncertain",
            "reason": "No articles found",
            "articles": []
        }

    ranked, raw = rank(c, arts, k=5)

    if len(ranked) == 0:
        return {
            "verdict": "Uncertain",
            "reason": "No semantic match",
            "articles": []
        }

    top = float(raw.max()) if raw.size else 0.0
    support = int((raw >= 0.45).sum()) if raw.size else 0

    if top >= 0.55 or support >= 2:
        verdict = "Likely True"
    elif top >= 0.45:
        verdict = "Uncertain"
    else:
        verdict = "Likely False"

    return {
        "verdict": verdict,
        "top_score": round(top, 3),
        "supporting_articles": support,
        "articles": ranked
    }