import './styles/admin.scss';

// Gestion des collections (images) via data-prototype
function setupCollection(root) {
    const target = root.querySelector('[data-collection-target="images"]');
    if (!target) return;

    const proto = target.getAttribute('data-prototype');
    let index = target.querySelectorAll('.collection-item').length;

    const addBtn = root.querySelector('[data-action="add-image"]');
    addBtn?.addEventListener('click', (e) => {
        e.preventDefault();
        const html = proto.replace(/__name__/g, String(index++));
        const wrapper = document.createElement('div');
        wrapper.className = 'collection-item';
        wrapper.innerHTML = html + '<button class="btn subtle" data-action="remove">Retirer du formulaire</button>';
        target.appendChild(wrapper);
    });

    target.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-action="remove"]');
        if (!btn) return;
        e.preventDefault();
        const item = btn.closest('.collection-item');
        item?.remove();
    });
}

async function postForm(url, body) {
    const res = await fetch(url, {
        method: 'POST',
        headers: {'Content-Type': 'application/x-www-form-urlencoded'},
        body: new URLSearchParams(body).toString(),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.text();
}

document.addEventListener('DOMContentLoaded', () => {
    const productFormCard = document.querySelector('[data-form="product"]')?.closest('.form-card') || document;
    setupCollection(productFormCard);

    // 🔽 suppression d'image via fetch POST (évite <form> imbriqué)
    document.addEventListener('click', async (e) => {
        const btn = e.target.closest('[data-remove-image]');
        if (!btn) return;

        e.preventDefault();
        if (!confirm('Supprimer cette image ?')) return;

        btn.disabled = true;
        try {
            await postForm(btn.dataset.url, { _token: btn.dataset.csrf });
            // Option 1 : recharger la page (plus simple)
            window.location.reload();
            // Option 2 (version sans reload) :
            // btn.closest('.collection-item')?.remove();
        } catch (err) {
            console.error(err);
            alert("Erreur lors de la suppression de l'image.");
            btn.disabled = false;
        }
    });

    // auto-hide alerts
    setTimeout(() => {
        document.querySelectorAll('.alert').forEach(a => a.classList.add('hide'));
    }, 2200);
});
