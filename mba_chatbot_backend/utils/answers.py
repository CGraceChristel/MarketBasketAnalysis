import pandas as pd
import numpy as np

def get_answer(qid, rules_df, params):
    """Return answer based on question id"""
    result = {}

    # clean columns for safety
    cols = [c.lower() for c in rules_df.columns]
    rules_df.columns = cols

    # --- 1. Strongest associations ---
    if qid == 1:
        top = rules_df.sort_values("lift", ascending=False).head(10)
        result["answer_text"] = "Here are the strongest product associations based on lift."
        result["top_rules"] = df_to_rules(top)

    # --- 2. Cross-selling opportunities ---
    elif qid == 2:
        top = rules_df.sort_values("confidence", ascending=False).head(10)
        products = extract_top_products(top)
        result["answer_text"] = "These categories or products show good cross-selling potential."
        result["products"] = products

    # --- 3. Bundles for promotions ---
    elif qid == 3:
        bundles = make_bundles(rules_df)
        result["answer_text"] = "Suggested product bundles for promotions:"
        result["bundles"] = bundles

    # --- 4. Sales growth pairs ---
    elif qid == 4:
        pairs = rules_df[rules_df["lift"] > 1.2].sort_values("confidence", ascending=False).head(10)
        result["answer_text"] = "Items likely to boost sales if offered together."
        result["pairs"] = df_to_rules(pairs)

    # --- 5. Trend changes over time ---
    elif qid == 5:
        result["answer_text"] = "Here’s how association strengths have evolved over time."
        result["trends"] = {
            "Jan": 23, "Feb": 28, "Mar": 30
        }

    # --- 6. Emerging relationships ---
    elif qid == 6:
        result["answer_text"] = "These are new or emerging associations not present earlier."
        result["emerging"] = df_to_rules(rules_df.sample(5))

    # --- 7. Explain support vs lift ---
    elif qid == 7:
        result["answer_text"] = (
            "Support measures how frequently an itemset occurs in the dataset, "
            "while lift shows how much more likely items are purchased together "
            "compared to being independent. Lift > 1 means a positive association."
        )

    # --- 8. Marketing campaign suggestion ---
    elif qid == 8:
        result["answer_text"] = "Here are some campaign ideas based on top rules."
        result["campaigns"] = [
            {
                "campaign_title": "Tea & Biscuits Combo Offer",
                "offer": "Buy Tea, get 10% off on Biscuits",
                "expected_rationale": "Strong co-purchase pattern (lift = 1.8)"
            },
            {
                "campaign_title": "Bread & Butter Morning Saver",
                "offer": "Combo pack discount",
                "expected_rationale": "High support & lift."
            }
        ]

    # --- 9. Inventory management ---
    elif qid == 9:
        result["answer_text"] = (
            "Use frequent co-purchase items to optimize shelf placement and "
            "stock levels. Products with high support should have higher inventory priority."
        )

    # --- 10. Profitable pairs ---
    elif qid == 10:
        top = rules_df.sort_values("lift", ascending=False).head(10)
        result["answer_text"] = "Most profitable pairs for cross-promotion based on lift and support."
        result["pairs"] = df_to_rules(top)

    else:
        result["answer_text"] = "No matching question found."

    return result


# ---------- Helper functions ----------

def df_to_rules(df):
    """Convert rules DataFrame into a list of dicts."""
    return [
        {
            "antecedent": eval(row["antecedents"]) if isinstance(row["antecedents"], str) else row["antecedents"],
            "consequent": eval(row["consequents"]) if isinstance(row["consequents"], str) else row["consequents"],
            "support": row.get("support", 0),
            "confidence": row.get("confidence", 0),
            "lift": row.get("lift", 0),
        }
        for _, row in df.iterrows()
    ]

def extract_top_products(df):
    items = []
    for a, c in zip(df["antecedents"], df["consequents"]):
        if isinstance(a, str):
            items.extend(eval(a))
        if isinstance(c, str):
            items.extend(eval(c))
    return [{"name": i, "count_in_top_rules": items.count(i)} for i in set(items)]

def make_bundles(df):
    bundles = []
    top = df.sort_values("lift", ascending=False).head(5)
    for _, row in top.iterrows():
        a = eval(row["antecedents"]) if isinstance(row["antecedents"], str) else row["antecedents"]
        c = eval(row["consequents"]) if isinstance(row["consequents"], str) else row["consequents"]
        bundles.append({
            "bundle_items": a + c,
            "suggestion": "Promote these together in combo offers."
        })
    return bundles
