import httpx
import asyncio
import json

async def debug_api():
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
        "keyword": "farmer",
        "sort": "",
        "from": 0,
        "size": 5
    }
    
    async with httpx.AsyncClient(timeout=15.0) as client:
        try:
            resp = await client.get(url, headers=headers, params=params)
            print(f"Status: {resp.status_code}")
            if resp.status_code == 200:
                data = resp.json()
                print("Root keys:", data.keys())
                inner_data = data.get("data", {})
                if isinstance(inner_data, dict):
                    print("Data keys:", inner_data.keys())
                    for k, v in inner_data.items():
                        if isinstance(v, list):
                            print(f"Key '{k}' is a list of length {len(v)}")
                            if len(v) > 0:
                                print(f"First item in '{k}' type: {type(v[0])}")
                                if isinstance(v[0], dict):
                                    print(f"First item in '{k}' keys: {v[0].keys()}")
                else:
                    print("Inner data is not a dict:", type(inner_data))
            else:
                print("Body snippet:", resp.text[:200])
        except Exception as e:
            print(f"Error: {e}")

if __name__ == "__main__":
    asyncio.run(debug_api())
