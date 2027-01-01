# matches by themselves from a copy of the game, so that the build may go on; rounds of 10
param([int]$n=9,[string]$tag="h",[string]$extra="-wit=1_1")
$r="$env:USERPROFILE\VALORYX-Unity"; $d="$r\simwin_$tag"; Remove-Item "$r\done_s23_$tag.txt" -ErrorAction SilentlyContinue
robocopy "$r\game\Out\win" $d /MIR /NFL /NDL /NJH /NJS | Out-Null; $o="$r\s23_$tag.txt"; Remove-Item $o -ErrorAction SilentlyContinue
for($k=0;$k -lt $n;$k++){ $ps=@(); for($i=0;$i -lt 10;$i++){ $ps+=Start-Process "$d\Valoryx.exe" -ArgumentList @("-batchmode","-nographics","-sim=$d\m$i.txt","-seed=$($k*100+$i*7+3)","-logFile","`"$d\m$i.log`"",$extra) -PassThru }; foreach($p in $ps){ try{ $p.PriorityClass="AboveNormal"; $p.ProcessorAffinity=[IntPtr]0xFFFF }catch{} }; foreach($p in $ps){ if(-not $p.WaitForExit(600000)){ $p.Kill() } }; for($i=0;$i -lt 10;$i++){ Get-Content "$d\m$i.txt" -ErrorAction SilentlyContinue | Out-File $o -Append -Encoding ascii; Select-String "$d\m$i.log" -Pattern "Exception" | Select -First 2 | Out-File $o -Append -Encoding ascii; Remove-Item "$d\m$i.txt" -ErrorAction SilentlyContinue } }
"ok" | Out-File "$r\done_s23_$tag.txt"

