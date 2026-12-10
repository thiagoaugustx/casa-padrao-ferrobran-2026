/* FERROBRAN — expansão vertical V4 */
function initializeConstructionInteraction() {
  const root = document.querySelector('#sistema-construtivo.fbx-section');
  if (!root || root.dataset.ready === 'true') return;
  root.dataset.ready = 'true';
  const area = root.querySelector('.fbx-interactive');
  const stage = root.querySelector('.fbx-stage');
  const visual = root.querySelector('.fbx-visual');
  const toggle = root.querySelector('.fbx-toggle');
  const layers = [...root.querySelectorAll('.fbx-layer, .fb4-highlight')];
  const cards = [...root.querySelectorAll('.fbx-card')];
  let expanded = false, pinned = false, active = null, timer;
  function select(key) {
    active = key;
    stage.classList.toggle('has-active', Boolean(key));
    layers.forEach(el => el.classList.toggle('is-active', el.dataset.part === key));
    cards.forEach(el => { const selected = el.dataset.part === key; el.classList.toggle('is-active',selected); el.setAttribute('aria-pressed', String(selected)); });
  }
  function open(value) {
    expanded = value;
    stage.classList.toggle('is-expanded', value);
    toggle.setAttribute('aria-expanded', String(value));
    toggle.innerHTML = value ? 'Fechar estrutura <span aria-hidden="true">−</span>' : 'Explorar estrutura <span aria-hidden="true">+</span>';
    if (!value) { pinned = false; select(null); }
  }
  function cancelClose() { clearTimeout(timer); }
  function closeLater() { cancelClose(); timer = setTimeout(() => { if (!pinned && !area.querySelector(":focus-visible")) open(false); }, 300); }
  area.addEventListener('pointerenter', cancelClose);
  area.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') closeLater(); });
  visual.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { cancelClose(); open(true); } });
  visual.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || !expanded) return; const layer = e.target.closest('.fbx-layer'); const key = layer?.dataset.part || null; if (key !== active) select(key); });
  visual.addEventListener('click', e => { cancelClose(); if (!expanded) { pinned = true; open(true); return; } const layer = e.target.closest('.fbx-layer'); if (layer) select(layer.dataset.part); });
  toggle.addEventListener('click', () => { cancelClose(); const next = !expanded; pinned = next; open(next); });
  cards.forEach(card => {
    const activate = () => { cancelClose(); open(true); select(card.dataset.part); };
    card.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') activate(); });
    card.addEventListener('focus', () => { if (card.matches(':focus-visible')) activate(); });
    card.addEventListener('click', e => { pinned = e.detail === 0 || !matchMedia('(hover:hover)').matches; activate(); });
  });
  area.addEventListener('focusout', e => { if (!area.contains(e.relatedTarget)) closeLater(); });
  root.addEventListener('keydown', e => { if (e.key === 'Escape') { cancelClose(); open(false); toggle.focus({preventScroll:true}); } });
  document.addEventListener('pointerdown', e => { if (!area.contains(e.target) && expanded) { cancelClose(); open(false); } });
  open(false);
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initializeConstructionInteraction, {once:true});
else initializeConstructionInteraction();

document.addEventListener("DOMContentLoaded", function () {

    /* =====================================================
       ELEMENTOS
    ===================================================== */

    const proposalForm =
        document.getElementById("proposalForm");

    const proposalSubmit =
        document.getElementById("proposalSubmit");

    const proposalMessage =
        document.getElementById("proposalMessage");

    const whatsappInput =
        document.getElementById("whatsapp");


    /* =====================================================
       VERIFICA SE O FORMULÁRIO EXISTE
    ===================================================== */

    if (!proposalForm) {

        console.error(
            "ERRO: formulário #proposalForm não encontrado."
        );

        return;

    }


    console.log(
        "Formulário Ferrobran carregado com sucesso."
    );


    /* =====================================================
       URL DO APPS SCRIPT
    ===================================================== */

  const SCRIPT_URL =
    "https://script.google.com/macros/s/AKfycbwik2rsyHaJxP1eONXrDoVZ_VP7ktPUVRxvSc6aUdUrfjk8_iEGJjuiSt71s0bylXGx/exec";

    console.log(
    "APPS SCRIPT UTILIZADO:",
    SCRIPT_URL
    );

    /* =====================================================
       MÁSCARA WHATSAPP
    ===================================================== */

    if (whatsappInput) {

        whatsappInput.addEventListener(
            "input",
            function (event) {

                let value =
                    event.target.value
                        .replace(/\D/g, "")
                        .substring(0, 11);


                if (value.length > 10) {

                    value = value.replace(
                        /^(\d{2})(\d{5})(\d{4})$/,
                        "($1) $2-$3"
                    );

                } else if (value.length > 6) {

                    value = value.replace(
                        /^(\d{2})(\d{4})(\d+)/,
                        "($1) $2-$3"
                    );

                } else if (value.length > 2) {

                    value = value.replace(
                        /^(\d{2})(\d+)/,
                        "($1) $2"
                    );

                } else if (value.length > 0) {

                    value = value.replace(
                        /^(\d*)/,
                        "($1"
                    );

                }


                event.target.value = value;

            }
        );

    }


    /* =====================================================
       ENVIO DO FORMULÁRIO
    ===================================================== */

    proposalForm.addEventListener(
        "submit",
        async function (event) {

            /*
             * Impede a página de atualizar
             */
            event.preventDefault();

            event.stopPropagation();


            console.log(
                "Botão enviar acionado."
            );


            /* =================================================
               LIMPA MENSAGEM ANTERIOR
            ================================================= */

            if (proposalMessage) {

                proposalMessage.className =
                    "proposal-message";

                proposalMessage.textContent =
                    "";

            }


            /* =================================================
               BOTÃO CARREGANDO
            ================================================= */

            if (proposalSubmit) {

                proposalSubmit.classList.add(
                    "loading"
                );

                proposalSubmit.disabled =
                    true;

            }


            try {

                /* =============================================
                   CAPTURA OS DADOS
                ============================================= */

                const formData =
                    new FormData(proposalForm);


                console.log(
                    "Dados que serão enviados:"
                );


                for (
                    const [campo, valor]
                    of formData.entries()
                ) {

                    console.log(
                        campo,
                        ":",
                        valor
                    );

                }


                /* =============================================
                   ENVIA PARA O GOOGLE APPS SCRIPT
                ============================================= */

                console.log(
                    "Enviando para Apps Script..."
                );


                await fetch(
                    SCRIPT_URL,
                    {
                        method: "POST",

                        body: formData,

                        mode: "no-cors"
                    }
                );


                console.log(
                    "Requisição enviada."
                );


                /* =============================================
                   MENSAGEM DE SUCESSO
                ============================================= */

                if (proposalMessage) {

                    proposalMessage.className =
                        "proposal-message success";


                    proposalMessage.innerHTML = `
                        <strong>Solicitação enviada!</strong><br>
                        Recebemos suas informações.
                        Nossa equipe entrará em contato em breve.
                    `;

                }


                /* =============================================
                   LIMPA FORMULÁRIO
                ============================================= */

                proposalForm.reset();


            } catch (error) {

                console.error(
                    "Erro ao enviar:",
                    error
                );


                if (proposalMessage) {

                    proposalMessage.className =
                        "proposal-message error";


                    proposalMessage.innerHTML = `
                        <strong>Não foi possível enviar.</strong><br>
                        Tente novamente em alguns instantes.
                    `;

                }

            } finally {

                /* =============================================
                   RESTAURA BOTÃO
                ============================================= */

                if (proposalSubmit) {

                    proposalSubmit.classList.remove(
                        "loading"
                    );


                    proposalSubmit.disabled =
                        false;

                }

            }

        }
    );

});

const footerYear =
    document.getElementById("fb-footer-year");

if (footerYear) {
    footerYear.textContent =
        new Date().getFullYear();
}

/* ========================================
   NAVBAR ADAPTATIVA
======================================== */

document.addEventListener("DOMContentLoaded", () => {

    const header = document.querySelector("#header");
    const hero = document.querySelector(".hero-banner");

    if (!header || !hero) return;

    function updateNavbar() {

        const heroBottom = hero.getBoundingClientRect().bottom;
        const headerBottom = header.getBoundingClientRect().bottom;

        header.classList.toggle(
            "is-scrolled",
            heroBottom <= headerBottom
        );

    }

    window.addEventListener("scroll", updateNavbar, {
        passive: true
    });

    window.addEventListener("resize", updateNavbar);

    updateNavbar();

});

/* ========================================
   SCROLL REVEAL — SISTEMA CONSTRUTIVO
======================================== */

function initSystemReveal() {

    const section = document.querySelector(".system-section");
    const content = document.querySelector(".system-copy");

    if (!section || !content) return;

    if (!("IntersectionObserver" in window)) return;

    if (window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches) return;

    section.classList.add("reveal-pending");

    const observer = new IntersectionObserver(
        ([entry]) => {

            if (entry.isIntersecting) {

                section.classList.remove("reveal-pending");
                section.classList.add("is-visible");

                observer.disconnect();

            }

        },
        {
            threshold: 0.15,
            rootMargin: "0px 0px -40px 0px"
        }
    );

    observer.observe(content);
}

if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        initSystemReveal
    );

} else {

    initSystemReveal();

}

/* ========================================
   AMPLIAÇÃO DAS PLANTAS — FERROBRAN
======================================== */

function initPlantasModal() {
    const section = document.querySelector("#a-casa");
    if (!section || section.dataset.plantasModalReady === "true") return;
    if (!section.querySelector(".acasa-card__expandir")) return;

    // Reutiliza o modal atual ou cria o HTML necessário automaticamente.
    let modal = document.getElementById("acasaModal");

    if (!modal || modal.tagName !== "DIALOG") {
        const novoModal = document.createElement("dialog");
        novoModal.id = "acasaModal";
        if (modal) modal.replaceWith(novoModal);
        else document.body.appendChild(novoModal);
        modal = novoModal;
    }

    modal.classList.add("acasa-modal");
    modal.setAttribute("aria-labelledby", "acasaModalTitle");

    if (!modal.querySelector("#acasaModalImg") ||
        !modal.querySelector("#acasaModalTitle") ||
        !modal.querySelector("#acasaModalClose")) {
        modal.innerHTML = `
            <div class="acasa-modal__topo">
                <strong id="acasaModalTitle">Planta ampliada</strong>
                <button type="button" class="acasa-modal__fechar"
                    id="acasaModalClose" aria-label="Fechar visualização">&times;</button>
            </div>
            <div class="acasa-modal__conteudo">
                <img id="acasaModalImg" alt="">
            </div>
        `;
    }

    const modalImg = modal.querySelector("#acasaModalImg");
    const modalTitle = modal.querySelector("#acasaModalTitle");
    const modalClose = modal.querySelector("#acasaModalClose");
    let ultimoBotao = null;

    if (typeof modal.showModal !== "function") {
        console.error("O navegador não suporta o elemento dialog.");
        return;
    }

    section.dataset.plantasModalReady = "true";

    section.addEventListener("click", (event) => {
        const botao = event.target.closest(".acasa-card__expandir");
        if (!botao) return;
        event.preventDefault();

        const card = botao.closest(".acasa-card");
        const imagem = card?.querySelector(".acasa-card__figure img");
        const titulo = card?.querySelector(".acasa-card__header h3");
        const src = imagem?.currentSrc || imagem?.getAttribute("src");
        if (!imagem || !src) return;

        ultimoBotao = botao;
        modalImg.src = src;
        modalImg.alt = imagem.alt || "Planta ampliada";
        modalTitle.textContent = titulo?.textContent.trim() || "Planta ampliada";

        if (!modal.open) modal.showModal();
        modal.scrollTop = 0;
        const conteudo = modal.querySelector(".acasa-modal__conteudo");
        if (conteudo) conteudo.scrollLeft = 0;
        modalClose.focus({ preventScroll: true });
    });

    modalClose.addEventListener("click", () => modal.close());

    modal.addEventListener("click", (event) => {
        if (event.target !== modal) return;
        const rect = modal.getBoundingClientRect();
        if (event.clientX < rect.left || event.clientX > rect.right ||
            event.clientY < rect.top || event.clientY > rect.bottom) {
            modal.close();
        }
    });

    modal.addEventListener("close", () => {
        modalImg.removeAttribute("src");
        ultimoBotao?.focus({ preventScroll: true });
    });
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initPlantasModal, { once: true });
} else {
    initPlantasModal();
}
