from transformers import AutoTokenizer, AutoModelForSeq2SeqLM, pipeline
from deep_translator import GoogleTranslator
import re

# =========================================================
# LOAD FLAN-T5 MODEL
# =========================================================

print("Loading FLAN-T5 model...")

MODEL_NAME = "google/flan-t5-base"

tokenizer = AutoTokenizer.from_pretrained(MODEL_NAME)
model = AutoModelForSeq2SeqLM.from_pretrained(MODEL_NAME)

generator = pipeline(
    "text2text-generation",
    model=model,
    tokenizer=tokenizer
)

print("FLAN-T5 loaded successfully")


# =========================================================
# TRANSLATION MODULE
# =========================================================

def translate_to_english(text):

    try:

        translated = GoogleTranslator(
            source='auto',
            target='en'
        ).translate(text)

        # FORCE STRING
        translated = str(translated)

        return translated.lower()

    except Exception as e:

        print("Translation Error:", e)

        return text.lower()

# =========================================================
# MANGLISH NORMALIZATION
# =========================================================

def normalize_manglish(text):

    t = text.lower()

    replacements = {

        # WATER
        "vellam": "water",
        "vellam illa": "no water",
        "pipe potti": "pipe broken",

        # ROAD
        "road kedayi": "road damaged",
        "kuzhi": "pothole",
        "road potti": "broken road",

        # DRAINAGE
        "drain potti": "drain broken",
        "vellam kayarunnu": "water overflow",

        # ELECTRIC
        "wire potti": "electric wire broken",
        "shock adikkunnu": "electric shock",

        # STREET LIGHT
        "light illa": "street light not working",
        "light potti": "street light broken",

        # ANIMAL
        "patti": "dog",
        "theruvu patti": "stray dog",

        # COMMON
        "kedayi": "damaged",
        "potti": "broken"
    }

    for k, v in replacements.items():
        t = t.replace(k, v)

    return t


# =========================================================
# SUMMARY GENERATION USING FLAN-T5
# =========================================================
def generate_summary(text):

    try:

        prompt = f"""
You are an AI system for public grievance analysis.

Convert the complaint into ONE SHORT ENGLISH ISSUE SUMMARY.

Rules:
- English only
- Maximum 8 words
- Mention only the core issue
- Do NOT copy the complaint
- Do NOT give advice
- Do NOT explain

Examples:

Complaint:
There are huge potholes on the road causing accidents.

Summary:
Road potholes causing accidents

Complaint:
Drainage water is overflowing near houses.

Summary:
Drainage overflow near residential area

Complaint:
Street lights are not working at night.

Summary:
Street lights not functioning

Complaint:
{text}

Summary:
"""

        result = generator(
            prompt,
            max_length=20,
            do_sample=False,
            temperature=0.2
        )[0]['generated_text']

        summary = result.strip()

        # REMOVE LABELS
        summary = summary.replace("Summary:", "").strip()

        # REMOVE EXTRA LINES
        summary = summary.split("\n")[0]

        # REMOVE QUOTES
        summary = summary.replace('"', "")

        # BAD OUTPUT CHECKS
        if (
            len(summary.split()) > 10 or
            len(summary.split()) < 2 or
            summary.lower() == text.lower() or
            "complaint" in summary.lower() or
            "issue" == summary.lower()
        ):

            # REGENERATE WITH STRICTER PROMPT

            retry_prompt = f"""
Generate ONLY a short English issue title.

Complaint:
{text}

Title:
"""

            retry = generator(
                retry_prompt,
                max_length=15,
                do_sample=False
            )[0]['generated_text']

            retry = retry.replace("Title:", "").strip()

            return retry

        return summary

    except Exception as e:

        print("Summary Error:", e)

        return "Public grievance reported"

# =========================================================
# CATEGORY CLASSIFICATION USING FLAN-T5
# =========================================================

def predict_category(text):

    try:

        prompt = f"""
Classify the following civic complaint into ONLY one category.

Categories:
WATER
DRAINAGE
ROAD
GARBAGE
ELECTRICITY
STREET LIGHT
ANIMAL
PUBLIC NUISANCE
GENERAL

Complaint:
{text}

Answer:
"""

        result = generator(
            prompt,
            max_length=10,
            do_sample=False
        )[0]['generated_text']

        result = result.strip().upper()

        valid_categories = [
            "WATER",
            "DRAINAGE",
            "ROAD",
            "GARBAGE",
            "ELECTRICITY",
            "STREET LIGHT",
            "ANIMAL",
            "PUBLIC NUISANCE",
            "GENERAL"
        ]

        for cat in valid_categories:

            if cat in result:

                return cat

        return "GENERAL"

    except Exception as e:

        print("Category Error:", e)

        return "GENERAL"


# =========================================================
# PRIORITY PREDICTION USING KEYWORDS
# =========================================================

def predict_priority(text):

    t = text.lower()

    # HIGH PRIORITY
    if any(w in t for w in [
        "danger",
        "fire",
        "electric shock",
        "overflow",
        "accident",
        "bite",
        "spark",
        "health issue",
        "emergency"
    ]):
        return "HIGH"

    # MEDIUM PRIORITY
    elif any(w in t for w in [
        "damaged",
        "broken",
        "not working",
        "pothole"
    ]):
        return "MEDIUM"

    return "LOW"


# =========================================================
# MAIN PROCESS FUNCTION
# =========================================================

def process_complaint(user_text, user_location=None):

    # =========================================
    # STEP 1 - TRANSLATE EVERYTHING TO ENGLISH
    # =========================================

    translated = translate_to_english(user_text)

    print("\nTRANSLATED TEXT:", translated)

    # =========================================
    # STEP 2 - NORMALIZE MANGLISH
    # =========================================

    normalized = normalize_manglish(translated)

    print("\nNORMALIZED TEXT:", normalized)

    # =========================================
    # STEP 3 - CATEGORY
    # =========================================

    category = predict_category(normalized)

    # =========================================
    # STEP 4 - PRIORITY
    # =========================================

    priority = predict_priority(normalized)

    # =========================================
    # STEP 5 - LOCATION
    # =========================================

    location = detect_location(normalized)

    # =========================================
    # STEP 6 - SUMMARY
    # =========================================

    summary = generate_summary(normalized)

    # =========================================
    # FINAL RESULT
    # =========================================

    result = {

        "original_complaint": user_text,

        "translated_text": normalized,

        "summary": summary,

        "category": category,

        "priority": priority,

        "detected_location": location,

        "user_location": user_location
    }

    return result

# =========================================================
# TESTING
# =========================================================

if __name__ == "__main__":

    complaint = input("Enter Complaint:\n")

    output = process_complaint(complaint)

    print("\n========== RESULT ==========\n")

    for k, v in output.items():

        print(f"{k}: {v}")