import re
from fastapi import HTTPException

# Allow Unicode letters, spaces, single hyphens, apostrophes, and periods (e.g., "O'Connor", "Mary-Jane", "José")
NAME_REGEX = re.compile(r"^[^\W\d_]+(?:[ '\-\.][^\W\d_]+)*\.?$", re.UNICODE)

# Patterns that specifically resemble SQL injection syntax
SQLI_PATTERNS = [
    # SQL comment markers or statement stacking (;)
    re.compile(r"(--|/\*|\*/|;)"),
    
    # Quote followed by SQL boolean logic: ' OR '1'=='1, ' OR 1=1, ' AND (1=1)
    re.compile(r"['\"]\s*(or|and)\s+(['\"\d(]|true\b|false\b|null\b|not\b|\w+\s*[=<>!])", re.IGNORECASE),
    
    # Unquoted tautologies: OR 1=1, OR 'a'='a'
    re.compile(r"\b(or|and)\s+(['\"]?\w+['\"]?)\s*(==?|[<>!]=?)\s*\2", re.IGNORECASE),
    
    # Classic SQL injection keywords used in query syntax
    re.compile(r"\bunion\s+(all\s+)?select\b", re.IGNORECASE),
    re.compile(r"\b(select|insert|update|delete|drop|alter|truncate|exec)\b\s+.*\b(from|into|table|database|where|set|values)\b", re.IGNORECASE),
    
    # Trailing '#' comment after a quote (e.g., admin'#) without blocking "C# Developer"
    re.compile(r"['\"][^'\"]*#"),
]


def reject_sqli(value: str) -> str:
    if value != None:
        cleaned = value.strip()
        if any(pattern.search(cleaned) for pattern in SQLI_PATTERNS):
            raise HTTPException(
                status_code=422,
                detail=f"Input '{value}' is invalid."
            )
        return cleaned


def validate_name(value: str) -> str:
    cleaned = reject_sqli(value)
    if not NAME_REGEX.match(cleaned):
        raise HTTPException(
            status_code=422,
            detail=f"Input '{value}' is invalid."
        )
    return cleaned