# RIVALRY ARENA — Test Execution Summary

**Project:** Rivalry Arena – Multi-Mini-Game DSA Web Suite  
**QA Assessment Date:** 2026-11-25  
**Environment:** Windows, Node.js v22.19.0, Microsoft OpenJDK 17.0.18, Maven 3.9.6 (`mvnw.cmd`), Vitest 2.1.9, JUnit 5  

---

## 1. Initial vs. Final Execution Comparison

| Stage | Suite / Command | Total Assertions / Cases | Passed | Failed | Skipped | Duration | Result |
|---|---|---:|---:|---:|---:|---:|---|
| **Baseline (Pre-QA)** | `npm test` (existing 4 files) | 57 | 57 | 0 | 0 | 3.73s | PASS |
| **Baseline (Pre-QA)** | `.\mvnw.cmd test` (existing 1 file) | 5 | 5 | 0 | 0 | 7.04s | PASS |
| **Initial QA Run** | `npm test` (with `qaComprehensive.test.js`) | 71 | 68 | 3 | 0 | 3.61s | FAIL |
| **Initial QA Run** | `.\mvnw.cmd test` (with `BackendIntegrationTest.java`) | 10 | 8 | 2 | 0 | 40.69s | FAIL |
| **Initial QA Audit** | `npm audit` | 1 audit | 0 | 1 | 0 | ~8s | FAIL (8 CVEs) |
| **Final Regression** | `npm test` (5 test files) | **71** | **71** | **0** | **0** | **3.08s** | **PASS** |
| **Final Regression** | `.\mvnw.cmd test` (2 test classes) | **10** | **10** | **0** | **0** | **40.76s** | **PASS** |
| **Final Build** | `npm run build` (`vite build`) | 462 modules | 462 | 0 | 0 | 10.01s | **PASS** |

---

## 2. Test Case Summary by Category (64 Formal Test Cases)

Formula used:  
`Pass Percentage = (Passed / Executed) × 100`, where `Executed = Passed + Failed`.  
(`BLOCKED`, `NOT EXECUTED`, and `NOT APPLICABLE` are excluded from the denominator.)

| Category | Total | Executed | Passed | Failed | Blocked | Not Executed | Not Applicable | Pass % (Executed) |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| **Unit Testing** | 20 | 20 | 20 | 0 | 0 | 0 | 0 | **100.00%** |
| **Integration Testing** | 8 | 6 | 6 | 0 | 1 | 1 | 0 | **100.00%** |
| **System Testing** | 4 | 2 | 2 | 0 | 0 | 2 | 0 | **100.00%** |
| **Functional Testing** | 6 | 4 | 4 | 0 | 0 | 2 | 0 | **100.00%** |
| **UI/UX Testing** | 4 | 0 | 0 | 0 | 0 | 4 | 0 | N/A (0 executed) |
| **Compatibility Testing** | 3 | 0 | 0 | 0 | 0 | 3 | 0 | N/A (0 executed) |
| **Regression Testing** | 4 | 4 | 4 | 0 | 0 | 0 | 0 | **100.00%** |
| **Performance Testing** | 3 | 2 | 2 | 0 | 0 | 1 | 0 | **100.00%** |
| **Security Testing** | 6 | 6 | 3 | 3 | 0 | 0 | 0 | **50.00%** |
| **Accessibility Testing** | 2 | 0 | 0 | 0 | 0 | 2 | 0 | N/A (0 executed) |
| **Edge Case Testing** | 4 | 4 | 4 | 0 | 0 | 0 | 0 | **100.00%** |
| **TOTAL** | **64** | **48** | **45** | **3** | **1** | **15** | **0** | **93.75%** |

---

## 3. Exact Commands & Observed Outputs

1. **`npm test` (Final):**
   - `Test Files  5 passed (5)`
   - `Tests       71 passed (71)`
   - `Duration    3.08s`
2. **`cd server-java; .\mvnw.cmd test` (Final):**
   - `BackendIntegrationTest`: `Tests run: 5, Failures: 0, Errors: 0, Skipped: 0, Time elapsed: 20.01 s`
   - `DsaStructuresTest`: `Tests run: 5, Failures: 0, Errors: 0, Skipped: 0, Time elapsed: 0.178 s`
   - `Tests run: 10, Failures: 0, Errors: 0, Skipped: 0` — `BUILD SUCCESS`
3. **`npm run build` (Final):**
   - `✓ 462 modules transformed.`
   - `../dist/index.html 0.79 kB | gzip: 0.50 kB`
   - `../dist/assets/index-CGfYXsV5.css 5.53 kB | gzip: 1.91 kB`
   - `../dist/assets/index-CUH_I5d-.js 458.33 kB | gzip: 144.98 kB`
   - `✓ built in 10.01s`
4. **`npm audit`:**
   - Exit code `1`: `8 vulnerabilities (5 moderate, 1 high, 2 critical)` across `tinypool`, `vite`, `esbuild`, `@vitest/mocker`, `react-router-dom`.
