from app.models import ProductResult
from thefuzz import fuzz
import re


def normalize_name(name: str) -> str:
    name = name.lower().strip()
    name = re.sub(r"[^\w\s]", "", name)
    words = name.split()
    stop_words = {"the", "a", "an", "and", "or", "for", "with", "new", "sale", "deal", "official"}
    words = [w for w in words if w not in stop_words]
    return " ".join(words)


def extract_model_number(name: str) -> str | None:
    patterns = [
        r"\b[A-Z]{2,4}[\d]{3,6}[A-Z0-9]*\b",
        r"\b\d{4,8}[A-Z]?\b",
        r"\b[A-Z0-9]{2,4}-[A-Z0-9]{3,8}\b",
    ]
    for pattern in patterns:
        match = re.search(pattern, name)
        if match:
            return match.group(0)
    return None


def products_match(a: ProductResult, b: ProductResult) -> bool:
    if a.model_number and b.model_number:
        if a.model_number.upper() == b.model_number.upper():
            return True

    a_model = extract_model_number(a.name)
    b_model = extract_model_number(b.name)
    if a_model and b_model and a_model == b_model:
        return True

    a_norm = normalize_name(a.name)
    b_norm = normalize_name(b.name)

    if a.brand and b.brand:
        if a.brand.lower() != b.brand.lower():
            return False

    ratio = fuzz.ratio(a_norm, b_norm)
    partial = fuzz.partial_ratio(a_norm, b_norm)

    return ratio > 85 or partial > 90


def group_products(results: list[ProductResult]) -> list[list[ProductResult]]:
    groups: list[list[ProductResult]] = []

    for result in results:
        matched = False
        for group in groups:
            if products_match(group[0], result):
                group.append(result)
                matched = True
                break
        if not matched:
            groups.append([result])

    return groups
