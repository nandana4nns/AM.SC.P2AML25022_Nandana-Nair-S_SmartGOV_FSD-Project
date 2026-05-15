from sentence_transformers import SentenceTransformer, util

model = SentenceTransformer('all-MiniLM-L6-v2')

def validate_summary(summary, original):
    emb1 = model.encode(summary, convert_to_tensor=True)
    emb2 = model.encode(original, convert_to_tensor=True)

    score = util.cos_sim(emb1, emb2).item()

    return score > 0.6