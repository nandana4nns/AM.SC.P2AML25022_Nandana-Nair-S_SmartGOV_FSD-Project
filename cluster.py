from sentence_transformers import SentenceTransformer
from sklearn.cluster import DBSCAN
from sklearn.neighbors import NearestNeighbors
import numpy as np

model = SentenceTransformer('all-MiniLM-L6-v2')

# ---------------------------
# AUTO EPS FUNCTION
# ---------------------------
def find_eps(embeddings):
    neigh = NearestNeighbors(n_neighbors=2, metric='cosine')
    neigh.fit(embeddings)

    distances, _ = neigh.kneighbors(embeddings)

    distances = np.sort(distances[:, 1])
    
    return distances.mean()  # automatic eps

# ---------------------------
# CLUSTERING
# ---------------------------
def cluster_texts(texts):
    if len(texts) == 0:
        return {}

    embeddings = model.encode(texts)

    # 👉 AUTO eps
    eps = find_eps(embeddings)
    print("Auto eps:", eps)

    dbscan = DBSCAN(
        eps=eps,
        min_samples=2,
        metric='cosine'
    )

    labels = dbscan.fit_predict(embeddings)

    clusters = {}

    for i, label in enumerate(labels):
        key = f"Cluster {label}" if label != -1 else "Noise"

        if key not in clusters:
            clusters[key] = []

        clusters[key].append(texts[i])

    return clusters