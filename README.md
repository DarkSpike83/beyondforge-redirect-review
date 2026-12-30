# BeyondForge redirect map review

Catch redirects that land on the wrong page even when the response is HTTP 200. Compare approved URLs with a saved crawl inside a release job. The action never visits a site or edits a redirect. It prints counts only. You can run the same check after every rehearsal.

## Use it in an existing job

After checking out a **trusted** repository, add the step below. Use Linux with Bash and Node.js 22 or later. No API credentials, packages or paid service are needed. Your own runner or hosting terms apply. For production pin the action to the full commit SHA of a release you have reviewed.

```yaml
- name: Review the redirect map
  id: mapping
  uses: DarkSpike83/beyondforge-redirect-review@v1.0.0
  with:
    snapshot: exports/comparison.json
```

[Prepare the JSON locally from CSV exports](https://github.com/DarkSpike83/beyondforge-workflow-examples/tree/main/decision-checks/migration) or start with [pass.json](pass.json). Each plan row needs `source` and `expected`. Each observation in `current` needs `url`, `status` and an absolute `location` when redirecting. Optional `previous` uses the same columns. Supply normalized absolute HTTP(S) URLs without fragments or secrets, one JSON key per field. Comparison uses exact strings. Keep private exports out of public repositories. Never give untrusted checkouts access to secrets.

**Limits** are 8,000,000 bytes of UTF-8 JSON, 2,000 source pairs, 12,000 observations per capture and 10 redirects per source. Duplicate sources invalidate the plan. Duplicate observations on the path need review. The previous crawl provides context and cannot turn a current issue into a pass.

| Result | Exit | Next step |
|---|---:|---|
| PASS | 0 | All destinations match directly or after one permanent hop to HTTP 200. Continue your other checks. |
| REVIEW | 1 | Correct wrong destinations, loops, chains, temporary redirects and HTTP errors. Recapture gaps. |
| INVALID | 2 | Fix the input or path. Do not approve the release. |

The step exposes `decision` and, for valid inputs, `issues` and `missing`. A failing step stops subsequent normal steps. Use the [n8n checklist](https://github.com/DarkSpike83/beyondforge-workflow-examples/tree/main/decision-checks/migration) with the same input for a row-by-row explanation. This check covers recorded paths only. It cannot verify freshness, page content, canonical tags or crawler access.

## Reproduce locally

Run `node check.cjs pass.json` then `node check.cjs review.json`. The latter intentionally returns 1 for a successful response on the wrong destination. Run `node test.cjs` to check all fixtures without a network connection. The included smoke test runs only on manual dispatch.


## Did a broken route move?

A path meant for product 17 can end on product 18 one week and product 19 the next. Both can return 200. One continuing issue now counts as **changed**. The original decision, issue count, missing count and exit codes stay the same.

This revision adds six integer step outputs for valid inputs. Use **changed**, **repeated**, **introduced**, **repaired**, **stable** and **incomplete** for a moved wrong target, an identical wrong target, a new mismatch, a corrected target, two expected targets and insufficient endpoint evidence, respectively. They sum to the number of approved routes. No URLs are written to the outputs. A chain or temporary redirect can still block release even after a target is repaired. Use **decision** for the release check. With no prior snapshot, all target comparisons are incomplete.

Use the reviewed full commit of this revision for these outputs. The original v1.0.0 stays pinned. To inspect URLs privately, download the [offline kit](https://github.com/DarkSpike83/beyondforge-workflow-examples/tree/main/release-review) and choose the detailed workflow in Prepare.html.
