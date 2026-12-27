# Student Course Management System (EduFlow): DevOps Semester Project

A three-tier web application (React, Node.js/Express, PostgreSQL) with a DevOps setup built around it.

The application and its setup instructions are in [`student-course-management/`](student-course-management/README.md).

## Branching workflow

| Branch | Purpose |
| --- | --- |
| `main` | Stable code. Changes arrive only through pull requests from `dev`. |
| `dev` | Integration branch for finished work. |
| `feature/<name>` | New work, branched from `dev`. |
| `fix/<name>` | Bug fixes, branched from `dev`. |

1. Branch from `dev`: `git switch dev`, then `git switch -c feature/<name>`.
2. Commit and push the branch.
3. Open a pull request into `dev` and have it reviewed before merging.
4. When `dev` is stable, open a pull request from `dev` into `main`.
