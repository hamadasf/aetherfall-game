# 0.23 whole: build, matches, cost, walk, menus, android twice
param([int]$build=1,[int]$n=6)
$r="$env:USERPROFILE\VALORYX-Unity"; $x="$r\game\Out\win\Valoryx.exe"; Remove-Item "$r\done_*.txt" -ErrorAction SilentlyContinue
if($build){ & "$r\cc.ps1"; if(-not ((Get-Content "$r\done_win.txt") -match "exit 0")){ "bad" | Out-File "$r\done_fin23.txt"; exit } }
$w=@("-screen-width","1600","-screen-height","738","-screen-fullscreen","0")
& "$r\s23.ps1" -n $n -tag j; "ok" | Out-File "$r\done_sims.txt"
$q=Start-Process $x -ArgumentList (@("-play=1","-cost=$r\cost.txt","-logFile","`"$r\cost.log`"")+$w) -PassThru; if(-not $q.WaitForExit(200000)){$q.Kill()}
$q=Start-Process $x -ArgumentList (@("-play=1","-logFile","`"$r\walk1.log`"")+$w) -PassThru; if(-not $q.WaitForExit(300000)){$q.Kill()}; "ok" | Out-File "$r\done_walk.txt"
& "$r\run3.ps1" -sims 0 -menu 1 -build 0; "ok" | Out-File "$r\done_menu.txt"
& "$r\go.ps1" Apk
& "$r\go.ps1" ApkLink
"ok" | Out-File "$r\done_fin23.txt"
