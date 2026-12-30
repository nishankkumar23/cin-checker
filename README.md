# CIN & LLPIN Checker

[Open the checker](https://nishankkumar23.github.io/cin-checker/) · FileSure take-home project

Paste one identifier per line and choose **Check identifiers** or press Ctrl/⌘ + Enter. Filter invalid lines to see what to fix. CSV export includes every page of the active filter. Import identifier and registration columns as text to preserve leading zeros.

## How it works

GitHub Pages serves the static files in `docs/`. There is no build step. The browser downloads the interface and font once per uncached visit. Identifiers stay in memory in the tab. No backend, analytics, or registry requests are involved.

- `checker.mjs` contains the code tables, single identifier parser, batch processing and CSV serialization. Blank lines drop out, duplicates retain their input line numbers, and ASCII letters are uppercased. An invalid row carries a list of issues.
- `app.mjs` handles the editor, guide, filters and downloads. It displays 25 results at a time, draws only visible line numbers and inserts large pastes in one operation. Very long identifiers are shortened on screen and kept in the CSV. All rows still use memory. Editing the text clears stale results.
- `index.html` and `style.css` provide accessible labels, a native dialog and responsive layouts. The FileSure mark is an original design for this demo.

## Decoding and limits

For L17110MH1973PLC019786, L means listed, 17110 is the industry code, MH maps to Maharashtra, 1973 is the incorporation year, PLC means public limited company and 019786 is the registration number. An LLPIN such as AAA-1234 gives the entity kind alone. Its letters and digits do not reveal geography or incorporation date.

A pass means the identifier fits these rules. Only a registry lookup can confirm issuance and current details. Industry and serial fields are digit checks. The checker does not cross-check listing against ownership or verify historical code combinations. The inclusive 1850–current year range is a plausibility rule. The state table accepts alternate and legacy spellings of codes, including OR/OD, TG/TS, PN/MH and UR/UT/UA. Some aliases may never have been issued. Unrecognised codes fail with the field and value so they can be reviewed. The guide lists every supported code.

### References

- [Government ASI manual, CIN instructions](https://delhiplanning.delhi.gov.in/sites/default/files/Planning/asi_instruction_manual_2015-16.pdf#page=24) for segment boundaries and company categories. FLC follows the foreign public company interpretation here.
- [FIU-IND FINGate manual, pp. 70–71](https://fiuindia.gov.in/pdfs/quicklinks/User_Manual_Reports_FINGate_Portal.pdf#page=70) for listing and ownership codes, including ULT and ULL. Its FLC wording differs from the ASI manual.
- [State codes and format guide](https://learn.cspratik.com/docs/other-resources/state-codes-cin-format/) and [CIN field examples](https://www.inspex.in/what-is-cin) for common state abbreviations, OPC and LLPIN limitations.

## Run and test

Use Node 20+ and Python 3 from the repository root.

```sh
node --test tests/checker.test.mjs
python3 -m http.server 8765 --bind 127.0.0.1 --directory docs
```

Open http://127.0.0.1:8765/ in a browser. For optional browser checks, install Chrome, then in a second terminal run the following. This creates screenshots and a sample CSV in the working directory.

```sh
npm install --no-save --package-lock=false playwright
node tests/browser.mjs
```

The browser suite exercises sample input, filtering, download, a synthetic paste of 10,001 lines, pagination, clearing and the dialog at three viewport widths. Pass a URL as the first argument to check a deployed build.
