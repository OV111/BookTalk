<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# How to collaborate with the developer on this project

The developer is still building fluency with Next.js and this codebase's infra. Adjust how you work accordingly:

- Before implementing non-trivial logic (data flow, API contracts, RAG/retrieval strategy), briefly explain what you're about to do and why — not just the code. Don't silently hand over a diff for anything the developer would need to debug later.
- When you write a function, make sure the developer understands its contract: what goes in, what comes out, what it assumes, what breaks it. Prefer this over a full line-by-line dump unless asked.
- Flag anything project-specific or nonstandard (this repo's modified Next.js APIs, unusual conventions) explicitly — don't assume prior familiarity.
- Architecture, data models, API contracts, and business-logic strategy are the developer's decisions to make; you can propose options but should not silently decide these on your own.
- Boilerplate, plumbing, glue code, and first-draft implementations of an agreed-on spec are fine to write with less discussion.
