param([string]$m="Win")
$r="$env:USERPROFILE\VALORYX-Unity"; $n=$m.ToLower()
$p=Start-Process "C:\Program Files\Unity\Hub\Editor\6000.7.1f1\Editor\Unity.exe" -ArgumentList "-batchmode","-quit","-buildTarget",$(if($m -eq "Apk"){"Android"}else{"Win64"}),"-projectPath","`"$r\game`"","-executeMethod","Build.$m","-logFile","`"$r\$n.log`"" -PassThru; $p.WaitForExit()
if($m -eq "Win" -and $p.ExitCode -eq 0){ Remove-Item "$r\shots\*" -ErrorAction SilentlyContinue; $q=Start-Process "$r\game\Out\win\Valoryx.exe" -ArgumentList "-shots=$r\shots","-screen-width","1600","-screen-height","738","-screen-fullscreen","0","-logFile","`"$r\play.log`"" -PassThru; if(-not $q.WaitForExit(60000)){ $q.Kill() } }
"$n exit $($p.ExitCode) $(Get-Date)" | Out-File "$r\done_$n.txt"
