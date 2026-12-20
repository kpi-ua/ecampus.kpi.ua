# Electronic Campus of Igor Sikorsky Kyiv Polytechnic Institute

[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](http://makeapullrequest.com)
[![Docker Image Version (latest by date)](https://img.shields.io/docker/v/kpiua/ecampus.kpi.ua)](https://hub.docker.com/r/kpiua/ecampus.kpi.ua)
[![GitHub license](https://img.shields.io/github/license/kpi-ua/ecampus.kpi.ua.svg)](https://github.com/kpi-ua/ecampus.kpi.ua/blob/master/LICENSE)
[![GitHub contributors](https://img.shields.io/github/contributors/kpi-ua/ecampus.kpi.ua.svg)](https://GitHub.com/kpi-ua/ecampus.kpi.ua/graphs/contributors/)

The information system "Electronic Campus of Igor Sikorsky Kyiv Polytechnic Institute" is an automated system supporting educational process informatization. It provides digital communication tools for students, faculty, and department heads, enhancing educational quality through modern technology.

## Environment variables

- CAMPUS_API_BASE_PATH - Campus API URL. Dev value: `https://dev-api.campus.cloud.kpi.ua`
- MAIN_COOKIE_DOMAIN - Main site cookie domain name (for ecampus-token). Dev value: `localhost`
- ROOT_COOKIE_DOMAIN - Root site cookie domain name (for SID). Dev value: `localhost`
- NEXT_PUBLIC_RECAPTCHA_KEY - Google ReCaptcha v3 public key. Dev value: `6LeMy30qAAAAAIC6KUhNfReP-Us5wkrkp3FLfOgl`
- APP_ENV - `development` or `production`; in development, legacy modules open inside eCampus. Dev value: `development`
- KPI_ID_URL - KPI ID server URL. Dev value: `https://auth.cloud.kpi.ua`
- KPI_ID_APP_ID - KPI ID OAuth app ID. Dev value: `db7424d3-518d-4676-8df8-e6c5d77b67a6`

The same Docker image is used for every environment: set the variables without the `NEXT_PUBLIC_` prefix when the container starts, not as build arguments. `NEXT_PUBLIC_*` values are embedded at build time.

## Run project locally

Use Node.js 24 and pnpm 12.5.1 (pinned in `package.json`). Install pnpm first if needed:

```shell
npm install --global pnpm@12.5.1
```

```shell
pnpm install
pnpm run dev
```

## Build project for production

```shell
pnpm run build
```

## Run production build

```shell
pnpm run start
```

### Run storybook

```shell
pnpm run storybook
```

## [Docker](https://hub.docker.com/r/kpiua/ecampus.kpi.ua)

### Build container

```shell
docker build ./ --file ./Dockerfile --tag kpiua/ecampus.kpi.ua:latest
```

### Run

#### Run with default settings

```shell
docker run --rm -it -p 3000:3000/tcp kpiua/ecampus.kpi.ua:latest
```

#### Run with custom settings

```shell
 docker run --rm -it -e CAMPUS_API_BASE_PATH=https://dev-api.campus.cloud.kpi.ua -p 80:80/tcp kpiua/ecampus.kpi.ua:latest
```

or

```shell
docker run --rm -it \
  -e CAMPUS_API_BASE_PATH=https://dev-api.campus.cloud.kpi.ua \
  -e MAIN_COOKIE_DOMAIN=localhost \
  -e ROOT_COOKIE_DOMAIN=localhost \
  -e NEXT_PUBLIC_RECAPTCHA_KEY=6LeMy30qAAAAAIC6KUhNfReP-Us5wkrkp3FLfOgl \
  -p 3000:3000/tcp kpiua/ecampus.kpi.ua:latest
```

## Adding translations

Translations are located in `en.json` and `uk.json` files inside `/src/messages/` folder for English and ukrainian languages accordingly. When adding a new translations, follow the same naming convention as in these files: property naming is in `kebab-case`.

You can use following tags in translations, they are defined globally and will be transformed automatically:

- `<p>` — will transform to `<Paragraph>` component.
- `<br></br>` — will transform into `<br/>`.
- `<h1> ... <h6>` — will transform into `<Heading1> ... <Heading6>`.
- `<ul>` — will transform into `<UlList>`.
- `<li>` — will transform into `<li>`.
- `<tel>` — will transform into a link with provided telephone number.
- `<email>` — will transform into a link with provided email address.

For more information see `src/i18n/request.tsx` file.

## Deputy dean current control

The DeputyDean monitoring tab follows the legacy page_4 reports with three sections: department indicators, lecturer indicators, and department summaries. Each starts with a faculty/department table. Department links open groups, curriculum statistics, or statistics for modules taught to other departments. Lecturer workload includes its activity-date table; both summary tables stay on the department summary page.

Drill-down URLs retain department context under `/module/dean-deputy/monitoring/departments/[departmentId]`. Tables preserve the legacy column order and show all report rows; sheet marks use one dated column per assessment. The API and UI must be updated together for the department list, outward statistics, and course/teaching-department fields.
