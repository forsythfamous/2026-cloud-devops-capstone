# Cloud cost estimator: 2026 Cloud & DevOps Capstone

![Pipeline](https://github.com/forsythfamous/2026-cloud-devops-capstone/actions/workflows/ci-cd.yml/badge.svg)

A small web app that shows what a cloud resource costs per month, and how much you save by switching it off when nobody uses it.

**Live app:** https://forsyth-devops-capstone.onrender.com

Every change that reaches `main` is tested, packaged as a Docker image, deployed to Render and checked on the live site, with no manual steps. The live app runs on a Free plan and sleeps when idle, so the first visit can be slow.

## Project details

| Item | This project |
|---|---|
| Language and framework | Node.js 22 and Express |
| Install command | `npm ci` (inside `app/`) |
| Test command | `npm test` (inside `app/`) |
| Start command | `node server.js` |
| Listening port | `PORT` environment variable, 3000 by default |
| Environment variables | `PORT`: listening port. `APP_VERSION`: commit SHA, set by the pipeline |
| Success condition | `GET /health` returns 200 and `{"status":"ok"}` |
| Hosting | Render web service, Free plan, Frankfurt, running an image from GHCR |

## Run it locally

With Node.js 22:

```bash
cd app
npm ci
npm test
npm start
```

With Docker, from the repository root:

```bash
docker build -t capstone-app:local .
docker run -d --name capstone -p 8080:3000 capstone-app:local
curl -i http://localhost:8080/health
```

Open http://localhost:8080. If port 8080 is busy, change the first number, for example `-p 8085:3000`.

## Routes

| Route | Response |
|---|---|
| `/` | The web page |
| `/api/estimate?rate=0.1&hours=8` | Monthly cost always on, cost on a schedule, and the saving |
| `/health` | `{"status":"ok"}` |
| `/version` | The commit SHA that is running |

## How a change reaches users

![Architecture diagram](documentation/cloud-devops-architecture.png)

## Documentation

- [Technical report](documentation/technical-report.md)
- [Deployment guide](documentation/deployment.md)
- [Test results](documentation/test-results.md)
- [Troubleshooting](documentation/troubleshooting.md)
- [Editable diagram](documentation/cloud-devops-architecture.drawio)

## Acknowledgement

The Dockerfile and workflow are based on the examples in the SKILL.SCH capstone guide. This project was built with AI assistance, with the instructor's approval.
