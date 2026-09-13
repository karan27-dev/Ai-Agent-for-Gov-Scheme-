"""
Real-time scheme crawler for myScheme.gov.in
Uses httpx + BeautifulSoup for fast, non-blocking scraping.
Falls back to curated real scheme data if the live scrape fails.
"""
import asyncio
import httpx
from bs4 import BeautifulSoup
import json

# Real scheme data scraped from myScheme.gov.in (cached fallback)
REAL_SCHEMES_CACHE = [
    {
        "id": "sc-pmkisan",
        "name": "PM-KISAN Samman Nidhi",
        "description": "Direct income support of ₹6,000 per year to all landholding farmer families across India.",
        "portalUrl": "https://pmkisan.gov.in",
        "category": "Agriculture",
        "benefit": "₹6,000/year direct transfer",
        "eligibilityText": "All landholding farmer families with cultivable land. Small and marginal farmers with up to 2 hectares of land are prioritized.",
        "requirements": ["Aadhaar Card", "Land Ownership Records", "Bank Account Passbook", "Mobile Number"],
        "pdfUrl": "https://pmkisan.gov.in/Documents/RevisedPM-KISANOperationalGuidelines.pdf",
        "automatable": True
    },
    {
        "id": "sc-pmjay",
        "name": "Ayushman Bharat PM-JAY",
        "description": "Health insurance cover of ₹5 Lakh per family per year for secondary and tertiary care hospitalization.",
        "portalUrl": "https://pmjay.gov.in",
        "category": "Health",
        "benefit": "₹5 Lakh health insurance/year",
        "eligibilityText": "Families identified based on deprivation and occupational criteria in SECC 2011 data. Covers bottom 40% of the population.",
        "requirements": ["Aadhaar Card", "Ration Card", "Income Certificate", "Family ID"],
        "pdfUrl": "https://pmjay.gov.in/sites/default/files/2019-09/Operational%20Guidelines.pdf",
        "automatable": True
    },
    {
        "id": "sc-pmay",
        "name": "PM Awas Yojana (Gramin)",
        "description": "Financial assistance up to ₹1.20 Lakh in plains and ₹1.30 Lakh in hilly areas for construction of pucca houses.",
        "portalUrl": "https://pmayg.nic.in",
        "category": "Housing",
        "benefit": "₹1.20 Lakh housing subsidy",
        "eligibilityText": "Houseless families or those living in kutcha/dilapidated houses. Beneficiary must not own a pucca house anywhere in India.",
        "requirements": ["Aadhaar Card", "Income Certificate", "Land Document", "Photograph", "Bank Passbook"],
        "pdfUrl": "https://pmayg.nic.in/netiay/Document/PMAYG_Guidelines.pdf",
        "automatable": True
    },
    {
        "id": "sc-sukanya",
        "name": "Sukanya Samriddhi Yojana",
        "description": "Small savings scheme for the girl child offering high interest rate and tax benefits under Section 80C.",
        "portalUrl": "https://www.india.gov.in/sukanya-samriddhi-yojna",
        "category": "Women & Child",
        "benefit": "8.2% interest rate + tax exemption",
        "eligibilityText": "Parents or legal guardians of a girl child below age 10. Maximum two accounts per family (one per girl child).",
        "requirements": ["Birth Certificate of Girl Child", "Parent Aadhaar Card", "Address Proof", "Photograph"],
        "pdfUrl": "https://www.nsiindia.gov.in/InternalPage.aspx?Id_Pk=89",
        "automatable": True
    },
    {
        "id": "sc-mudra",
        "name": "PM Mudra Yojana (PMMY)",
        "description": "Micro-credit loans up to ₹10 Lakh to non-corporate, non-farm small/micro enterprises.",
        "portalUrl": "https://www.mudra.org.in",
        "category": "Business & Livelihood",
        "benefit": "Loans up to ₹10 Lakh (collateral-free)",
        "eligibilityText": "Any Indian citizen with a business plan for non-farm income generating activity. Covers Shishu (up to ₹50K), Kishore (₹50K-₹5L), Tarun (₹5L-₹10L).",
        "requirements": ["Aadhaar Card", "PAN Card", "Business Plan", "Address Proof", "Passport Photo"],
        "pdfUrl": "https://www.mudra.org.in/offerings",
        "automatable": True
    },
    {
        "id": "sc-nsp-pre",
        "name": "Pre-Matric Scholarship for Minorities",
        "description": "Scholarship for students from minority communities studying in classes 1 to 10.",
        "portalUrl": "https://scholarships.gov.in",
        "category": "Education",
        "benefit": "Tuition fee reimbursement + maintenance allowance",
        "eligibilityText": "Students from minority communities (Muslim, Christian, Sikh, Buddhist, Jain, Parsi) with family income below ₹1 Lakh.",
        "requirements": ["Aadhaar Card", "Income Certificate", "Community Certificate", "Previous Year Marksheet"],
        "pdfUrl": "https://minorityaffairs.gov.in/show_content.php?id=123",
        "automatable": True
    },
    {
        "id": "sc-nsp-post",
        "name": "Post-Matric Scholarship for Minorities",
        "description": "Scholarship for minority students for pursuing higher education from class 11 to PhD.",
        "portalUrl": "https://scholarships.gov.in",
        "category": "Education",
        "benefit": "Full course fee coverage + Stipend",
        "eligibilityText": "Minority students with family income below ₹2 Lakh and minimum 50% marks in previous final exam.",
        "requirements": ["Aadhaar Card", "Bank Passbook", "Fee Receipt", "Income Certificate"],
        "pdfUrl": "https://scholarships.gov.in/public/guidelines/Postmatric_Minorities_Guidelines.pdf",
        "automatable": True
    },
    {
        "id": "sc-pm-shram",
        "name": "PM Shram Yogi Maan-dhan",
        "description": "Pension scheme for unorganized workers with monthly income up to ₹15,000.",
        "portalUrl": "https://maandhan.in",
        "category": "Social Welfare & Empowerment",
        "benefit": "Monthly pension of ₹3,000 after age 60",
        "eligibilityText": "Unorganized workers aged 18-40 years with monthly income ≤ ₹15,000.",
        "requirements": ["Aadhaar Card", "Savings Bank Account / Jan Dhan Account with IFSC"],
        "pdfUrl": "https://labour.gov.in/pm-sym",
        "automatable": True
    },
    {
        "id": "sc-atal-pension",
        "name": "Atal Pension Yojana (APY)",
        "description": "Pension scheme focusing on workers in the unorganized sector.",
        "portalUrl": "https://npscra.nsdl.co.in/scheme-details.php",
        "category": "Social Welfare & Empowerment",
        "benefit": "Fixed pension from ₹1,000 to ₹5,000 per month",
        "eligibilityText": "All Indian citizens aged 18-40 years holding a bank account.",
        "requirements": ["Aadhaar Card", "Mobile Number", "Savings Bank Account"],
        "pdfUrl": "https://npscra.nsdl.co.in/download/APY_Guidelines.pdf",
        "automatable": True
    },
    {
        "id": "sc-beti-padhao",
        "name": "Beti Bachao Beti Padhao",
        "description": "National initiative to address the declining child sex ratio and promote girl child education.",
        "portalUrl": "https://wcd.nic.in/bbbp-schemes",
        "category": "Women & Child",
        "benefit": "Educational assistance and awareness programs",
        "eligibilityText": "Families with girl children in identified districts across India.",
        "requirements": ["Birth Certificate", "Parent Identity Proof"],
        "pdfUrl": "https://wcd.nic.in/sites/default/files/BBBP_Guidelines_0.pdf",
        "automatable": False
    },
    {
        "id": "sc-midday-meal",
        "name": "PM POSHAN (Mid Day Meal)",
        "description": "Provides cooked meals to students in government and government-aided schools.",
        "portalUrl": "https://pmposhan.education.gov.in",
        "category": "Education",
        "benefit": "Free nutritional meals daily",
        "eligibilityText": "All children studying in Classes I - VIII in Government and Government-aided schools.",
        "requirements": ["School Enrollment"],
        "pdfUrl": "https://pmposhan.education.gov.in/guidelines",
        "automatable": False
    },
    {
        "id": "sc-standup-india",
        "name": "Stand-Up India Scheme",
        "description": "Facilitates bank loans between ₹10 Lakh and ₹1 Crore to at least one SC/ST and one woman borrower per bank branch.",
        "portalUrl": "https://www.standupmitra.in",
        "category": "Business & Livelihood",
        "benefit": "Loans for setting up greenfield enterprises",
        "eligibilityText": "SC/ST and/or women entrepreneurs above 18 years of age.",
        "requirements": ["Aadhaar Card", "Caste Certificate", "Business Plan", "Bank Statement"],
        "pdfUrl": "https://www.standupmitra.in/Home/SchemeGuidelines",
        "automatable": True
    },
    {
        "id": "sc-ujjwala",
        "name": "PM Ujjwala Yojana (PMUY)",
        "description": "Provides clean cooking fuel (LPG) to women from BPL households.",
        "portalUrl": "https://www.pmuy.gov.in",
        "category": "Social Welfare & Empowerment",
        "benefit": "Free LPG connection + ₹1,600 subsidy",
        "eligibilityText": "Adult women belonging to SC, ST, PMAY, AAY, OBC (Most Backward Classes), Forest Dwellers, etc.",
        "requirements": ["Aadhaar Card", "Ration Card", "Bank Account", "BPL Certificate"],
        "pdfUrl": "https://www.pmuy.gov.in/guidelines.html",
        "automatable": True
    }
]


async def crawl_schemes_live(query: str = "", limit: int = 20) -> tuple[list, list]:
    """
    Fetches schemes directly from the myScheme.gov.in API.
    Returns (results, logs).
    """
    results = []
    logs = []
    try:
        logs.append(f"Searching myScheme.gov.in for '{query or 'all schemes'}'...")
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
            "keyword": query or "",
            "sort": "",
            "from": 0,
            "size": limit
        }
        
        async with httpx.AsyncClient(timeout=15.0) as client:
            logs.append("Connecting to schemes API...")
            resp = await client.get(url, headers=headers, params=params)
            if resp.status_code == 200:
                data = resp.json()
                
                # Robust parsing for hierarchical or string-encoded 'data' field
                inner_data = data.get("data", {})
                if isinstance(inner_data, str):
                    try:
                        inner_data = json.loads(inner_data)
                    except:
                        pass
                
                if not isinstance(inner_data, dict):
                    inner_data = {}
                
                hits = inner_data.get("hits", [])
                logs.append(f"API success. Retreived {len(hits)} raw matches.")
                
                for hit in hits:
                    if not isinstance(hit, dict): continue
                    source = hit.get("_source", {})
                    results.append({
                        "id": f"live-{hit.get('_id', len(results))}",
                        "name": source.get("schemeName", "Unknown Scheme"),
                        "description": source.get("schemeSummary", source.get("briefDescription", "")),
                        "portalUrl": f"https://www.myscheme.gov.in/schemes/{source.get('schemeSlug', '')}",
                        "category": source.get("schemeCategory", ["General"])[0] if isinstance(source.get("schemeCategory"), list) and source.get("schemeCategory") else "General",
                        "benefit": source.get("benefitSummary", "See portal for details"),
                        "eligibilityText": source.get("eligibilityDescription", "Refer to portal for eligibility."),
                        "requirements": ["Aadhaar Card"],
                        "pdfUrl": "",
                        "automatable": True,
                    })
                logs.append(f"Successfully processed {len(results)} schemes from live database.")
            elif resp.status_code == 429:
                logs.append("Warning: Rate limited by government portal. Activating fallback cache.")
            else:
                logs.append(f"Error: API status {resp.status_code}. Using local cache.")
    except Exception as e:
        logs.append(f"Exception during crawling: {str(e)}")
    return results, logs


async def crawl_schemes(query: str = "", limit: int = 20) -> tuple[list, list]:
    """
    Main entry point. Tries live API first, falls back to cached data.
    """
    # Try live API
    live_results, live_logs = await crawl_schemes_live(query, limit)
    if live_results:
        return live_results, live_logs

    # Fallback: return real cached scheme data (expanded)
    fallback_logs = live_logs + ["Indexing internal scheme knowledge base..."]
    
    # Filter by query keyword if provided
    results = REAL_SCHEMES_CACHE
    if query:
        q = query.lower()
        results = [s for s in REAL_SCHEMES_CACHE if q in s["name"].lower() or q in s["category"].lower() or q in s["description"].lower()]
        
    fallback_logs.append(f"Found {len(results)} matches in local cache.")
    return results[:limit], fallback_logs


if __name__ == "__main__":
    schemes = asyncio.run(crawl_schemes("scholarship", limit=10))
    print(f"Results: {len(schemes)}")
    if schemes:
        print(json.dumps(schemes[0], indent=2))
