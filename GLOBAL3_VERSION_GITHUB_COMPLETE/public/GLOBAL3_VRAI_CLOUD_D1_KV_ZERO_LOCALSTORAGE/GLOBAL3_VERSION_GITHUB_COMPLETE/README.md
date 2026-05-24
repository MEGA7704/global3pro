# GLOBAL 3 — Version GitHub complète

Version prête pour dépôt GitHub + déploiement Cloudflare Pages.

## Connexion Super Admin
- Email : `mega@services.local`
- Mot de passe : `admin123`

## Structure
- `public/index.html` : application principale
- `public/assets/app.js` : logique GLOBAL 3
- `public/assets/style.css` : interface
- `functions/api/save.js` : API sauvegarde Cloudflare KV + D1
- `functions/api/load.js` : API chargement Cloudflare KV + D1
- `wrangler.json` : configuration Cloudflare Pages
- `schema_global3_backup.sql` et `schema-d1-optionnel.sql` : schémas D1

## Déploiement GitHub vers Cloudflare Pages
1. Créer un nouveau dépôt GitHub.
2. Envoyer tout le contenu de ce dossier dans le dépôt.
3. Dans Cloudflare Pages : **Create application > Pages > Connect to Git**.
4. Choisir le dépôt GitHub.
5. Paramètres de build :
   - Framework preset : **None**
   - Build command : vide ou `npm run check`
   - Build output directory : `public`
6. Après création du projet, lier les ressources Cloudflare :
   - KV binding : `GLOBAL3_KV`
   - D1 binding : `DB`

## Important
Le fichier `wrangler.json` contient déjà une configuration Pages. Si tu changes de compte Cloudflare, remplace les identifiants KV/D1 par ceux de ton compte.
