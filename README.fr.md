# ⚡ Thunder Lightning

[English](README.md) · [Español](README.es.md) · **Français** · [Deutsch](README.de.md) · [Italiano](README.it.md) · [Português](README.pt.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Русский](README.ru.md) · [日本語](README.ja.md) · [简体中文](README.zh.md)

**Les fonctions des meilleurs clients de messagerie d’aujourd’hui (Superhuman, Spark, HEY, Gmail, Outlook, Apple Mail…), dans Thunderbird.** Vous pouvez activer ou désactiver chaque fonction et la configurer en détail depuis les options du module complémentaire.

Thunder Lightning est une MailExtension pour Thunderbird (Thunderbird 128 ou version ultérieure, Manifest V3).

L’interface est disponible en **11 langues** : anglais, espagnol, français, allemand, italien, portugais, néerlandais, polonais, russe, japonais et chinois simplifié. Elle suit par défaut la langue de Thunderbird, et vous pouvez la changer dans *Options › Général › Langue de l’interface*. Lors de la première installation, les noms de dossiers et d’étiquettes ainsi que les modèles de texte d’exemple sont eux aussi créés dans cette langue.

Site web : <https://lcajigasm.github.io/thunder-lightning/>

<p align="center">
  <img src="docs/screenshots/fr/command-palette.png" alt="Palette de commandes filtrant les actions de report" width="420">
  <img src="docs/screenshots/fr/message-ai-summary.png" alt="Panneau du message avec un résumé IA, le report, le désabonnement et le rapport sur les traqueurs" width="420">
</p>
<p align="center">
  <img src="docs/screenshots/fr/options.png" alt="Page des options : chaque fonction peut être désactivée et configurée" width="860">
</p>

<p align="center">
  <img src="docs/screenshots/fr/packs.png" alt="Packs : faites fonctionner Thunderbird comme Gmail, Outlook, Apple Mail, HEY, Spark et d’autres" width="860">
</p>

<p align="center">
  <img src="docs/screenshots/fr/insights.png" alt="Statistiques : volume de courrier, heures les plus chargées, catégories, principaux expéditeurs et délais de réponse" width="860">
</p>

<p align="center">
  <img src="docs/screenshots/fr/ai-labels.png" alt="Étiquettes IA : À répondre, Pour info, Réunion, Promotions et Prospection, chacune avec sa signification et son effet" width="860">
</p>

D’autres captures d’écran se trouvent dans [docs/screenshots](docs/screenshots), chaque interface traduite ayant son propre dossier (par exemple [docs/screenshots/es](docs/screenshots/es) ou [docs/screenshots/de](docs/screenshots/de)).

## Fonctions

| Module | Ce qu’il fait |
|---|---|
| **Palette de commandes** (`Ctrl+Shift+L`) | Recherche approximative parmi toutes les actions, avec saut vers un dossier, filtre par catégorie et actions récentes. |
| **Report** | Masque des messages jusqu’à l’heure choisie. Vous pouvez choisir un préréglage, saisir une date en langage naturel (« demain 9:30 », « vendredi », « dans 3 jours ») ou en sélectionner une dans un calendrier. Les messages reviennent plus tôt si quelqu’un répond, et peuvent être déplacés dans un dossier ou simplement étiquetés. |
| **Envoi différé** | Programme un message depuis la fenêtre de rédaction. Les envois manqués pendant que Thunderbird était fermé peuvent être envoyés, confirmés ou ignorés. |
| **Annulation d’envoi** | Une fenêtre de compte à rebours configurable pour annuler un envoi, avec des exclusions par destinataire. |
| **Vérifications avant envoi** | Examine chaque message avant son départ, comme les MailTips d’Outlook : une pièce jointe mentionnée mais absente (en 11 langues), un objet ou un corps vide, des destinataires hors de votre organisation, trop de destinataires (avec une suggestion d’utiliser Cci), des mots pour lesquels vous voulez être averti et des espaces réservés oubliés comme `[NOM]` ou `TODO`. Vous choisissez *Revenir et modifier* ou *Envoyer quand même*. |
| **Rappels de relance** | Si personne ne répond dans un délai de N jours (en jours ouvrés, si vous le souhaitez), il vous notifie, étiquette ou suit le message, ou prépare un brouillon de relance (éventuellement rédigé par l’IA). |
| **Étapes rapides** | Macros façon Outlook : un clic ou une entrée de la palette exécute plusieurs actions sur les messages sélectionnés (marquer comme lu, suivre, étiqueter, catégorie, déplacer, copier, archiver, corbeille, reporter, sourdine, répondre avec un modèle de texte, transférer, approuver ou bloquer l’expéditeur). Quatre sont fournies et vous pouvez ajouter les vôtres. |
| **Mise en sourdine** | Façon Gmail : les nouvelles réponses d’une conversation en sourdine sont marquées comme lues et archivées (ou mises à la corbeille) pour ne jamais atteindre la boîte de réception. Vous pouvez aussi réactiver la conversation quand un message vous est adressé uniquement. |
| **Envoyer et archiver** | Archive le message d’origine lorsque vous y répondez, comme *Envoyer et archiver* de Gmail ou *Marquer comme terminé* de Superhuman. Désactivé par défaut. |
| **Nettoyer l’expéditeur** | Archive, marque comme lu ou met à la corbeille tout ce qui vient de l’expéditeur sélectionné en une seule fois, en conservant les messages suivis. |
| **Nettoyage automatique** | Des règles qui rangent la boîte de réception toutes seules, comme Sweep d’Outlook : par exemple archiver les newsletters après 14 jours ou marquer comme lues les notifications après 7. Les règles portent sur la catégorie, l’expéditeur, l’objet, l’ancienneté et l’état de lecture, et vous pouvez les prévisualiser avant de les exécuter. |
| **Boîte de réception divisée** | Répartit le courrier entre Important, Newsletters, Notifications, Reçus, Calendrier et vos propres catégories. Les catégories personnalisées utilisent des règles sur l’expéditeur, le destinataire, l’objet, les en-têtes ou une expression régulière. |
| **Filtre d’expéditeurs** | Les expéditeurs inconnus attendent votre approbation. Autorisez-les ou bloquez-les, et alimentez la liste d’autorisation à partir de votre dossier Envoyés. |
| **Désabonnement** | Désabonnement en un clic (RFC 8058), par mailto ou en ouvrant la page web, avec un tableau de bord des abonnements et des actions à effectuer ensuite. |
| **Détection des traqueurs** | Signale les pixels de suivi et les liens suivis dans les messages que vous ouvrez. |
| **Modèles de texte** | Modèles avec variables (`{{to.firstName}}`, `{{date+2d}}`, `{{ask:Heure\|10:00}}`…) et raccourcis. |
| **Statistiques** | Statistiques locales : courrier reçu et envoyé par jour, heures et jours de la semaine les plus chargés, courrier par catégorie, principaux expéditeurs, destinataires et domaines, et votre délai de réponse médian. |
| **Notifications intelligentes** | Alertes de nouveau courrier avec la photo ou les initiales de l’expéditeur, le type de courriel (🔴 attention requise, 👤 personnel, 📅 invitation, 🛡 nouvel expéditeur, 🧾 reçu, 🔔 avis automatique, 📰 newsletter, ⚠️ indésirable, avec la raison : pose une question, demande quelque chose, VIP…) et un extrait ou un résumé IA. Choisissez les types qui vous alertent, regroupez les rafales en une seule notification et cliquez pour ouvrir le message. Les **heures calmes** retiennent les alertes pendant une plage horaire (et le week-end), laissent passer les VIP ou le courrier urgent, et affichent un résumé à la fin. Elles remplacent l’alerte propre à Thunderbird tant qu’elles sont actives. |
| **Packs** | Des configurations prêtes à l’emploi qui font fonctionner Thunderbird comme un autre client en un clic : *Rapidité et clavier* (Superhuman), *Gmail*, *Outlook*, *Apple Mail*, *HEY*, *Spark*, *Confidentialité avant tout* (Proton Mail, Tuta) et *Concentration silencieuse*. Chaque pack modifie les paramètres de Thunderbird et ceux de Thunder Lightning ; vous pouvez prévisualiser chaque modification et annuler le dernier pack. |
| **Paramètres de Thunderbird** | Environ 60 options propres à Thunderbird (disposition, style de liste, densité, conversations, marquage comme lu, position de la réponse, format d’envoi, alertes de nouveau courrier, contenu distant, accusés de lecture, indésirables, archive…) réunies sur une seule page des options du module. |
| **Assistant IA** | Résume des messages et des conversations, suggère des réponses rapides, rédige des réponses, et améliore, corrige, raccourcit, change le ton ou traduit votre texte. Il peut aussi extraire des tâches. Chaque instruction peut être modifiée. |
| **Étiquettes IA** | L’IA lit chaque nouveau courriel et lui applique l’une de vos étiquettes : *À répondre*, *Pour info*, *Réunion*, *Promotions* et *Prospection* sont intégrées. Rédigez vos propres étiquettes avec une description de leur usage, et choisissez si une étiquette marque aussi le courriel comme lu ou l’archive. Désactivé par défaut. Les nouveaux courriels ne sont étiquetés que par Apple Intelligence sur l’appareil ou Ollama, sauf si vous autorisez un fournisseur cloud. Vous pouvez aussi étiqueter des messages sélectionnés, ou la boîte de réception de cette semaine, depuis le menu contextuel ou la palette de commandes. |

Il y a aussi un **tableau de bord** avec les onglets reportés, programmés, relances, abonnements, filtre d’expéditeurs, sourdine, nettoyage et statistiques, un **éditeur de raccourcis clavier**, ainsi que l’**import/export** des paramètres. Chaque fonction a son propre interrupteur, et environ 300 paramètres (y compris ceux de Thunderbird) se trouvent dans la page des options.

### Performances

Plusieurs fonctions examinent le même nouveau message à quelques millisecondes d’intervalle. Les en-têtes, les corps des messages et vos propres adresses sont conservés dans de petits caches de courte durée, de sorte que chaque nouveau message n’est lu qu’une fois au lieu d’une fois par fonction, et seul le dictionnaire de la langue utilisée est chargé.

## Installation

- **Depuis GitHub, avec mises à jour automatiques via GitHub :** téléchargez `thunder-lightning-<version>.xpi` depuis la [dernière release](../../releases/latest). Dans Thunderbird, ouvrez *Modules complémentaires et thèmes* → ⚙️ → *Installer un module depuis un fichier…*

  > **La version téléchargée depuis GitHub se met à jour toute seule via GitHub.** Thunderbird vérifie la dernière version GitHub environ une fois par jour et installe les nouvelles versions de lui-même. Pour vérifier tout de suite, ouvrez *Modules complémentaires et thèmes* → ⚙️ → *Rechercher des mises à jour*.

  Copies qui ne se mettent pas à jour toutes seules : un `-atn.xpi` provenant d’une release jusqu’à 1.5.0 (cette version est réservée à addons.thunderbird.net) et les versions jusqu’à 1.3.1. Si vous en avez une, installez une fois à la main le `.xpi` de GitHub ; il se tient ensuite à jour tout seul.
- **Depuis addons.thunderbird.net** (une fois le module référencé) : recherchez « Thunder Lightning ». Cette copie reçoit ses mises à jour depuis addons.thunderbird.net.

### Fournisseurs d’IA (facultatif ; l’IA est désactivée par défaut)

- **Claude (API Anthropic) :** collez votre clé d’API dans les options. Le modèle par défaut est `claude-opus-5-5`, et vous pouvez le changer.
- **Ollama :** indiquez l’URL du serveur (par défaut `http://localhost:11434`), puis accordez l’autorisation d’hôte depuis les options.
- **Apple Intelligence (macOS 26+, Apple silicon) :** fonctionne sur l’appareil avec FoundationModels via un petit assistant natif :

  ```bash
  sh native/apple-intelligence/install.sh
  ```

  Pour le supprimer, exécutez `sh native/apple-intelligence/uninstall.sh`. Apple n’autorise Private Cloud Compute que pour les apps signées disposant d’un droit Apple ; l’assistant utilise donc le modèle sur l’appareil.

### Packs et paramètres de Thunderbird

Les WebExtensions ne peuvent pas modifier les préférences propres à Thunderbird ; Thunder Lightning inclut donc une petite **API expérimentale** (`extension/experiments/tlPrefs/`) qui lit et écrit une liste fixe de préférences autorisées, et rien d’autre. Cette liste correspond au catalogue de `extension/modules/tbprefs-catalog.js` (un test le vérifie). Comme le module contient une expérience, Thunderbird demande un accès complet à l’installation.

L’application d’un pack enregistre un instantané de chaque valeur qu’il modifie ; *Options › Packs › Annuler* les remet en place. *Options › Paramètres de Thunderbird › Rétablir les valeurs par défaut de Thunderbird* réinitialise chaque préférence du catalogue. Les préférences verrouillées par un administrateur ne sont jamais modifiées. Certaines modifications (par exemple les conversations pour les nouveaux dossiers) ne s’appliquent qu’aux dossiers ouverts ensuite ou après un redémarrage.

## Développement

```bash
npm ci
npm test             # unit + integration tests (mocked Thunderbird APIs)
npm run lint         # web-ext lint (on a copy without experiment_apis) + experiment checks
npm run build        # rebuilds vendor/anthropic.mjs, runs the tests and creates dist/*.xpi and dist/updates.json
```

- CI : [.github/workflows/ci.yml](.github/workflows/ci.yml) exécute le lint, les tests (Node 24 et 26), la vérification de reproductibilité du SDK embarqué et le packaging à chaque pull request et à chaque push sur `main`.
- `extension/` : le module (MV3). Tous les paramètres et la page des options sont générés à partir d’un seul schéma, `extension/modules/settings-schema.js`.
- `extension/modules/packs.js` : les packs. `extension/modules/tbprefs-catalog.js` : les préférences de Thunderbird affichées dans les options, qui doivent correspondre à la liste `ALLOWED` de `extension/experiments/tlPrefs/implementation.js`.
- `extension/vendor/anthropic.mjs` : le `@anthropic-ai/sdk` officiel, empaqueté avec esbuild et non minifié (voir [docs/ATN.md](docs/ATN.md)).
- `tests/preview/` : prévisualise chaque page de l’interface dans un navigateur ordinaire, avec un Thunderbird simulé. Exécutez `python3 -m http.server 8765` et ouvrez `/tests/preview/`.
- `extension/modules/i18n.js` + `extension/modules/i18n/<lang>.js` : les chaînes sources en anglais avec un dictionnaire par langue (es, fr, de, it, pt, nl, pl, ru, ja, zh), chargé à la demande. `<lang>-defaults.js` contient les noms de dossiers et d’étiquettes localisés ainsi que les modèles de texte d’exemple. `tests/i18n-coverage.test.js` échoue si une chaîne n’a pas de traduction dans une langue, ou si une traduction perd un `{placeholder}`.
- `scripts/screenshots.mjs` : régénère `docs/screenshots/` à partir de la prévisualisation avec Chrome sans interface (`node scripts/screenshots.mjs`, ou `--lang=de` pour `docs/screenshots/de/`).
- `docs/` : le site web (GitHub Pages), avec une page par langue (`docs/index.html`, `docs/<lang>/index.html`).
- `docs/RESEARCH.md` : la recherche initiale et la définition de chaque module.

### Publication d’une version

1. Augmentez la version dans `extension/manifest.json`, `package.json` et `package-lock.json`, puis fusionnez-la dans `main`.
2. Publiez une release GitHub dont le tag est cette version (`v1.3.0` ou `1.3.0`).
3. Le [workflow Release](.github/workflows/release.yml) vérifie que le tag correspond à la version, exécute le lint et les tests, construit les fichiers ci-dessous et les joint à la release :
   - `thunder-lightning-<version>.xpi` : la version GitHub, le seul `.xpi` de la release. Son manifeste reçoit un `update_url` pointant vers `releases/latest/download/updates.json`, de sorte que les installations se mettent à jour toutes seules via GitHub.
   - `updates.json` : le manifeste de mise à jour que lisent ces installations (version, lien de téléchargement et hachage SHA-256 du `.xpi`). Comme il est lu depuis la *dernière* release, ne marquez pas une release comme préversion ou brouillon si elle doit les atteindre.
   - `thunder-lightning-<version>-atn-submission.zip` : ce qu’il faut envoyer à addons.thunderbird.net, à savoir le `-atn.xpi` (le même module sans `update_url`) et l’archive des sources pour ses relecteurs. Ils sont zippés pour que personne n’installe le `-atn.xpi` par erreur, car cette version ne se met jamais à jour toute seule.

   Pour reconstruire les fichiers d’une release existante, lancez le workflow à la main depuis l’onglet *Actions* avec son tag.

## Confidentialité

Tout s’exécute en local. Le contenu des courriels n’est envoyé à un service externe que si **vous** activez l’assistant IA avec un fournisseur cloud. Par défaut, le module demande confirmation avant de le faire. Voir [PRIVACY.md](PRIVACY.md).

## Licence

[MPL-2.0](LICENSE)
