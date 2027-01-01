# 0.23: build, pictures of the six, the first lesson, rules
param([int]$build=1,[string]$by="orun,ziren,liora,lotara,aldren,neris",[int]$les=1,[int]$rules=0)
$r="$env:USERPROFILE\VALORYX-Unity"; $x="$r\game\Out\win\Valoryx.exe"; foreach($t in "win","n17","pics","rules","k23"){ Remove-Item "$r\done_$t.txt" -ErrorAction SilentlyContinue }
if($build){ & "$r\n17.ps1" -by $by -ends 0; if(-not ((Get-Content "$r\done_win.txt") -match "exit 0")){ "bad" | Out-File "$r\done_k23.txt"; exit } }
$w=@("-screen-width","1600","-screen-height","738","-screen-fullscreen","0")
if($les){ New-Item -ItemType Directory -Force "$r\lesson" | Out-Null; Remove-Item "$r\lesson\*" -ErrorAction SilentlyContinue; $q=Start-Process $x -ArgumentList (@("-play=0","-lesson=$r\lesson","-seed=9","-logFile","`"$r\lesson.log`"")+$w) -PassThru; if(-not $q.WaitForExit(300000)){$q.Kill()}; Remove-Item "$r\c23.zip" -ErrorAction SilentlyContinue; Compress-Archive "$r\lesson" "$r\c23.zip" }
"ok" | Out-File "$r\done_pics.txt"
if($rules){ Remove-Item "$r\rule\*" -ErrorAction SilentlyContinue; $q=Start-Process $x -ArgumentList (@("-play=1","-rule=$r\rule","-seed=9","-logFile","`"$r\rule.log`"")+$w) -PassThru; if(-not $q.WaitForExit(600000)){$q.Kill()}; "ok" | Out-File "$r\done_rules.txt" }
"ok" | Out-File "$r\done_k23.txt"
