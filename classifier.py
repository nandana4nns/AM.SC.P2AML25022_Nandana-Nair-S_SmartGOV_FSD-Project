from transformers import pipeline

classifier = pipeline("zero-shot-classification", model="facebook/bart-large-mnli")

CATEGORIES = [
    "Street Light Issue",
    "Road Issue",
    "Water Issue",
    "Animal Issue",
    "Power Issue",
    "General Issue"
]

def classify(text):
    result = classifier(text, CATEGORIES)
    return result['labels'][0]