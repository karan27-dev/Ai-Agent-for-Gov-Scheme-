import httpx
import json
import asyncio
from typing import List, Dict, Any, Tuple

async def search_myscheme_gov_in(query: str, limit: int = 10) -> str:
    """
    Searches myScheme.gov.in for government schemes based on a search query.
    
    Args:
        query (str): The search term (e.g., 'scholarship', 'farmer', 'women').
        limit (int): Maximum number of results to return.
        
    Returns:
        str: A JSON string containing the matching schemes and their details.
    """
    url = "https://api.myscheme.gov.in/search/v6/schemes"
    headers = {
        "x-api-key": "tYTy5eEhlu9rFjyxuCr7ra7ACp4dv1RH8gWuHTDc",
        "Accept": "application/json, text/plain, */*",
        "Origin": "https://www.myscheme.gov.in",
        "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/133.0.0.0 Safari/537.36"
    }
    params = {
        "lang": "en",
        "q": "[]",
        "keyword": query,
        "sort": "",
        "from": 0,
        "size": limit
    }
    
    try:
        async with httpx.AsyncClient(timeout=15.0) as client:
            resp = await client.get(url, headers=headers, params=params)
            if resp.status_code == 200:
                data = resp.json()
                inner_data = data.get("data", {})
                if isinstance(inner_data, str):
                    try:
                        inner_data = json.loads(inner_data)
                    except:
                        pass
                
                hits = inner_data.get("hits", [])
                results = []
                for hit in hits:
                    source = hit.get("_source", {})
                    results.append({
                        "name": source.get("schemeName"),
                        "summary": source.get("schemeSummary"),
                        "url": f"https://www.myscheme.gov.in/schemes/{source.get('schemeSlug')}",
                        "category": source.get("schemeCategory", ["General"])[0] if isinstance(source.get("schemeCategory"), list) else "General",
                        "benefit": source.get("benefitSummary")
                    })
                return json.dumps(results, indent=2)
            else:
                return f"Error: Received status code {resp.status_code} from government portal."
    except Exception as e:
        return f"Exception while crawling: {str(e)}"

def sync_search_myscheme(query: str, limit: int = 10) -> str:
    """Synchronous wrapper for search_myscheme_gov_in"""
    return asyncio.run(search_myscheme_gov_in(query, limit))
