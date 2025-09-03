// assets/app.js
import './styles/app.scss';

// Burger
const burger = document.querySelector('[data-burger]');
if (burger) {
    burger.addEventListener('click', () => {
        const expanded = burger.getAttribute('aria-expanded') === 'true';
        burger.setAttribute('aria-expanded', String(!expanded));
        document.documentElement.classList.toggle('menu-open');
    });
    document.querySelectorAll('#site-menu a').forEach(a => {
        a.addEventListener('click', () => {
            burger.setAttribute('aria-expanded', 'false');
            document.documentElement.classList.remove('menu-open');
        });
    });
}

// Sticky header
const header = document.querySelector('[data-header]');
const onScroll = () => header?.classList.toggle('scrolled', (window.scrollY || 0) > 8);
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

// Reveal on scroll
const obs = new IntersectionObserver((entries) => {
    entries.forEach(e => e.isIntersecting && e.target.classList.add('in'));
}, { threshold: 0.15 });
document.querySelectorAll('.reveal').forEach(el => obs.observe(el));

// Parallax hero
const hero = document.querySelector('[data-hero]');
if (hero) {
    const moveables = hero.querySelectorAll('.orb, .shine');
    window.addEventListener('mousemove', (ev) => {
        const x = (ev.clientX / window.innerWidth - 0.5) * 2;
        const y = (ev.clientY / window.innerHeight - 0.5) * 2;
        moveables.forEach(el => {
            const d = el.classList.contains('shine') ? 10 : 30;
            el.style.transform = `translate3d(${x*d}px, ${y*d}px, 0)`;
        });
    }, { passive: true });
}

// Toggle password (si présent sur /login)
document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-toggle-password]');
    if (!btn) return;
    const input = document.getElementById(btn.getAttribute('data-target'));
    if (!input) return;
    input.type = input.type === 'password' ? 'text' : 'password';
    btn.classList.toggle('on');
});


// --- Galerie produit : clic sur miniatures -> change l'image principale
document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-thumb]');
    if (!btn) return;
    const mainImg = document.querySelector('[data-main]');
    if (!mainImg) return;

    // update src
    const full = btn.getAttribute('data-full');
    if (full) mainImg.setAttribute('src', full);

    // active state
    document.querySelectorAll('.thumbs .thumb').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
});

// --- Zoom léger au survol
document.addEventListener('mousemove', (e) => {
    const box = e.target.closest('.gallery-main');
    if (!box) return;
    const img = box.querySelector('img');
    if (!img) return;
    const rect = box.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 4;  // -2 .. 2
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * 4;
    img.style.transform = `scale(1.03) translate(${x}px, ${y}px)`;
});
document.addEventListener('mouseleave', (e) => {
    const box = e.target.closest?.('.gallery-main');
    if (!box) return;
    const img = box.querySelector('img');
    if (!img) return;
    img.style.transform = '';
}, true);




// --- Newsletter footer (AJAX avec fallback) ---
// gérer l'inscription à la newsletter via AJAX depuis le footer du site.

const nlForm = document.getElementById('newsletter-form');
// On récupère le formulaire (balise <form>) qui a l'ID "newsletter-form".
// Cela correspond au formulaire qu'on a placé dans le footer.

if (nlForm) {
    // On vérifie que le formulaire existe bien sur la page
    // (évite les erreurs si ce JS est chargé sur une page sans ce formulaire).

    nlForm.addEventListener('submit', async (e) => {
        // On ajoute un écouteur d'événement sur la soumission du formulaire.
        // Dès que l’utilisateur clique sur "S’inscrire", ce code se déclenche.

        e.preventDefault();
        // On empêche l’envoi classique du formulaire (rechargement de la page).
        // Ça permet de traiter l’inscription uniquement en AJAX.

        const box = document.getElementById('nl-message');
        // On récupère la <div> prévue pour afficher un message de succès ou d’erreur.

        const fd = new FormData(nlForm);
        // On crée un objet FormData qui contient toutes les données du formulaire
        // (dans notre cas, l'email et le token CSRF).

        const btn = nlForm.querySelector('button[type="submit"]');
        // On récupère le bouton "S’inscrire" du formulaire.

        btn.disabled = true;
        // On désactive le bouton pour éviter que l’utilisateur clique plusieurs fois
        // pendant que la requête AJAX est en cours.

        try {
            // On entre dans le bloc "try" = tentative d’exécuter la requête AJAX.

            const res = await fetch(nlForm.action, {
                // On envoie une requête HTTP à l’URL du formulaire (attribut action="...").
                method: 'POST',
                // On envoie les données par la méthode POST.
                body: fd,
                // Le corps de la requête contient notre FormData (email + token CSRF).
                headers: { 'X-Requested-With': 'XMLHttpRequest' }
                // On ajoute un header spécial pour indiquer au serveur
                // que la requête vient en AJAX (pratique côté Symfony pour différencier).
            });

            const data = await res.json();
            // On attend la réponse du serveur et on la convertit en JSON.
            // Exemple de réponse possible :
            // { "ok": true, "message": "Merci, inscription confirmée !" }

            box.textContent = data.message || (data.ok ? 'Inscription enregistrée.' : 'Erreur.');
            // On affiche le message renvoyé par le serveur (s’il existe).
            // Sinon, si "ok = true", on met un message par défaut "Inscription enregistrée."
            // Et si "ok = false", on met "Erreur."

            box.className = 'nl-message ' + (data.ok ? 'ok' : 'err');
            // On change la classe CSS du message pour appliquer un style visuel
            // (exemple : vert si ok, rouge si err).

            if (data.ok) nlForm.reset();
            // Si l’inscription a fonctionné, on vide le formulaire (reset).
        } catch (err) {
            // Si une erreur survient (pas de connexion, serveur planté, etc.).

            box.textContent = "Erreur réseau. Réessayez.";
            // On affiche un message clair à l’utilisateur.

            box.className = 'nl-message err';
            // On applique la classe CSS "err".
        } finally {
            // Ce bloc s’exécute toujours, qu’il y ait une erreur ou non.

            btn.disabled = false;
            // On réactive le bouton d’inscription pour que l’utilisateur puisse réessayer.
        }
    });
}

// Fallback image sans inline onerror
document.addEventListener(
    "error",
    (e) => {
        const el = e.target;
        if (el && el.tagName === "IMG") {
            const fb = el.getAttribute("data-fallback");
            // évite boucle infinie
            if (fb && !el.dataset.fallbackUsed) {
                el.dataset.fallbackUsed = "1";
                el.src = fb;
            } else {
                // marque visuellement une image définitivement cassée (optionnel)
                el.classList.add("img-broken");
            }
        }
    },
    true // capture pour attraper les erreurs de chargement
);



// Toggle afficher/masquer mot de passe
document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-pw-toggle]');
    if (!btn) return;
    const wrap = btn.closest('.password-wrap');
    if (!wrap) return;
    const input = wrap.querySelector('input[data-pw]');
    if (!input) return;

    input.type = input.type === 'password' ? 'text' : 'password';
    btn.setAttribute('aria-pressed', input.type === 'text' ? 'true' : 'false');
});
