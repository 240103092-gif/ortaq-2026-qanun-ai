
import json
import pandas as pd
from pathlib import Path

# Файлдардың орналасқан жері
BASE_DIR = Path(__file__).resolve().parent

INPUT_FILE = BASE_DIR / "laws_review.xlsx"
OUTPUT_FILE = BASE_DIR / "laws_data.json"

# Excel файлын оқу
df = pd.read_excel(
    INPUT_FILE,
    dtype={"article_number": str}
)

# Тек тексерілген заңдарды таңдау
verified = df[
    df["verification_status"]
    .astype(str)
    .str.strip()
    .str.lower() == "verified"
].copy()

# Толық мәтіні жоқ баптарды алып тастау
verified = verified[
    verified["article_text"].notna()
    & verified["article_text"].astype(str).str.strip().ne("")
]

# Статусты бір форматқа келтіру
verified["verification_status"] = "verified"

# Бос мәндерді NULL форматына ауыстыру
verified = verified.astype(object).where(
    pd.notna(verified), None
)

# JSON форматына айналдыру
laws = verified.to_dict(orient="records")

# Бос нәтижемен бұрынғы файлды алмастырмау
if not laws:
    print("Тексерілген баптар әлі жоқ.")
    raise SystemExit(0)

# Тексерілген заңдарды сақтау
with open(OUTPUT_FILE, "w", encoding="utf-8") as file:
    json.dump(
        laws,
        file,
        ensure_ascii=False,
        indent=4
    )

print("JSON файлы дайын!")
print(f"Барлық баптар: {len(df)}")
print(f"Тексерілген баптар: {len(laws)}")
print(f"Өткізілген баптар: {len(df) - len(laws)}")

