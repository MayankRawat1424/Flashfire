# from fastapi import FastAPI
# from pydantic import BaseModel
# from sentence_transformers import SentenceTransformer, util
# from newsapi import NewsApiClient
# import numpy as np
# import datetime, re
# import os
# os.environ["TF_CPP_MIN_LOG_LEVEL"] = "3"

# from fastapi.middleware.cors import CORSMiddleware

# app = FastAPI()

# app.add_middleware(
#     CORSMiddleware,
#     allow_origins=["*"],  # allow all for dev
#     allow_credentials=True,
#     allow_methods=["*"],  # IMPORTANT (includes OPTIONS)
#     allow_headers=["*"],
# )

# # 🔐 Replace with env variable in production
# NEWS_API_KEY = "a6a0531048e44d5296d2bbb90ccfea6f"

# # Load once (IMPORTANT)
# api = NewsApiClient(api_key=NEWS_API_KEY)
# model = SentenceTransformer('all-MiniLM-L6-v2')


# # -------------------------
# # Utilities (your code)
# # -------------------------

# def kw(t, n=8):
#     words = re.sub(r'[^A-Za-z0-9 ]+', ' ', t).split()
#     freq = {w.lower(): t.count(w) for w in words if len(w) >= 4}
#     return sorted(freq.keys(), key=lambda k: (-t.count(k), -len(k)))[:n]


# def claim_line(s):
#     for ln in s.splitlines():
#         if ln.strip():
#             return ln.strip()[:500]
#     return s[:500]


# def search(q, days=7, ps=50):
#     since = (datetime.datetime.now(datetime.timezone.utc) - datetime.timedelta(days=days)).strftime("%Y-%m-%d")
#     try:
#         r = api.get_everything(q=q, language='en', sort_by='publishedAt', page_size=ps, from_param=since)
#         return r.get('articles', []) if isinstance(r, dict) and r.get('status') == 'ok' else []
#     except Exception as e:
#         print("NewsAPI error:", e)
#         return []


# def rank(claim, arts, k=5):
#     txts, docs = [], []

#     for a in arts:
#         t = " ".join(filter(None, [
#             a.get('title', ''),
#             a.get('description', ''),
#             a.get('content', '')
#         ])).strip()

#         if t:
#             txts.append(t)
#             docs.append(a)

#     if not txts:
#         return [], np.array([])

#     ce = model.encode(claim, convert_to_tensor=True)
#     de = model.encode(txts, convert_to_tensor=True)

#     scores = util.pytorch_cos_sim(ce, de)[0].cpu().numpy()

#     idx = np.argsort(-scores)[:k]

#     out = [{
#         'score': float(scores[i]),
#         'title': docs[i].get('title'),
#         'source': docs[i].get('source', {}).get('name'),
#         'publishedAt': docs[i].get('publishedAt'),
#         'url': docs[i].get('url')
#     } for i in idx]

#     return out, scores


# # -------------------------
# # API Schema
# # -------------------------

# class VerifyRequest(BaseModel):
#     text: str


# # -------------------------
# # API Endpoint
# # -------------------------

# @app.post("/verify")
# def verify_news(req: VerifyRequest):

#     c = claim_line(req.text)
#     query = " ".join(kw(c, 8))

#     arts = search(query, days=14, ps=50)

#     if not arts:
#         return {
#             "verdict": "False",
#             "reason": "No articles found",
#             "articles": []
#         }

#     ranked, raw = rank(c, arts, k=5)

#     if len(ranked) == 0:
#         return {
#             "verdict": "False",
#             "reason": "No semantically similar articles",
#             "articles": []
#         }

#     top = float(raw.max()) if raw.size else 0.0
#     support = int((raw >= 0.50).sum()) if raw.size else 0

#     # Threshold logic (your logic)
#     T_THRESH = 0.62
#     S_THRESH = 2

#     verdict = "True" if (top >= T_THRESH or support >= S_THRESH) else "False"

#     return {
#         "verdict": verdict,
#         "top_score": top,
#         "supporting_articles": support,
#         "articles": ranked
#     }

from fastapi import FastAPI
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
from services.verifier import verify_pipeline

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

class VerifyRequest(BaseModel):
    text: str

@app.post("/verify")
def verify(req: VerifyRequest):
    return verify_pipeline(req.text)