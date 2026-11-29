# ==============================================================================
# DesignBlendArt / BlendArt - Assistant simplifie de gestion des projets
# ==============================================================================

[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

$rootDir     = $PSScriptRoot
$projectsDir = Join-Path $rootDir "assets\projects"
$jsonPath    = Join-Path $projectsDir "projects.json"

if (-not (Test-Path $projectsDir)) {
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

function Save-ProjectsJson([array]$list) {
    $cleanList = @($list | Where-Object { $_ -ne $null -and -not [string]::IsNullOrWhiteSpace($_.title) })
    $jsonText  = ConvertTo-Json -InputObject @($cleanList) -Depth 5
    $utf8NoBom = New-Object System.Text.UTF8Encoding($false)
    [System.IO.File]::WriteAllText($jsonPath, $jsonText, $utf8NoBom)
}

function Load-ProjectsJson {
    if (-not (Test-Path $jsonPath)) {
        $defaults = @(
            [PSCustomObject]@{
                id            = "scifi-animation"
                title         = "SciFi Animation - Etude de Mouvement"
                category      = "motion"
                categoryLabel = "Motion and Sci-Fi"
                year          = "2026"
                engine        = "Blender / Cycles and Eevee"
                image         = ""
                compareImage  = ""
                compareLabel  = ""
                video         = "assets/projects/SciFi-Animation_Compress.mp4"
                summary       = "Animation 3D de science-fiction compressee pour apercu fluide dans le portfolio."
                description   = "Essai d'animation et de mise en scene oriente science-fiction pour tester l'integration de sequences video dans la vitrine DesignBlendArt."
                techNotes     = "Survole la carte pour lancer la boucle muette, ou clique pour ouvrir le lecteur complet dans la fenetre."
                tools         = @("Blender", "Animation", "MP4 Loop", "Sci-Fi")
            },
            [PSCustomObject]@{
                id            = "keyboard-render"
                title         = "Clavier Mecanique - Etude Produit"
                category      = "product"
                categoryLabel = "Product Design and Viz"
                year          = "2026"
                engine        = "Cycles X"
                image         = "assets/projects/RenderKeyBoard.png"
                compareImage  = ""
                compareLabel  = "Wireframe"
                video         = ""
                summary       = "Modelisation hard-surface et mise en lumiere studio d'un clavier sous Blender."
                description   = "Travail de precision sur les touches, le chassis, les chanfreins et la lecture des reflets en rendu produit."
                techNotes     = "Eclairage dirige pour souligner les aretes et matieres contrastees entre touches mates et chassis."
                tools         = @("Blender 4.x", "Cycles", "Hard-Surface", "Studio Lighting")
            },
            [PSCustomObject]@{
                id            = "strawberry-wireframe"
                title         = "Strawberry - Low Poly et Maillage Filaire"
                category      = "stylized"
                categoryLabel = "LowPoly and Stylized"
                year          = "2026"
                engine        = "Cycles X"
                image         = "assets/projects/StrawBerry.png"
                compareImage  = "assets/projects/StrawBerryWireFrame.png"
                compareLabel  = "Wireframe / Topologie"
                video         = ""
                summary       = "Fraise stylisee en basses polygones avec comparateur interactif Rendu vs Wireframe."
                description   = "Exploration stylisee mettant en evidence la proprete du maillage et la douceur des degrades en rendu final."
                techNotes     = "Glisse le curseur dans la fenetre pour comparer directement le rendu final et le reseau d'aretes filaires."
                tools         = @("Blender 4.x", "Low Poly", "Wireframe Pass", "Stylized Shading")
            },
            [PSCustomObject]@{
                id            = "lighting-contrast"
                title         = "Etude d'Eclairage - Ambiance Sombre vs Claire"
                category      = "lighting"
                categoryLabel = "Lighting and Contrast"
                year          = "2026"
                engine        = "Cycles X"
                image         = "assets/projects/RenderDark.png"
                compareImage  = "assets/projects/RenderLight.png"
                compareLabel  = "Version Claire (RenderLight)"
                video         = ""
                summary       = "Comparaison directe entre une ambiance sombre contrastee et un eclairage clair."
                description   = "Mise en regard de deux intentions lumineuses (RenderDark et RenderLight) pour analyser la perception des volumes et du relief."
                techNotes     = "Utilise le slider interactif pour basculer progressivement entre le rendu sombre et le rendu clair."
                tools         = @("Blender 4.x", "Lighting Study", "Cycles", "Contrast")
            }
        )
        Save-ProjectsJson $defaults
        Write-Host "[INFO] Fichier projects.json initialise avec les projets de base." -ForegroundColor Green
    }

    $raw = [System.IO.File]::ReadAllText($jsonPath, [System.Text.Encoding]::UTF8)
    $parsed = ConvertFrom-Json -InputObject $raw

    # Corrige automatiquement si une ancienne structure avec "value" s'etait glissee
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

function Show-AvailableFiles {
    $mediaFiles = Get-ChildItem -Path $projectsDir -File | Where-Object {
        $_.Extension -match '^\.(png|jpg|jpeg|webp|mp4|webm)$'
    } | Select-Object -ExpandProperty Name

    if ($mediaFiles.Count -gt 0) {
        Write-Host "Fichiers disponibles dans assets\projects :" -ForegroundColor DarkGray
        Write-Host ("  " + ($mediaFiles -join ", ")) -ForegroundColor DarkGray
    }
}

function Resolve-AssetPath([string]$rawInput) {
    if ([string]::IsNullOrWhiteSpace($rawInput)) {
        return ""
    }

    $clean = $rawInput.Trim().Trim('"').Trim("'")

    if ($clean -match '^https?://') {
        return $clean
    }

    $normalizedRel = ($clean -replace '\\', '/').TrimStart('./')
    if ($normalizedRel -like "assets/projects/*") {
        return $normalizedRel
    }

    if (Test-Path -LiteralPath $clean) {
        $sourceFile = Get-Item -LiteralPath $clean
        $resolvedProjects = (Resolve-Path $projectsDir).Path
        $destPath = Join-Path $resolvedProjects $sourceFile.Name
        if ($sourceFile.FullName -ne $destPath) {
            Copy-Item -LiteralPath $sourceFile.FullName -Destination $destPath -Force
            Write-Host "  -> Copie dans assets/projects/$($sourceFile.Name)" -ForegroundColor DarkGray
        }
        return "assets/projects/$($sourceFile.Name)"
    }

    $fileNameOnly = Split-Path $normalizedRel -Leaf
    return "assets/projects/$fileNameOnly"
}

function Add-NewProject([array]$currentList) {
    Write-Host ""
    Write-Host "--- Nouveau projet ---" -ForegroundColor Cyan

    $title = Read-Host "1. Titre du projet"
    if ([string]::IsNullOrWhiteSpace($title)) {
        Write-Host "Titre vide : ajout annule." -ForegroundColor Yellow
        return $currentList
    }

    Write-Host "2. Categorie :" -ForegroundColor Cyan
    Write-Host "   [1] Motion and Sci-Fi (motion)"
    Write-Host "   [2] Product Design and Viz (product)"
    Write-Host "   [3] LowPoly and Stylized (stylized)"
    Write-Host "   [4] Lighting and Contrast (lighting)"
    Write-Host "   [5] Topography and Curves (topo)"
    $catChoice = Read-Host "Choisis un numero de 1 a 5 [1]"

    switch ($catChoice.Trim()) {
        "2" { $category = "product";  $categoryLabel = "Product Design and Viz" }
        "3" { $category = "stylized"; $categoryLabel = "LowPoly and Stylized" }
        "4" { $category = "lighting"; $categoryLabel = "Lighting and Contrast" }
        "5" { $category = "topo";     $categoryLabel = "Topography and Curves" }
        default { $category = "motion"; $categoryLabel = "Motion and Sci-Fi" }
    }

    $yearInput = Read-Host "3. Annee [2026]"
    $year = if ([string]::IsNullOrWhiteSpace($yearInput)) { "2026" } else { $yearInput.Trim() }

    $engineInput = Read-Host "4. Moteur de rendu [Cycles X]"
    $engine = if ([string]::IsNullOrWhiteSpace($engineInput)) { "Cycles X" } else { $engineInput.Trim() }

    Write-Host "5. Fichiers media (tu peux glisser-deposer un fichier ou taper son nom) :" -ForegroundColor Cyan
    Show-AvailableFiles
    $videoRaw = Read-Host "   Fichier video (.mp4 / .webm) [Entree = aucun]"
    $imageRaw = Read-Host "   Fichier image principale (.png / .jpg) [Entree = aucun]"

    $videoPath = Resolve-AssetPath $videoRaw
    $imagePath = Resolve-AssetPath $imageRaw

    $compareRaw = Read-Host "6. Image secondaire pour slider Avant/Apres [Entree = aucun]"
    $comparePath = Resolve-AssetPath $compareRaw
    $compareLabel = ""
    if (-not [string]::IsNullOrWhiteSpace($comparePath)) {
        $cmpInput = Read-Host "   Libelle image secondaire [Wireframe]"
        $compareLabel = if ([string]::IsNullOrWhiteSpace($cmpInput)) { "Wireframe" } else { $cmpInput.Trim() }
    }

    $summary = Read-Host "7. Resume court (1 phrase)"
    if ([string]::IsNullOrWhiteSpace($summary)) {
        $summary = "Creation 3D realisee sous Blender."
    }

    $description = Read-Host "8. Description detaillee [Entree = identique au resume]"
    if ([string]::IsNullOrWhiteSpace($description)) {
        $description = $summary
    }

    $techNotes = Read-Host "9. Notes techniques [Blender / Cycles]"
    if ([string]::IsNullOrWhiteSpace($techNotes)) {
        $techNotes = "Modelisation, eclairage et rendu sous Blender."
    }

    $toolsRaw = Read-Host "10. Outils / tags separes par des virgules [Blender, Cycles]"
    $tools = if ([string]::IsNullOrWhiteSpace($toolsRaw)) {
        @("Blender", "Cycles")
    } else {
        @($toolsRaw.Split(",") | ForEach-Object { $_.Trim() } | Where-Object { -not [string]::IsNullOrWhiteSpace($_) })
    }

    $posInput = Read-Host "11. Placer en tete de liste ? (o/n) [o]"
    $prepend = -not ($posInput -match '^(n|non)$')

    $newItem = [PSCustomObject]@{
        id            = (Get-Slug $title)
        title         = $title.Trim()
        category      = $category
        categoryLabel = $categoryLabel
        year          = $year
        engine        = $engine
        image         = $imagePath
        compareImage  = $comparePath
        compareLabel  = $compareLabel
        video         = $videoPath
        summary       = $summary.Trim()
        description   = $description.Trim()
        techNotes     = $techNotes.Trim()
        tools         = $tools
    }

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
        $mediaType = if ($p.video) { "VIDEO" } elseif ($p.compareImage) { "SLIDER" } else { "IMAGE" }
        Write-Host ("  [{0}] {1} ({2} - {3})" -f ($i + 1), $p.title, $p.categoryLabel, $mediaType)
    }
}

function Remove-Project([array]$currentList) {
    List-Projects $currentList
    if ($currentList.Count -eq 0) { return $currentList }
    $choice = Read-Host "Numero du projet a supprimer (ou Entree pour annuler)"
    if ([string]::IsNullOrWhiteSpace($choice)) { return $currentList }

    $idx = 0
    if ([int]::TryParse($choice.Trim(), [ref]$idx) -and $idx -ge 1 -and $idx -le $currentList.Count) {
        $removed = $currentList[$idx - 1].title
        $remaining = @()
        for ($i = 0; $i -lt $currentList.Count; $i++) {
            if ($i -ne ($idx - 1)) {
                $remaining += $currentList[$i]
            }
        }
        Write-Host "[OK] Projet supprime : $removed" -ForegroundColor Green
        return $remaining
    }

    Write-Host "Numero invalide : aucune suppression effectuee." -ForegroundColor Yellow
    return $currentList
}

# ==============================================================================
# PROGRAMME PRINCIPAL
# ==============================================================================
$projects = Load-ProjectsJson

Write-Host ""
Write-Host "=== DesignBlendArt / BlendArt - Gestionnaire de Projets ===" -ForegroundColor Cyan
Write-Host "  [1] Ajouter un projet"
Write-Host "  [2] Lister les projets"
Write-Host "  [3] Supprimer un projet"
$action = Read-Host "Que veux-tu faire ? [1]"

switch ($action.Trim()) {
    "2" {
        List-Projects $projects
    }
    "3" {
        $projects = Remove-Project $projects
        Save-ProjectsJson $projects
    }
    default {
        $projects = Add-NewProject $projects
        Save-ProjectsJson $projects
        Write-Host ""
        Write-Host "[OK] projects.json mis a jour ($($projects.Count) projet(s) au total)." -ForegroundColor Green
    }
}