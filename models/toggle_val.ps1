param([string]$Path)
$xl = New-Object -ComObject Excel.Application
$xl.Visible = $false; $xl.DisplayAlerts = $false
function V($ws,$a){ return $ws.Range($a).Value2 }
try {
  $wb = $xl.Workbooks.Open($Path)
  $xl.CalculateFull()
  $vd=$wb.Worksheets.Item("Validation")
  "blank: decision={0} | {1}" -f (V $vd "C24"),(V $vd "D24")
  $cells = @("C6","C7","C8","C9","C10","C11","C12","C13","C15","C16","C17","C18")
  $vals  = @(4,"Y","Y",2100,7400,18,0.65,0.5,22,6,"Y",650)
  for ($i=0; $i -lt $cells.Count; $i++) { $rg = $vd.Range([string]$cells[$i]); try { $rg.Value2 = $vals[$i] } catch { "fail " + $cells[$i] + ": " + $_.Exception.Message; $rg.Formula = [string]$vals[$i] } }
  $xl.CalculateFull()
  "examples: decision={0} | {1} | V4d={2} | WTP/ARPU={3:N3}" -f (V $vd "C24"),(V $vd "D24"),(V $vd "C14"),(V $vd "C29")
  $r = @(); foreach ($n in 6..18) { $r += "{0}={1}" -f (V $vd "A$n"),(V $vd "G$n") }; $r -join "  "
  $vd.Range("C16").Value2 = 2; $vd.Range("C7").Value2 = "N"; $xl.CalculateFull()
  "V5=2, V2=N: decision={0} | {1} | V5={2} V2={3} caveat={4}" -f (V $vd "C24"),(V $vd "D24"),(V $vd "G16"),(V $vd "G7"),(V $vd "C25")
  $vd.Range("C16").Value2 = 6; $vd.Range("C13").Value2 = 0.4; $xl.CalculateFull()
  "switch 40% of 18: V4d={0} {1} decision={2}" -f (V $vd "C14"),(V $vd "G14"),(V $vd "C24")
  $wb.Close($false)
} finally { $xl.Quit(); [System.Runtime.Interopservices.Marshal]::ReleaseComObject($xl) | Out-Null }

