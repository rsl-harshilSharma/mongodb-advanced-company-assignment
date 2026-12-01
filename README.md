# MongoDB Advanced Assignment — Company Dataset

This submission contains the MongoDB shell commands for the company dataset assignment, a separate `mongodump`/`mongorestore` command sheet, the MCQ answers, and screenshots provided for Tasks 1–5.

## Files

- `mongodb-advanced-assignment.js` — Tasks 1–5: schema validation, employee data, array queries and updates, bulk write, aggregation, indexes, explain, and TTL.
- `backup-restore-commands.txt` — Task 6: gzip backup, restore to a separate database, and count verification.
- `answers.md` — Task 5.2 explain metrics transcribed from the provided screenshot and Task 7 MCQ answers.
- `screenshots/` — screenshots for validation/array updates, bulk write, aggregation, and indexes/explain.

## Requirements and running the commands

- MongoDB Server and `mongosh`
- MongoDB Database Tools (`mongodump` and `mongorestore`) for Task 6

The script deliberately drops and recreates the `company_advanced` database so the exercise starts from a clean dataset. **Do not run it against a database containing data you need to keep.**

Run Tasks 1–5 in order:

```bash
mongosh < mongodb-advanced-assignment.js
```

The intentionally invalid schema-validation insert is caught and reported as rejected so the rest of the script can continue. Task 6 commands are separate; run them after the JavaScript script has populated the database:

```bash
cat backup-restore-commands.txt
```

The restore command targets `company_advanced_restore`, not the working database. The commands include expected counts for employees, departments, and sessions after the restore.

