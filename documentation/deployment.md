# Deployment guide

## Pipeline

One workflow, [`ci-cd.yml`](../.github/workflows/ci-cd.yml), has three jobs that run in order.

| Job | Runs on | What it does |
|---|---|---|
| `validate` | Every pull request and every push to `main` | Installs dependencies, runs the tests, and checks that the image builds |
| `publish` | Push to `main`, after `validate` passes | Builds for `linux/amd64` and pushes the image to GHCR |
| `deploy` | After `publish` passes | Calls the Render deploy hook, waits for the new version, then checks `/health` |

## Image

- Name: `ghcr.io/forsythfamous/2026-cloud-devops-capstone`
- Tags: the full commit SHA, which identifies one build, and `latest`, which moves with every release
- Visibility: public, so Render needs no registry credential

## Render settings

| Setting | Value |
|---|---|
| Source | Existing Image |
| Image URL | `ghcr.io/forsythfamous/2026-cloud-devops-capstone:latest` |
| Plan | Free |
| Region | Frankfurt |
| Health check path | `/health` |

Render does not redeploy when a new image is pushed. The pipeline calls the deploy hook and passes the SHA tag in `imgURL`, so Render runs the exact image that was tested.

## GitHub settings

| Type | Name | Purpose |
|---|---|---|
| Secret | `RENDER_DEPLOY_HOOK_URL` | Lets the pipeline start a deployment |
| Variable | `RENDER_SERVICE_URL` | Public address used for the live checks |

## Why the live version is checked

A successful call to the deploy hook only means that Render accepted the request. The old version can keep answering for a while. The `deploy` job therefore asks `/version` every 20 seconds, up to 30 times, until it returns the new commit SHA.

## Roll back

Revert the bad commit and push to `main`. The pipeline then tests, publishes and deploys the previous code as a new version.
