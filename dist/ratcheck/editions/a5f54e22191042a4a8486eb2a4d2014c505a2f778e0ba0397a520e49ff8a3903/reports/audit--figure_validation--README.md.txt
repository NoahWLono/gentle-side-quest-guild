# Rebuilding the four standalone figure exceptions

All six archived PNGs from the four previously failing entries were recovered byte for byte. The AR2, MB1 and MB2 upstream reproducers passed under the conditions below. The SAFE entry required a local transport adaptation under the managed browser’s URL policy. Its source tables, HTML, layout and PNG all matched the archive. These are reproduction checks of the frozen inputs and published calculations. [Earlier 36-entry run](../figures.json) · [AR2 and map receipts](results.json) · [SAFE receipt](safe_results.json)

| Entry | Source and layout checks | PNG outcome |
|---|---|---|
| AR2, three roster cards | All ten inherited source tables matched after rebuilding from the bundled lobbying-disclosure pages, council table and word list. The checker rejected all 21 planted faults. | All three originals matched using Google Chrome 158.0.8127.88. The seven byte checks cover the elements table, three HTML pages and three PNGs. |
| MB1, chip-export bill map | The record table and HTML matched. The arithmetic, citation, planted-fault and upstream layout checks passed. | All 9,000,000 pixels matched using RGB subpixel rendering. The complete PNG matched too. |
| MB2, Energy and Commerce bill paths | The diagram was regenerated from the bundled record. Its HTML matched, and its arithmetic and citation checks passed. The 859 record checks include comparisons with the two original financial tables at `716a06a`. All 90 claim checks passed. | All 9,000,000 pixels and the complete PNG matched using RGB subpixel rendering. |
| SAFE AI Act authors’ card | Both regenerated financial tables matched. The figure’s record and citation checkers passed. All 21 layout rows, including line counts and coordinates, matched on both browsers. | Identical generated HTML served over loopback yielded the archived 3000 × 3000 PNG on both tested browsers. |

## What caused the earlier failures

The previous AR2 log listed three PNG differences. Repeating the build with Debian Chromium 156.0.8078.79 showed that its managed policy blocked navigation to the first generated file URL. No PNG was produced. The ordinary standalone Google Chrome package documented by the author ran AR2’s unchanged entry point and original checker to completion. The numeric and text checks use the archived records. Upstream’s checker also validates the placement of the 54 marks and 114 rendered texts. [AR2 build instructions](../../figures/AR2-anthropic-roster-in-three-cards/REPRODUCE.md) · [AR2 check definitions](../../figures/AR2-anthropic-roster-in-three-cards/CHECKS.md)

For the two maps, the discrepancy was reproducible with the documented Chrome version as well as the earlier Chromium version. On this host Fontconfig disabled subpixel rendering (`rgba=none`). With this setting, both browsers produced the same alternative PNG for each map. Exactly 361,415 pixels differed in MB1 and 293,445 in MB2. Changing the child process’s Fontconfig subpixel setting to `rgb` recovered the archived PNG bytes. The HTML, embedded Inter font files, viewport, device scale and figure scripts stayed the same in this comparison. This experiment identifies a sufficient rendering setting. The author’s original Fontconfig file is unavailable. [MB1 instructions](../../figures/MB1-chip-export-bills-map/REPRODUCE.md) · [MB2 instructions](../../figures/MB2-energy-and-commerce-bills-path/REPRODUCE.md)

The retained first SAFE log stopped at the absent executable `/usr/bin/google-chrome`. A separate run naming the installed Chromium explicitly reached the managed file-URL block. The verifier carries the managed policy into its Google Chrome test via a read-only process-local mount. It serves only the generated page on the loopback interface and redirects that builder’s one navigation to it. The archived builder still measures layout, checks wrapping, waits for the embedded fonts and captures its screenshot. Its direct file-URL invocation under that policy remains blocked. [SAFE instructions](../../figures/SAFE-AI-Act-draft-authors-card/REPRODUCE.md) · [Transport and independent table checks](safe_replay.py)

## Repeat

Use a full Git checkout on Linux with Python, Playwright 1.62.0, Pillow, Fontconfig and `dpkg-deb`. The managed-policy SAFE comparison also uses `bwrap`. The audit extracts the three figure directories at `21b28d83765dc225e925a9ecd3c5376c863866f4` into temporary storage. The SAFE verifier separately extracts its pinned figure and financial inputs. The MB2 study cross-check reads its two files directly from `716a06a792b3c0a23964742f62ce17b5a5ab9775`. Only small receipts are distributed here. The upstream project credits Kevin Bass under CC BY 4.0 and includes the SIL Open Font License for Inter. [Baseline license](../../LICENSE) · [Inter notice](../../figures/MB1-chip-export-bills-map/build/fonts/FONTS.md)

From the repository root, the following commands retrieve the browser package, check the exact bytes used here and unpack it locally. The runs take existing output paths as an error. Omit `--compare-chromium` for the first command and the second `--chrome` for SAFE when the comparison browser is unavailable.

```sh
work=$(mktemp -d)
url=https://dl.google.com/linux/chrome/deb/pool/main/g/google-chrome-stable/google-chrome-stable_158.0.8127.88-1_amd64.deb
curl -fsSL "$url" -o "$work/chrome.deb"
echo "a656b2db00a8cb7f13a1d754f6aad91f84014906452c6dfb7f3ead93035da03b  $work/chrome.deb" | sha256sum -c -
dpkg-deb -x "$work/chrome.deb" "$work/browser"
chrome="$work/browser/opt/google/chrome/chrome"
python audit/figure_validation/replay.py --chrome "$chrome" --compare-chromium /usr/bin/chromium --chrome-deb "$work/chrome.deb" --out "$work/results.json"
python audit/figure_validation/safe_replay.py --chrome "$chrome" --chrome /usr/bin/chromium --out "$work/safe-results.json"
```
