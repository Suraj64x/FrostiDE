# Per-user install of the combined "Nightcoal Code" font (no admin needed).
# The file name carries a content hash: Windows caches fonts by path, so reusing a path leaves a stale, unreadable entry.
$ErrorActionPreference = 'Stop'
$src = "$PSScriptRoot\fonts", "$PSScriptRoot\..\fonts" | Where-Object { Test-Path $_ } | Select-Object -First 1
$dst = Join-Path $env:LOCALAPPDATA 'Microsoft\Windows\Fonts'
$reg = 'HKCU:\Software\Microsoft\Windows NT\CurrentVersion\Fonts'
New-Item -ItemType Directory -Force $dst | Out-Null   # a fresh Windows account has neither
if (-not (Test-Path $reg)) { New-Item $reg -Force | Out-Null }
Add-Type -Namespace W -Name F -MemberDefinition @'
[DllImport("gdi32.dll", CharSet = CharSet.Unicode)] public static extern int AddFontResourceW(string f);
[DllImport("gdi32.dll", CharSet = CharSet.Unicode)] public static extern bool RemoveFontResourceW(string f);
[DllImport("user32.dll")] public static extern IntPtr SendMessageTimeout(IntPtr h, uint m, IntPtr w, IntPtr l, uint f, uint t, out IntPtr r);
'@
$keep = @()
foreach ($s in 'Regular', 'Italic', 'BoldItalic') {
    $from = Join-Path $src "NightcoalCode-$s.ttf"
    $to = Join-Path $dst ("NightcoalCode-$s-" + (Get-FileHash $from).Hash.Substring(0, 8) + '.ttf')
    $keep += $to
    if (-not (Test-Path $to)) { Copy-Item $from $to }
    Set-ItemProperty $reg "Nightcoal Code $s (TrueType)" $to
}
foreach ($old in Get-ChildItem $dst -Filter 'NightcoalCode*.ttf' | Where-Object { $keep -notcontains $_.FullName }) {
    while ([W.F]::RemoveFontResourceW($old.FullName)) { }
    try { Remove-Item $old.FullName -Force } catch { "still in use, left behind: $($old.Name)" }
}
foreach ($f in $keep) { if ([W.F]::AddFontResourceW($f) -lt 1) { throw "Windows rejected $f" } }
$r = [IntPtr]::Zero
[void][W.F]::SendMessageTimeout([IntPtr]0xffff, 0x1D, [IntPtr]::Zero, [IntPtr]::Zero, 2, 1000, [ref]$r)  # WM_FONTCHANGE
'INSTALLED: ' + (($keep | Split-Path -Leaf) -join ', ')
