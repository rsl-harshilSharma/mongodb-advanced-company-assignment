# Answers — MongoDB Advanced Concepts

## Task 5.2 — `explain("executionStats")`

Values transcribed from the provided **Index verification & Explain metrics** screenshot:

| Metric | Recorded value |
|---|---:|
| Winning plan stage | `IXSCAN` |
| `nReturned` | 2 |
| `totalDocsExamined` | 2 |
| `totalKeysExamined` | 2 |

The execution plan can vary with MongoDB version, statistics, and collection size. These are the values visible in the supplied screenshot.

## Task 7 — MCQ answers

1. **B** — Schema validation rejects documents that do not meet required fields or data types.
2. **B** — `$elemMatch` checks that multiple conditions match the same array object.
3. **C** — `arrayFilters` select which array elements an update modifies.
4. **A** — `bulkWrite()` sends several write operations together.
5. **C** — `$lookup` joins documents from another collection.
6. **B** — `IXSCAN` usually indicates that MongoDB used an index.
7. **C** — `abortTransaction()` rolls back uncommitted transaction changes.
8. **B** — `w: "majority"` asks for acknowledgement from a majority of voting data-bearing replica-set members.
9. **C** — Eligible replica-set members hold an election for a new Primary.
10. **B** — A high-cardinality shard key that distributes traffic and fits common queries is generally preferred.
11. **A** — Change Streams let applications listen for inserts, updates, replacements, and deletes.
12. **C** — Use TLS, restrict network access, and grant least-privilege credentials.
