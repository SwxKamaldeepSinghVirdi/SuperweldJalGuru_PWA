import re
from datetime import datetime, timezone
from typing import Any
from .schemas import DiagnosisInput, PlantReadings


def _keyword_matches(kw: str, text: str) -> bool:
    kw_l = kw.strip().lower()
    if not kw_l:
        return False
    if kw_l.isascii():
        return bool(re.search(rf"\b{re.escape(kw_l)}\b", text))
    return kw_l in text

MANDATORY_DISCLAIMER: dict[str, str] = {
    "en": (
        "Indicative first-level guide only. Final product selection and exact dosing must be confirmed by "
        "the Superweld technical team after reviewing plant conditions."
    ),
    "hi": (
        "यह केवल एक प्रारंभिक मार्गदर्शन है। अंतिम उत्पाद चयन और सटीक डोजिंग की पुष्टि प्लांट की स्थिति देखने के बाद "
        "सुपरवेल्ड की तकनीकी टीम द्वारा की जाएगी।"
    ),
}


def evaluate_safety_warnings(readings: PlantReadings) -> list[dict[str, Any]]:
    warnings: list[dict[str, Any]] = []
    if readings.doMgL is not None and readings.doMgL < 1.5:
        warnings.append(
            {
                "code": "LOW_DO",
                "severity": "critical",
                "title": {
                    "en": "Critical Low Dissolved Oxygen (DO < 1.5 mg/L)",
                    "hi": "गंभीर रूप से कम घुलित ऑक्सीजन (DO < 1.5 mg/L)",
                },
                "message": {
                    "en": (
                        "Aerobic bacteria cannot function or multiply properly when DO is below 1.5 mg/L. "
                        "Inspect blowers, air headers, and diffusers to raise DO above 2.0 mg/L before or alongside dosing."
                    ),
                    "hi": (
                        "DO 1.5 mg/L से कम होने पर एरोबिक बैक्टीरिया सही से काम नहीं कर पाते। "
                        "बायो-कल्चर डालने से पहले ब्लोअर और डिफ्यूज़र जांचें तथा DO को 2.0 mg/L से ऊपर लाएं।"
                    ),
                },
                "parameterValue": f"{readings.doMgL} mg/L",
            }
        )

    if readings.ph is not None and (readings.ph < 6.5 or readings.ph > 8.5):
        warnings.append(
            {
                "code": "OUT_OF_RANGE_PH",
                "severity": "critical",
                "title": {
                    "en": "Out-of-Range pH (Outside 6.5 – 8.5)",
                    "hi": "असामान्य pH स्तर (6.5 – 8.5 से बाहर)",
                },
                "message": {
                    "en": (
                        "Extreme acidity or alkalinity shocks biological culture. Neutralize pH into 6.5–8.5 "
                        "(ideal 6.8–7.8) in the equalization tank before dosing biological products."
                    ),
                    "hi": (
                        "अत्यधिक अम्लीय या क्षारीय पानी बायो-कल्चर को नुकसान पहुंचाता है। "
                        "डोजिंग से पहले इक्वलाइजेशन टैंक में pH को 6.5–8.5 (आदर्श 6.8–7.8) के बीच लाएं।"
                    ),
                },
                "parameterValue": f"pH {readings.ph}",
            }
        )

    if readings.ammoniaMgL is not None and readings.ammoniaMgL > 10:
        warnings.append(
            {
                "code": "HIGH_AMMONIA",
                "severity": "warning",
                "title": {
                    "en": "Elevated Ammonia Nitrogen (> 10 mg/L)",
                    "hi": "उच्च अमोनिया नाइट्रोजन (> 10 mg/L)",
                },
                "message": {
                    "en": (
                        "High ammonia indicates weak nitrification. Ensure DO >= 2.5 mg/L and adequate alkalinity "
                        "(> 100 mg/L as CaCO3) during nitrifier dosing."
                    ),
                    "hi": (
                        "उच्च अमोनिया कमजोर नाइट्रीफिकेशन का संकेत है। नाइट्रीफाइंग बैक्टीरिया डालते समय DO >= 2.5 mg/L "
                        "और पर्याप्त एल्केलिनिटी बनाए रखें।"
                    ),
                },
                "parameterValue": f"{readings.ammoniaMgL} mg/L",
            }
        )

    if readings.sv30MlL is not None and readings.sv30MlL > 450:
        warnings.append(
            {
                "code": "HIGH_SV30",
                "severity": "warning",
                "title": {
                    "en": "Poor Sludge Settling / Bulking Risk (SV30 > 450 mL/L)",
                    "hi": "खराब स्लज सेटलिंग / बल्किंग जोखिम (SV30 > 450 mL/L)",
                },
                "message": {
                    "en": (
                        "High SV30 suggests filamentous bulking or poor floc compaction. Monitor clarifier blanket "
                        "and RAS rate carefully."
                    ),
                    "hi": (
                        "उच्च SV30 फिलामेंटस बल्किंग या कमजोर फ्लॉक का संकेत है। क्लेरिफायर स्लज ब्लैंकेट और RAS फ्लो पर नजर रखें।"
                    ),
                },
                "parameterValue": f"{readings.sv30MlL} mL/L",
            }
        )

    return warnings


def _format_quantity(val: float, unit: str) -> str:
    if unit == "g" and val >= 1000:
        return f"{round((val / 1000.0) * 100) / 100:g} kg"
    if unit == "mL" and val >= 1000:
        return f"{round((val / 1000.0) * 100) / 100:g} L"
    return f"{round(val * 10) / 10:g} {unit}"


def calculate_product_dose(product: dict[str, Any], tank_volume_kl: float) -> str:
    vol = tank_volume_kl if tank_volume_kl > 0 else 50
    rule = product["dosingRule"]
    unit = rule["unit"]
    min_dose = rule["minPerKL"] * vol
    max_dose = rule["maxPerKL"] * vol
    return f"{_format_quantity(min_dose, unit)} – {_format_quantity(max_dose, unit)} ({vol:g} KL tank)"


def match_question_bank_solutions(
    input_data: DiagnosisInput, question_bank: list[dict[str, Any]]
) -> list[dict[str, Any]]:
    published = [q for q in question_bank if q.get("published")]
    if not published:
        return []

    guided = input_data.guidedAnswers or {}
    custom_texts = [ans.customText for ans in guided.values() if ans.customText]
    combined = f"{input_data.descriptionText} {input_data.voiceTranscript or ''} {' '.join(custom_texts)}".lower()

    matches: list[dict[str, Any]] = []
    for item in published:
        plant_types = item.get("plantTypes") or []
        if plant_types and input_data.plantType not in plant_types:
            continue

        ans = guided.get(item["questionKey"])
        matched_opt = None
        if ans:
            matched_opt = next((o for o in item.get("options", []) if o["id"] == ans.optionId), None)

        if not matched_opt and combined.strip():
            keywords = item.get("triggerKeywords") or []
            if any(_keyword_matches(kw, combined) for kw in keywords):
                opts = item.get("options") or []
                matched_opt = opts[0] if opts else None

        if matched_opt:
            matches.append(
                {
                    "questionId": item["id"],
                    "question": item["question"],
                    "matchedOptionLabel": matched_opt["label"],
                    "solutionSummary": matched_opt["solutionSummary"],
                    "troubleshootingSteps": matched_opt["troubleshootingSteps"],
                    "mappedProblemIds": matched_opt.get("mappedProblemIds", []),
                    "mappedProductIds": matched_opt.get("mappedProductIds", []),
                }
            )
    return matches


def match_problems_from_input(
    input_data: DiagnosisInput, problems: list[dict[str, Any]]
) -> list[dict[str, Any]]:
    published = [p for p in problems if p.get("published")]
    combined = f"{input_data.descriptionText} {input_data.voiceTranscript or ''}".lower()
    scores: dict[str, int] = {}

    for p in published:
        score = 0
        if p["id"] in input_data.selectedSymptomIds:
            score += 100
        for kw in p.get("keywords", []):
            if _keyword_matches(kw, combined):
                score += 20
        if input_data.readings.doMgL is not None and input_data.readings.doMgL < 1.5:
            if p["slug"] in ("rotten-egg-smell", "black-tank-water"):
                score += 30
        if input_data.readings.ammoniaMgL is not None and input_data.readings.ammoniaMgL > 5:
            if p["slug"] == "high-ammonia":
                score += 45
        if input_data.readings.sv30MlL is not None and input_data.readings.sv30MlL > 450:
            if p["slug"] in ("sludge-not-settling", "sludge-floating-clarifier"):
                score += 40
        if input_data.readings.codMgL is not None and input_data.readings.codMgL > 250:
            if p["slug"] == "high-bod-cod":
                score += 30
        if input_data.readings.mlssMgL is not None and input_data.readings.mlssMgL < 1000:
            if p["slug"] in ("new-plant-startup", "white-foam"):
                score += 25
        if score > 0:
            scores[p["id"]] = score

    return sorted(
        [p for p in published if scores.get(p["id"], 0) > 0],
        key=lambda p: scores[p["id"]],
        reverse=True,
    )


def build_missing_reading_questions(readings: PlantReadings, lang: str) -> list[str]:
    questions: list[str] = []
    if readings.doMgL is None:
        questions.append(
            "आपके एरेशन टैंक में घुलित ऑक्सीजन (DO mg/L) की रीडिंग क्या है?"
            if lang == "hi"
            else "What is your current Dissolved Oxygen (DO) reading in the aeration tank (mg/L)?"
        )
    if readings.ph is None:
        questions.append(
            "इनलेट या एरेशन टैंक का pH कितना आ रहा है?"
            if lang == "hi"
            else "What is the current pH of the aeration tank or equalization inlet?"
        )
    if readings.ammoniaMgL is None:
        questions.append(
            "क्या आपने आउटलेट अमोनिया-N (mg/L) या SV30 टेस्ट किया है?"
            if lang == "hi"
            else "Have you measured outlet Ammonia-N (mg/L) or a 30-minute settling test (SV30)?"
        )
    return questions


def run_rule_based_diagnosis(input_data: DiagnosisInput, kb: dict[str, Any]) -> dict[str, Any]:
    lang = input_data.language
    matched_solutions = match_question_bank_solutions(input_data, kb.get("questionBank") or [])
    qb_problem_ids = [pid for m in matched_solutions for pid in m["mappedProblemIds"]]
    enriched = input_data.model_copy(
        update={"selectedSymptomIds": list(dict.fromkeys([*input_data.selectedSymptomIds, *qb_problem_ids]))}
    )

    matched_problems = match_problems_from_input(enriched, kb.get("problems", []))
    safety_warnings = evaluate_safety_warnings(input_data.readings)
    clarifying_questions = build_missing_reading_questions(input_data.readings, lang)
    published_products = [pr for pr in kb.get("products", []) if pr.get("published")]

    if not matched_problems:
        return {
            "id": f"diag-{int(datetime.now(timezone.utc).timestamp() * 1000)}",
            "createdAt": datetime.now(timezone.utc).isoformat(),
            "source": "rule_engine",
            "language": lang,
            "primaryDiagnosis": (
                "अधिक जानकारी आवश्यक है — कृपया लक्षण चुनें या समस्या लिखें"
                if lang == "hi"
                else "More symptom details needed for a confident first-level match"
            ),
            "likelyCauses": [
                "दी गई जानकारी हमारी वर्तमान नॉलेज बेस से स्पष्ट रूप से मेल नहीं खाती।"
                if lang == "hi"
                else "The inputs provided did not clearly match the published symptom library."
            ],
            "whyItHappens": (
                "सटीक जैविक निदान के लिए कृपया टैंक की बदबू, झाग का रंग, स्लज सेटलिंग या DO/pH रीडिंग साझा करें, या सीधे सुपरवेल्ड तकनीकी टीम से जुड़ें।"
                if lang == "hi"
                else "To pinpoint the biological upset accurately, please select observed symptoms, share DO/pH readings, or connect directly with the Superweld technical team."
            ),
            "safetyWarnings": safety_warnings,
            "recommendedProducts": [],
            "checksToday": [
                "एरेशन टैंक में DO, pH और 30 मिनट का SV30 सेटलिंग टेस्ट नोट करें।"
                if lang == "hi"
                else "Record Dissolved Oxygen (DO), pH, and a 30-minute SV30 settling jar test."
            ],
            "clarifyingQuestions": clarifying_questions,
            "routeToTechnicalTeam": True,
            "routingReason": (
                "अपर्याप्त लक्षण जानकारी — सुपरवेल्ड तकनीकी टीम से सीधा परामर्श अनुशित।"
                if lang == "hi"
                else "Insufficient symptom data or outside standard checklist — direct review by Superweld technical team recommended."
            ),
            "disclaimer": MANDATORY_DISCLAIMER[lang],
        }

    top = matched_problems[0]
    secondary = matched_problems[1:3]
    product_scores: dict[str, dict[str, Any]] = {}

    for prob_idx, prob in enumerate(matched_problems[:3]):
        prob_weight = 100 if prob_idx == 0 else 50 if prob_idx == 1 else 25
        for mp in prob.get("mappedProducts", []):
            prod = next((pr for pr in published_products if pr["id"] == mp["productId"]), None)
            if not prod:
                continue
            plant_boost = 15 if input_data.plantType in prod.get("applicationAreas", []) else 0
            total = prob_weight + (4 - mp["priority"]) * 15 + plant_boost
            existing = product_scores.get(prod["id"])
            if not existing or total > existing["score"]:
                product_scores[prod["id"]] = {
                    "score": total,
                    "reason": mp["rationale"][lang],
                    "priority": min(existing["priority"], mp["priority"]) if existing else mp["priority"],
                }

    for sol in matched_solutions:
        for idx, prod_id in enumerate(sol.get("mappedProductIds", [])):
            prod = next((pr for pr in published_products if pr["id"] == prod_id), None)
            if not prod:
                continue
            plant_boost = 15 if input_data.plantType in prod.get("applicationAreas", []) else 0
            total = 85 + (3 - idx) * 10 + plant_boost
            existing = product_scores.get(prod["id"])
            if not existing or total > existing["score"]:
                product_scores[prod["id"]] = {
                    "score": total,
                    "reason": sol["solutionSummary"][lang],
                    "priority": min(existing["priority"], idx + 1) if existing else idx + 1,
                }

    ranked = sorted(product_scores.items(), key=lambda kv: kv[1]["score"], reverse=True)[:3]
    recommended_products = []
    for idx, (prod_id, meta) in enumerate(ranked):
        prod = next(p for p in published_products if p["id"] == prod_id)
        recommended_products.append(
            {
                "productId": prod["id"],
                "productName": prod["name"],
                "priority": idx + 1,
                "category": prod["category"],
                "reason": meta["reason"],
                "calculatedDoseRange": calculate_product_dose(prod, input_data.tankVolumeKL),
                "dosingSchedule": prod["dosingRule"]["scheduleHi" if lang == "hi" else "scheduleEn"],
                "usageSteps": prod["usageSteps"][lang],
                "precautions": prod["precautions"][lang],
                "composition": prod["composition"][lang],
                "whatItDoes": prod["whatItDoes"][lang],
                "datasheetUrl": prod.get("datasheetUrl"),
                "imageUrl": prod.get("imageUrl"),
            }
        )

    combined_title = (
        f"{top['name'][lang]} (+ {', '.join(s['name'][lang] for s in secondary)})"
        if secondary
        else top["name"][lang]
    )

    likely_causes = list(
        dict.fromkeys([*top["likelyCauses"][lang], *[c for s in secondary for c in s["likelyCauses"][lang][:1]]])
    )[:5]

    checks_today = list(
        dict.fromkeys(
            [
                *[step for m in matched_solutions for step in m["troubleshootingSteps"][lang]],
                *top["checksToday"][lang],
                *[chk for s in secondary for chk in s["checksToday"][lang][:1]],
            ]
        )
    )[:6]

    has_critical = any(w["severity"] == "critical" for w in safety_warnings)
    return {
        "id": f"diag-{int(datetime.now(timezone.utc).timestamp() * 1000)}",
        "createdAt": datetime.now(timezone.utc).isoformat(),
        "source": "rule_engine",
        "language": lang,
        "primaryDiagnosis": combined_title,
        "likelyCauses": likely_causes,
        "whyItHappens": top["whyItHappens"][lang],
        "safetyWarnings": safety_warnings,
        "recommendedProducts": recommended_products,
        "checksToday": checks_today,
        "clarifyingQuestions": clarifying_questions,
        "matchedSolutions": matched_solutions or None,
        "routeToTechnicalTeam": has_critical,
        "routingReason": (
            (
                "गंभीर DO या pH चेतावनी पाई गई — कृपया सुपरवेल्ड तकनीकी टीम से पुष्टि करें।"
                if lang == "hi"
                else "Critical DO or pH parameter alert detected — confirm recovery sequence with Superweld technical team."
            )
            if has_critical
            else None
        ),
        "disclaimer": MANDATORY_DISCLAIMER[lang],
    }
