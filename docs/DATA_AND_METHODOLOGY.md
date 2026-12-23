# Research data and methodology

## Sentiment labels

- positive
- negative
- neutral
- mixed
- uncertain

Do not force sarcasm, ambiguous, context-dependent, or multilingual posts into a confident label. Store class probabilities and model confidence where available.

## Dataset provenance

For every collected item, record platform, provider object ID, project membership, query/job, collection timestamp, publication timestamp (when supplied), collection method, language, and preprocessing/model versions.

## Research quality

- Maintain a manually annotated gold-standard sample.
- Document annotation guidelines and adjudication.
- Report macro-F1, per-class precision/recall/F1, confusion matrix and class support.
- Compare models on the same split and label set.
- Prevent leakage using author/time-aware splits where appropriate.
- Evaluate cross-platform and code-mixed language performance.
- Report sampling, API, demographic and platform-algorithm limitations.

## Privacy and platform terms

Collect only data permitted by each provider and required by the research question. Apply retention/deletion requirements and avoid unnecessary personal identifiers. Do not redistribute post text or author data unless the relevant permissions and terms explicitly allow it.
