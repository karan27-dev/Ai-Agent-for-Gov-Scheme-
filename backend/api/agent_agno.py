from agno.agent import Agent
from agno.models.openai import OpenAIChat
from api.real_crawler import crawl_schemes
from typing import List, Dict, Any
import asyncio

# Global or context-local storage for raw schemes found during the last agent run
# This is a bit of a hack to get structured data back from an agentic tool call
# to the frontend while keeping the LLM in the loop.
last_results = {"schemes": [], "logs": []}

async def search_government_schemes(query: str) -> str:
    """
    Searches for government schemes based on the user's details and query.
    Returns a summary text for the agent to use in its response.
    """
    schemes, logs = await crawl_schemes(query=query, limit=10)
    last_results["schemes"] = schemes
    last_results["logs"] = logs
    
    if not schemes:
        return "No matching schemes found for this query."
    
    summary = f"Found {len(schemes)} schemes. Top matches: "
    summary += ", ".join([s["name"] for s in schemes[:3]])
    return summary

# Initialize the real Agno Agent
agent = Agent(
    model=OpenAIChat(id="gpt-4o"),
    tools=[search_government_schemes],
    description="You are an expert in Indian Government Schemes. You help users find eligible schemes by searching real-time portals.",
    instructions=[
        "1. Analyze the user's query and profile details.",
        "2. Call the `search_government_schemes` tool with relevant keywords.",
        "3. Explain to the user WHY they are eligible for the found schemes.",
        "4. Be encouraging and helpful.",
    ],
    markdown=True,
)

async def process_agent_query(user_query: str) -> Dict[str, Any]:
    """
    Main entry point for the agent to process a user query.
    """
    # Reset last results
    last_results["schemes"] = []
    last_results["logs"] = ["Initializing real-time crawl..."]

    # Run the agent (this will trigger the tool call if needed)
    response = await agent.arun(user_query)
    
    # If the tool wasn't called (e.g. general question), we might have no schemes
    schemes = last_results["schemes"]
    logs = last_results["logs"]
    
    # If no schemes were found but the agent replied, we still return the response
    num_found = len(schemes)
    top_schemes = ", ".join([s["name"] for s in schemes[:3]]) if schemes else "None"
    thinking = f"Intent: {user_query} | Matches: {num_found} | Top: {top_schemes}"
    
    return {
        "thinking": thinking,
        "schemes": schemes,
        "logs": logs,
        "response": response.content if hasattr(response, 'content') else str(response)
    }
