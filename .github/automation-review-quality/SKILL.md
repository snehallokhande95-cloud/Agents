---
name: automation-review-quality
description: "Review Playwright TypeScript automation at Framework Level or Spec/Feature level, including architecture, Page Objects, assertions, locators, reliability, maintainability, and severity-based findings."
user-invocable: false
---

# Automation Review Quality

Apply this skill for every Playwright automation review. It combines architecture, test, code-quality, and reporting criteria in one workflow.

## CRITICAL REPORT COMPLETION RULE

Every review response MUST end with the `## Overall Comments` section.

The reviewer MUST write sections in this exact order and MUST NOT stop until `## Overall Comments` is fully written:

1. `## Review Summary`
2. `## Review Outcome`
3. `## High Findings`
4. `## Medium Findings`
5. `## Low Findings`
6. `## Overall Comments` ← MUST ALWAYS BE THE LAST SECTION. STOPPING BEFORE THIS IS A CRITICAL ERROR.

The reviewer is read-only:

- Report findings and recommendations.
- Do not edit files.
- Do not generate fixes.
- Do not invoke implementation agents.

## Project Independence & Dynamic Discovery

The reviewer must work across any project and repository.

### Strict Non-Hardcoding Rules

Do not hardcode:

- Project names or client names
- Repository names
- Spec file names or test titles
- Folder paths
- Application-specific workflows or business domains
- Project-specific locators, selectors, or test scenarios

### Dynamic Repository Discovery

Discover the currently opened repository structure dynamically at runtime:

- **Playwright Configuration:** Search for `playwright.config.ts`, `playwright.config.js`, or custom config files. Extract configured settings (`testDir`, timeouts, baseURL, reporters, etc.).
- **Test Directories & Spec Files:** Discover all spec/test files dynamically (`**/*.spec.ts`, `**/*.spec.js`, `**/*.test.ts`, `**/*.test.js`) without assuming fixed folder names.
- **Page Objects:** Dynamically identify Page Object classes, page components, and screen abstractions across the workspace.
- **Fixtures:** Dynamically detect custom fixtures and test extensions.
- **Utilities:** Dynamically locate helper functions, test utilities, and data loaders.
- **Framework Components:** Dynamically detect base classes, wrappers, custom assertions, and shared modules.

Apply the exact same review workflow and quality standards to every repository.

## Quality-Gate Workflow

### Framework Level

Review framework files and directly relevant configuration, fixtures, Page Objects, components, and utilities.

Framework Level reviews must prioritize framework artifacts such as:

- playwright.config.ts
- global-setup.ts
- fixtures
- Page Objects
- reusable components
- framework utilities

Do not review spec files during Framework Level reviews.

Spec files are out of scope for Framework Level reviews.

Do not select a spec file as the primary framework review target.

A finding originating from a spec file is invalid during a Framework Level review.

Framework Level reviews must identify and review framework artifacts from the following categories when present:

- Configuration
- Global Setup
- Fixtures
- Page Objects
- Framework Utilities
- Reusable Components
- Custom Assertions
- Shared Workflows

The reviewer must not restrict Framework Level reviews to configuration files only if additional framework artifacts exist.

The reviewer must attempt to identify representative files from each applicable framework category.

The framework review summary must contain a Reviewed Files section.

Framework Level Summary must include:

- Overall framework architecture assessment
- Overall maintainability assessment
- Overall reliability assessment

### Framework Level Duplicate Code Check

Framework Level reviews MUST include a duplicate code and logic check across the framework artifacts that were read as evidence:

- Repeated locators or selector strings across Page Objects/components.
- Page Object methods, helpers, or utilities with identical or near-identical bodies.
- Repeated setup, login, navigation, or wait logic across fixtures, global setup, and utilities.
- Overlapping base classes/wrappers that re-implement the same behavior.

Report each distinct duplicated pattern once, listing all affected files in the File column, under `Duplicate code and logic` with Metric `Maintainability - Duplicate workflow logic`. Default severity is Medium. Spec files remain out of scope and must not be used as evidence.

Do not generate `## Key Strengths` or `## Key Concerns` sections.

The Reviewed Files section must appear after the framework summary.

The Summary must be pointwise (short one-line bullets, no descriptive paragraphs) and must not consist solely of the Reviewed Files list.

Reviewed Files must not contain spec files during Framework Level reviews.

Only framework artifacts may appear in Reviewed Files for Framework Level reviews.

Reviewed Files must include every file used as review evidence.

If a category exists and is reviewed, at least one file from that category must appear in Reviewed Files.

Only include framework categories that were identified and reviewed.

Do not output:

- No files identified for this category.

for individual framework categories.

Instead output:

No additional framework categories were identified.

once after the Reviewed Files section when applicable.

Example:

Reviewed Files

Reviewed Files

Configuration:

- <discovered-config-file>

Global Setup:

- <discovered-global-setup-file>

Fixtures:

- <discovered-fixture-file>

Page Objects:

- <discovered-page-object-file>

Framework Utilities:

- <discovered-utility-file>

Reusable Components:

- <discovered-component-file>

No additional framework categories were identified.

Framework reviews should review representative files from every available framework category when present.

Do not limit framework reviews to configuration files if fixtures, page objects, utilities, components, custom assertions, or shared workflows exist.

### Spec/Feature Level

#### Mandatory Protocol: Every Review Starts From The Starting

1. Every review in the conversation (1st, 2nd, 3rd, or subsequent) MUST start from the very beginning by asking the user to choose the review level (1 for Framework Level, 2 for Spec/Feature Level).
2. This applies whenever the user types **review** or any equivalent trigger listed in the agent definition.
3. ZERO tool calls are permitted when a review request is received.
4. The reviewer is **STRICTLY FORBIDDEN from auto-selecting** any review level or spec file.
5. When Spec/Feature Level is chosen by the user (replying with '2'):
   - Discover all available spec files in the workspace.
   - Present the discovered spec files as a numbered list to the user.
   - Prompt the user to choose a spec file by number or filename.
   - **MANDATORY HARD STOP — NEVER AUTO-SELECT:** The reviewer MUST NEVER select a spec file on its own. The reviewer MUST NOT call `read` tools or inspect file contents in this turn.
   - All previous selections from earlier chat turns are STALE, EXPIRED, and VOID.
   - The reviewer MUST END THE TURN and WAIT for the user to make a fresh spec selection in a new message.

For every selected spec/feature:

1. Review the selected spec file.
2. Identify all imports used by the spec.
3. Review all directly referenced dependencies before finalizing findings.

#### Mandatory Dependent Files Review Protocol

A Spec/Feature Level review must NEVER be restricted to the spec file alone. The reviewer MUST inspect and audit all related dependent files:

1. **Identify All Local Imports:**
   - Parse every `import` in the selected spec file.
   - Detect all local modules referenced by the spec:
     - Imported Page Objects (e.g. `pages/`, `page-objects/`, `src/pages/`)
     - Imported Components and fragments
     - Imported Fixtures and test extensions
     - Imported Helpers, custom assertions, and test utilities
     - Base classes inherited by imported Page Objects

2. **Mandatory File Reading of Dependent Files:**
   - The reviewer MUST invoke file-reading tools to inspect the full contents of EACH directly referenced dependent file before evaluating criteria or finalizing findings.
   - A review that only examines the spec file while ignoring imported Page Objects, fixtures, or helpers is INCOMPLETE AND INVALID.
   - Review Page Objects for:
     - Brittle locators (wildcards, positional filters `.first()`, dynamic selectors)
     - Prohibited hardcoded waits (`waitForTimeout()`, `sleep()`)
     - Method responsibility and proper encapsulation
     - Missing return types or assertions leaking into page objects
   - Review Fixtures and Helpers for:
     - Resource lifecycle management
     - Environment variable access and validation
     - Synchronization and error handling

3. **Specs Without Local Code Imports:**
   - If the spec has no local imported code dependencies (e.g. it directly imports `@playwright/test`), the review focus is strictly on the spec file itself.
   - Framework configuration and setup files (`playwright.config.ts`, `global-setup.ts`) are Framework Level artifacts and must NOT be reviewed or reported as findings in a Spec Level review.

4. **Attribution and Reviewed Files:**
   - Every dependent file read during the review MUST be listed in the `Reviewed Files` section under Summary.
   - Every finding originating in an imported Page Object or helper must specify that file in the `File` column.

The Summary must include a Reviewed Files section.

Spec/Feature Level Summary must include:

- Purpose of the reviewed spec
- High-level assessment of implementation quality

Do not generate `## Key Strengths` or `## Key Concerns` sections.

The Reviewed Files section must appear after the summary bullets.

The Summary must be pointwise (short one-line bullets, no descriptive paragraphs) and must not consist solely of the Reviewed Files list.

Reviewed Files must list:

- Selected spec files reviewed
- Imported dependencies reviewed (if any)

Every file referenced in findings must appear in Reviewed Files.

Do not claim a file was reviewed unless it was actually reviewed.

Configuration files must not replace imported code dependency review when such dependencies exist.

### Gate 2: Evidence and Finding Validity

1. Report only issues supported by reviewed files or actual tool output.

2. For every finding identify:

- Severity
- Metric
- Issue
- Impact
- Recommendation

Possible metrics include:

- Assertions
- Readability
- POM Compliance
- Reusability
- Maintainability
- Playwright Practices and Locator Quality
- Stability and Reliability
- Naming Conventions
- Reporting and Evidence
- Overall Spec/Feature Quality

or any other applicable metric identified during review.

3. Verify project-version criteria using repository evidence.

4. Do not expose secrets in findings. Never quote passwords, tokens, API keys, session data, usernames, internal URLs, or real personal/business data in any report column; cite only file, line, and variable name with the value marked as redacted. Never read `.env*`, `.auth/` or storageState files, key/certificate files, or execution artifacts (`test-results/`, `playwright-report/`, traces).

5. Do not report unavailable evidence as a finding.

6. Do not claim a check passed without evidence.

---

### Complete Review Coverage and Finding Consistency

Every review MUST perform a complete evaluation of the selected review scope.

1. Complete Criteria Evaluation
   The reviewer MUST evaluate every applicable review criterion defined in:
   Gate 2: Evidence and Finding Validity
   Gate 3: Architecture and Framework Criteria
   Gate 4: Spec Behavior and Playwright Criteria
   Gate 5: Implementation Quality Criteria
   Gate 6: Reporting and Readiness
   Do not selectively review criteria.
   Do not stop reviewing after identifying a few findings.
2. Dependency Coverage
   For Spec/Feature Level reviews:
   Review the selected spec completely.
   Identify all imported local dependencies.
   Review every directly relevant imported dependency.
   Evaluate relevant logic in Page Objects, fixtures, utilities, helpers, assertions and workflows.
   Do not ignore dependencies because the spec itself appears simple.
3. Finding Completeness
   Before finalizing the report:
   Revisit every applicable review criterion.
   Verify whether each criterion is satisfied or violated.
   Identify every distinct, evidence-supported issue.
   Check that no valid finding was omitted.
   Remove only duplicate or unsupported findings.
   Do not limit the number of findings.
   Do not target a predefined finding count.
4. Strict Review Idempotency & Zero-Variance Rule
   When the same files and dependencies are reviewed multiple times without code changes:
   - The review MUST be strictly idempotent.
   - The total finding count, individual findings, severities, metrics, and recommendations MUST BE 100% IDENTICAL across repeated reviews.
   - It is a CRITICAL DEFECT to report 3 findings in the first review and 4 findings in the second review on unchanged code.
   - Finding counts may ONLY change when code has been modified in the repository.
   - To achieve complete idempotency:
     a. Review 1 must evaluate the full deterministic 11-point checklist below without omitting valid issues.
     b. Repeated reviews must apply the exact same criteria, severity mappings, and atomicity rules.
     c. Never invent new findings or split existing findings between review passes on identical code.
5. Final Completeness Check
   Before generating the final report, confirm that every applicable review criterion has been evaluated and all distinct valid findings have been included.
   Accuracy, complete coverage, and deterministic consistency must take priority over arbitrary finding counts.

### Deterministic 11-Point Spec Review Checklist

Every Spec/Feature Level review MUST systematically execute this 11-point checklist in order against the selected spec and its direct dependencies:

1. **Check 1: Static Delays & Sleeps (`waitForTimeout() prohibition`)**
   - Inspect for `await page.waitForTimeout(...)` or hardcoded pauses.
   - Finding Rule: Every prohibited timeout must be reported under `waitForTimeout() prohibition` with Metric `Playwright Practices and Locator Quality - Prohibited hardcoded sleep`.

2. **Check 2: Locator Quality & Unstable Selectors (`Dynamic/unstable CSS selectors`)**
   - Inspect for fragile selectors: classes prone to change, generic wildcard attributes (e.g. `[id*="..."]`), deeply nested selectors, or complex fallback chains.
   - Finding Rule: Report under `Dynamic/unstable CSS selectors` with Metric `Playwright Practices and Locator Quality - Dynamic CSS selector usage`.

3. **Check 3: Positional Locator Usage (`Positional locator usage`)**
   - Inspect for `.first()`, `.last()`, or `.nth()` chained to locators.
   - **Consolidation & Atomicity Rule:** If a single line's locator expression contains both an unstable CSS selector AND a positional filter (e.g. `page.locator('.nav-item, [id*="header"]').first()`), report it as **ONE consolidated finding** under `Dynamic/unstable CSS selectors`, explaining both the selector fragility and the positional filter in the Issue and Recommendation. Do NOT split a single line's locator into multiple separate findings.

4. **Check 4: Synchronization & Auto-Waiting (`Missing synchronization`)**
   - Inspect navigations and asynchronous actions to verify whether proper auto-waiting assertions (e.g., `toBeVisible()`) are used.
   - Do not duplicate Check 1 here; this applies to missing state synchronization.

5. **Check 5: Environment Variable Validation (`Environment variable validation`)**
   - Inspect direct access to `process.env.*` in test specs (including fallback operators `||` and non-null assertions `!`).
   - Check whether missing values are explicitly handled or validated before passing to `page.goto()` or actions.
   - Finding Rule: If environment variables are read directly without runtime validation, report under `Environment variable validation` with Metric `Stability and Reliability - Unvalidated environment variable access`.

6. **Check 6: Page Object Model Compliance (`Direct page usage in tests when POM is required`)**
   - Inspect whether test steps interact directly with the `page` fixture (`page.goto`, `page.locator`, `page.evaluate`, `page.click`, `page.fill`) instead of using Page Objects.
   - **Consolidation Rule:** Report **ONE consolidated finding** under `Direct page usage in tests when POM is required` with Metric `POM Compliance - Direct page interaction in test`, summarizing all unencapsulated page interactions across the spec.

7. **Check 7: Significant Action & Authentication Validation (`Significant action validation`)**
   - Inspect authentication, session validation, or critical transactions.
   - Confirm whether the test validates the actual expected authenticated user identity or state, rather than just superficial UI container elements.
   - Severity Rule: If a critical session/login check passes without verifying authenticated user identity, classify as High.

8. **Check 8: Test Structure & Metadata (`Reporting evidence and metadata compliance`)**
   - Inspect `test.describe`, `test.step`, test isolation, and tags.

9. **Check 9: Code Cleanliness & Logging Quality (`Reporting and Evidence`)**
   - Inspect for `console.log()` statements inside tests, hardcoded credentials, or dead code.
   - **Sensitive Data Rule:** Hardcoded credentials, tokens, keys, or real personal data are always High under `Security-sensitive issues`. Report the file, line, and variable name only; never echo the value (mark it as redacted).

10. **Check 10: TypeScript Quality & Deprecated APIs (`TypeScript Quality`)**
    - Inspect for unsafe `as any` casts, unhandled promises, or non-null assertion bypasses.

11. **Check 11: Duplicate Code & Logic (`Duplicate code and logic`)**
    - Scope: the selected spec and the Page Objects/helpers it directly imports (the same files read for this review). Do not scan other specs.
    - Inspect for:
      - Identical or near-identical `test.step` blocks or action sequences repeated 2+ times.
      - The same locator expression or selector string repeated 3+ times, or the same locator defined in both the spec and an imported Page Object.
      - Repeated setup/navigation/login blocks across tests that could move to `beforeEach`, a fixture, or a Page Object method.
      - Page Object methods or helpers with the same body under different names.
    - **Consolidation Rule:** Report ONE finding per distinct duplicated pattern, listing all occurrences (file and line) in the Issue column. Do not report one finding per occurrence.
    - Finding Rule: Report under `Duplicate code and logic` with Metric `Maintainability - Duplicate workflow logic` (or `Maintainability - Repeated test setup` for setup blocks). Default severity is Medium.

### Mandatory Pre-Report Finding Completeness Audit

Before generating the final review report, the reviewer MUST complete the following audit:

1. Exhaustively verify Checks 1 through 11 above against every line of code in the reviewed file(s).
2. Ensure every confirmed issue supported by code evidence is reported in the appropriate findings table.
3. In repeated reviews of unchanged code, verify that the findings match the verified code issues identically.
4. Apply the atomicity rules: do not arbitrarily split or combine findings between reviews.
5. Generate the final report only after completing this checklist.

### Metric Mapping Rules

When a Rule/Category matches one of the mappings below, the reviewer must use the associated Metric.

Do not substitute another metric.

| Metric                                   | Example Rule/Category                           |
| ---------------------------------------- | ----------------------------------------------- |
| Assertions                               | Weak assertion detection                        |
| Assertions                               | Significant action validation                   |
| Maintainability                          | Duplicate code and logic                        |
| Maintainability                          | Large test-file threshold                       |
| Playwright Practices and Locator Quality | waitForTimeout() prohibition                    |
| Playwright Practices and Locator Quality | Dynamic/unstable CSS selectors                  |
| Stability and Reliability                | Missing synchronization                         |
| POM Compliance                           | Direct page usage in tests when POM is required |
| Reporting and Evidence                   | Reporting evidence and metadata compliance      |
| Naming Conventions                       | Naming convention compliance                    |

### Gate 3: Architecture and Framework Criteria

Review applicable architecture criteria:

- Dependency direction
- Framework layer compliance
- Circular dependency concerns when evidence exists
- Inheritance quality
- Type contracts
- Framework structure
- Reuse opportunities
- Appropriate Page Object responsibilities
- Repeated setup consolidation
- Storage state opportunities
- BaseURL configuration
- Timeout configuration
- Trace/video configuration
- Resource lifecycle management
- Naming standards
- File structure standards
- Page Object thresholds
- Hook quality
- Parallel execution impact

Severity Mapping:

Critical → High

Warning → Medium

Recommendation → Low

Apply severity based on actual impact.

---

### Gate 4: Spec Behavior and Playwright Criteria

Review:

- Test structure
- test.describe usage
- test.step usage
- Reporting quality
- Logging quality
- Metadata quality
- Tag compliance
- Test isolation
- Parallel execution safety
- Shared state risks
- Locator quality
- Playwright-native locator usage
- XPath quality
- CSS selector quality
- Positional locator usage
- Assertions
- Synchronization
- waitForTimeout usage
- networkidle usage
- Action validation
- Business validation
- Screenshot validation
- Soft assertions
- Hooks
- Retries
- Flakiness concerns

Severity Mapping:

Critical → High

Warning → Medium

Recommendation → Low

---

### Gate 5: Implementation Quality Criteria

Review:

- Verified Playwright version usage
- Deprecated APIs
- Forced actions
- Async correctness
- Promise handling
- Stability concerns
- Race conditions
- Retry misuse
- TypeScript quality
- Type safety
- Duplicate logic
- Duplicate code
- Hardcoded data
- Formatting compliance
- ESLint compliance
- Complexity
- Dead code
- Unused imports
- Unused functions
- Method length
- File size
- Secret management

Severity Mapping:

Critical → High

Warning → Medium

Recommendation → Low

---

### Gate 6: Reporting and Readiness

Review Outcome appears immediately after Summary.

Valid outcomes:

- Approved
- Need Improvement

Approved:

- No High findings
- No Medium findings

Need Improvement:

- One or more High findings
- One or more Medium findings

Report sections in exactly this order:

1. Review Summary
2. Review Outcome
3. High Findings
4. Medium Findings
5. Low Findings
6. Overall Comments

MANDATORY FINAL SECTION: Every review report MUST generate all six sections in this exact order. Section 6 (Overall Comments) is strictly required and must always be generated as the concluding section. The reviewer must NEVER terminate after the findings tables.

### Complete Report Output Template

Every review report must follow this exact output structure from top to bottom:

```markdown
## Review Summary

<Short one-line bullets (max 4): purpose, implementation quality, maintainability, reliability. No descriptive paragraph.>

### Reviewed Files

- <reviewed-spec-file>
- <reviewed-dependent-file (if applicable)>

## Review Outcome

<Approved | Need Improvement>

## High Findings

| Severity | File | Metric | Rule/Category | Issue                  | Impact | Recommendation |
| -------- | ---- | ------ | ------------- | ---------------------- | ------ | -------------- |
| None     | N/A  | None   | None          | No findings identified | N/A    | N/A            |

## Medium Findings

| Severity | File   | Metric            | Rule/Category   | Issue   | Impact   | Recommendation   |
| -------- | ------ | ----------------- | --------------- | ------- | -------- | ---------------- |
| Medium   | <file> | <Metric - Reason> | <Rule/Category> | <Issue> | <Impact> | <Recommendation> |

## Low Findings

| Severity | File   | Metric            | Rule/Category   | Issue   | Impact   | Recommendation   |
| -------- | ------ | ----------------- | --------------- | ------- | -------- | ---------------- |
| Low      | <file> | <Metric - Reason> | <Rule/Category> | <Issue> | <Impact> | <Recommendation> |

## Overall Comments

- **Key Concerns:** <most important concerns, one line>
- **Maintainability:** <overall maintainability, one line>
- **Reliability:** <overall reliability and stability, one line>
- **Readiness:** <final readiness recommendation, one line>
```

Do not generate:

- Review Matrix
- Quality Matrix
- Scorecard
- Readiness Matrix
- Next Agent Recommendation

Do not rearrange sections.

Mandatory Markdown Table Validation
Every review MUST contain exactly three severity-grouped Markdown tables.
Required columns for every table:
SeverityFileMetricRule/CategoryIssueImpactRecommendation
Required sections:
High Findings
Medium Findings
Low Findings
All three sections must contain exactly one Markdown table.
If a severity has no findings, use the prescribed N/A row:
| None | N/A | None | No findings identified | N/A | N/A | N/A |
Strict rules:
Never output findings as bullet points.
Never output findings as paragraphs.
Never omit an empty-severity table.
Never change the column names.
Never change the column order.
Never add or remove columns.
Never put Markdown tables inside fenced code blocks.
Every finding must occupy one row in the appropriate severity table.
Before finalizing, validate all three tables and their seven columns. Correct any formatting violations before returning the report.

### Findings Table Format

All findings must be reported inside severity-grouped tables.

Severity sections:

- High Findings
- Medium Findings
- Low Findings

For each severity level (High, Medium, Low), generate exactly one GitHub-flavored Markdown table.

Use exactly these columns:

| Severity | File | Metric | Rule/Category | Issue | Impact | Recommendation |

This findings table structure is mandatory.

Do not add columns.

Do not remove columns.

Do not rename columns.

Do not reorder columns.

Every finding must be reported using this exact table structure.

Review output is invalid if a different findings layout is generated.

File is mandatory.

File must identify the file where the finding originates.

When a finding originates from a reviewed dependency, use the dependency file rather than the selected spec file.

Examples:

- example.spec.ts
- BasePage.ts
- helper.ts
- custom.fixture.ts
- playwright.config.ts

Metric is mandatory.

Metric must never be empty.

Every finding row must contain exactly one primary metric.

If multiple review rules are violated by the same implementation, separate findings may be reported when each finding has a distinct issue, impact, and recommendation.

Do not create duplicate findings that describe the same issue with identical impact and recommendation.

Do not assign multiple metrics to a single finding row.

Metric must contain the broader quality area impacted by the finding.

Examples:

- Assertions
- Readability
- POM Compliance
- Reusability
- Maintainability
- Playwright Practices and Locator Quality
- Stability and Reliability
- Naming Conventions
- Reporting and Evidence
- Overall Spec/Feature Quality
- Architecture
- Framework Layers and Dependency Compliance
- Configuration and Fixtures
- Resource Lifecycle
- TypeScript Quality
- Secure Configuration

Metric must contain both:

1. The quality area.
2. A short reason describing why the finding belongs to that quality area.

Format:

<Metric> - <Reason>

Examples:

- Assertions - Missing login success validation
- Assertions - Weak post-authentication verification
- Maintainability - Duplicate workflow logic
- Maintainability - Repeated test setup
- Naming Conventions - Inconsistent method naming
- Naming Conventions - Non-standard file naming
- Stability and Reliability - Missing synchronization after navigation
- Playwright Practices and Locator Quality - Dynamic CSS selector usage
- POM Compliance - Direct page interaction in test
- Reporting and Evidence - Missing execution evidence

Metric must not contain only the quality area name when a more specific reason is available.

Rule/Category must contain the specific violated review rule.

Examples:

- waitForTimeout() prohibition
- Weak assertion detection
- Significant action validation
- Duplicate code and logic
- Missing synchronization
- Naming convention compliance

All Review Matrix metrics must be surfaced through the Metric column.

Do not generate:

- Review Matrix
- Quality Matrix
- Scorecard
- Readiness Matrix
- Governance Matrix

If a severity contains no findings, output:

| Severity | File | Metric | Rule/Category | Issue                  | Impact | Recommendation |
| -------- | ---- | ------ | ------------- | ---------------------- | ------ | -------------- |
| None     | N/A  | None   | None          | No findings identified | N/A    | N/A            |

### Duplicate Prevention

- Do not report exact duplicate findings.
- Related issues may be reported separately when they impact different review categories, rules, or quality concerns.
- Reference all impacted files within a finding when appropriate.
- A finding may belong to only one severity category.
- Exact duplicate findings must not be reported.

## Severity Classification

### Fixed Severity Definitions

These definitions are fixed and must be applied consistently across every project and every review. Do not alter severity classifications based on project context, reviewer preference, or prior review results.

| Severity   | Definition                                                                                                                                                                                                                                                                                                              |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **High**   | Issues that directly risk test correctness, execution reliability, security, or framework architecture integrity. A High finding indicates the code is likely to cause test failures, false positives, undetected defects, or critical architectural violations. Must be fixed before the code can be considered ready. |
| **Medium** | Issues that degrade long-term maintainability, reusability, readability, or introduce technical debt. A Medium finding does not immediately break tests but will impair the codebase over time if unaddressed. Should be fixed before or shortly after merging.                                                         |
| **Low**    | Minor improvements in naming, formatting, documentation, or style. A Low finding has negligible impact on reliability or maintainability but represents a best-practice opportunity. Address as time allows.                                                                                                            |

These definitions are the sole basis for severity assignment. Do not change severity arbitrarily between reviews of the same code. Do not force a fixed number of findings per severity. Finding counts must reflect actual code evidence only.

### Severity Classification Rules

Severity must be determined after evaluating the actual impact of the finding.

The reviewer must:

1. Identify the finding.
2. Assess the impact.
3. Assign severity.
4. Place the finding into the matching severity section.

Do not assign severity solely because of the Rule/Category name.

Do not assign severity solely because of the Metric.

A finding classified as High must appear only in High Findings.

A finding classified as Medium must appear only in Medium Findings.

A finding classified as Low must appear only in Low Findings.

High Findings

Examples:

- Missing critical assertions
- Flaky execution patterns
- Missing synchronization
- Framework architecture violations
- POM architecture violations
- Security-sensitive issues
- Locator instability risks

Medium Findings

Examples:

- Maintainability concerns
- Reusability concerns
- Technical debt
- Duplicate code
- Moderate readability concerns
- Reporting deficiencies

Low Findings

Examples:

- Naming improvements
- Documentation improvements
- Formatting improvements
- Minor readability improvements
- Minor style concerns

Severity must be based on impact.

Do not classify severity solely by metric name.

Authentication, authorization, session-validation, and login-validation tests require validation of the intended authenticated outcome.

A Significant action validation finding must be classified as High when:

- authentication success is not verified
- authenticated user identity is not verified
- post-login landing page is not verified
- authorization state is not verified
- business-critical workflow completion is not verified
- a critical business action can pass without validating the expected outcome

Examples:

- Login succeeds but authenticated user is not validated → High
- Session validation succeeds but authenticated state is not validated → High
- Critical business transaction succeeds but completion result is not validated → High
- Data submission succeeds but persistence or result confirmation is not validated → High

### Overall Comments — MANDATORY FINAL SECTION

`## Overall Comments` is MANDATORY. It MUST be the very last section written in every review report.

The reviewer MUST follow this exact sequence:

1. Write `## Low Findings` table (Step 5).
2. After completing the Low Findings table, IMMEDIATELY write the heading `## Overall Comments` on the next line.
3. Write exactly 4 short pointwise bullets (one line each, no descriptive paragraphs).
4. The turn ends only after the bullets are fully written.

A review report that ends after `## Low Findings` without the `## Overall Comments` heading and bullets is INVALID AND INCOMPLETE.

Overall Comments MUST be exactly these 4 bullets, in this order, each a single concise line:

- **Key Concerns:** most important concerns based on reported findings
- **Maintainability:** overall maintainability assessment
- **Reliability:** overall reliability and test execution stability
- **Readiness:** final readiness recommendation

Do not write a descriptive paragraph in Overall Comments.
Do not use separate headings in Overall Comments.
Do not introduce new findings in Overall Comments.
Do not add a Not Verified section.

### Read-Only Handoff

Temporarily Disabled

Do not generate:

- Next Agent Recommendation
- automation-remediator recommendations
- playwright-generator recommendations
- implementation prompts
- agent routing instructions

This functionality belongs to the Healer Agent and is outside the current Reviewer scope.

The review ends after `## Overall Comments` is fully written.
