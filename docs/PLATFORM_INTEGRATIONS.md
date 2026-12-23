# Platform integrations

## Adapter contract

Each provider implements search, normalization, connection validation and rate-limit reporting behind a shared interface. Provider capabilities must be declared explicitly; the shared interface must not imply that every provider supports the same query modes.

## Threads

Use Meta's official Threads API and approved permissions. Keyword search is available only where the application has the required access and scopes. Verify current endpoint versions, review requirements, pagination and retention terms before enabling production collection.

## Instagram

Use official Instagram APIs only for capabilities granted to the app and eligible account types. Hashtag discovery and account/media insights are not equivalent to unrestricted public keyword search. Document each endpoint's supported account type, permissions and limitations.

## X

Use X API v2 endpoints permitted by the project's subscription. Recent Search and full-archive search have different access requirements, coverage, pricing and limits. Implement per-endpoint rate limiting and a configurable cost ceiling.

## Production gate

Live collection stays disabled until credentials, scopes, app review, quota behavior, pricing, and provider data-use/retention terms have been checked. No scraping, login automation, or access-control circumvention is supported.
