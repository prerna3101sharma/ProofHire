import re
from typing import List, Dict

def extract_links(text: str) -> Dict[str, str]:
    """Extracts social and platform links from text."""
    patterns = {
        "github": r"(https?://(?:www\.)?github\.com/[a-zA-Z0-9_-]+/?(?:\?[\w-]+=[\w-]+(?:&[\w-]+=[\w-]+)*)?)",
        "linkedin": r"(https?://(?:www\.)?linkedin\.com/in/[a-zA-Z0-9_\-\s]+/?(?:\?[\w-]+=[\w-]+(?:&[\w-]+=[\w-]+)*)?)",
        "leetcode": r"(https?://(?:www\.)?leetcode\.com/[a-zA-Z0-9_\-/]+/?(?:\?[\w-]+=[\w-]+(?:&[\w-]+=[\w-]+)*)?)",
        "codeforces": r"(https?://(?:www\.)?codeforces\.com/[a-zA-Z0-9_\-/]+/?(?:\?[\w-]+=[\w-]+(?:&[\w-]+=[\w-]+)*)?)",
    }
    
    found_links = {}
    for platform, pattern in patterns.items():
        match = re.search(pattern, text)
        if match:
            found_links[platform] = match.group(0)
            
    return found_links
