# :christmas_tree: Advent-of-Code

My Advent of Code solutions, using the setup from
[NullDev/Advent-of-Code](https://github.com/NullDev/Advent-of-Code).

The setup was updated from upstream `master` at commit
`aa99a52bde1a16fc2c5f0eb9a7497687c25bd7aa`. Existing year folders are preserved.

## Setup

Install Node.js 22 or newer and Bun 1.3.0 or newer, then run:

```sh
bun install --frozen-lockfile
bun run generate-config
```

Put your Advent of Code `session` cookie in `config/config.custom.js`.
This file is ignored by Git. If you already have `config.json`,
`generate-config` copies its values into the new config file and leaves
the original intact. Running it again preserves an existing custom config.

You can also install dependencies with `npm ci` and use `npm run` for the
same commands. The start and preparation commands use Bun; tests use Node.

## Prepare a day

```sh
bun run prepare-today
bun scripts/prepare_day.js 2026-1
```

Run these commands from the repository root. Preparation downloads the
puzzle description and input and creates `YEAR/Day_XX/part_1.js` and
`part_2.js`. Existing solution files are preserved. Run the command again
after solving part one to refresh the description with part two.

The original `node prepare_day.js YEAR-DAY` command still works.

## Run solutions

```sh
bun run start:all
bun run start:2025
bun run start:2025 1
bun run start 2026 1
bun run start:today
node 2025/Day_01/part_1.js
```

`node start_all.js YEAR DAY` also works. Each solution prints its answer
on the first line and its execution time in milliseconds on the second.
The runner uses those lines to display the benchmark.

The root package stays CommonJS so existing `require(...)` solutions keep
working with Node and Bun. The new `scripts/`, `config/`, and `utils/`
directories use upstream's ES module format. Generated solutions remain
CommonJS to match the existing year folders.

## Check the setup

```sh
npm test
bun run lint
```

The tests use temporary puzzle fixtures and mocked HTTP responses. They
do not use your session cookie or run or modify your solution folders.
Lint excludes year folders and your custom config.

## Automatic preparation

The GitHub workflow can run manually or at 05:01 UTC on December 1–12,
matching the current upstream schedule. Add `SESSION_COOKIE` under the
repository's Actions secrets to enable authenticated downloads. Scheduled
workflows run from the repository's default branch; use `template` as the
default branch if you want to run the schedule from this branch.

The workflow commits generated files and pushes back to the branch it ran
on. It requests `contents: write` permission.

## License

The setup is distributed under the upstream MIT license; see [LICENSE](LICENSE).
Puzzle descriptions and inputs are copyright Eric Wastl.
