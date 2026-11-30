# Official admissions and exam rules

Aloka now separates four questions: can a student sit an exam, did their results qualify, can they enter a counselling route, and what rank was last allotted to an exact historical seat? The authority, cycle, programme and stage travel with each answer. Missing, unusual or disputed conditions give an official-review result, not a guessed yes/no.

## Indexed rules

- Telangana EAPCET 2026, regular first-year engineering: exam appearance and MPC web counselling are separate checks. Read the TGCHE DTE notice and JNTUH Engineering instruction booklet; the booklet is also linked as an archived copy when the exam portal is unavailable. The score floor applies to normalized exam marks, with a separately published SC/ST exception. Do not apply Andhra Pradesh's board-mark weighting to Telangana.
- Andhra Pradesh EAPCET/AP ECET 2026: APSCHE engineering booklets, including paper/branch mapping for lateral entry. The AP EAPCET exam appearance check is not a judgement that a candidate qualified in the test.
- JEE Main and JEE Advanced 2027: NTA and the organizing IIT. NTA's JEE Main screen rule is not an IIT/NIT+ admission screen. JoSAA documents and opening/closing rank resources are linked separately. Archived JEE Main 2026 Paper 1 category percentiles are for Advanced shortlisting only.
- CUET UG and UPSC Civil Services 2026: NTA and UPSC. A CUET exam check does not evaluate each university's programme. UPSC's personal check uses the standard IAS/IPS/Indian Foreign Service nationality route. Alternate nationality, disability, defence, provisional evidence and occupation-related exceptions require manual review. Published 2025 UPSC prelims cutoffs are marked archival.
- Maharashtra MHT-CET and West Bengal WBJEE 2026: standard appearance routes are checked separately from state/college admission rules.
- NEET UG 2026 and GATE 2027: official guidance and stage-specific documents only; no automated personal verdict. Existing MCA, MBA, scholarship and campus flows still work. AP ECET guidance does not auto-certify individual diploma/degree equivalence.

Open Competition is not a caste. Aloka uses only the reservation label the student volunteers for the named process, never a surname or a guessed community; it does not map state BC groups automatically to Central OBC-NCL. Family income/certificate numbers, date of birth and files are not requested. Shared devices should use **Clear session** / **Next student** between people. Microphone and model inference stay on-device, with no third-party voice or profile requests.

## Last ranks

`scripts/build-cutoff-data.py` documents how the official Telangana 2025 first, second and final and AP 2024 end-of-web-counselling statements were normalized. The combined static archive has 4,385 institute-program rows. Every exact cell used has a PDF page or XLS worksheet row and embeds the source, year, round, institute code, branch, category and listed column. AP also retains institute and allotment regions. Do not relabel AP's archive as a named final phase.

A historical shortlist compares a user-reported rank to up to six matching archived thresholds for one coordinate set. It is not a forecast, a quality ranking, eligibility authentication, verification of present vacancies, or a guarantee. Raw marks, percentile and rank are not interchangeable. If an exact year, phase or cell is not included, show the official portal rather than filling the gap from another cycle.

## Maintenance

Update scoped rule rows and source references in `public/official-exams.js`, and run `npm test`. For new personal checks add tests for both boundaries, missing evidence, a prior year and alternate categories. Commit historical statements only as validated normalized records rather than personal result PDFs. `npm test` exercises logic; the clean-clone GitHub Actions workflow runs Docker, health checks and real browser audio input with synthetic clips.
