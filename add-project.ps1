# ==============================================================================
# DesignBlendArt / BlendArt - Gestionnaire de projets (dossiers individuels)
# Usage : powershell -ExecutionPolicy Bypass -File "C:\Users\arthu\01_Perso\01_Appli\01_Blender\designblendart-site\add-project.ps1"
# ==============================================================================

[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

$rootDir     = $PSScriptRoot
$projectsDir = Join-Path $rootDir "assets\projects"
$jsonPath    = Join-Path $projectsDir "projects.json"

if (-not (Test-Path -LiteralPath $projectsDir)) {
    New-Item -ItemType Directory -Path $projectsDir -Force | Out-Null
}

function Get-Slug([string]$text) {
    $normalized = $text.ToLowerInvariant().Normalize([System.Text.NormalizationForm]::FormD)
    $noDiacritics = -join ($normalized.ToCharArray() | Where-Object {
        [System.Globalization.CharUnicodeInfo]::GetUnicodeCategory($_) -ne [System.Globalization.UnicodeCategory]::NonSpacingMark
    })
    $slug = ($noDiacritics -replace '[^a-z0-9]+', '-').Trim('-')
    if ([string]::IsNullOrWhiteSpace($slug)) {
        return "projet-" + (Get-Date -Format "yyyyMMdd-HHmmss")
    }
    return $slug
}

function Ensure-ProjectFolder([string]$slug) {
    $targetDir = Join-Path $projectsDir $slug
    if (-not (Test-Path -LiteralPath $targetDir)) {
        New-Item -ItemType Directory -Path $targetDir -Force | Out-Null
        Write-Host "[DOSSIER] Cree : assets\projects\$slug" -ForegroundColor Cyan
    }
    return $targetDir
}

function Save-ProjectsJson([array]$list) {
    $cleanList = @($list | Where-Object { $_ -ne $null -and -not [string]::IsNullOrWhiteSpace($_.title) })
    $jsonText  = ConvertTo-Json -InputObject @($cleanList) -Depth 5
    $utf8NoBom = New-Object System.Text.UTF8Encoding($false)
    [System.IO.File]::WriteAllText($jsonPath, $jsonText, $utf8NoBom)
}

function Load-ProjectsJson {
    if (-not (Test-Path -LiteralPath $jsonPath)) {
        $empty = @()
        Save-ProjectsJson $empty
        Write-Host "[INFO] Fichier assets\projects\projects.json initialise." -ForegroundColor Green
    }

    $raw = [System.IO.File]::ReadAllText($jsonPath, [System.Text.Encoding]::UTF8)
    if ([string]::IsNullOrWhiteSpace($raw)) {
        return @()
    }

    $parsed = ConvertFrom-Json -InputObject $raw
    $flat = @()
    foreach ($item in @($parsed)) {
        if ($null -ne $item.PSObject.Properties["value"] -and $item.value -is [System.Array]) {
            foreach ($sub in $item.value) {
                $flat += $sub
            }
        } elseif ($null -ne $item.title) {
            $flat += $item
        }
    }
    return @($flat)
}

function Import-AssetToProjectFolder([string]$rawInput, [string]$slug, [string]$projectFolderPath) {
    if ([string]::IsNullOrWhiteSpace($rawInput)) {
        return ""
    }

    $clean = $rawInput.Trim().Trim('"').Trim("'")

    if ($clean -match '^https?://') {
        return $clean
    }

    $resolvedProjectFolder = (Resolve-Path -LiteralPath $projectFolderPath).Path

    if (Test-Path -LiteralPath $clean) {
        $sourceFile = Get-Item -LiteralPath $clean
        if ($sourceFile.PSIsContainer) {
            return ""
        }
        $destPath = Join-Path $resolvedProjectFolder $sourceFile.Name
        if ($sourceFile.FullName -ne $destPath) {
            Copy-Item -LiteralPath $sourceFile.FullName -Destination $destPath -Force
            Write-Host "  -> Copie dans assets/projects/$slug/$($sourceFile.Name)" -ForegroundColor DarkGray
        }
        return "assets/projects/$slug/$($sourceFile.Name)"
    }

    $fileNameOnly = Split-Path (($clean -replace '\\', '/').TrimStart('./')) -Leaf
    $existingMatch = Get-ChildItem -Path $projectsDir -File -Recurse | Where-Object {
        $_.Name -eq $fileNameOnly -and $_.DirectoryName -ne $resolvedProjectFolder
    } | Select-Object -First 1

    if ($null -ne $existingMatch) {
        $destPath = Join-Path $resolvedProjectFolder $existingMatch.Name
        Move-Item -LiteralPath $existingMatch.FullName -Destination $destPath -Force
        Write-Host "  -> Deplace vers assets/projects/$slug/$($existingMatch.Name)" -ForegroundColor DarkGray
        return "assets/projects/$slug/$($existingMatch.Name)"
    }

    return "assets/projects/$slug/$fileNameOnly"
}

function Add-NewProject([array]$currentList) {
    Write-Host ""
    Write-Host "--- Nouveau projet ---" -ForegroundColor Cyan

    $title = Read-Host "1. Titre du projet"
    if ([string]::IsNullOrWhiteSpace($title)) {
        Write-Host "Titre vide : ajout annule." -ForegroundColor Yellow
        return $currentList
    }

    $slug = Get-Slug $title
    $projectFolder = Ensure-ProjectFolder $slug

    Write-Host "2. Categorie :" -ForegroundColor Cyan
    Write-Host "   [1] Low Poly & Stylized (stylized)"
    Write-Host "   [2] Motion & Procedural (motion)"
    Write-Host "   [3] Environments & Sci-Fi (environment)"
    Write-Host "   [4] Product & Brand Viz (product)"
    Write-Host "   [5] Logo & Brand Studies (logos)"
    $catChoice = Read-Host "Choisis un numero de 1 a 5 [1]"

    switch ($catChoice.Trim()) {
        "2" { $category = "motion";      $categoryLabel = "Motion & Procedural" }
        "3" { $category = "environment"; $categoryLabel = "Environments & Sci-Fi" }
        "4" { $category = "product";     $categoryLabel = "Product & Brand Viz" }
        "5" { $category = "logos";       $categoryLabel = "Logo & Brand Studies" }
        default { $category = "stylized"; $categoryLabel = "Low Poly & Stylized" }
    }

    $yearInput = Read-Host "3. Annee [2026]"
    $year = if ([string]::IsNullOrWhiteSpace($yearInput)) { "2026" } else { $yearInput.Trim() }

    $engineInput = Read-Host "4. Moteur de rendu [Cycles X]"
    $engine = if ([string]::IsNullOrWhiteSpace($engineInput)) { "Cycles X" } else { $engineInput.Trim() }

    Write-Host "5. Fichiers du projet (glisse-depose ou tape le nom -> ranges dans assets/projects/$slug/) :" -ForegroundColor Cyan
    $imageRaw = Read-Host "   Image principale (.png / .jpg) [Entree = aucun]"
    $compareRaw = Read-Host "   Image secondaire / wireframe [Entree = aucun]"
    $videoRaw = Read-Host "   Video (.mp4 / .webm) [Entree = aucun]"
    $modelRaw = Read-Host "   Modele 3D (.glb) [Entree = aucun]"

    $imagePath = Import-AssetToProjectFolder $imageRaw $slug $projectFolder
    $comparePath = Import-AssetToProjectFolder $compareRaw $slug $projectFolder
    $videoPath = Import-AssetToProjectFolder $videoRaw $slug $projectFolder
    $modelPath = Import-AssetToProjectFolder $modelRaw $slug $projectFolder

    $compareLabel = ""
    if (-not [string]::IsNullOrWhiteSpace($comparePath)) {
        $cmpInput = Read-Host "   Libelle image secondaire [Wireframe / Topologie]"
        $compareLabel = if ([string]::IsNullOrWhiteSpace($cmpInput)) { "Wireframe / Topologie" } else { $cmpInput.Trim() }
    }

    $summary = Read-Host "6. Resume court (1 phrase)"
    if ([string]::IsNullOrWhiteSpace($summary)) {
        $summary = "Creation 3D realisee sous Blender."
    }

    $description = Read-Host "7. Description detaillee [Entree = identique au resume]"
    if ([string]::IsNullOrWhiteSpace($description)) {
        $description = $summary
    }

    $techNotes = Read-Host "8. Notes techniques [Blender / Cycles]"
    if ([string]::IsNullOrWhiteSpace($techNotes)) {
        $techNotes = "Modelisation, eclairage et rendu sous Blender."
    }

    $toolsRaw = Read-Host "9. Outils / tags separes par des virgules [Blender, Cycles]"
    $tools = if ([string]::IsNullOrWhiteSpace($toolsRaw)) {
        @("Blender", "Cycles")
    } else {
        @($toolsRaw.Split(",") | ForEach-Object { $_.Trim() } | Where-Object { -not [string]::IsNullOrWhiteSpace($_) })
    }

    $posInput = Read-Host "10. Placer en tete de liste ? (o/n) [o]"
    $prepend = -not ($posInput -match '^(n|non)$')

    $newItem = [PSCustomObject]@{
        id            = $slug
        title         = $title.Trim()
        category      = $category
        categoryLabel = $categoryLabel
        year          = $year
        engine        = $engine
        image         = $imagePath
        compareImage  = $comparePath
        compareLabel  = $compareLabel
        model         = $modelPath
        video         = $videoPath
        summary       = $summary.Trim()
        description   = $description.Trim()
        techNotes     = $techNotes.Trim()
        tools         = $tools
    }

    Write-Host "[OK] Dossier pret : $projectFolder" -ForegroundColor Green

    if ($prepend) {
        return @($newItem) + @($currentList)
    }
    return @($currentList) + @($newItem)
}

function List-Projects([array]$currentList) {
    Write-Host ""
    Write-Host "--- Projets enregistres ($($currentList.Count)) ---" -ForegroundColor Cyan
    for ($i = 0; $i -lt $currentList.Count; $i++) {
        $p = $currentList[$i]
        $tags = @()
        if ($p.video) { $tags += "VIDEO" }
        if ($p.compareImage) { $tags += "SLIDER" }
        if ($p.model) { $tags += "GLB" }
        if (-not $p.video -and $p.image) { $tags += "IMAGE" }
        $mediaType = if ($tags.Count -gt 0) { $tags -join "+" } else { "VIDE" }
        Write-Host ("  [{0}] {1} ({2} - {3})" -f ($i + 1), $p.title, $p.categoryLabel, $mediaType)
    }
}

function Remove-Projects([array]$currentList) {
    List-Projects $currentList

    $subFolders = @(Get-ChildItem -Path $projectsDir -Directory -ErrorAction SilentlyContinue)
    if ($subFolders.Count -gt 0) {
        Write-Host ""
        Write-Host "--- Dossiers presents dans assets\projects ---" -ForegroundColor DarkCyan
        for ($d = 0; $d -lt $subFolders.Count; $d++) {
            Write-Host ("  [D{0}] {1}" -f ($d + 1), $subFolders[$d].Name)
        }
    }

    $choice = Read-Host "Numeros a supprimer (ex: 1, 3 ou D1, D2 ; Entree = annuler)"
    if ([string]::IsNullOrWhiteSpace($choice)) { return $currentList }

    $deleteFolderInput = Read-Host "Supprimer aussi les dossiers correspondants sur le disque ? (o/n) [o]"
    $deleteFolders = -not ($deleteFolderInput -match '^(n|non)$')

    $tokens = @($choice.Split(",") | ForEach-Object { $_ -split '\s+' } | ForEach-Object { $_.Trim() } | Where-Object { -not [string]::IsNullOrWhiteSpace($_) })

    $indicesToRemove = New-Object System.Collections.Generic.HashSet[int]
    $foldersToRemove = New-Object System.Collections.Generic.HashSet[string]

    foreach ($token in $tokens) {
        if ($token -match '^[dD](\d+)$') {
            $dIdx = [int]$matches[1]
            if ($dIdx -ge 1 -and $dIdx -le $subFolders.Count) {
                $targetFolderName = $subFolders[$dIdx - 1].Name
                [void]$foldersToRemove.Add($targetFolderName)
                for ($i = 0; $i -lt $currentList.Count; $i++) {
                    $pSlug = if ($currentList[$i].id) { $currentList[$i].id } else { Get-Slug $currentList[$i].title }
                    if ($pSlug -eq $targetFolderName) {
                        [void]$indicesToRemove.Add($i)
                    }
                }
            } else {
                Write-Host "Numero de dossier invalide : $token" -ForegroundColor Yellow
            }
        } else {
            $num = 0
            if ([int]::TryParse($token, [ref]$num) -and $num -ge 1 -and $num -le $currentList.Count) {
                $zeroIdx = $num - 1
                [void]$indicesToRemove.Add($zeroIdx)
                $proj = $currentList[$zeroIdx]
                $slug = if ($proj.id) { $proj.id } else { Get-Slug $proj.title }
                [void]$foldersToRemove.Add($slug)
            } else {
                Write-Host "Numero invalide ignore : $token" -ForegroundColor Yellow
            }
        }
    }

    if ($deleteFolders -and $foldersToRemove.Count -gt 0) {
        foreach ($folderName in $foldersToRemove) {
            $fullFolderPath = Join-Path $projectsDir $folderName
            if (Test-Path -LiteralPath $fullFolderPath) {
                Remove-Item -LiteralPath $fullFolderPath -Recurse -Force
                Write-Host "[DOSSIER SUPPRIME] assets\projects\$folderName" -ForegroundColor Red
            }
        }
    }

    $remaining = @()
    for ($i = 0; $i -lt $currentList.Count; $i++) {
        if (-not $indicesToRemove.Contains($i)) {
            $remaining += $currentList[$i]
        } else {
            Write-Host "[OK] Projet retire du JSON : $($currentList[$i].title)" -ForegroundColor Green
        }
    }

    return $remaining
}

# ==============================================================================
# PROGRAMME PRINCIPAL
# ==============================================================================
$projects = Load-ProjectsJson

Write-Host ""
Write-Host "=== DesignBlendArt / BlendArt - Gestionnaire de Projets ===" -ForegroundColor Cyan
Write-Host "  [1] Ajouter un projet"
Write-Host "  [2] Lister les projets"
Write-Host "  [3] Supprimer un ou plusieurs projets / dossiers"
$action = Read-Host "Que veux-tu faire ? [1]"

switch ($action.Trim()) {
    "2" {
        List-Projects $projects
    }
    "3" {
        $projects = Remove-Projects $projects
        Save-ProjectsJson $projects
        Write-Host ""
        Write-Host "[OK] assets\projects\projects.json mis a jour ($($projects.Count) projet(s) restant(s))." -ForegroundColor Green
    }
    default {
        $projects = Add-NewProject $projects
        Save-ProjectsJson $projects
        Write-Host ""
        Write-Host "[OK] assets\projects\projects.json mis a jour ($($projects.Count) projet(s) au total)." -ForegroundColor Green
    }
}

Write-Host ""
Read-Host "Appuie sur Entree pour fermer cette fenetre..."