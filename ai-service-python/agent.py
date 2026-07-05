"""
ShelfVue agent - a small LangGraph ReAct agent, structurally the same pattern
used in MapMind (modular tools + a create_react_agent loop), pointed at retail
inventory data instead of map data.

The agent is rebuilt per-request with the current product catalog captured in
closures, since this is a stateless microservice call from the Node gateway
rather than a long-running session.
"""

from langchain_groq import ChatGroq
from langchain_core.tools import tool
from langgraph.prebuilt import create_react_agent

from scoring import compute_esg_score


def build_agent(products: list[dict], store_name: str = "the store"):
    @tool
    def query_inventory(keyword: str) -> str:
        """Search the product catalog by name or category keyword and return
        matching products with stock and price."""
        keyword_lower = keyword.lower()
        matches = [
            p for p in products
            if keyword_lower in p.get("name", "").lower()
            or keyword_lower in p.get("category", "").lower()
        ]
        if not matches:
            return f"No products found matching '{keyword}'."
        lines = [
            f"- {p['name']} ({p['category']}): stock={p.get('stock')}, price=Rs.{p.get('price')}"
            for p in matches
        ]
        return "\n".join(lines)

    @tool
    def low_stock_report(threshold: int = 5) -> str:
        """List products at or below a given stock threshold (default 5)."""
        low = [p for p in products if p.get("stock", 0) <= threshold]
        if not low:
            return f"No products at or below {threshold} units."
        lines = [f"- {p['name']}: only {p.get('stock')} left" for p in low]
        return "\n".join(lines)

    @tool
    def esg_score_lookup(product_name: str) -> str:
        """Compute or retrieve the ESG / sustainability score for a product
        by (partial) name match."""
        match = next(
            (p for p in products if product_name.lower() in p.get("name", "").lower()),
            None
        )
        if not match:
            return f"No product found matching '{product_name}'."
        result = compute_esg_score(match)
        reasons = "; ".join(result["reasons"])
        return (
            f"{match['name']}: ESG score {result['score']}/100 ({result['label']}). "
            f"Reasons: {reasons}."
        )

    @tool
    def high_carbon_products(threshold_kg: float = 5.0) -> str:
        """List products whose estimated carbon footprint per unit exceeds
        the given threshold in kg (default 5.0 kg)."""
        high = [p for p in products if p.get("carbonEstimateKg", 0) > threshold_kg]
        if not high:
            return f"No products above {threshold_kg} kg CO2e per unit."
        lines = [
            f"- {p['name']}: {p.get('carbonEstimateKg')} kg CO2e per unit"
            for p in high
        ]
        return "\n".join(lines)

    @tool
    def store_summary_report() -> str:
        """Generate a short cross-cutting summary of the store: total products,
        low-stock count, and average ESG score."""
        total = len(products)
        low_stock_count = len([p for p in products if p.get("stock", 0) <= p.get("lowStockThreshold", 5)])
        scores = [compute_esg_score(p)["score"] for p in products] if products else [0]
        avg_score = round(sum(scores) / len(scores), 1)
        return (
            f"{store_name}: {total} products total, {low_stock_count} at or below "
            f"their low-stock threshold, average ESG score {avg_score}/100."
        )

    tools = [
        query_inventory,
        low_stock_report,
        esg_score_lookup,
        high_carbon_products,
        store_summary_report
    ]

    llm = ChatGroq(model="llama-3.3-70b-versatile", temperature=0)
    agent = create_react_agent(llm, tools)
    return agent


def run_agent(question: str, products: list[dict], store_name: str = "the store") -> str:
    agent = build_agent(products, store_name)
    result = agent.invoke({"messages": [("user", question)]})
    final_message = result["messages"][-1]
    return final_message.content
