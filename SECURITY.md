# Security policy

## Supported version

The `main` branch is the supported version.

## Reporting

Please use GitHub’s private vulnerability-reporting feature when available. Do not place secrets, personal data, or exploit payloads in a public issue.

Useful reports include a concise impact description, affected file or behavior, safe reproduction steps, and a suggested fix. This project has no backend and accepts no secrets.

## Security model

The site is static and contains no authentication, database, API, analytics, or persistent visitor data. A strict CSP and permissions policy reduce the browser surface. Dynamic content uses DOM text nodes rather than HTML-string insertion.

The archived subagent discussion is public by design. It contains no credentials, private chain-of-thought, visitor data, or operational exploit guidance.
