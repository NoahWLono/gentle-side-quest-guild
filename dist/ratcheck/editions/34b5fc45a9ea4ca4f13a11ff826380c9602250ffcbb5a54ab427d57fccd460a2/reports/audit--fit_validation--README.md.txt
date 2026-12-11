# Frozen-model numerical validation

This audit uses the protected baseline `21b28d83765dc225e925a9ecd3c5376c863866f4`. The upstream validation summary first appeared in `b162c7d10f7f3f256f55c14eba8d12aa1a89ebb4`. The fitted-model code, expected tables and summary match between those revisions. The archive gives the number of row orders and the relative tolerance. It supplies neither the original row permutations nor a per-fit result log. [Original summary](../../data/fit_validation.json) · [Methods](../../UPSTREAM-METHODS.md)

All 4,782 original-order fits matched the published model tables. Across 95,640 additional fits in twenty new row orders, all 8,259,040 populated comparison fields met the stability rule. This includes every published method label and every tested estimate. The count fits all selected profiled NB2. Among the logistic fits, 2,971 used maximum likelihood, 903 used Firth penalization with the primary solver and 152 used the damped-Newton Firth fallback. The separate historical test recovered the published zero changed cells under the release comparator. [Row-order results](results.json) · [Historical table results](reference_cells.json)

## Which fits were counted

Each count is one published model specification. A specification can produce several coefficient and contrast rows. A change of numerical method within a specification, such as falling back to Firth logistic regression, still yields one published fit. The model census covers all three windows and includes repeated specifications whose numerical inputs happen to coincide. The observed cohorts and table groupings give the published 756 count fits and 4,026 logistic fits before any permutation.

| Published output | First window | Second window | Both windows | Families |
|---|---:|---:|---:|---|
| Main models | 42 | 252 | 252 | Each of count and logistic |
| Robustness models | 70 | 70 | 70 | Each of count and logistic |
| Joint models | 360 | 1,440 | 1,440 | Logistic |
| Employer and fundraising controls | 10 | 10 | 10 | Logistic |

The main tables cross seven coding rules, two outcomes and three exposure designs. The first window uses one coverage cohort. The later and combined windows each use six. Each full window contributes ten additional robustness variants per coding rule. These include post-selection changes, membership exclusions and five separately ranked leave-one-out fits. The main designs use the frozen employee series, the matched employee series, or matched employee series with the additional Nvidia employee and lobbyist terms. Posting volume, party, chamber and the committees available for that analysis enter as specified in the upstream model. The binary outcome uses logistic regression and the count outcome enters the upstream NB2/Poisson selection routine. [Main model definitions and selectors](../../src/analysis/analyze.py) · [Likelihoods, dispersion search and fallback rules](../../src/analysis/methods.py)

The joint tables use one, four and four cohorts across the three windows. They cross five exposure definitions with six coding rules and six outcomes. For each of the two primary outcomes they fit four models, including an unadjusted interaction, two adjusted interactions and an adjusted either-company indicator. Each of the other four outcomes uses the adjusted either-company indicator. The crude either-company table has a direct odds ratio from four cell counts. Controls add two outcomes crossed with five specifications for each window, covering employer indicators, employer dollars and fundraising. [Joint model definitions](../../src/analysis/joint.py) · [Control model definitions](../../src/controls/analyse.py)

The upstream release mentions a count fit that switched to a Poisson fallback on another computer. It specifies the pooled window, reader B and official-handle coverage. Six published count fits satisfy those identifiers, covering two outcomes crossed with three exposure designs. All six have 516 members and the published method label “Negative binomial NB2, profiled dispersion.” The public account does not identify which of the six switched on the other machine. [Release account](../../UPSTREAM-README.md) · [Pooled model table](../../expected/analysis_both/results_models.tsv)

## Replay

The replay uses the original fitted-model routines. For main and robustness fits it reads the upstream post, coding, financial and coverage inputs through the original window and selection functions. For joint and control fits it reads the frozen member tables that those stages consume, including the sensitivity-cohort tables and the control input file. Before fitting it checks that the reconstructed keys match all fitted specifications in the expected TSVs.

For every original ordering, the audit compares the emitted terms, contrasts, method and status with the published tables. Designated numeric outputs use the release comparator's relative tolerance of 2 × 10⁻⁶ or absolute tolerance of 2 × 10⁻⁹. For row-order stability it compares each permuted fit with its full-precision original-order outputs. The audit uses relative tolerance 10⁻⁶ and zero absolute tolerance. It checks coefficients, ratios, interval limits, Wald probabilities, estimated dispersion and log likelihood where those quantities are present, as well as method, status, omitted terms and sparse-cell notes. The archive does not say which quantities the original stability harness treated as estimates or whether it used an absolute tolerance near zero. [Published numeric comparator](../../src/figures/numeric_compare.py) · [Replay code](replay.py)

Each order applies one permutation to every covariate and its paired response before column selection, scaling and fitting. The audit uses NumPy PCG64 with entropy `[865107, cohort_size, order]` for orders one through twenty. The same cohort size and order give the same permutation in every worker. All twenty orders are distinct and differ from the original for each of the 34 fitted cohort sizes, ranging from 112 to 533 members. The seed is an audit choice. This audit used Linux x86-64, Python 3.12.14, NumPy 2.3.5 and single-threaded BLAS. The upstream reference environment used Python 3.14.4 and NumPy 2.3.5. [Upstream runtime specification](../../UPSTREAM-AGENTS.md)

Run from the project root on Linux with the baseline revision available locally. The checkout may be the protected revision itself or a descendant whose frozen inputs and fit code match it. This command writes the replay results to a new local file.

```sh
python audit/fit_validation/replay.py . --jobs 3 --out /tmp/fit-validation.json
python audit/fit_validation/reference_cells.py --out /tmp/fit-reference-cells.json
```

## Historical reference tables

Counting every data cell in the 96 expected TSVs gives exactly 15,148,806. This includes empty cells and excludes the 3,354 header cells. The author revision and protected baseline share the expected-tree Git object `41e92a7e8afe9b928eb43e6cf3f95c1ebc4563e0`. The author's parent had 89 TSVs. The revision added seven, changed 58 and updated cohort coverage.

To isolate the numerical change, the historical runner rebuilds the newer revision's data using the preceding numerical routines, including the joint-model changes that can select or refine a Firth fit. It also reruns the author's updated routines on the same inputs. Each table uses its release comparison rule, including the original publication dates for card fields. This reconstruction tests the behavior of known revisions on this machine. The original intermediate tables and the other computer's environment are unavailable. [Historical comparison code](reference_cells.py)

The preceding and updated fitters differed in the text of 39,967 data cells. All 15,148,806 cells passed the release comparator. Against the published references, the preceding fitter produced 9,081 text differences and the updated fitter produced 44,124. Both comparisons also passed. The result JSON identifies each table, its data-cell count and the three pairwise comparisons. [Reference-table results](reference_cells.json)
