# Sandustry - Gestionnaire de sauvegardes (par LCDStef)
# Suppression en lot : une sauvegarde, plusieurs, un monde entier, plusieurs mondes.
# Sécurités : confirmation claire + copie de secours automatique avant suppression.
# A lancer jeu FERME (Steam Cloud). Aucune installation, aucun envoi de données.

Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing
[System.Windows.Forms.Application]::EnableVisualStyles()

# Couleurs Sandustry : bleu nuit, cyan, dore (comme la preview du mod)
$ColFond    = [System.Drawing.Color]::FromArgb(10, 28, 56)
$ColPanneau = [System.Drawing.Color]::FromArgb(16, 48, 94)
$ColCyan    = [System.Drawing.Color]::FromArgb(70, 200, 255)
$ColDore    = [System.Drawing.Color]::FromArgb(255, 196, 64)
$ColTexte   = [System.Drawing.Color]::FromArgb(235, 245, 255)
$ColDoux    = [System.Drawing.Color]::FromArgb(160, 195, 230)
$ColRouge   = [System.Drawing.Color]::FromArgb(150, 35, 45)
$Police     = New-Object System.Drawing.Font("Segoe UI", 10)
$PoliceTitre = New-Object System.Drawing.Font("Segoe UI", 15, [System.Drawing.FontStyle]::Bold)

function Style-Bouton {
    param($Bouton, $Fond, $Texte)
    $Bouton.FlatStyle = "Flat"
    $Bouton.FlatAppearance.BorderColor = $ColCyan
    $Bouton.FlatAppearance.BorderSize = 1
    $Bouton.BackColor = $Fond
    $Bouton.ForeColor = $Texte
    $Bouton.Font = $Police
    $Bouton.Cursor = "Hand"
}

$script:DossierSaves = Join-Path $env:APPDATA "sandustry\saves"

function Get-InfosFichier {
    param([System.IO.FileInfo]$Fichier)
    $nom = $Fichier.Name
    $estBackup = $nom -like "*.backup"
    $base = $nom -replace '\.backup$', '' -replace '\.save$', ''
    $monde = $base
    $type = "Sauvegarde"
    if ($base -match '^(?<monde>.+)-autosave-(?<n>\d+)$') {
        $monde = $Matches.monde
        $type = "Sauvegarde auto n°" + $Matches.n
    } elseif ($base -match '^(?<monde>.+)-exitsave$') {
        $monde = $Matches.monde
        $type = "Sauvegarde de sortie"
    } elseif ($base -match '^(?<monde>.+)-(?<reste>.+)$') {
        $monde = $Matches.monde
        $type = $Matches.reste
    }
    return [PSCustomObject]@{
        Fichier   = $Fichier
        Monde     = $monde
        Type      = $type
        EstBackup = $estBackup
        CleSave   = $base
    }
}

function Get-NomMonde {
    # Cherche un nom lisible dans l'en-tete du fichier .save (texte ou JSON).
    # Si rien de fiable n'est trouve, on garde le code du monde.
    param([string]$Chemin, [string]$Code)
    try {
        $flux = [System.IO.File]::OpenRead($Chemin)
        try {
            $taille = [Math]::Min(65536, $flux.Length)
            $tampon = New-Object byte[] $taille
            [void]$flux.Read($tampon, 0, $taille)
        } finally { $flux.Close() }
        $texte = [System.Text.Encoding]::UTF8.GetString($tampon)
        foreach ($cle in @('worldName', 'saveName', 'name', 'title')) {
            $m = [regex]::Match($texte, '"' + $cle + '"\s*:\s*"(?<v>[^"]{2,60})"')
            if ($m.Success) {
                $v = $m.Groups['v'].Value.Trim()
                if ($v -and $v -ne $Code -and $v -notmatch '^[a-z0-9]{8,}$') { return $v }
            }
        }
    } catch { }
    return $Code
}

function Format-Taille {
    param([long]$Octets)
    if ($Octets -ge 1MB) { return ("{0:N1} Mo" -f ($Octets / 1MB)) }
    if ($Octets -ge 1KB) { return ("{0:N0} Ko" -f ($Octets / 1KB)) }
    return "$Octets o"
}

# ---------- Fenetre ----------
$form = New-Object System.Windows.Forms.Form
$form.Text = "Sandustry - Gestionnaire de sauvegardes (LCDStef)"
$form.Size = New-Object System.Drawing.Size(880, 600)
$form.BackColor = $ColFond
$form.ForeColor = $ColTexte
$form.Font = $Police
$form.StartPosition = "CenterScreen"
$form.MinimumSize = New-Object System.Drawing.Size(700, 480)

$lblTitre = New-Object System.Windows.Forms.Label
$lblTitre.Text = "SANDUSTRY - Sauvegardes"
$lblTitre.Font = $PoliceTitre
$lblTitre.ForeColor = $ColDore
$lblTitre.Location = New-Object System.Drawing.Point(12, 8)
$lblTitre.Size = New-Object System.Drawing.Size(560, 32)
$form.Controls.Add($lblTitre)

$lblDossier = New-Object System.Windows.Forms.Label
$lblDossier.ForeColor = $ColDoux
$lblDossier.Location = New-Object System.Drawing.Point(12, 44)
$lblDossier.Size = New-Object System.Drawing.Size(660, 20)
$form.Controls.Add($lblDossier)

$btnDossier = New-Object System.Windows.Forms.Button
$btnDossier.Text = "Changer de dossier..."
$btnDossier.Location = New-Object System.Drawing.Point(692, 12)
$btnDossier.Size = New-Object System.Drawing.Size(164, 32)
Style-Bouton $btnDossier $ColPanneau $ColTexte
$btnDossier.Anchor = "Top,Right"
$form.Controls.Add($btnDossier)

$lblAide = New-Object System.Windows.Forms.Label
$lblAide.Text = "Cochez une sauvegarde, plusieurs, un monde entier ou plusieurs mondes. Fermez le jeu avant de supprimer (Steam Cloud). Une copie de secours est faite automatiquement avant chaque suppression."
$lblAide.ForeColor = $ColTexte
$lblAide.Location = New-Object System.Drawing.Point(12, 68)
$lblAide.Size = New-Object System.Drawing.Size(844, 34)
$lblAide.Anchor = "Top,Left,Right"
$form.Controls.Add($lblAide)

$tree = New-Object System.Windows.Forms.TreeView
$tree.Location = New-Object System.Drawing.Point(12, 108)
$tree.Size = New-Object System.Drawing.Size(844, 372)
$tree.BackColor = $ColPanneau
$tree.ForeColor = $ColTexte
$tree.BorderStyle = "FixedSingle"
$tree.Font = $Police
$tree.ItemHeight = 24
$tree.ShowLines = $false
$tree.Scrollable = $true
$tree.ShowNodeToolTips = $true
$tree.Anchor = "Top,Bottom,Left,Right"
$tree.CheckBoxes = $true
$tree.HideSelection = $false
$form.Controls.Add($tree)

$lblSelection = New-Object System.Windows.Forms.Label
$lblSelection.ForeColor = $ColCyan
$lblSelection.Location = New-Object System.Drawing.Point(12, 488)
$lblSelection.Size = New-Object System.Drawing.Size(844, 20)
$lblSelection.Anchor = "Bottom,Left,Right"
$form.Controls.Add($lblSelection)

$btnTout = New-Object System.Windows.Forms.Button
$btnTout.Text = "Tout cocher"
$btnTout.Location = New-Object System.Drawing.Point(12, 516)
$btnTout.Size = New-Object System.Drawing.Size(110, 38)
Style-Bouton $btnTout $ColPanneau $ColTexte
$btnTout.Anchor = "Bottom,Left"
$form.Controls.Add($btnTout)

$btnRien = New-Object System.Windows.Forms.Button
$btnRien.Text = "Tout décocher"
$btnRien.Location = New-Object System.Drawing.Point(130, 516)
$btnRien.Size = New-Object System.Drawing.Size(120, 38)
Style-Bouton $btnRien $ColPanneau $ColTexte
$btnRien.Anchor = "Bottom,Left"
$form.Controls.Add($btnRien)

$btnSecours = New-Object System.Windows.Forms.Button
$btnSecours.Text = "Ouvrir les copies de secours"
$btnSecours.Location = New-Object System.Drawing.Point(258, 516)
$btnSecours.Size = New-Object System.Drawing.Size(230, 38)
Style-Bouton $btnSecours $ColPanneau $ColTexte
$btnSecours.Anchor = "Bottom,Left"
$form.Controls.Add($btnSecours)

$btnSupprimer = New-Object System.Windows.Forms.Button
$btnSupprimer.Text = "Supprimer la sélection"
$btnSupprimer.Location = New-Object System.Drawing.Point(636, 516)
$btnSupprimer.Size = New-Object System.Drawing.Size(220, 38)
$btnSupprimer.Anchor = "Bottom,Right"
Style-Bouton $btnSupprimer $ColRouge $ColTexte
$btnSupprimer.FlatAppearance.BorderColor = $ColDore
$form.Controls.Add($btnSupprimer)

$script:EnMaj = $false

function Get-FichiersCoches {
    $liste = @()
    foreach ($noeudMonde in $tree.Nodes) {
        foreach ($noeudSave in $noeudMonde.Nodes) {
            if ($noeudSave.Checked) { $liste += $noeudSave.Tag }
        }
    }
    return $liste
}

function Maj-Selection {
    $fichiers = @(Get-FichiersCoches)
    $taille = 0
    foreach ($f in $fichiers) { $taille += $f.Length }
    if ($fichiers.Count -eq 0) {
        $lblSelection.Text = "Aucune sauvegarde cochée."
        $btnSupprimer.Enabled = $false
    } else {
        $lblSelection.Text = "Sélection : $($fichiers.Count) fichier(s), $(Format-Taille $taille). Une copie de secours sera faite avant suppression."
        $btnSupprimer.Enabled = $true
    }
}

function Remplir-Arbre {
    $tree.Nodes.Clear()
    $lblDossier.Text = "Dossier : $script:DossierSaves"
    if (-not (Test-Path $script:DossierSaves)) {
        [void][System.Windows.Forms.MessageBox]::Show(
            "Dossier introuvable :`n$script:DossierSaves`n`nUtilisez 'Changer de dossier...' pour indiquer le dossier saves de Sandustry.",
            "Sandustry - Sauvegardes", "OK", "Warning")
        Maj-Selection
        return
    }
    $infos = Get-ChildItem -Path $script:DossierSaves -File |
        Where-Object { $_.Name -like "*.save" -or $_.Name -like "*.save.backup" } |
        ForEach-Object { Get-InfosFichier $_ }
    if (-not $infos) {
        $noeud = $tree.Nodes.Add("Aucune sauvegarde trouvée dans ce dossier.")
        $noeud.ForeColor = $ColDoux
        Maj-Selection
        return
    }
    $mondes = $infos | Group-Object Monde | Sort-Object { ($_.Group | Measure-Object { $_.Fichier.LastWriteTime } -Maximum).Maximum } -Descending
    foreach ($groupeMonde in $mondes) {
        $saves = $groupeMonde.Group | Group-Object CleSave
        $premierSave = $groupeMonde.Group | Where-Object { -not $_.EstBackup } | Select-Object -First 1
        $nomMonde = $groupeMonde.Name
        if ($premierSave) { $nomMonde = Get-NomMonde $premierSave.Fichier.FullName $groupeMonde.Name }
        $dateMax = ($groupeMonde.Group | ForEach-Object { $_.Fichier.LastWriteTime } | Measure-Object -Maximum).Maximum
        $texteMonde = "$nomMonde  -  $($saves.Count) sauvegarde(s)  -  $($dateMax.ToString('dd/MM/yyyy'))"
        $noeudMonde = $tree.Nodes.Add($texteMonde)
        $noeudMonde.Tag = $groupeMonde.Name
        $noeudMonde.ToolTipText = "Code du monde : $($groupeMonde.Name) - dernière sauvegarde : $($dateMax.ToString('dd/MM/yyyy HH:mm'))"
        $noeudMonde.NodeFont = New-Object System.Drawing.Font("Segoe UI", 11, [System.Drawing.FontStyle]::Bold)
        $noeudMonde.ForeColor = $ColDore
        foreach ($groupeSave in ($saves | Sort-Object { ($_.Group | ForEach-Object { $_.Fichier.LastWriteTime } | Measure-Object -Maximum).Maximum } -Descending)) {
            $principal = $groupeSave.Group | Where-Object { -not $_.EstBackup } | Select-Object -First 1
            $type = if ($principal) { $principal.Type } else { $groupeSave.Group[0].Type }
            $date = ($groupeSave.Group | ForEach-Object { $_.Fichier.LastWriteTime } | Measure-Object -Maximum).Maximum
            $taille = ($groupeSave.Group | ForEach-Object { $_.Fichier.Length } | Measure-Object -Sum).Sum
            $nbFichiers = $groupeSave.Group.Count
            $texte = "$type  -  $($date.ToString('dd/MM/yyyy HH:mm'))  -  $(Format-Taille $taille)"
            if ($nbFichiers -gt 1) { $texte += "  (+ copie .backup)" }
            $noeudSave = $noeudMonde.Nodes.Add($texte)
            $noeudSave.Tag = @($groupeSave.Group | ForEach-Object { $_.Fichier })
            $noeudSave.ForeColor = $ColTexte
        }
        $noeudMonde.Expand()
    }
    Maj-Selection
}

$tree.Add_AfterCheck({
    param($sender, $e)
    if ($script:EnMaj) { return }
    $script:EnMaj = $true
    try {
        if ($e.Node.Level -eq 0) {
            foreach ($enfant in $e.Node.Nodes) { $enfant.Checked = $e.Node.Checked }
        } else {
            $parent = $e.Node.Parent
            $tous = $true
            foreach ($enfant in $parent.Nodes) { if (-not $enfant.Checked) { $tous = $false } }
            $parent.Checked = $tous
        }
    } finally { $script:EnMaj = $false }
    Maj-Selection
})

$btnTout.Add_Click({
    $script:EnMaj = $true
    foreach ($m in $tree.Nodes) { $m.Checked = $true; foreach ($s in $m.Nodes) { $s.Checked = $true } }
    $script:EnMaj = $false
    Maj-Selection
})

$btnRien.Add_Click({
    $script:EnMaj = $true
    foreach ($m in $tree.Nodes) { $m.Checked = $false; foreach ($s in $m.Nodes) { $s.Checked = $false } }
    $script:EnMaj = $false
    Maj-Selection
})

$btnDossier.Add_Click({
    $dlg = New-Object System.Windows.Forms.FolderBrowserDialog
    $dlg.Description = "Choisissez le dossier saves de Sandustry"
    if (Test-Path $script:DossierSaves) { $dlg.SelectedPath = $script:DossierSaves }
    if ($dlg.ShowDialog() -eq "OK") {
        $script:DossierSaves = $dlg.SelectedPath
        Remplir-Arbre
    }
})

$btnSecours.Add_Click({
    $parent = Split-Path $script:DossierSaves -Parent
    $dossiers = Get-ChildItem -Path $parent -Directory -Filter "saves-supprimees-*" -ErrorAction SilentlyContinue |
        Sort-Object Name -Descending
    if ($dossiers) {
        Start-Process explorer.exe $dossiers[0].FullName
    } else {
        [void][System.Windows.Forms.MessageBox]::Show(
            "Aucune copie de secours pour le moment.`nElles seront créées dans :`n$parent\saves-supprimees-<date>",
            "Sandustry - Sauvegardes", "OK", "Information")
    }
})

$btnSupprimer.Add_Click({
    $fichiers = @(Get-FichiersCoches)
    if ($fichiers.Count -eq 0) { return }

    $jeuOuvert = Get-Process -Name "sandustry" -ErrorAction SilentlyContinue
    if ($jeuOuvert) {
        $rep = [System.Windows.Forms.MessageBox]::Show(
            "Sandustry semble ouvert.`n`nSupprimer des sauvegardes jeu ouvert est risque : le jeu ou Steam Cloud peut les remettre, ou écraser la suppression.`n`nFermez le jeu, attendez la fin de la synchronisation Steam, puis recommencez.`n`nContinuer quand même ?",
            "Sandustry - Sauvegardes", "YesNo", "Warning")
        if ($rep -ne "Yes") { return }
    }

    $taille = 0
    foreach ($f in $fichiers) { $taille += $f.Length }
    $liste = ($fichiers | ForEach-Object { "  - " + $_.Name }) -join "`n"
    $rep = [System.Windows.Forms.MessageBox]::Show(
        "Supprimer définitivement ces $($fichiers.Count) fichier(s) ($(Format-Taille $taille)) ?`n`n$liste`n`nUne copie de secours sera d'abord faite à côté du dossier saves, pour pouvoir tout remettre en cas d'erreur.",
        "Confirmer la suppression", "YesNo", "Warning")
    if ($rep -ne "Yes") { return }

    $parent = Split-Path $script:DossierSaves -Parent
    $secours = Join-Path $parent ("saves-supprimees-" + (Get-Date -Format "yyyyMMdd-HHmmss"))
    try {
        New-Item -ItemType Directory -Path $secours -Force | Out-Null
        foreach ($f in $fichiers) {
            Copy-Item -LiteralPath $f.FullName -Destination (Join-Path $secours $f.Name) -Force
        }
    } catch {
        [void][System.Windows.Forms.MessageBox]::Show(
            "La copie de secours a échoué, rien n'a été supprimé.`n`n$($_.Exception.Message)",
            "Sandustry - Sauvegardes", "OK", "Error")
        return
    }

    $echecs = @()
    foreach ($f in $fichiers) {
        try { Remove-Item -LiteralPath $f.FullName -Force }
        catch { $echecs += $f.Name }
    }
    Remplir-Arbre
    if ($echecs.Count -gt 0) {
        [void][System.Windows.Forms.MessageBox]::Show(
            "Suppression partielle. Ces fichiers n'ont pas pu être supprimés :`n" + ($echecs -join "`n") +
            "`n`nCopie de secours :`n$secours",
            "Sandustry - Sauvegardes", "OK", "Warning")
    } else {
        [void][System.Windows.Forms.MessageBox]::Show(
            "$($fichiers.Count) fichier(s) supprimé(s).`n`nCopie de secours (pour tout remettre, recopiez les fichiers dans le dossier saves, jeu fermé) :`n$secours`n`nLaissez Steam synchroniser avant de relancer le jeu.",
            "Sandustry - Sauvegardes", "OK", "Information")
    }
})

Remplir-Arbre
[void]$form.ShowDialog()
