from transformers import pipeline

generator = pipeline("text2text-generation", model="google/flan-t5-small")

def generate_synthetic(texts):
    combined = " ".join(texts)

    prompt = "Generate a complaint similar to: " + combined

    result = generator(prompt, max_length=60, do_sample=True)

    return [result[0]['generated_text']]