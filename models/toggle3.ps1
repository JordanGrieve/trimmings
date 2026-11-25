param([string]$Path)
$xl = New-Object -ComObject Excel.Application
$xl.Visible = $false; $xl.DisplayAlerts = $false
function V($ws,$a){ return $ws.Range($a).Value2 }
try {
  $wb = $xl.Workbooks.Open($Path)
  $xl.CalculateFull()
  $in = $wb.Worksheets.Item("Inputs"); $mm = $wb.Worksheets.Item("Monthly Model"); $sv=$wb.Worksheets.Item("Sensitivity"); $vd=$wb.Worksheets.Item("Validation")
  $map = [ordered]@{"Pessimistic"="Scen_Pessimistic";"Base (revised)"="Scen_Base";"Stretch"="Scen_Stretch";"Original plan"="Scen_Original"}
  "--- 1. scenario selector: Monthly Model vs Scen_* (cpbf / mrr24 / cum after tax)"
  foreach ($s in $map.Keys) {
    $in.Range("B4").Value2 = $s; $xl.CalculateFull()
    $sc = $wb.Worksheets.Item($map[$s])
    "{0}: MM {1:N0} / {2:N0} / {3:N0} | Scen {4:N0} / {5:N0} / {6:N0}" -f $s,(V $mm "B154"),(V $mm "B138"),(V $mm "B160"),(V $sc "B154"),(V $sc "B138"),(V $sc "B160")
  }
  $in.Range("B4").Value2 = "Base (revised)"
  "--- 2. pricing model switch (Base)"
  foreach ($m in @("Flat (Abakira-style)","Tiered (old)","Usage % (net, capped)")) {
    $in.Range("B5").Value2 = $m; $xl.CalculateFull()
    "{0}: mature ARPU={1:N2} ARPU m24={2:N2} MRR24={3:N0} cpbf={4:N0} late-refund 24m={5:N0}; Original cpbf={6:N0}" -f $m,(V $mm "B165"),(V $mm "Z78"),(V $mm "B138"),(V $mm "B154"),(V $mm "AA96"),(V $wb.Worksheets.Item("Scen_Original") "B154")
  }
  "--- 3. cap input"
  $in.Range("B7").Value2 = 149; $xl.CalculateFull()
  "cap 149: Base ARPU={0:N2} cpbf={1:N0} (Sens cap149 case={2:N0})" -f (V $mm "B165"),(V $mm "B154"),(V $sv "G24")
  $in.Range("B7").Value2 = 49; $xl.CalculateFull()
  "cap 49: Base ARPU={0:N2} cpbf={1:N0} (Sens cap49 case={2:N0}); Sens cap149 case still={3:N0}" -f (V $mm "B165"),(V $mm "B154"),(V $sv "G26"),(V $sv "G24")
  $in.Range("B7").Value2 = 79; $xl.CalculateFull()
  "--- 4. tax: salary off"
  $in.Range("B6").Value2 = "No"
  foreach ($s in @("Stretch","Original plan","Base (revised)")) {
    $in.Range("B4").Value2 = $s; $xl.CalculateFull()
    "{0}: yr1 profit={1:N0} yr2 profit={2:N0} lossbf yr2={3:N0} taxable yr2={4:N0} tax yr2 GBP={5:N2} tax24 USD={6:N0} cpbf={7:N0} after tax={8:N0}" -f $s,(V $mm "N115"),(V $mm "Z115"),(V $mm "Z116"),(V $mm "Z117"),(V $mm "Z119"),(V $mm "B159"),(V $mm "B154"),(V $mm "B160")
  }
  "--- 4b. force marginal-relief band: Stretch, salary off, lower limit 10,000"
  $in.Range("B4").Value2 = "Stretch"; $in.Range("B77").Value2 = 10000; $xl.CalculateFull()
  "taxable yr2 USD={0:N2} fx={1} tax GBP={2:N4}" -f (V $mm "Z117"),(V $in "B41"),(V $mm "Z119")
  $in.Range("B77").Value2 = 50000
  $in.Range("B6").Value2 = "Yes"; $in.Range("B4").Value2 = "Base (revised)"; $xl.CalculateFull()
  "--- 5. support: Base months 13-24 paying / hired / hours / support cost"
  $cols = @("O","P","Q","R","S","T","U","V","W","X","Y","Z")
  foreach ($c in $cols) { "{0}: paying={1:N1} hired={2} hrs={3:N1} cost={4:N0}" -f $c,(V $mm "${c}76"),(V $mm "${c}88"),(V $mm "${c}87"),(V $mm "${c}102") }
  "--- 6. sensitivity on Stretch"
  $sv.Range("B4").Value2 = "Stretch"; $xl.CalculateFull()
  "Sens baseline cpbf={0:N0} vs Scen_Stretch={1:N0}; cap49={2:N0}; flat={3:N0}; salary OFF after tax={4:N0}" -f (V $sv "G8"),(V $wb.Worksheets.Item("Scen_Stretch") "B154"),(V $sv "G26"),(V $sv "G27"),(V $sv "I23")
  $sv.Range("B4").Value2 = "Base (revised)"; $xl.CalculateFull()
  "--- 7. Validation"
  "blank: decision={0} | {1}" -f (V $vd "C24"),(V $vd "D24")
  $vals = @{6=4;7="Y";8="Y";9=2100;10=7400;11=18;12=0.65;13=0.5;15=22;16=6;17="Y";18=650}
  foreach ($k in $vals.Keys) { $vd.Range("C$k").Value2 = $vals[$k] }
  $xl.CalculateFull()
  "examples: decision={0} | {1} | V4d={2} | WTP/ARPU={3:N3}" -f (V $vd "C24"),(V $vd "D24"),(V $vd "C14"),(V $vd "C29")
  $vd.Range("C16").Value2 = 2; $vd.Range("C7").Value2 = "N"; $xl.CalculateFull()
  "V5=2, V2=N: decision={0} | {1} | V5={2} V2={3} caveat={4}" -f (V $vd "C24"),(V $vd "D24"),(V $vd "G16"),(V $vd "G7"),(V $vd "C25")
  $wb.Close($false)
} finally { $xl.Quit(); [System.Runtime.Interopservices.Marshal]::ReleaseComObject($xl) | Out-Null }

