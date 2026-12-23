/* Marie Jolie : fonctionnement du site (boutique, fiche article, panier). */
(() => {
  "use strict";

  const $ = (sel, racine = document) => racine.querySelector(sel);
  const $$ = (sel, racine = document) => [...racine.querySelectorAll(sel)];
  const euros = (n) => n.toLocaleString("fr-FR", { style: "currency", currency: "EUR" });
  const produit = (ref) => PRODUITS.find((p) => p.ref === ref);
  const photo = (p, n, mini) => `photos/${p.ref}-${n}${mini ? "-mini" : ""}.webp`;
  const lien = (p) => `produit.html?ref=${encodeURIComponent(p.ref)}`;
  const sumup = (p) => `${BOUTIQUE.sumup}/product/${p.ref}`;

  /* Fabrique un élément : el("a", { href: "..." }, "texte", autreElement) */
  function el(balise, attributs = {}, ...enfants) {
    const e = document.createElement(balise);
    for (const [cle, val] of Object.entries(attributs)) {
      if (val == null || val === false) continue;
      if (cle.startsWith("on")) e.addEventListener(cle.slice(2), val);
      else e.setAttribute(cle, val === true ? "" : val);
    }
    e.append(...enfants.filter((x) => x != null && x !== false));
    return e;
  }

  /* ---------------------------------------------------------------- Panier */
  const CLE = "marie-jolie-panier";
  const QTE_MAX = 9;

  function lirePanier() {
    let lignes = [];
    try { lignes = JSON.parse(localStorage.getItem(CLE)) || []; } catch { /* panier illisible : on repart à vide */ }
    if (!Array.isArray(lignes)) return [];
    // On ignore ce qui n'existe plus ou a été vendu entre-temps.
    return lignes.filter((l) => {
      const p = l && produit(l.ref);
      return p && !p.vendu && l.qte > 0 && (!p.tailles || p.tailles.some((t) => t.nom === l.taille));
    });
  }

  function ecrirePanier(lignes) {
    try { localStorage.setItem(CLE, JSON.stringify(lignes)); } catch { /* navigation privée stricte */ }
    majCompteur();
  }

  const prixLigne = (l) => {
    const p = produit(l.ref);
    return p.tailles ? p.tailles.find((t) => t.nom === l.taille).prix : p.prix;
  };
  const totalPanier = (lignes) => lignes.reduce((s, l) => s + prixLigne(l) * l.qte, 0);

  function ajouter(ref, taille, qte = 1) {
    const lignes = lirePanier();
    const deja = lignes.find((l) => l.ref === ref && l.taille === taille);
    if (deja) deja.qte = Math.min(QTE_MAX, deja.qte + qte);
    else lignes.push({ ref, taille, qte });
    ecrirePanier(lignes);
    const bouton = $(".lien-panier");
    bouton.classList.remove("saute");
    void bouton.offsetWidth; // relance l'animation
    bouton.classList.add("saute");
    annoncer(`${produit(ref).nom} ajouté au panier`);
  }

  function majCompteur() {
    const n = lirePanier().reduce((s, l) => s + l.qte, 0);
    $$(".compteur").forEach((c) => { c.textContent = n; c.hidden = n === 0; });
    $$(".lien-panier").forEach((a) => a.setAttribute("aria-label", n ? `Panier, ${n} article${n > 1 ? "s" : ""}` : "Panier, vide"));
  }

  /* Petit message en bas d'écran, lu aussi par les lecteurs d'écran */
  let minuterie;
  function annoncer(texte) {
    let zone = $(".annonce");
    if (!zone) {
      zone = el("div", { class: "annonce", role: "status" });
      document.body.append(zone);
    }
    zone.replaceChildren(el("span", {}, texte), el("a", { href: "panier.html" }, "Voir le panier"));
    requestAnimationFrame(() => zone.classList.add("visible"));
    clearTimeout(minuterie);
    minuterie = setTimeout(() => zone.classList.remove("visible"), 4000);
  }

  /* --------------------------------------------------------- Carte article */
  function carte(p) {
    const image = el("img", { src: photo(p, 1, true), alt: `${p.nom}, ${p.tissu.toLowerCase()}`, width: 640, height: 640, loading: "lazy", decoding: "async" });
    const cadre = el("a", { class: "carte-photo", href: lien(p), tabindex: "-1", "aria-hidden": "true" }, image);
    if (p.photos > 1) {
      // La deuxième photo n'est chargée qu'au premier survol.
      cadre.addEventListener("pointerenter", (e) => {
        if (e.pointerType !== "mouse" || cadre.children.length > 1) return;
        cadre.append(el("img", { class: "dos", src: photo(p, 2, true), alt: "", width: 640, height: 640 }));
      });
    }
    let action;
    if (p.vendu) action = el("p", { class: "vendu" }, "Vendu");
    else if (p.tailles) action = el("a", { class: "bouton contour", href: lien(p) }, "Choisir la taille");
    else action = el("button", { class: "bouton contour", type: "button", "aria-label": `Ajouter ${p.nom} au panier`, onclick: (e) => { ajouter(p.ref); confirmer(e.currentTarget); } }, "Ajouter au panier");

    const prixMini = p.tailles ? Math.min(...p.tailles.map((t) => t.prix)) : p.prix;
    return el("li", { class: "carte" + (p.vendu ? " est-vendue" : "") },
      cadre,
      el("p", { class: "etiquette" }, p.tailles ? `dès ${euros(prixMini)}` : euros(p.prix)),
      el("h3", {}, el("a", { href: lien(p) }, p.nom)),
      el("p", { class: "tissu" }, p.tissu),
      action);
  }

  function confirmer(bouton) {
    const avant = bouton.dataset.texte || bouton.textContent;
    bouton.dataset.texte = avant;
    bouton.textContent = "Ajouté ✓";
    bouton.classList.add("fait");
    clearTimeout(bouton._retour);
    bouton._retour = setTimeout(() => { bouton.textContent = avant; bouton.classList.remove("fait"); }, 1600);
  }

  /* --------------------------------------------------------------- Accueil */
  function pageAccueil() {
    const grille = $("#grille"), filtres = $("#filtres");
    if (!grille) return;
    const choix = { tout: "Tout voir", ...FAMILLES };
    let actif = new URLSearchParams(location.search).get("famille");
    if (!FAMILLES[actif]) actif = "tout";

    const afficher = () => {
      const liste = PRODUITS.filter((p) => actif === "tout" || p.famille === actif);
      grille.replaceChildren(...liste.map(carte));
      $$("button", filtres).forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.famille === actif)));
    };
    for (const [cle, nom] of Object.entries(choix)) {
      const n = PRODUITS.filter((p) => cle === "tout" || p.famille === cle).length;
      filtres.append(el("button", {
        type: "button", "data-famille": cle,
        onclick: () => {
          actif = cle;
          history.replaceState(null, "", cle === "tout" ? location.pathname : `?famille=${cle}`);
          afficher();
        },
      }, nom, el("span", {}, String(n))));
    }
    afficher();
  }

  /* --------------------------------------------------------- Fiche article */
  function pageProduit() {
    const zone = $("#fiche");
    if (!zone) return;
    const p = produit(new URLSearchParams(location.search).get("ref"));
    if (!p) {
      zone.replaceChildren(el("div", { class: "vide" },
        el("h1", {}, "Article introuvable"),
        el("p", {}, "Il a peut-être été vendu ou retiré de la boutique."),
        el("a", { class: "bouton", href: "index.html#boutique" }, "Voir les créations")));
      return;
    }
    document.title = `${p.nom} · Marie Jolie`;
    $('meta[name="description"]').content = `${p.description} Fait main, ${euros(p.prix)}.`;

    let taille = p.tailles ? p.tailles[0].nom : undefined;
    let qte = 1;

    /* Photos */
    const grande = el("img", { src: photo(p, 1), alt: `${p.nom}, ${p.tissu.toLowerCase()}`, width: 1280, height: 1280, fetchpriority: "high" });
    const vignettes = el("div", { class: "vignettes" });
    const montrer = (n) => {
      grande.src = photo(p, n);
      $$("button", vignettes).forEach((b, i) => b.setAttribute("aria-current", String(i + 1 === n)));
    };
    if (p.photos > 1) {
      for (let n = 1; n <= p.photos; n++) {
        vignettes.append(el("button", { type: "button", "aria-label": `Photo ${n} sur ${p.photos}`, "aria-current": String(n === 1), onclick: () => montrer(n) },
          el("img", { src: photo(p, n, true), alt: "", width: 640, height: 640 })));
      }
    }

    /* Prix, taille, quantité */
    const prix = el("p", { class: "prix" }, euros(p.prix));
    const tailles = p.tailles && el("fieldset", { class: "tailles" }, el("legend", {}, "Taille"),
      ...p.tailles.map((t, i) => el("label", {},
        el("input", { type: "radio", name: "taille", value: t.nom, checked: i === 0, onchange: () => { taille = t.nom; prix.textContent = euros(t.prix); if (t.photo) montrer(t.photo); } }),
        el("span", {}, `${t.nom} · ${euros(t.prix)}`))));

    const achat = p.vendu
      ? el("p", { class: "vendu grand" }, "Cet article est vendu")
      : el("div", { class: "achat" },
          compteurQte(qte, (n) => { qte = n; }, p.nom),
          el("button", { class: "bouton", type: "button", onclick: (e) => { ajouter(p.ref, taille, qte); confirmer(e.currentTarget); } }, "Ajouter au panier"));

    zone.replaceChildren(
      el("nav", { class: "fil", "aria-label": "Fil d’Ariane" },
        el("a", { href: "index.html#boutique" }, "La boutique"), " / ",
        el("a", { href: `index.html?famille=${p.famille}#boutique` }, FAMILLES[p.famille])),
      el("div", { class: "fiche" },
        el("div", { class: "galerie" }, el("div", { class: "grande" }, grande), p.photos > 1 && vignettes),
        el("div", { class: "details" },
          el("h1", {}, p.nom), prix,
          el("p", { class: "description" }, p.description),
          tailles, achat,
          el("ul", { class: "garanties" },
            el("li", {}, "Fait main"),
            el("li", {}, "Paiement par carte sécurisé avec SumUp"),
            el("li", {}, "Retour possible sous 14 jours")))));

    const voisins = PRODUITS.filter((x) => x.famille === p.famille && x !== p && !x.vendu).slice(0, 4);
    if (voisins.length) {
      $("#voisins").hidden = false;
      $("#voisins ul").replaceChildren(...voisins.map(carte));
    }
  }

  function compteurQte(depart, onChange, nom) {
    let n = depart;
    const sortie = el("output", {}, String(n));
    const moins = el("button", { type: "button", "aria-label": `Retirer un ${nom}`, onclick: () => bouger(-1) }, "−");
    const plus = el("button", { type: "button", "aria-label": `Ajouter un ${nom}`, onclick: () => bouger(1) }, "+");
    const etat = () => { sortie.textContent = n; moins.disabled = n <= 1; plus.disabled = n >= QTE_MAX; };
    const bouger = (d) => { n = Math.min(QTE_MAX, Math.max(1, n + d)); etat(); onChange(n); };
    etat();
    return el("div", { class: "qte", role: "group", "aria-label": "Quantité" }, moins, sortie, plus);
  }

  /* ---------------------------------------------------------------- Panier */
  function pagePanier() {
    const zone = $("#panier");
    if (!zone) return;
    const lignes = lirePanier();
    if (!lignes.length) {
      zone.replaceChildren(el("div", { class: "vide" },
        el("p", {}, "Votre panier est vide pour l’instant."),
        el("a", { class: "bouton", href: "index.html#boutique" }, "Voir les créations")));
      return;
    }

    const total = el("strong", {}, euros(totalPanier(lignes)));
    const liste = el("ul", { class: "lignes" }, ...lignes.map((l) => {
      const p = produit(l.ref);
      const sous = el("p", { class: "sous-total" }, euros(prixLigne(l) * l.qte));
      const image = p.tailles ? p.tailles.find((t) => t.nom === l.taille).photo || 1 : 1;
      return el("li", {},
        el("a", { href: lien(p), tabindex: "-1", "aria-hidden": "true" }, el("img", { src: photo(p, image, true), alt: "", width: 640, height: 640 })),
        el("div", { class: "ligne-texte" },
          el("h2", {}, el("a", { href: lien(p) }, p.nom)),
          l.taille && el("p", {}, `Taille : ${l.taille}`),
          el("button", { class: "retirer", type: "button", "aria-label": `Supprimer ${p.nom} du panier`, onclick: () => { ecrirePanier(lignes.filter((x) => x !== l)); pagePanier(); } }, "Supprimer")),
        compteurQte(l.qte, (n) => { l.qte = n; ecrirePanier(lignes); sous.textContent = euros(prixLigne(l) * n); total.textContent = euros(totalPanier(lignes)); majCommande(); }, p.nom),
        sous);
    }));

    const commande = el("section", { class: "commande", "aria-label": "Commander" });
    const majCommande = () => commande.replaceChildren(...blocCommande(lignes));
    majCommande();
    zone.replaceChildren(
      el("div", { class: "panier" },
        el("div", {}, liste, el("p", { class: "total" }, el("span", {}, "Total"), total)),
        commande));
  }

  /* Texte de commande envoyé par WhatsApp ou e-mail */
  function messageCommande(lignes, nom, note) {
    const texte = [
      "Bonjour Marie Jolie, je souhaite commander :", "",
      ...lignes.map((l) => `- ${l.qte} x ${produit(l.ref).nom}${l.taille ? ` (${l.taille})` : ""} : ${euros(prixLigne(l) * l.qte)}`),
      "", `Total : ${euros(totalPanier(lignes))}`, `Nom : ${nom}`,
    ];
    if (note) texte.push(`Message : ${note}`);
    return texte.join("\n");
  }

  function blocCommande(lignes) {
    const blocs = [];

    if (BOUTIQUE.whatsapp || BOUTIQUE.email) {
      const nom = el("input", { id: "c-nom", name: "nom", autocomplete: "name", required: true });
      const note = el("textarea", { id: "c-note", name: "note", rows: 3 });
      const envoyer = (canal) => (e) => {
        e.preventDefault();
        if (!nom.reportValidity()) return;
        const texte = encodeURIComponent(messageCommande(lignes, nom.value.trim(), note.value.trim()));
        if (canal === "whatsapp") window.open(`https://wa.me/${BOUTIQUE.whatsapp}?text=${texte}`, "_blank", "noopener");
        else location.href = `mailto:${BOUTIQUE.email}?subject=${encodeURIComponent("Commande Marie Jolie")}&body=${texte}`;
      };
      blocs.push(
        el("h2", {}, "Commander par message"),
        el("p", {}, "Votre commande est déjà rédigée, il ne reste qu’à l’envoyer. Nous vous répondons pour convenir du paiement et de la remise."),
        el("form", { onsubmit: envoyer(BOUTIQUE.whatsapp ? "whatsapp" : "email") },
          el("label", { for: "c-nom" }, "Votre nom"), nom,
          el("label", { for: "c-note" }, "Un message ? (facultatif)"), note,
          BOUTIQUE.whatsapp && el("button", { class: "bouton large", type: "button", onclick: envoyer("whatsapp") }, "Envoyer par WhatsApp"),
          BOUTIQUE.email && el("button", { class: "bouton large" + (BOUTIQUE.whatsapp ? " contour" : ""), type: "button", onclick: envoyer("email") }, "Envoyer par e-mail")));
    }

    blocs.push(
      el("h2", {}, blocs.length ? "Ou payer par carte" : "Payer par carte"),
      el("p", {}, "Le paiement se fait sur notre boutique sécurisée SumUp, en deux temps."),
      el("ol", { class: "etapes-sumup" },
        el("li", {}, el("h3", {}, lignes.length > 1 ? "Ajoutez vos articles sur SumUp" : "Ajoutez votre article sur SumUp"),
          el("p", { class: "consigne" }, lignes.length > 1
            ? "Ouvrez chaque article, cliquez sur « Ajouter au panier », puis revenez ici."
            : "Ouvrez l’article, cliquez sur « Ajouter au panier », puis revenez ici."),
          el("ul", {}, ...lignes.map((l) => {
            const p = produit(l.ref);
            const details = [l.taille && `taille ${l.taille.toLowerCase()}`, l.qte > 1 && `quantité ${l.qte}`].filter(Boolean).join(", ");
            return el("li", {},
              el("span", {}, p.nom, details && el("small", {}, details)),
              el("a", { class: "bouton contour petit", href: sumup(p), target: "marie-jolie-sumup", "aria-label": `Ouvrir ${p.nom} sur SumUp`, onclick: (e) => { e.currentTarget.textContent = "Ouvert ✓"; e.currentTarget.classList.add("fait"); } }, "Ouvrir"));
          }))),
        el("li", {}, el("h3", {}, "Réglez votre panier"),
          el("a", { class: "bouton large", href: `${BOUTIQUE.sumup}/panier`, target: "marie-jolie-sumup" }, "Payer sur SumUp"))));
    return blocs;
  }

  /* ---------------------------------------------------------------- Divers */
  function contacts() {
    $$("[data-contacts]").forEach((ul) => {
      const li = (href, texte) => ul.append(el("li", {}, el("a", { href, rel: "noopener" }, texte)));
      if (BOUTIQUE.whatsapp) li(`https://wa.me/${BOUTIQUE.whatsapp}`, "WhatsApp");
      if (BOUTIQUE.email) li(`mailto:${BOUTIQUE.email}`, BOUTIQUE.email);
      if (BOUTIQUE.instagram) li(`https://www.instagram.com/${BOUTIQUE.instagram}/`, "Instagram");
      li(`${BOUTIQUE.sumup}/contact`, "Nous écrire");
    });
  }

  /* Les coutures se « cousent » quand elles arrivent à l'écran */
  function coutures() {
    const cibles = $$(".couture");
    if (!("IntersectionObserver" in window)) return cibles.forEach((c) => c.classList.add("cousue"));
    const obs = new IntersectionObserver((entrees) => entrees.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("cousue"); obs.unobserve(e.target); }
    }), { threshold: 0.6 });
    cibles.forEach((c) => obs.observe(c));
  }

  pageAccueil();
  pageProduit();
  pagePanier();
  contacts();
  coutures();
  majCompteur();
  // Panier modifié dans un autre onglet, ou retour arrière du navigateur
  addEventListener("storage", (e) => { if (e.key === CLE) { majCompteur(); pagePanier(); } });
  addEventListener("pageshow", (e) => { if (e.persisted) { majCompteur(); pagePanier(); } });
})();
