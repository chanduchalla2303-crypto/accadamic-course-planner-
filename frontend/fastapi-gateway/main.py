import json
import os
from urllib.error import HTTPError, URLError
from urllib.parse import urlencode
from urllib.request import urlopen, Request
import psycopg
from urllib.parse import quote

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="Academic Course Planner Gateway")
SPRING_BACKEND_URL = os.getenv("SPRING_BACKEND_URL", "http://localhost:8002")
NODE_BACKEND_URL = os.getenv("NODE_BACKEND_URL", "http://localhost:8010")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5174", "http://127.0.0.1:5174", "http://localhost:5173", "http://127.0.0.1:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)


def get_spring_json(path: str):
    try:
        with urlopen(f"{SPRING_BACKEND_URL}{path}", timeout=3) as response:
            return json.loads(response.read().decode("utf-8"))
    except HTTPError as exc:
        raise HTTPException(status_code=exc.code, detail=f"Spring Boot returned HTTP {exc.code}") from exc
    except (URLError, TimeoutError) as exc:
        raise HTTPException(status_code=503, detail=f"Spring Boot is not reachable: {exc}") from exc


def proxy_method(path: str, method: str = 'GET', body: dict | None = None):
    url = f"{SPRING_BACKEND_URL}{path}"
    data = None
    headers = {'Content-Type': 'application/json'}
    if body is not None:
        data = json.dumps(body).encode('utf-8')
    req = Request(url, data=data, headers=headers, method=method)
    try:
        with urlopen(req, timeout=5) as resp:
            content = resp.read().decode('utf-8')
            if content:
                return json.loads(content)
            return None
    except HTTPError as exc:
        raise HTTPException(status_code=exc.code, detail=f"Spring Boot returned HTTP {exc.code}") from exc
    except (URLError, TimeoutError) as exc:
        raise HTTPException(status_code=503, detail=f"Spring Boot is not reachable: {exc}") from exc

@app.get("/")
def read_root():
    return {"status": "ok", "service": "academic-course-planner-gateway"}

@app.get("/health")
def health():
    return {
        "status": "healthy",
        "service": "academic-course-planner-gateway",
        "springBackend": SPRING_BACKEND_URL,
        "nodeBackend": NODE_BACKEND_URL,
    }


@app.get("/backend/health")
def backend_health():
    return {"status": "healthy", "backend": get_spring_json("/api/health")}


@app.get("/courses/search")
def search_courses(q: str = ""):
    query = urlencode({"q": q})
    return {"source": "spring-boot", "results": get_spring_json(f"/api/courses/search?{query}")}


@app.get("/courses")
def list_courses():
    return {"source": "spring-boot", "results": get_spring_json("/api/courses")}


@app.post("/courses")
def create_course(payload: dict):
    with psycopg.connect(host='127.0.0.1', dbname='courseplanner', user='postgres', password='postgres') as conn:
        with conn.cursor() as cur:
            cur.execute(
                "INSERT INTO courses(code,title,description,credits,level,category) VALUES (%s,%s,%s,%s,%s,%s) RETURNING id,code,title,description,credits,level,category",
                (payload.get('code'), payload.get('title'), payload.get('description'), payload.get('credits'), payload.get('level'), payload.get('category'))
            )
            row = cur.fetchone()
            conn.commit()
            keys = ['id','code','title','description','credits','level','category']
            return dict(zip(keys, row))


@app.put("/courses/{id}")
def update_course(id: str, payload: dict):
    with psycopg.connect(host='127.0.0.1', dbname='courseplanner', user='postgres', password='postgres') as conn:
        with conn.cursor() as cur:
            cur.execute(
                "UPDATE courses SET code=%s,title=%s,description=%s,credits=%s,level=%s,category=%s WHERE id=%s RETURNING id,code,title,description,credits,level,category",
                (payload.get('code'), payload.get('title'), payload.get('description'), payload.get('credits'), payload.get('level'), payload.get('category'), int(id))
            )
            row = cur.fetchone()
            conn.commit()
            if not row:
                raise HTTPException(status_code=404, detail='Not found')
            keys = ['id','code','title','description','credits','level','category']
            return dict(zip(keys, row))


@app.delete("/courses/{id}")
def delete_course(id: str):
    with psycopg.connect(host='127.0.0.1', dbname='courseplanner', user='postgres', password='postgres') as conn:
        with conn.cursor() as cur:
            cur.execute("DELETE FROM courses WHERE id=%s", (int(id),))
            conn.commit()
            return {"deleted": True}
