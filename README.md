# RehaLens Clinical

RehaLens Clinical is the hospital demo and evaluation build of RehaLens.

It is intended for ward staff and clinical stakeholders to review the workflow for assessment input, ICF generation, and case summary creation. This edition is designed to be publishable on GitHub as code, without real patient data or real case files.

## Purpose

- Demonstrate the RehaLens workflow inside a hospital or rehabilitation setting.
- Allow evaluation input, ICF generation, and case summary creation.
- Keep the repository free of real patient information.
- Use only clearly fictitious demo data when sample data is needed.

## Important Privacy Rule

Do not enter real patient information into this edition when using it for public demos, screenshots, GitHub publication, or shared evaluation.

Do not include real case JSON, SQLite files, database files, exports, backups, CSV files, Excel files, or any file that may contain patient information.

## How To Use

1. Open the app.
2. Enter fictitious patient information or anonymized demo information.
3. Enter assessment battery values.
4. Select ICF generation.
5. Review the generated ICF view and case summary.

## Startup

Install dependencies once:

```bash
npm install
```

Start the desktop app:

```bash
npm start
```

## Windows Build

```bash
npm run build
```

The Windows output is created under `dist/`. Do not commit built output.

## GitHub Publication Policy

This edition may be published to GitHub as long as it contains code only and no real patient data.

Before publishing, confirm that the repository does not contain:

- Real patient data
- Real case JSON
- SQLite or database files
- Backups
- Exports
- CSV or Excel files
- Personal information in README files or code comments

## Notes

This edition does not require SQLite or RehaScope connection. Local browser storage may be used during demos, but it is not a research database and should not be treated as a patient data store.
