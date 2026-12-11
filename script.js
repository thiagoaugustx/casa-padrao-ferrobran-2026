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
   SCROLL REVEAL — SISTEMA CONSTRUTIVO
======================================== */

/* =========================================
   SCROLL REVEAL — A CASA EM CAMADAS
========================================= */

function initSystemReveal() {
    const section = document.querySelector('#sistema-construtivo.fbx-section');
    if (!section || section.dataset.systemRevealReady === 'true') return;
    if (!('IntersectionObserver' in window)) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motion.matches) return;
    section.dataset.systemRevealReady = 'true';

    const originals = [];
    let index = 0;
    let lastLine = null;
    let timer;

    function restoreLines() {
        clearTimeout(timer);
        originals.splice(0).forEach(({ element, original }) => {
            element.textContent = original;
        });
        window.removeEventListener('resize', restoreLines);
        document.fonts?.removeEventListener('loadingdone', restoreLines);
    }

    function splitLines(element) {
        if (element.children.length) return;
        const original = element.textContent;
        const text = original.replace(/\s+/g, ' ').trim();
        if (!text) return;
        const node = element.firstChild;
        // O HTML original da seção contém apenas texto nesses elementos.
        if (!node || node.nodeType !== Node.TEXT_NODE) return;
        const range = document.createRange();
        const lines = [];
        let previousTop = null;

        // Mede o texto original sem inserir quebras fixas.
        for (const match of original.matchAll(/\S+/g)) {
            range.setStart(node, match.index);
            range.setEnd(node, match.index + match[0].length);
            const rect = range.getBoundingClientRect();
            if (previousTop === null || Math.abs(rect.top - previousTop) > 2) {
                lines.push(match[0]);
                previousTop = rect.top;
            } else {
                lines[lines.length - 1] += ' ' + match[0];
            }
        }
        if (!lines.length) return;

        const fragment = document.createDocumentFragment();
        lines.forEach((line, i) => {
            const mask = document.createElement('span');
            const inner = document.createElement('span');
            mask.className = 'fbx-line';
            inner.className = 'fbx-line-inner';
            inner.style.setProperty('--fbx-line-index', index++);
            inner.textContent = line + (i < lines.length - 1 ? ' ' : '');
            mask.append(inner);
            fragment.append(mask);
            lastLine = inner;
        });
        originals.push({ element, original });
        element.classList.add('fbx-lines-ready');
        element.replaceChildren(fragment);
    }

    function reveal(instant = false) {
        if (!section.classList.contains('reveal-pending')) return;
        observer.disconnect();
        if (!instant && !motion.matches) {
            try {
                section.querySelectorAll('.fbx-copy h2, .fbx-copy > p').forEach(splitLines);
            } catch (error) {
                restoreLines();
                lastLine = null;
                console.warn('Revelação de linhas indisponível:', error);
            }
        }
        section.classList.remove('reveal-pending');
        if (!instant && !motion.matches) section.classList.add('is-visible');
        if (lastLine) {
            lastLine.addEventListener('animationend', restoreLines, { once: true });
            timer = setTimeout(restoreLines, 8000);
            window.addEventListener('resize', restoreLines, { once: true });
            document.fonts?.addEventListener('loadingdone', restoreLines, { once: true });
        }
    }

    const observer = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) reveal();
    }, { threshold: 0.10, rootMargin: '0px 0px -5% 0px' });

    section.classList.add('reveal-pending');
    observer.observe(section);
    section.addEventListener('focusin', () => reveal(true), { once: true });
    motion.addEventListener?.('change', event => {
        if (event.matches) { restoreLines(); reveal(true); }
    });
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initSystemReveal, { once: true });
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

/* ========================================
   NAVBAR ADAPTATIVA — FERROBRAN
======================================== */

function initAdaptiveNavbar() {

    const header = document.querySelector("#header");
    const hero = document.querySelector(".hero-banner");

    if (!header || !hero) return;

    const navbar = header.querySelector(".navbar");

    if (!navbar) return;

    let ticking = false;

    function updateNavbar() {

        const heroBottom =
            hero.getBoundingClientRect().bottom;

        const navbarTop =
            navbar.getBoundingClientRect().top;

        const navbarHeight =
            parseFloat(getComputedStyle(navbar).minHeight)
            || 76;

        const navbarBottom =
            navbarTop + navbarHeight;

        const isScrolled =
            heroBottom <= navbarBottom;

        header.classList.toggle(
            "is-scrolled",
            isScrolled
        );

        ticking = false;

    }

    function requestUpdate() {

        if (ticking) return;

        ticking = true;

        requestAnimationFrame(updateNavbar);

    }

    window.addEventListener("scroll", requestUpdate, {
        passive: true
    });

    window.addEventListener("resize", requestUpdate);

    window.addEventListener("pageshow", requestUpdate);

    if ("ResizeObserver" in window) {

        const observer = new ResizeObserver(requestUpdate);

        observer.observe(hero);

    }

    updateNavbar();

}

if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        initAdaptiveNavbar,
        { once: true }
    );

} else {

    initAdaptiveNavbar();

}

/* =========================================
   POR QUE CONSTRUIR COM AÇO?
   SCROLL REVEAL + STAGGER
========================================= */

function initProcessReveal() {

    const section = document.querySelector(".pqconstruir");

    if (!section) return;

    if (section.dataset.revealReady === "true") return;

    if (!("IntersectionObserver" in window)) return;

    if (
        window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches
    ) return;

    section.dataset.revealReady = "true";

    const steps = section.querySelectorAll(
        ".boxs-construir"
    );

    /* DEFINE A ORDEM DAS ETAPAS */

    steps.forEach((step, index) => {

        step.style.setProperty(
            "--step-index",
            index
        );

    });

    /* PREPARA A ANIMAÇÃO */

    section.classList.add("process-pending");

    function revealSection() {

        section.classList.remove("process-pending");

        section.classList.add("process-visible");

        observer.disconnect();

    }

    /* DETECTA A CHEGADA NA SECTION */

    const observer = new IntersectionObserver(

        ([entry]) => {

            if (entry.isIntersecting) {

                revealSection();

            }

        },

        {
            threshold: 0.10,
            rootMargin: "0px 0px -10% 0px"
        }

    );

    observer.observe(section);

    section.addEventListener(
        "focusin",
        revealSection,
        { once: true }
    );

}

/* INICIALIZAÇÃO */

if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        initProcessReveal,
        { once: true }
    );

} else {

    initProcessReveal();

}

/* =========================================
   POR DENTRO DA CASA
   CINEMATIC REVEAL + AUTO COMPARISON
========================================= */

function initCinematicComparison() {

    const section = document.querySelector(
        ".transformacao-casa"
    );

    if (!section) return;

    if (section.dataset.cinematicReady === "true") return;

    if (!("IntersectionObserver" in window)) return;

    if (
        window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches
    ) return;

    const text = section.querySelector(
        ".transformacao-texto"
    );

    const comparator = section.querySelector(
        ".comparador-casa"
    );

    const range = section.querySelector(
        ".comparador-range"
    );

    if (!text || !comparator || !range) return;

    section.dataset.cinematicReady = "true";

    let cancelled = false;
    let animationFrame;
    let startTimer;

    /* POSIÇÃO DO COMPARADOR */

    function setPosition(value) {

        range.value = Math.round(value);

        range.dispatchEvent(
            new Event("input", { bubbles: true })
        );

    }

    /* INTERROMPE A DEMONSTRAÇÃO */

    function cancelDemo() {

        cancelled = true;

        clearTimeout(startTimer);

        cancelAnimationFrame(animationFrame);

    }

    comparator.addEventListener(
        "pointerdown", cancelDemo
    );

    range.addEventListener(
        "keydown", cancelDemo
    );

    range.addEventListener(
        "focus", cancelDemo
    );

    /* SUAVIZAÇÃO DO MOVIMENTO */

    function easeInOut(t) {

        return -(Math.cos(Math.PI * t) - 1) / 2;

    }

    /* ANIMAÇÃO AUTOMÁTICA */

    function animateComparison() {

        if (cancelled) return;

        const points = [
            { time: 0,    value: Number(range.value) },
            { time: 800,  value: 78 },
            { time: 2000, value: 22 },
            { time: 2800, value: 50 }
        ];

        const start = performance.now();

        function frame(now) {

            if (cancelled) return;

            const elapsed = now - start;

            if (elapsed >= 2800) {

                setPosition(50);

                return;

            }

            for (let i = 0; i < points.length - 1; i++) {

                const a = points[i];
                const b = points[i + 1];

                if (elapsed <= b.time) {

                    const progress =
                        (elapsed - a.time) /
                        (b.time - a.time);

                    const value =
                        a.value +
                        (b.value - a.value) *
                        easeInOut(progress);

                    setPosition(value);

                    break;

                }

            }

            animationFrame =
                requestAnimationFrame(frame);

        }

        animationFrame =
            requestAnimationFrame(frame);

    }

    /* PREPARAÇÃO */

    text.classList.add("cinematic-pending");

    comparator.classList.add("cinematic-pending");

    /* DETECTA A ENTRADA NA TELA */

    const observer = new IntersectionObserver(

        (entries) => {

            entries.forEach(entry => {

                if (!entry.isIntersecting) return;

                entry.target.classList.remove(
                    "cinematic-pending"
                );

                entry.target.classList.add(
                    "cinematic-visible"
                );

                if (entry.target === comparator) {

                    startTimer = setTimeout(
                        animateComparison,
                        1300
                    );

                }

                observer.unobserve(entry.target);

            });

        },

        {
            threshold: 0.20
        }

    );

    observer.observe(text);

    observer.observe(comparator);

}

/* INICIALIZAÇÃO */

if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        initCinematicComparison,
        { once: true }
    );

} else {

    initCinematicComparison();

}

/* =========================================================
   EXPLORADOR ESTRUTURAL — SCROLL REVEAL RESPONSIVO
========================================================= */
function initStructuralExplorerReveal() {
    const section = document.querySelector('#estrutura.estrutura');
    if (!section || section.dataset.pieceRevealReady === 'true') return;
    if (!('IntersectionObserver' in window)) return;

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motion.matches) return;

    const intro = section.querySelector('.estrutura__introducao');
    const diagram = section.querySelector('.estrutura__diagrama');
    if (!intro || !diagram) return;

    section.dataset.pieceRevealReady = 'true';

    // Numeração idêntica para os botões laterais e os marcadores.
    const order = ['pilares', 'ligacoes', 'bases', 'principais', 'secundarias', 'deck'];
    diagram.querySelectorAll('.estrutura__item, .estrutura__hotspot').forEach(el => {
        const index = order.indexOf(el.dataset.parte);
        if (index !== -1) el.style.setProperty('--piece-index', index);
    });

    let restoreText = () => {};
    let cleanupTimer;

    // Mede as linhas que o navegador realmente renderizou.
    // Não fixa quebras de linha do desktop no celular.
    function prepareLines() {
        const originals = [];
        let index = 0;
        let lastLine = null;

        intro.querySelectorAll('[data-piece-lines]').forEach(element => {
            if (element.children.length) return;
            const original = element.textContent;
            const text = original.replace(/\s+/g, ' ').trim();
            if (!text) return;
            element.textContent = text;
            const node = element.firstChild;
            const range = document.createRange();
            const lines = [];
            let previousTop = null;

            for (const match of text.matchAll(/\S+/g)) {
                range.setStart(node, match.index);
                range.setEnd(node, match.index + match[0].length);
                const rect = range.getBoundingClientRect();
                if (previousTop === null || Math.abs(rect.top - previousTop) > 2) {
                    lines.push(match[0]);
                    previousTop = rect.top;
                } else {
                    lines[lines.length - 1] += ' ' + match[0];
                }
            }

            if (!lines.length) { element.textContent = original; return; }
            originals.push({ element, original });
            const fragment = document.createDocumentFragment();

            lines.forEach((line, lineIndex) => {
                const mask = document.createElement('span');
                mask.className = 'piece-line';
                const inner = document.createElement('span');
                inner.className = 'piece-line-inner';
                inner.style.setProperty('--piece-index', index++);
                // Espaço entre linhas também preserva o texto lido ou copiado.
                inner.textContent = line + (lineIndex < lines.length - 1 ? ' ' : '');
                mask.append(inner);
                fragment.append(mask);
                lastLine = inner;
            });
            element.replaceChildren(fragment);
        });

        // Depois da animação, devolve o texto original ao fluxo responsivo.
        restoreText = () => {
            clearTimeout(cleanupTimer);
            originals.forEach(({ element, original }) => { element.textContent = original; });
            restoreText = () => {};
            window.removeEventListener('resize', onResize);
            document.fonts?.removeEventListener('loadingdone', onResize);
        };
        if (lastLine) {
            lastLine.addEventListener('animationend', () => restoreText(), { once: true });
            cleanupTimer = setTimeout(() => restoreText(), 5000);
            window.addEventListener('resize', onResize, { once: true });
            document.fonts?.addEventListener('loadingdone', onResize, { once: true });
        }
    }

    function onResize() { restoreText(); }

    function reveal(target, instant = false) {
        if (instant && target === diagram) target.classList.add('piece-instant');
        if (!target.classList.contains('piece-pending')) return;
        if (target === intro && !instant && !motion.matches) {
            try { prepareLines(); } catch (error) {
                restoreText();
                console.warn('Revelação de linhas indisponível:', error);
            }
        }
        target.classList.remove('piece-pending');
        target.classList.add('piece-visible');
        observer.unobserve(target);
    }

    // Observa o texto e o diagrama separadamente, também no layout mobile.
    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) reveal(entry.target);
        });
    }, { threshold: 0, rootMargin: '0px 0px -12% 0px' });

    [intro, diagram].forEach(target => {
        target.classList.add('piece-pending');
        observer.observe(target);
    });

    // Não atrasa o acesso aos controles do explorador por mouse, toque ou teclado.
    const showDiagram = () => reveal(diagram, true);
    diagram.addEventListener('pointerdown', showDiagram, { capture: true, once: true });
    diagram.addEventListener('focusin', showDiagram, { once: true });

    function reduceMotion(event) {
        if (!event.matches) return;
        restoreText();
        reveal(intro, true);
        reveal(diagram, true);
        observer.disconnect();
    }
    motion.addEventListener?.('change', reduceMotion);
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initStructuralExplorerReveal, { once: true });
} else {
    initStructuralExplorerReveal();
}

