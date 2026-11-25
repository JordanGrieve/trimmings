# Financial model build scripts

Regenerates `reports/Upsell app 24 month model v3.xlsx`.

1. Build (writes formulas only, values are not yet calculated):
   `python -I models/build_v3.py "reports/Upsell app 24 month model v3.xlsx"`
   Needs `openpyxl`. Also writes a `.rows.json` row map next to the output.
2. Recalculate: open the file in Excel and save it (openpyxl can't calculate formulas).
   Optional: `powershell -File models/toggle3.ps1 -Path "<absolute path to .xlsx>"` runs the toggle tests through Excel COM without saving.
3. Check for formula errors:
   `python -I models/check.py "reports/Upsell app 24 month model v3.xlsx"`

`toggle_val.ps1` tests the Validation sheet's BUILD / DON'T BUILD switching.
Edit default assumptions in `build_v3.py` (or just change the yellow input cells in Excel).
