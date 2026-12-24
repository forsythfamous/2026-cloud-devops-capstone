# Technical report

## 1. Project overview

Cloud resources often run day and night, even when people need them only in working hours. The cloud cost estimator shows the monthly cost of running a resource all day, the cost of running it on a schedule, and the difference. It is for students and small teams who want a quick answer before they choose a schedule.

The app is small, so the project can focus on delivery: a change in GitHub goes through tests, a Docker image and a deployment, and the live version is then verified.

## 2. Run the application locally

The tools are Git, Node.js 22 and Docker. The commands are in the [README](../README.md#run-it-locally). No secret is needed. The only settings are `PORT` and `APP_VERSION`, and both have defaults.

## 3. Architecture

![Architecture diagram](cloud-devops-architecture.png)

A push or pull request starts the checks. After a merge to `main`, GitHub Actions builds the image and pushes it to GHCR. The deploy job then calls the Render deploy hook with the SHA tag. Render pulls that image, starts it and serves it over HTTPS. The job finishes only when the live site reports the new commit.

The diagram marks these security controls:

1. The deploy hook is a GitHub Actions secret, because anyone who has it can start a deployment.
2. The push to GHCR uses `GITHUB_TOKEN`, which GitHub creates for each job and which expires when the job ends.
3. The workflow can only read the repository. Only the `publish` job can write packages.
4. Visitors reach the app over HTTPS, which Render provides.

## 4. Tools and why they were chosen

| Tool | Reason |
|---|---|
| Node.js and Express | A small web app needs little code, and Node.js includes a test runner |
| Docker | The same image runs on a laptop, in CI and on Render |
| GitHub Actions | The pipeline lives next to the code and reports on each pull request |
| GHCR | It works with the built-in GitHub token, so no extra registry password is needed |
| Render | It runs a ready-made image on a Free plan and provides HTTPS |

## 5. Git workflow

Repository: https://github.com/forsythfamous/2026-cloud-devops-capstone

The first version was built directly on `main`, one step per commit. After the pipeline worked, code changes went through a branch and a pull request, and were merged after the check passed.

## 6. Validation and Docker

The Dockerfile uses the official `node:22-alpine` image. It copies the dependency files before the source code, so Docker can reuse the installed packages when only the code changes. It installs production packages only and runs as the `node` user, not root. The commit SHA is passed in at build time as `APP_VERSION`.

`.dockerignore` keeps Git history, local settings, dependencies, tests and documentation out of the image. Results are in [Test results](test-results.md#local-container-22-december-2026).

## 7. Continuous integration

The `validate` job runs on every pull request into `main` and every push to `main`. It installs the locked dependencies, runs seven tests and builds the image. Any failed step stops the job, and the later jobs do not run. A [planned failure](test-results.md#failed-and-fixed-check) proved this.

## 8. Continuous deployment

Live URL: https://forsyth-devops-capstone.onrender.com

The full configuration is in the [Deployment guide](deployment.md). The main design choice is to deploy the SHA tag and not `latest`. `latest` can move between the test and the deployment. The SHA tag names the exact image that was tested.

## 9. Post-deployment verification

The deploy job checks `/version` and `/health` on every release. The full table is in [Test results](test-results.md#live-application).

## 10. Monitoring, logs and troubleshooting

### Logs reviewed

Render's logs were reviewed after three deployments. A normal start shows `Cloud cost estimator listening on port 10000`, followed by `Your service is live`. Render sets the port to 10000 through `PORT`. No errors, crashes or missing variables were found.

### Proposed monitoring approach

Only the Render health check on `/health` is set up today. Render shows memory and CPU metrics only on paid plans, so those are not collected.

| Signal | Where it would be seen | Response |
|---|---|---|
| App is down | A free external uptime check on `/health` | The repository owner checks Render events and logs |
| App is slow | Response time in the same uptime check | Compare cold and warm requests first |
| Errors | Render logs | Find the route and the release that caused them |
| Failed release | GitHub Actions run and email | Read the first failed step |

An uptime check that calls the app often would also keep the Free instance awake and use up its monthly hours.

### Troubleshooting

Three cases are described in [Troubleshooting](troubleshooting.md).

## 11. Security, cost and cleanup

### Security checks

| Check | Result |
|---|---|
| Tracked files searched for `.env`, `.pem`, secret and key files | None found |
| Git history searched for passwords, API keys and tokens | One match: the reference to `secrets.GITHUB_TOKEN` in the workflow. It is a name, not a value |
| `npm audit` | 0 vulnerabilities on 24 December 2026 |
| Container user | `node`, not root |
| Workflow permissions | Read-only, with package write access only in `publish` |
| Public traffic | HTTPS, with HTTP redirected |

### Cost actions

1. **Use the smallest plan that works.** Render suggested a plan at 7 US dollars a month. The Free plan is enough for this app, so nothing is spent.
2. **Accept sleep when idle.** An app with few visitors does not need to run all day. Sleeping also saves the monthly free hours.
3. **Delete old images.** Each release adds an image to GHCR. Old images can be removed, but the current one must stay because Render needs it.
4. **Stop stuck jobs.** Every job has a time limit, so a hanging job cannot use up build minutes.

### Cleanup record

| Resource | Status |
|---|---|
| Local `capstone` container and `capstone-app:local` image | Removed |
| Merged branches | Deleted |
| Render service, Free plan | Kept until the assessment is finished |
| GHCR images | Kept, because the live app uses the newest one |
| Paid resources | None were created |

## 12. Challenges

- **Busy local port.** Port 8080 answered, but from another container. Reading the `docker run` error and `docker ps` showed the reason. Lesson: check which program is answering before changing the code.
- **Application inside a subfolder.** The source is in `app/`, but the guide's workflow runs `npm` in the repository root. The workflow sets the working folder and the lock file path, and the Dockerfile copies from `app/`. Lesson: check the paths when adapting an example.
- **Knowing when a deployment is finished.** In the first automatic deployment, the first check still returned the old commit. The next check returned the new one. Lesson: an accepted deployment is not a finished deployment.

## 13. Year-end reflection

**1. What are the five most important technical skills you developed in 2026?**

- **Building container images:** I moved a [quiz app](https://github.com/forsythfamous/do-you-really-know-forsyth) from a 759 MB image to a 219 MB one that does not run as root. Its scans went to zero critical and high findings.
- **CI/CD with GitHub Actions:** the pipeline in this capstone tests, publishes, deploys and checks the live commit.
- **Container registries:** I published one image to Docker Hub, Azure and AWS with the same digest in each.
- **Monitoring:** in [MonitorIt](https://github.com/forsythfamous/monitorit) I used Log Analytics, KQL queries and an email alert on an Azure app.
- **Git teamwork:** I worked with branches and pull requests, and opened a feature pull request to the open-source Argo Rollouts project.

**2. Which practical project or lab challenged you the most, and why?**

The quiz app image. It took over 10 seconds to stop and was then killed, because the app did not handle the stop signal. I had to understand how a process behaves inside a container. After the fix it stopped in 0.2 seconds.

**3. Which Cloud or DevOps concept do you understand better now than at the beginning of the year?**

A successful deployment request does not prove that the new version is live. The app has to report its commit, and the pipeline has to compare it.

**4. Which area do you still find challenging?**

Docker layer caching and `.dockerignore` rules, and explaining my technical decisions clearly without notes.

**5. How confident are you in independently building, testing and deploying a cloud-based application?**

Quite confident, especially with AI tools and models as assistance. I used them in this challenge. The result is a pipeline that tests, publishes and deploys the app, and a live site that reports the exact commit it runs.

**6. What would you like to achieve technically in 2027?**

Run Terraform and Kubernetes in real environments, and be able to explain and repair what I build.

**7. What practical project would you like to build next?**

Deploy my [Azure hub-spoke Terraform design](https://github.com/forsythfamous/azure-hub-spoke) to a real subscription, check it, and then remove it to control the cost.
