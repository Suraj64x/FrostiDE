# Gives every Antigravity IDE shortcut the SMOKiE iDE icon. Undo: set-icon.ps1 -Undo
param([switch]$Undo)
$ErrorActionPreference = 'Stop'
$src = "$PSScriptRoot\smokie-ide.ico", "$PSScriptRoot\..\icon\smokie-ide.ico" | Where-Object { Test-Path $_ } | Select-Object -First 1
$dir = "$env:USERPROFILE\.antigravity-ide\smokie"; $exe = "$env:LOCALAPPDATA\Programs\Antigravity IDE\Antigravity IDE.exe"
$ico = "$dir\smokie-ide-" + (Get-FileHash $src).Hash.Substring(0, 8) + '.ico'   # new name per design: Windows caches icons by path
New-Item -ItemType Directory -Force $dir | Out-Null
if (-not (Test-Path $ico)) { Copy-Item $src $ico }
$sh = New-Object -ComObject WScript.Shell; $n = 0
$dirs = "$env:APPDATA\Microsoft\Windows\Start Menu\Programs", "$env:APPDATA\Microsoft\Internet Explorer\Quick Launch\User Pinned\TaskBar", [Environment]::GetFolderPath('Desktop')
foreach ($f in Get-ChildItem $dirs -Filter *.lnk -Recurse -ErrorAction SilentlyContinue) {
    $l = $sh.CreateShortcut($f.FullName)
    if ($l.TargetPath -ne $exe) { continue }
    $l.IconLocation = if ($Undo) { "$exe,0" } else { "$ico,0" }
    $l.Save(); $n++
}
ie4uinit.exe -show
"shortcuts updated: $n"
