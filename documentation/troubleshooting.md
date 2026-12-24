# Troubleshooting

All three cases happened, or were measured, during this project.

## 1. Application unavailable: the local container did not start

| Step | Detail |
|---|---|
| Symptom | `localhost:8080/health` returned a 302 redirect instead of 200 |
| Checks | `docker ps`, `docker logs capstone`, and the output of `docker run` |
| Evidence | `Bind for 0.0.0.0:8080 failed: port is already allocated`. `docker ps` showed a WordPress container on port 8080 |
| Likely cause | Another container already used the port, so the redirect came from WordPress |
| Fix | Removed the failed container and started it again with `-p 8085:3000` |
| Confirmed | `/health` on port 8085 returned 200 and `{"status":"ok"}` |

## 2. CI/CD workflow fails

This failure was made on purpose, to prove that the check works.

| Step | Detail |
|---|---|
| Symptom | The check on pull request 1 turned red |
| Checks | Opened the [failed run](https://github.com/forsythfamous/2026-cloud-devops-capstone/actions/runs/51657620373) and read the first failing step |
| Evidence | `not ok 1 - estimate() compares always-on with scheduled use`, with an actual saving of 48 and an expected saving of 99 |
| Likely cause | The expected value in the test was wrong. The app was correct |
| Fix | Restored the expected value to 48 |
| Confirmed | The next run passed, and the merge deployed normally |

## 3. Application is slow: first request after an idle period

| Step | Detail |
|---|---|
| Symptom | The first request after a quiet period is much slower than the next ones |
| Checks | Left the app idle for 18 minutes, then timed four requests with `curl -w "%{time_total}"` |
| Evidence | First request: 14.40 s. Next three: 0.22 s, 0.13 s and 0.22 s |
| Likely cause | Render's Free plan stops an idle instance and starts it again on the next request |
| Fix | None applied. This is a known limit of the Free plan |
| Confirmed | The requests straight after the first one were fast, so the app code is not the cause |

Scaling would be justified if warm requests also became slow while CPU or memory stayed near its limit. Code changes would be justified if one route were slow while the others stayed fast.
