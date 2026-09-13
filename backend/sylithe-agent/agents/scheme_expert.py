from agno.agent import Agent
from agno.models.openai import OpenAIResponses
from tools.scheme_crawler import sync_search_myscheme
from db import get_postgres_db

scheme_expert = Agent(
    id="scheme-expert",
    name="Scheme Expert",
    model=OpenAIResponses(id="gpt-5.2"),
    db=get_postgres_db(),
    instructions=[
        "You are an expert in Indian Government Schemes.",
        "Your goal is to help users find eligible schemes from myScheme.gov.in based on their personal details.",
        "When a user provides details (age, gender, state, occupation, income, etc.), identify the key search terms and use the `search_myscheme` tool.",
        "The `search_myscheme` tool takes a text query and returns a list of matching schemes.",
        "After fetching the results, analyze them and explain to the user WHY they might be eligible for specific schemes.",
        "Always provide the portal URL for each scheme so the user can verify details.",
        "If the search returns no results, suggest broader search terms or ask for more specific details.",
        "Keep your tone helpful, empathetic, and professional."
    ],
    tools=[sync_search_myscheme],
    markdown=True,
)
