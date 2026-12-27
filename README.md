# Sandustry — Gestionnaire de sauvegardes

Par **LCDStef**.

Dans Sandustry, on ne peut supprimer les sauvegardes qu'une par une dans l'écran « Charger une partie ». Cet outil Windows permet de cocher et supprimer en une fois :

- une sauvegarde
- plusieurs sauvegardes
- un monde entier
- plusieurs mondes

## Utilisation

1. Fermez Sandustry complètement et attendez la fin de la synchronisation Steam Cloud.
2. Double-cliquez `Lancer-Sandustry-Sauvegardes.bat`.
3. Cochez ce que vous voulez supprimer, cliquez « Supprimer la sélection » et confirmez.

## Sécurités

- Une **copie de secours automatique** est faite avant chaque suppression, dans un dossier `saves-supprimees-<date>` à côté du dossier `saves`.
- Pour tout remettre : jeu fermé, recopiez les fichiers de la copie de secours dans le dossier `saves`.
- L'outil prévient si Sandustry semble ouvert.
- Aucune installation, aucun envoi de données. Le code est lisible dans `Sandustry-Sauvegardes.ps1`.

Dossier des sauvegardes (Windows) : `%APPDATA%\sandustry\saves`

## Mod Workshop 1.0.0 (dossier `mod-sauvegardes/`)

Depuis le 27 décembre 2026, il existe aussi un vrai mod intégré au jeu, **Save Manager - Delete Saves in Bulk** :

- bouton « Supprimer des sauvegardes » dans le menu principal, déplaçable et redimensionnable, position mémorisée
- sauvegardes regroupées par monde, cases à cocher, confirmation, suppression en lot
- français, anglais et allemand
- utilise la fonction de suppression du jeu lui-même, le cloud Steam suit

Descriptions Workshop en trois langues dans `descriptions/`. L'image `preview.png` du paquet Workshop est à ajouter via le site GitHub.
