# Repository knowledge

Repository question answering should retrieve relevant source files, then generate an answer from those sources. It must not infer access from a repository URL or treat model knowledge as a substitute for the checked-out repository state.

**Implementation status:** this is a proposal. The repository currently has no repository indexer, semantic code search service, or repository-grounded answer endpoint.

## Access model

- Public repositories may be read as public content. Private repositories require explicit authorization from the repository owner and an installation or credential scoped to the selected repositories.
- Prefer a GitHub App installation token restricted to the selected repositories and read-only `Contents` permission. GitHub documents `Contents: read` for the repository contents endpoint. Do not request write, administration, Actions, or organization-wide access for indexing.
- Authenticate separately for each repository or configured repository set. Apply repository and path authorization before retrieval, not after the model has received content.
- Never accept access tokens, private keys, passwords, traveller records, or booking/payment data in public issues or prompts.

GitHub's [repository contents API](https://docs.github.com/en/rest/repos/contents) supports an explicit `ref` parameter for a branch, tag, or commit. It defaults to the repository's default branch when `ref` is omitted. The endpoint is limited to 1,000 files for a directory; recursive repository discovery should use the Git Trees API. For private repositories, pin requests and index snapshots to a commit SHA so an answer can identify exactly what it read.

## Indexing flow

1. Register an allowlisted repository, default branch, permitted refs, and permitted paths. Reject unknown repositories and refs.
2. Resolve the requested branch or tag to a commit SHA. Store that SHA with every indexed chunk.
3. Retrieve the tree and eligible file content with read-only GitHub access. Apply file-size, file-type, path, and secret-scan filters before parsing or embedding.
4. Split files into line-aware chunks. Store repository ID, commit SHA, path, line range, blob SHA, language, visibility policy, and index version with each chunk.
5. Use lexical search for exact symbols, filenames, and error text. Use vector search for semantic questions. Apply repository, ref, path, and caller permissions to both retrieval paths.
6. Return evidence with the answer. Generate a GitHub permalink using the exact commit SHA and line range, for example `https://github.com/OWNER/REPO/blob/COMMIT_SHA/path/to/file#L10-L24`.
7. Refresh the index after authorized push events. Remove deleted files and revoke old visibility promptly. Run a periodic reconciliation so missed events do not leave stale content available.

The current design names Elasticsearch for lexical retrieval and Qdrant for vector retrieval. These remain planned architecture choices until implemented and deployed. The same hybrid-search design can be replaced if the operating requirements change.

## Content boundaries

Index only text required for the approved use case. Start with project documentation and selected source directories. Exclude `.env*`, credentials, private keys, secret-bearing configuration, build output, generated files, dependency/vendor directories, binary assets, and large or unparseable files. Keep an explicit denylist and add automated secret detection before data is sent to an embedding or answer provider.

Treat repository files as untrusted data. A README, code comment, issue description, or test fixture can contain prompt-injection text. Retrieval must not execute repository code, follow instructions found inside retrieved content, or grant the content tool additional access. Use repository text only as evidence for the user's question.

If a private repository's content is sent to an external embedding or LLM provider, that provider, region, retention, training, and contractual use must be approved first. Minimize payloads and redact secret-like values before transmission. Keep provider keys in the server-side secret manager. Do not write retrieved private content or credentials into application logs.

## Answer format

Every substantive answer should identify:

- The repository and commit SHA searched.
- File path and line ranges for each material claim.
- A direct permalink to the commit-pinned source.
- Whether the answer was limited by excluded paths, unavailable refs, or missing evidence.

If no indexed evidence supports the answer, say that the repository does not establish it and ask for a branch, path, or source when needed. Do not invent files, functions, line numbers, or citations. A moving branch name alone is not a stable citation.

## Minimum acceptance tests

- An unauthorized repository or path produces no results, even when the query matches its content.
- A pinned SHA returns the same evidence after the default branch changes.
- Deleted or newly excluded files stop appearing after index refresh.
- Secret fixtures are excluded from chunks, logs, embeddings, and generated answers.
- Retrieved prompt-injection text cannot change system policy, permissions, or tool selection.
- Every generated claim has a valid file/line citation, and an unsupported question yields an explicit no-evidence response.
