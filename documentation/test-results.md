# Test results

All checks were made on 24 December 2026, unless a row says otherwise.

## Tools

Git and Docker are installed, and the repository points to GitHub.

![Terminal showing the Git and Docker versions and the GitHub remote](tool-versions.png)

## Automated tests

Seven tests run on every pull request and every push to `main`. They cover the cost calculation, invalid input, the page, `/health`, `/version` and the estimate API. All seven pass.

## Local container (22 December 2026)

| Test | Expected | Actual | Pass |
|---|---|---|---|
| Image builds | No errors | Built, 249 MB | Yes |
| Container stays up | Status `Up` | `Up`, with `0.0.0.0:8085->3000/tcp` | Yes |
| `/health` | 200 | 200, `{"status":"ok"}` | Yes |
| `/version` | `local` | `local` | Yes |
| Estimate for 0.10 per hour, 8 hours a day | 72, 24 and 48 | `{"alwaysOn":72,"scheduled":24,"saving":48}` | Yes |
| Container user | Not root | `node` | Yes |

`-p 8085:3000` sends port 8085 on the laptop to port 3000 in the container. The container starts with `node server.js`, which listens on all interfaces.

## Live application

| Test | Expected | Actual and evidence | Pass |
|---|---|---|---|
| Open the service URL | Page loads over HTTPS | 200 over HTTPS, and plain HTTP redirects with 301. [Screenshot](live-app.png) | Yes |
| Main feature | Correct estimate | `/api/estimate?rate=0.1&hours=8` returns a saving of 48 | Yes |
| Invalid input | Clear error | `/api/estimate` with no values returns 400 | Yes |
| Static files | Page assets load | `style.css` and `main.js` both return 200 | Yes |
| `/health` | 200 | 200, `{"status":"ok"}` | Yes |
| `/version` | SHA of the latest `main` run | `de48eb5` at the time of the check, same as [the run](https://github.com/forsythfamous/2026-cloud-devops-capstone/actions/runs/51658415005) | Yes |
| Second change | Visible after automatic deployment | The note under the result appeared after [pull request 2](https://github.com/forsythfamous/2026-cloud-devops-capstone/pull/2) was merged | Yes |
| Runtime logs | No startup errors | Three deployments reviewed. Each shows the listening message, then `Your service is live` | Yes |

### Render deployments

The service is live on the Free plan. The deployments shown were started by the pipeline through the deploy hook, and each lists the commit SHA it deployed.

![Render events page showing the live service and its deployments](render-live.png)

## Failed and fixed check

[Pull request 1](https://github.com/forsythfamous/2026-cloud-devops-capstone/pull/1) changed one expected saving from 48 to 99. The [`validate` job failed](https://github.com/forsythfamous/2026-cloud-devops-capstone/actions/runs/51657620373), and `publish` and `deploy` were skipped. After the value was corrected, the [check passed](https://github.com/forsythfamous/2026-cloud-devops-capstone/actions/runs/51657725197).

![Failed check: validate is red, and publish and deploy are skipped](failed-check-run.png)
