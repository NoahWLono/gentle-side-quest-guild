# Effective Ventures Foundation USA’s Form 990

Effective Ventures Foundation USA Inc., EIN **47-1988398**, reported the following grants on its Form 990 for July 1, 2024 through June 30, 2025. Its filing identifies it as a 501(c)(3) corporation. We checked three of 48 domestic-organization rows in Schedule I, Part II. The exact recipient names, EINs, cash amounts, noncash amounts and purposes agree in the IRS XML and the public copy published by the filer. [Filer’s Form 990, page 1](https://ev.org/wp-content/uploads/2026/06/Effective-Ventures-Foundation-2024-Public-Disclosure-Copy-Website-version.pdf#page=1) · [Filer’s return directory](https://ev.org/evf-usa-annual-reports/) · [IRS XML archive, object 202601359349300640](https://apps.irs.gov/pub/epostcard/990/xml/2026/2026_TEOS_XML_05A.zip)

| Schedule I row | Recipient and EIN as filed | Cash | Noncash | Purpose as filed | Public copy |
|---:|---|---:|---:|---|---|
| 14 | EFFECTIVE ALTRUISM AT UCLA · 83-3762873 | $6,142 | $0 | EFFECTIVE ALTRUISM COMMUNITY BUILDING | [Page 43](https://ev.org/wp-content/uploads/2026/06/Effective-Ventures-Foundation-2024-Public-Disclosure-Copy-Website-version.pdf#page=43) |
| 15 | EFFECTIVE ALTRUISM DC · 92-0356242 | $328,083 | $0 | GENERAL NONPROFIT SUPPORT | [Page 43](https://ev.org/wp-content/uploads/2026/06/Effective-Ventures-Foundation-2024-Public-Disclosure-Copy-Website-version.pdf#page=43) |
| 16 | EFFECTIVE ALTRUISM NYC INC · 92-2159750 | $153,536 | $0 | EFFECTIVE ALTRUISM COMMUNITY BUILDING | [Page 44](https://ev.org/wp-content/uploads/2026/06/Effective-Ventures-Foundation-2024-Public-Disclosure-Copy-Website-version.pdf#page=44) |

The grantor entered “501(C)(3)” for the DC recipient and left that field blank for UCLA and NYC. A separate Form 990 filed by **Effective Altruism DC** for January 1 through December 31, 2025 confirms that organization’s name, EIN and 501(c)(3) corporation indicators. It corroborates the recipient identity. Amount, purpose and receipt of funds are distinct questions, and the amounts above come from the grantor’s filing. The UCLA and NYC identities in this audit use the grantor’s as-filed names and EINs. [DC recipient IRS archive, object 202610499349300206](https://apps.irs.gov/pub/epostcard/990/xml/2026/2026_TEOS_XML_02A.zip) · [Primary-source locators and checksums](receipt.json)

## What each row measures

The IRS instructs filers to enter “the total dollar amount of cash grants to each recipient organization or entity for the tax year.” A row can therefore cover several transfers. These records have a fiscal period and a reported purpose. The dates and number of individual payments, binding restrictions, source of the funds, and any onward grants remain unknown. The table covers the three selected recipients, with no inference about other recipients or an organization’s political positions. [IRS instructions for Schedule I, Part II, column (d)](https://www.irs.gov/instructions/i990si)

The existing Good Ventures series records paid grants reported by a separate foundation on Form 990-PF. The Effective Ventures rows report outgoing amounts on Form 990. There is no receipt tracing funds from Good Ventures to these specific expenditures. The ledger batch uses three non-additive disclosure records, keyed by the Form 990 object ID, schedule part and one-based row. It keeps cash and noncash separate, leaves transaction dates and legal grant restrictions unassigned, and supplies the filing-family key for amendment review. [Ledger batch](batch.json) · [Existing Good Ventures audit](../institutions/README.md)

## Reproduce

From the repository root, use Python 3.11 or newer, Poppler’s `pdftotext` and Info-ZIP `unzip`. Keep the source cache outside the checkout. The online command retrieves the two specific return XML members from the IRS archives, the filer’s PDF and the IRS annual index. It checks SHA-256 values for the returned XML and PDF before comparing fields. The index check verifies the two selected entries; if the live annual index has changed elsewhere, it reports the changed file hash separately. Source versions and exact member names are in the receipt. [Checker](check.py) · [IRS filing index](https://apps.irs.gov/pub/epostcard/990/xml/2026/index_2026.csv)

```sh
python3 -I audit/institutional_followup/check.py /tmp/ratcheck-ev-source --fetch-missing --check-index
python3 -I audit/institutional_followup/check.py /tmp/ratcheck-ev-source --check-index
python3 -m unittest discover -s audit/institutional_followup -p 'test_*.py'
```

The second command replays offline. The checker parses the namespace-qualified IRS fields and compares each selected row to the separate columns of the PDF’s text layout. An independent lxml/XPath read and PDF cell inspection also reproduced the selected fields. The public receipt excludes addresses, contact data, signatures and individual grant recipients. No private source cache is needed to ingest the checked batch.
