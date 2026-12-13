# Best Before

Finds what in your code has expired or is about to: AI models, runtimes, Docker images, GitHub Actions and frameworks. You get the line, the date and what to use instead.

**Try it on any public repo:** https://best-before-theta.vercel.app

```
$ npx github:rohanjain1648/best-before gpt-engineer-org/gpt-engineer

gpt-engineer-org/gpt-engineer: 4 expired, 1 ending soon (135 files read)

Expired
  ✗ gpt-4                         ended 23 Oct 2026, 51 days ago
    OpenAI no longer accepts requests for this model. Use gpt-5.6-sol.
    gpt_engineer/core/ai.py:102
    gpt_engineer/core/token_usage.py:76
    docs/open_models.md:8
    tests/core/test_ai.py:14
    tests/core/test_ai.py:27
    and 5 more
  ✗ gpt-4-turbo                   ended 23 Oct 2026, 51 days ago
    OpenAI no longer accepts requests for this model. Use gpt-5.6-sol.
    gpt_engineer/core/ai.py:90
    gpt_engineer/core/ai.py:112
  ✗ actions/upload-artifact@v3    ended 30 Jan 2025, 22 months ago
    Workflows that use it fail. Use actions/upload-artifact@v7.
    .github/workflows/release.yaml:51
  ✗ actions/download-artifact@v3  ended 30 Jan 2025, 22 months ago
    Workflows that use it fail. Use actions/download-artifact@v8.
```

## Why

OpenAI's shutdown date for `gpt-5` was 11 December 2026. Anthropic retired Claude Sonnet 4.5 on 30 November. On days like those nothing in your repo changes, so nothing warns you. The next request just fails. GitHub search still finds about 290,000 public files that name that one Sonnet model.

Coding agents make it worse. They write the names they learned in training, and many of those have been retired since. We asked Claude Code for a small OpenAI script five times without naming a model. Two scripts used a model that was already shut down, and one used a model that ends next month.

## Use it

**On your computer.** Checks the folder you are in. Nothing is uploaded.

```sh
npx github:rohanjain1648/best-before
```

| Option | What it does |
| --- | --- |
| `owner/repo` | Check a public GitHub repo instead of a folder |
| `--prompt` | Print instructions a coding agent can follow to fix everything |
| `--ics` | Print a calendar of the end dates ahead |
| `--json` | Print the full report as JSON |
| `--fail-on soon` | Also fail on what ends within 90 days |
| `--on 2027-03-01` | See what will have expired by that date |

**On every pull request.** The build fails when something has expired.

```yaml
- uses: actions/checkout@v7
- uses: rohanjain1648/best-before@main
```

**While your coding agent works.** Install it once, so each check takes about half a second:

```sh
npm install --global github:rohanjain1648/best-before
```

Then add this to `.claude/settings.json`. When Claude Code writes something that has expired, it is told straight away, with the replacement and the source.

```json
{
  "hooks": {
    "PostToolUse": [
      {
        "matcher": "Edit|Write|MultiEdit",
        "hooks": [{ "type": "command", "command": "best-before hook" }]
      }
    ]
  }
}
```

To see it happen, open Claude Code in [examples/ticket-desk](examples/ticket-desk), a tiny project with the hook switched on, and ask:

> Write summarise.js: read tickets/1042.txt and summarise it in one sentence with the OpenAI API. Keep it short. Don't run it.

If it picks a model that has ended, it is told, and it changes the line a few seconds later.

## What it checks

| What | Where it looks | Where the dates come from |
| --- | --- | --- |
| AI models | Any source or config file | The deprecation pages of OpenAI, Anthropic and Google |
| GitHub Actions and runner images | Workflow files | GitHub's changelog and runner image notices |
| Node.js, Python, Ruby, PHP, Go, .NET, Java | Dockerfiles, Compose files, version files, `package.json`, workflows | endoflife.date |
| AWS Lambda runtimes | Serverless, SAM, Terraform and CDK code | endoflife.date |
| Databases and systems | Dockerfiles and Compose files | endoflife.date |
| Next.js, Nuxt, Vue, Angular, Electron, Django, Rails, Laravel | Package files | endoflife.date |

## What it leaves alone

- **Docs, tests, comments, notebook output and old migrations.** Your app does not run these, so they are listed separately.
- **Bedrock, Vertex and Azure model names.** Those clouds set their own end dates.
- **Minimum versions.** `node >=18` does not mean you run Node 18.
- **Test matrices** that cover an old version next to a supported one.
- **"Not sooner than" dates.** Anthropic lists Claude Haiku 4.5 as active, "not sooner than October 15, 2026". That date has passed, but the model has not been retired.
- **Anything you excuse** with a `best-before: ignore` comment, or a path in `.bestbeforeignore`.

## Limits

- "Stopped working" means the vendor's published end date has passed. No test request is sent.
- The dates are a saved copy. `npm run update-data` refreshes models, runtimes and frameworks. GitHub's dates in `data/github.js` are checked by hand.
- It cannot see a model name that is stored in a database or put together while the program runs.

## Work on it

It is plain JavaScript with no dependencies and no build step. The website, command line, GitHub Action and agent hook all run the same scanner in `src/`.

```sh
npm test       # 116 tests
npm run dev    # the website on http://localhost:4173
```

Built from scratch by team AlphaGo for the Agent Online Hackathon, December 2026.
