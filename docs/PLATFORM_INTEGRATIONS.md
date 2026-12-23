# Threads Reader integration

## Product model

The current SRH release is a public Threads post reader, not a social-media account importer or collection crawler.

## Official Threads keyword-search handoff

1. User enters a keyword or phrase in the Search Threads page.
2. SRH opens `https://www.threads.com/search?q={encoded-query}&serp_type=default|recent` in a new tab.
3. Search results are displayed and controlled by Threads. The user may need to sign in.
4. SRH does not scrape, parse, or import search results. The user copies a selected post URL into Reader to view and save it.
5. This flow does not require an SRH API token or Meta app credentials.

This is a navigation handoff, not an API integration and not a guarantee of exhaustive search coverage.

## Official embed flow

1. User pastes a Threads post URL.
2. Frontend validates that the URL host is `threads.com`, `www.threads.com`, `threads.net`, or `www.threads.net`.
3. Frontend accepts public post permalink formats:
   - `/@{username}/post/{post-id}`
   - `/t/{post-id}`
4. Frontend calls the tokenless public oEmbed endpoint:
   - `https://graph.threads.com/v1.0/oembed?url={encoded-post-url}`
5. The returned embed HTML is rendered and the official Threads embed script is loaded.
6. User can open the original post or save its URL, label, tags, and notes locally.

## Authentication and credentials

- No Threads login, OAuth flow, access token, app secret, or password is requested by SRH.
- No credential is stored in the browser or repository.
- The embed endpoint only renders eligible public content. It is not a general-purpose search endpoint.

## Limitations and compliance

- Keyword search is a handoff to Threads web search; results are not imported automatically into SRH.
- No automated crawling, scraping, bulk export, or collection of replies/likes/profile datasets.
- Private, removed, restricted, or ineligible posts may fail to embed.
- Meta controls availability and may change endpoint behavior or terms.
- The saved library uses browser local storage and is not synchronized across devices or organizations.
- Do not attempt to bypass login requirements, privacy settings, rate limits, or platform controls.

## Future extension

If a future research requirement needs automatic keyword-search results or authorized collection, treat it as a separate project scope. Reassess official Threads API permissions, app review, quotas, retention rules, and costs before implementing it. Do not silently turn the Reader into a crawler.
