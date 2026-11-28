<#
  Glass Mode for Firefox: installer and remover for Windows.

  Double-click install-windows.cmd to add Glass Mode, or remove-windows.cmd to take it out.
  Both run this script. It changes two files in your Firefox profile and nothing else:

    chrome\userChrome.css  Glass Mode goes in between two marker lines, after anything
                           already there. A copy of an existing file is kept first.
    user.js                One line turns on Firefox's setting for userChrome.css
                           (toolkit.legacyUserProfileCustomizations.stylesheets).

  Removing takes out only what this script added.

  Options, for running it by hand:
    -Remove              take Glass Mode out
    -ProfilePath <dir>   use this profile folder instead of Firefox's default profile
    -FirefoxDataDir <dir> where Firefox keeps profiles.ini (normally %APPDATA%\Mozilla\Firefox)
#>
param(
  [switch]$Remove,
  [string]$ProfilePath,
  [string]$FirefoxDataDir = (Join-Path $env:APPDATA 'Mozilla\Firefox')
)

$ErrorActionPreference = 'Stop'

$Begin = '/* >>> Frutiger Aero Glass Mode: added by install-windows.cmd, taken out by remove-windows.cmd >>> */'
$End = '/* <<< Frutiger Aero Glass Mode <<< */'
$Header = 'FRUTIGER AERO GLASS MODE FOR FIREFOX'
$PrefPattern = '^\s*user_pref\(\s*"toolkit\.legacyUserProfileCustomizations\.stylesheets"\s*,\s*(true|false)\s*\)'
$PrefMark = '// Frutiger Aero Glass Mode'
$PrefLine = 'user_pref("toolkit.legacyUserProfileCustomizations.stylesheets", true); ' + $PrefMark
$NL = "`r`n"
$Utf8 = New-Object System.Text.UTF8Encoding($false)

function Write-Step([string]$Text) { Write-Host ('  - ' + $Text) }

function Stop-WithMessage([string]$Text) {
  Write-Host ''
  Write-Host $Text -ForegroundColor Yellow
  exit 1
}

function Read-IniFile([string]$File) {
  $data = [ordered]@{}
  $section = $null
  foreach ($line in [IO.File]::ReadAllLines($File)) {
    $t = $line.Trim()
    if ($t -match '^\[(.+)\]$') { $section = $Matches[1]; $data[$section] = @{} }
    elseif ($section -and $t -match '^([^=;#]+)=(.*)$') { $data[$section][$Matches[1].Trim()] = $Matches[2].Trim() }
  }
  return $data
}

function Resolve-ProfileFolder([string]$Path) {
  if ([IO.Path]::IsPathRooted($Path)) { return $Path }
  return (Join-Path $FirefoxDataDir ($Path -replace '/', '\'))
}

# The profiles Firefox opens by default: one per Firefox installed (release, Developer Edition, Nightly).
function Get-DefaultProfiles {
  $profilesIni = Join-Path $FirefoxDataDir 'profiles.ini'
  $installsIni = Join-Path $FirefoxDataDir 'installs.ini'
  if (-not (Test-Path -LiteralPath $profilesIni)) { return @() }
  $profiles = Read-IniFile $profilesIni
  $names = @{}
  foreach ($key in $profiles.Keys) {
    $s = $profiles[$key]
    if ($key -like 'Profile*' -and $s.Path) { $names[(Resolve-ProfileFolder $s.Path).ToLower()] = $s.Name }
  }
  $found = New-Object System.Collections.Generic.List[object]
  $add = {
    param($Path)
    $dir = Resolve-ProfileFolder $Path
    if (-not (Test-Path -LiteralPath $dir)) { return }
    foreach ($f in $found) { if ($f.Dir -ieq $dir) { return } }
    $name = $names[$dir.ToLower()]
    if (-not $name) { $name = Split-Path $dir -Leaf }
    $found.Add([pscustomobject]@{ Name = $name; Dir = $dir })
  }
  if (Test-Path -LiteralPath $installsIni) {
    $installs = Read-IniFile $installsIni
    foreach ($key in $installs.Keys) { if ($installs[$key].Default) { & $add $installs[$key].Default } }
  }
  foreach ($key in $profiles.Keys) {
    if ($key -like 'Install*' -and $profiles[$key].Default) { & $add $profiles[$key].Default }
  }
  # Older Firefox setups only mark a default profile in profiles.ini
  if ($found.Count -eq 0) {
    foreach ($key in $profiles.Keys) {
      $s = $profiles[$key]
      if ($key -like 'Profile*' -and $s.Path -and $s.Default -eq '1') { & $add $s.Path }
    }
  }
  if ($found.Count -eq 0) {
    foreach ($key in $profiles.Keys) {
      $s = $profiles[$key]
      if ($key -like 'Profile*' -and $s.Path) { & $add $s.Path }
    }
  }
  return $found.ToArray()
}

# Firefox keeps parent.lock open and locked while it uses a profile.
function Test-ProfileInUse([string]$Dir) {
  $lock = Join-Path $Dir 'parent.lock'
  if (-not (Test-Path -LiteralPath $lock)) { return $false }
  try { $s = [IO.File]::Open($lock, 'Open', 'Read', 'None'); $s.Close(); return $false }
  catch { return $true }
}

function Read-TextFile([string]$File) {
  if (-not (Test-Path -LiteralPath $File)) { return $null }
  return [IO.File]::ReadAllText($File)
}

function Write-TextFile([string]$File, [string]$Text) { [IO.File]::WriteAllText($File, $Text, $Utf8) }

function Save-Backup([string]$File) {
  $copy = $File + '.backup-' + (Get-Date -Format 'yyyyMMdd-HHmmss')
  Copy-Item -LiteralPath $File -Destination $copy
  return (Split-Path $copy -Leaf)
}

function Get-Normalized([string]$Text) { return ($Text -replace "`r`n", "`n").Trim() }

# Takes out every marked Glass Mode block, with the line break around it that the installer added.
function Remove-MarkedBlock([string]$Text) {
  while ($true) {
    $s = $Text.IndexOf($Begin)
    if ($s -lt 0) { return $Text }
    $e = $Text.IndexOf($End, $s)
    if ($e -lt 0) { return $null }
    $e += $End.Length
    if ($Text.Substring($e).StartsWith("`r`n")) { $e += 2 } elseif ($Text.Substring($e).StartsWith("`n")) { $e += 1 }
    if ($s -ge 2 -and $Text.Substring($s - 2, 2) -eq "`r`n") { $s -= 2 } elseif ($s -ge 1 -and $Text[$s - 1] -eq "`n") { $s -= 1 }
    $Text = $Text.Substring(0, $s) + $Text.Substring($e)
  }
}

# --- Which profile
Write-Host ''
Write-Host 'Frutiger Aero Glass Mode for Firefox' -ForegroundColor Cyan

if ($ProfilePath) {
  if (-not (Test-Path -LiteralPath $ProfilePath)) { Stop-WithMessage "There is no folder at $ProfilePath." }
  $target = [pscustomobject]@{ Name = (Split-Path $ProfilePath -Leaf); Dir = (Resolve-Path -LiteralPath $ProfilePath).Path }
} else {
  $choices = @(Get-DefaultProfiles)
  if ($choices.Count -eq 0) {
    Stop-WithMessage 'No Firefox profile was found. Open Firefox once, close it, and run this again.'
  }
  if ($choices.Count -eq 1) {
    $target = $choices[0]
  } else {
    Write-Host ''
    Write-Host 'More than one Firefox is set up on this computer. Which profile?'
    for ($i = 0; $i -lt $choices.Count; $i++) { Write-Host ('  ' + ($i + 1) + ') ' + $choices[$i].Name + '   ' + $choices[$i].Dir) }
    $answer = Read-Host 'Number'
    $n = 0
    if (-not [int]::TryParse($answer, [ref]$n) -or $n -lt 1 -or $n -gt $choices.Count) { Stop-WithMessage 'Nothing was changed.' }
    $target = $choices[$n - 1]
  }
}

Write-Host ('Profile: ' + $target.Name + '  (' + $target.Dir + ')')
Write-Host ''

$chromeDir = Join-Path $target.Dir 'chrome'
$cssFile = Join-Path $chromeDir 'userChrome.css'
$userJs = Join-Path $target.Dir 'user.js'
$current = Read-TextFile $cssFile

if (-not $Remove) {
  # --- Install
  $source = Join-Path $PSScriptRoot 'userChrome.css'
  if (-not (Test-Path -LiteralPath $source)) { Stop-WithMessage "userChrome.css is missing. Keep it in the same folder as this script ($PSScriptRoot)." }
  $css = ([IO.File]::ReadAllText($source) -replace "`r?`n", $NL).TrimEnd()
  $block = $Begin + $NL + $css + $NL + $End + $NL

  if ($null -eq $current -or $current.Trim().Length -eq 0) {
    if (-not (Test-Path -LiteralPath $chromeDir)) { New-Item -ItemType Directory -Path $chromeDir | Out-Null }
    Write-TextFile $cssFile $block
    Write-Step 'Added Glass Mode as chrome\userChrome.css'
  } elseif ($current.Contains($Begin)) {
    $rest = Remove-MarkedBlock $current
    if ($null -eq $rest) { Stop-WithMessage "chrome\userChrome.css has a Glass Mode start line but no end line. Nothing was changed. Fix or delete the file and run this again." }
    $backup = Save-Backup $cssFile
    $s = $current.IndexOf($Begin)
    $e = $current.IndexOf($End, $s) + $End.Length
    if ($current.Substring($e).StartsWith("`r`n")) { $e += 2 } elseif ($current.Substring($e).StartsWith("`n")) { $e += 1 }
    Write-TextFile $cssFile ($current.Substring(0, $s) + $block + $current.Substring($e))
    Write-Step "Updated Glass Mode in chrome\userChrome.css (the old file is kept as $backup)"
  } elseif ((Get-Normalized $current) -eq (Get-Normalized $css)) {
    # A copy put there by hand: swap it for the marked version so remove-windows.cmd can find it
    Write-TextFile $cssFile $block
    Write-Step 'Glass Mode was already copied in by hand; marked it so it can be removed later'
  } elseif ($current.Contains($Header)) {
    Stop-WithMessage "chrome\userChrome.css already holds Glass Mode, copied in by hand next to other changes. Nothing was changed. Take the Glass Mode part out of that file and run this again."
  } else {
    $backup = Save-Backup $cssFile
    $sep = ''
    if (-not $current.EndsWith("`n")) { $sep = $NL }
    Write-TextFile $cssFile ($current + $sep + $NL + $block)
    Write-Step "Added Glass Mode after your own changes in chrome\userChrome.css (the old file is kept as $backup)"
  }

  $lines = @()
  if (Test-Path -LiteralPath $userJs) { $lines = @([IO.File]::ReadAllLines($userJs)) }
  $on = @($lines | Where-Object { $_ -match $PrefPattern -and $Matches[1] -eq 'true' })
  if ($on.Count -gt 0) {
    Write-Step "Firefox's setting for userChrome.css was already on in user.js"
  } else {
    $off = @($lines | Where-Object { $_ -match $PrefPattern })
    $kept = @($lines | Where-Object { $_ -notmatch $PrefPattern })
    Write-TextFile $userJs (((@($kept) + $PrefLine) -join $NL) + $NL)
    if ($off.Count -gt 0) { Write-Step "Turned on Firefox's setting for userChrome.css in user.js (it was set to off there)" }
    else { Write-Step "Turned on Firefox's setting for userChrome.css (one line in user.js)" }
  }

  Write-Host ''
  if (Test-ProfileInUse $target.Dir) {
    Write-Host 'Done. Firefox is open: close it completely (every window) and open it again.' -ForegroundColor Green
  } else {
    Write-Host 'Done. Open Firefox to see it.' -ForegroundColor Green
  }
  Write-Host 'Glass Mode shows only while the Frutiger Aero Blue & Night theme is on.'
  Write-Host 'If you loaded the theme with Load Temporary Add-on, load it again after Firefox restarts.'
} else {
  # --- Remove
  if ($null -eq $current) {
    Write-Step 'There is no chrome\userChrome.css, so there was no Glass Mode to take out'
  } elseif ($current.Contains($Begin)) {
    $rest = Remove-MarkedBlock $current
    if ($null -eq $rest) { Stop-WithMessage "chrome\userChrome.css has a Glass Mode start line but no end line. Nothing was changed. Fix or delete the file by hand." }
    if ($rest.Trim().Length -eq 0) {
      Remove-Item -LiteralPath $cssFile
      Write-Step 'Deleted chrome\userChrome.css (it held only Glass Mode)'
    } else {
      $backup = Save-Backup $cssFile
      Write-TextFile $cssFile $rest
      Write-Step "Took Glass Mode out of chrome\userChrome.css and left your own changes (the old file is kept as $backup)"
    }
  } elseif ((Get-Normalized $current) -eq (Get-Normalized ([IO.File]::ReadAllText((Join-Path $PSScriptRoot 'userChrome.css'))))) {
    Remove-Item -LiteralPath $cssFile
    Write-Step 'Deleted chrome\userChrome.css (it was the Glass Mode file, copied in by hand)'
  } elseif ($current.Contains($Header)) {
    Stop-WithMessage "chrome\userChrome.css holds Glass Mode copied in by hand next to other changes, so it can't be taken out safely here. Nothing was changed. Delete the Glass Mode part of that file by hand."
  } else {
    Write-Step 'chrome\userChrome.css has no Glass Mode in it; left it alone'
  }

  if (Test-Path -LiteralPath $userJs) {
    $lines = @([IO.File]::ReadAllLines($userJs))
    $kept = @($lines | Where-Object { -not ($_ -match $PrefPattern -and $_.Contains($PrefMark)) })
    if ($kept.Count -ne $lines.Count) {
      if ((($kept -join '').Trim()).Length -eq 0) {
        Remove-Item -LiteralPath $userJs
        Write-Step 'Deleted user.js (it held only the Glass Mode line)'
      } else {
        Write-TextFile $userJs (($kept -join $NL) + $NL)
        Write-Step 'Took the Glass Mode line out of user.js'
      }
    }
  }

  Write-Host ''
  if (Test-ProfileInUse $target.Dir) {
    Write-Host 'Done. Firefox is open: close it completely (every window) and open it again.' -ForegroundColor Green
  } else {
    Write-Host 'Done.' -ForegroundColor Green
  }
  Write-Host "Firefox's userChrome.css setting stays on; it does nothing without the file."
  Write-Host 'To turn it off too, set toolkit.legacyUserProfileCustomizations.stylesheets to false in about:config.'
}
