import requests
from bs4 import BeautifulSoup
from typing import Dict, Any

def get_github_stats(url: str) -> Dict[str, Any]:
    """Fetches basic GitHub stats using API with User-Agent."""
    username = url.strip("/").split("/")[-1]
    api_url = f"https://api.github.com/users/{username}"
    headers = {"User-Agent": "ProofHire-Agent"}
    try:
        response = requests.get(api_url, headers=headers, timeout=10)
        if response.status_code == 200:
            data = response.json()
            return {
                "public_repos": data.get("public_repos"),
                "followers": data.get("followers"),
                "bio": data.get("bio"),
            }
    except Exception as e:
        print(f"GitHub API Error: {e}")
    return {}

def get_leetcode_stats(url: str) -> Dict[str, Any]:
    """Fetches LeetCode stats using their public GraphQL API."""
    handle = url.strip("/").split("/")[-1]
    graphql_url = "https://leetcode.com/graphql"
    query = {
        "query": """
        query userProblemsSolved($username: String!) {
            matchedUser(username: $username) {
                submitStats {
                    acSubmissionNum {
                        difficulty
                        count
                    }
                }
            }
        }
        """,
        "variables": {"username": handle}
    }
    try:
        response = requests.post(graphql_url, json=query, timeout=10)
        if response.status_code == 200:
            data = response.json()
            user_data = data.get("data", {}).get("matchedUser")
            if user_data:
                stats = user_data.get("submitStats", {}).get("acSubmissionNum", [])
                return {s["difficulty"]: s["count"] for s in stats}
    except Exception as e:
        print(f"LeetCode GraphQL Error: {e}")
    return {"status": "Link found, but stats private or unavailable"}

def get_codeforces_stats(url: str) -> Dict[str, Any]:
    """Fetches Codeforces stats using their API."""
    handle = url.strip("/").split("/")[-1]
    api_url = f"https://codeforces.com/api/user.info?handles={handle}"
    try:
        response = requests.get(api_url, timeout=10)
        if response.status_code == 200:
            data = response.json()
            if data["status"] == "OK":
                user = data["result"][0]
                return {
                    "rating": user.get("rating"),
                    "rank": user.get("rank"),
                    "maxRating": user.get("maxRating"),
                }
    except Exception as e:
        print(f"Codeforces API Error: {e}")
    return {}

def fetch_all_stats(links: Dict[str, str]) -> Dict[str, Any]:
    stats = {}
    if "github" in links:
        stats["github"] = get_github_stats(links["github"])
    if "leetcode" in links:
        stats["leetcode"] = get_leetcode_stats(links["leetcode"])
    if "codeforces" in links:
        stats["codeforces"] = get_codeforces_stats(links["codeforces"])
    # LinkedIn usually requires official API or complex scraping, leaving as linked for now.
    if "linkedin" in links:
        stats["linkedin"] = {"status": "Linked (Scraping restricted)"}
    return stats
