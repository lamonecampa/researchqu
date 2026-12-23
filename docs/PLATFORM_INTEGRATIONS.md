# Threads Reader integration

## Product model

The current SRH release is a public Threads post reader, not a social-media account importer or collection crawler.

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

- No keyword search across Threads.
- No automated crawling, scraping, bulk export, or collection of replies/likes/profile datasets.
- Private, removed, restricted, or ineligible posts may fail to embed.
- Meta controls availability and may change endpoint behavior or terms.
- The saved library uses browser local storage and is not synchronized across devices or organizations.
- Do not attempt to bypass login requirements, privacy settings, rate limits, or platform controls.

## Future extension

If a future research requirement needs keyword search or authorized collection, treat it as a separate project scope. Reassess official Threads API permissions, app review, quotas, retention rules, and costs before implementing it. Do not silently turn the Reader into a crawler.
