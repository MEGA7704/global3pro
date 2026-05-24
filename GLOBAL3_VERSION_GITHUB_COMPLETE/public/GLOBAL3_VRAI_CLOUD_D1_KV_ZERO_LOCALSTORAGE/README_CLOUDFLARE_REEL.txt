GLOBAL3 - VERSION CLOUD RÉELLE

Cette version ne contient plus de localStorage/sessionStorage dans app.js.
Les données sont chargées depuis /api/data et sauvegardées dans Cloudflare D1.
Les sessions sont créées dans Cloudflare KV avec cookie HttpOnly.

PARAMÈTRES CLOUDFLARE PAGES :
- Framework preset : Aucun
- Build command : vide
- Build output directory : public
- Root directory / Chemin d’accès : vide

BINDINGS OBLIGATOIRES :
1) D1 database binding : DB
2) KV namespace binding : GLOBAL3_KV

FONCTIONS CLOUD :
- /api/data : lecture/sauvegarde D1
- /api/login : session KV + cookie HttpOnly
- /api/logout : suppression session KV

IMPORTANT : si DB ou GLOBAL3_KV n’est pas lié dans Cloudflare, l’application affichera une erreur et ne sauvegardera pas localement.
