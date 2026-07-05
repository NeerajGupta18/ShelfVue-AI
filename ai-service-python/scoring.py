"""
Rule-based ESG / sustainability scoring.

This intentionally avoids depending on any external ESG dataset or paid API -
it scores a product from 0-100 using attributes already present on the
Product model (materials, packaging, carbon estimate, sourcing, recyclability).

This is the "basics of AI/ML" piece of the project: a transparent, explainable
scoring model. It's straightforward to swap this rule-based function for a
trained regressor later (e.g. XGBoost, like MapQualityIQ) without changing
the API contract - the tools and endpoint only care about the (score, label)
returned here.
"""

HIGH_IMPACT_MATERIALS = {"virgin plastic", "single-use plastic", "abs plastic"}
LOW_IMPACT_MATERIALS = {
    "organic cotton", "bamboo", "recycled paper", "terracotta clay",
    "cotton", "stainless steel"
}


def compute_esg_score(product: dict) -> dict:
    score = 70  # neutral baseline
    reasons = []

    materials = [m.lower() for m in product.get("materials", [])]

    if any(m in HIGH_IMPACT_MATERIALS for m in materials):
        score -= 25
        reasons.append("uses high-impact / single-use materials")
    elif any(m in LOW_IMPACT_MATERIALS for m in materials):
        score += 10
        reasons.append("uses lower-impact or renewable materials")

    packaging = (product.get("packagingType") or "standard").lower()
    if packaging == "minimal":
        score += 10
        reasons.append("minimal packaging")
    elif packaging == "excess":
        score -= 15
        reasons.append("excess packaging")

    carbon = product.get("carbonEstimateKg", 5)
    if carbon <= 1:
        score += 10
        reasons.append("very low carbon footprint")
    elif carbon <= 3:
        score += 3
    elif carbon >= 7:
        score -= 15
        reasons.append("high estimated carbon footprint")

    if product.get("isLocallySourced"):
        score += 8
        reasons.append("locally sourced")

    if product.get("isRecyclable"):
        score += 7
        reasons.append("recyclable")
    else:
        score -= 5
        reasons.append("not recyclable")

    score = max(0, min(100, score))

    if score >= 80:
        label = "Excellent"
    elif score >= 60:
        label = "Good"
    elif score >= 40:
        label = "Fair"
    else:
        label = "Poor"

    return {"score": score, "label": label, "reasons": reasons}
