# Marie Jolie

Le site de la boutique Marie Jolie : chouchous, trousses et étuis à lunettes faits main.

Tout se règle dans un seul fichier : **`produits.js`**.

## Modifier le site depuis GitHub

1. Ouvrir `produits.js`, puis cliquer sur le crayon en haut à droite.
2. Faire la modification.
3. Cliquer sur **Commit changes**. Le site se met à jour en une ou deux minutes.

| Je veux… | Je fais… |
| --- | --- |
| Changer un prix | Modifier le nombre après `prix:` (`4.5` pour 4,50 €) |
| Marquer un article vendu | Ajouter une ligne `vendu: true,` dans l'article |
| Remettre un article en vente | Effacer la ligne `vendu: true,` |
| Retirer un article | Effacer son bloc, de `{` à `},` |
| Recevoir les commandes par WhatsApp ou e-mail | Remplir `whatsapp` ou `email` tout en haut du fichier |

Le paiement par carte passe par la boutique SumUp : un prix ou un stock modifié ici doit l'être aussi sur SumUp.

## Ajouter un article

1. Créer l'article sur SumUp. La fin de son adresse est sa référence, par exemple `chouchou-bianca`.
2. Préparer des photos carrées au format `.webp` et les déposer dans le dossier `photos` :
   - `chouchou-bianca-1.webp` : grande photo, 1280 × 1280 pixels
   - `chouchou-bianca-1-mini.webp` : petite photo, 640 × 640 pixels
   - puis `-2`, `-3`… pour les photos suivantes
3. Dans `produits.js`, copier un bloc existant et changer les textes. `ref` doit être la référence SumUp, et `photos` le nombre de photos.

## Les fichiers

| Fichier | Rôle |
| --- | --- |
| `produits.js` | Articles, prix, moyens de contact |
| `index.html` | Page d'accueil et boutique |
| `produit.html` | Fiche d'un article |
| `panier.html` | Panier et commande |
| `infos.html` | Livraison, retours, mentions légales |
| `style.css` | Apparence |
| `app.js` | Fonctionnement |
| `photos/`, `tissus/` | Images |
