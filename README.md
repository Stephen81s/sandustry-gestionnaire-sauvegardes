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

> Ce n'est pas un mod Workshop : l'API Sandkit ne donne pas accès aux sauvegardes et l'écran de chargement est dans le menu principal. C'est donc un petit outil à côté du jeu, à lancer jeu fermé.
