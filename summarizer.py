from transformers import pipeline

summarizer = pipeline("text2text-generation", model="google/flan-t5-small")

def summarize_text(texts):
    combined = " ".join(texts)

    prompt = "Summarize these complaints in one sentence: " + combined

    result = summarizer(prompt, max_length=80, do_sample=False)

    return result[0]['generated_text']