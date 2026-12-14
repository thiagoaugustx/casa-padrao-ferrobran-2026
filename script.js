/* Ferrobran — revisão v2 | escopo isolado */
(function () {
    "use strict";
    if (document.documentElement.dataset.ferrobranBoot === "v2") return;
    document.documentElement.dataset.ferrobranBoot = "v2";
/* FERROBRAN | JavaScript revisado por módulos. */

function initializeConstructionInteraction() {
    const root = document.querySelector('#sistema-construtivo.fbx-section');
    if (!root || root.dataset.ready === 'true')
        return;
    const area = root.querySelector('.fbx-interactive');
    const stage = root.querySelector('.fbx-stage');
    const visual = root.querySelector('.fbx-visual');
    const toggle = root.querySelector('.fbx-toggle');
    if (!area || !stage || !visual) return;
    root.dataset.ready = 'true';
    const layers = [...root.querySelectorAll('.fbx-layer, .fb4-highlight')];
    const cards = [
        ...root.querySelectorAll('.fbx-card[data-part]')
    ];
    let expanded = false, pinned = false, active = null, timer;
    function select(key) {
        active = key;
        stage.classList.toggle('has-active', Boolean(key));
        layers.forEach(el => el.classList.toggle('is-active', el.dataset.part === key));
        cards.forEach(el => { const selected = el.dataset.part === key; el.classList.toggle('is-active', selected); el.setAttribute('aria-pressed', String(selected)); });
    }
    function open(value) {
        expanded = value;
        stage.classList.toggle('is-expanded', value);
        if (toggle) {
            toggle.setAttribute('aria-expanded', String(value));
            toggle.innerHTML = value ? 'Fechar estrutura <span aria-hidden="true">−</span>' : 'Explorar estrutura <span aria-hidden="true">+</span>';
        }
        if (!value) {
            pinned = false;
            select(null);
        }
    }
    const staticCard = root.querySelector('.fbx-card--static');
    if (staticCard) {
        staticCard.addEventListener('pointerenter', (event) => {
            if (event.pointerType !== 'mouse')
                return;
            cancelClose();
            if (expanded) {
                open(false);
            }
        });
    }
    function cancelClose() { clearTimeout(timer); }
    function closeLater() { cancelClose(); timer = setTimeout(() => { if (!pinned && !area.querySelector(":focus-visible"))
        open(false); }, 300); }
    area.addEventListener('pointerenter', cancelClose);
    area.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse')
        closeLater(); });
    visual.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') {
        cancelClose();
        open(true);
    } });
    visual.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || !expanded)
        return; const layer = e.target.closest('.fbx-layer'); const key = layer?.dataset.part || null; if (key !== active)
        select(key); });
    visual.addEventListener('click', e => { cancelClose(); if (!expanded) {
        pinned = true;
        open(true);
        return;
    } const layer = e.target.closest('.fbx-layer'); if (layer)
        select(layer.dataset.part); });
    toggle?.addEventListener('click', () => { cancelClose(); const next = !expanded; pinned = next; open(next); });
    cards.forEach(card => {
        const activate = () => { cancelClose(); open(true); select(card.dataset.part); };
        card.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse')
            activate(); });
        card.addEventListener('focus', () => { if (card.matches(':focus-visible'))
            activate(); });
        card.addEventListener('click', e => { pinned = e.detail === 0 || !matchMedia('(hover:hover)').matches; activate(); });
    });
    area.addEventListener('focusout', e => { if (!area.contains(e.relatedTarget))
        closeLater(); });
    root.addEventListener('keydown', e => { if (e.key === 'Escape') {
        cancelClose();
        open(false);
        if (toggle?.getClientRects().length) toggle.focus({ preventScroll: true });
    } });
    document.addEventListener('pointerdown', e => { if (!area.contains(e.target) && expanded) {
        cancelClose();
        open(false);
    } });
    open(false);
}

function initProposalForm() {
    const proposalForm = document.getElementById("proposalForm");
    const proposalSubmit = document.getElementById("proposalSubmit");
    const proposalMessage = document.getElementById("proposalMessage");
    const whatsappInput = document.getElementById("whatsapp");

    if (!proposalForm || !proposalSubmit || !proposalMessage || !whatsappInput) {
        console.error("[Ferrobran] Elementos do formulário não encontrados.");
        return;
    }
    if (proposalForm.dataset.integrationReady === "true") return;
    proposalForm.dataset.integrationReady = "true";

    const API_URL = "https://ferrobran-leads-api.thiagoacdesouza.workers.dev/api/proposta";
    const CAMPOS = ["nome", "whatsapp", "email", "cidade", "metragem",
        "tipoProjeto", "mensagem", "consentimento", "website"];
    let enviando = false;
    let requestId = null;
    let ultimoConteudo = null;

    function mostrarMensagem(tipo, titulo, descricao) {
        proposalMessage.className = "proposal-message " + tipo;
        const strong = document.createElement("strong");
        strong.textContent = titulo;
        proposalMessage.replaceChildren(
            strong,
            document.createElement("br"),
            document.createTextNode(descricao)
        );
    }

    function normalizarTelefone(valor) {
        let numero = String(valor).replace(/\D/g, "");
        if ([12, 13].includes(numero.length) && numero.startsWith("55")) {
            numero = numero.slice(2);
        }
        return numero;
    }

    // Máscara brasileira; preserva entradas longas para não aceitar um
    // número incorreto por truncamento silencioso.
    whatsappInput.addEventListener("input", (event) => {
        whatsappInput.setCustomValidity("");
        let value = normalizarTelefone(event.target.value);
        if (value.length > 11) return;
        if (value.length === 11) {
            value = value.replace(/^(\d{2})(\d{5})(\d{4})$/, "($1) $2-$3");
        } else if (value.length > 6) {
            value = value.replace(/^(\d{2})(\d{4})(\d+)$/, "($1) $2-$3");
        } else if (value.length > 2) {
            value = value.replace(/^(\d{2})(\d+)$/, "($1) $2");
        } else if (value.length > 0) {
            value = "(" + value;
        }
        event.target.value = value;
    });

    function resetarTurnstile() {
        try {
            if (window.turnstile && document.getElementById("proposalTurnstile")) {
                window.turnstile.reset("#proposalTurnstile");
            }
        } catch (_) {
            console.warn("[Ferrobran] Não foi possível renovar a verificação de segurança.");
        }
    }

    proposalForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        event.stopPropagation();
        if (enviando) return;

        proposalMessage.className = "proposal-message";
        proposalMessage.textContent = "";

        const telefone = normalizarTelefone(whatsappInput.value);
        whatsappInput.setCustomValidity("");
        if (!/^[1-9]\d(?:[2-5]\d{7}|9\d{8})$/.test(telefone)) {
            whatsappInput.setCustomValidity("Informe um telefone válido com DDD.");
            whatsappInput.reportValidity();
            return;
        }
        if (!proposalForm.reportValidity()) return;

        const formData = new FormData(proposalForm);
        const token = formData.get("cf-turnstile-response");
        if (typeof token !== "string" || !token.trim()) {
            mostrarMensagem("error", "Verificação de segurança pendente.",
                "Aguarde a verificação do Cloudflare ou recarregue a página se ela não aparecer.");
            return;
        }

        // Envia somente os campos esperados pelo Worker, sem credenciais.
        const payload = new URLSearchParams();
        CAMPOS.forEach(campo => {
            const valor = formData.get(campo);
            payload.set(campo, typeof valor === "string" ? valor.trim() : "");
        });
        payload.set("whatsapp", telefone);

        // Mantém o mesmo ID em reenvios dos mesmos dados nesta página.
        const conteudoAtual = payload.toString();
        if (!requestId || ultimoConteudo !== conteudoAtual) {
            if (typeof window.crypto?.randomUUID !== "function") {
                mostrarMensagem("error", "Não foi possível iniciar o envio.",
                    "Abra a landing page pelo endereço HTTPS e tente novamente.");
                return;
            }
            requestId = window.crypto.randomUUID();
            ultimoConteudo = conteudoAtual;
        }
        const idEnviado = requestId;
        payload.set("requestId", idEnviado);
        payload.set("cf-turnstile-response", token.trim());

        // Bloqueia cliques repetidos e alterações nos campos durante o envio.
        const controles = [...proposalForm.querySelectorAll(
            'input:not([type="hidden"]), select, textarea'
        )].filter(el => !el.disabled && CAMPOS.includes(el.name));
        enviando = true;
        proposalSubmit.disabled = true;
        proposalSubmit.classList.add("loading");
        proposalForm.setAttribute("aria-busy", "true");
        controles.forEach(el => { el.disabled = true; });

        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 60000);
        let confirmado = false;
        try {
            const response = await fetch(API_URL, {
                method: "POST",
                body: payload,
                mode: "cors",
                credentials: "omit",
                signal: controller.signal
            });
            const resultado = await response.json().catch(() => null);

            // O Worker só retorna sucesso após a gravação no Google Sheets.
            if (!response.ok || resultado?.ok !== true || resultado.id !== idEnviado) {
                mostrarMensagem("error", "Não foi possível confirmar o envio.",
                    (typeof resultado?.mensagem === "string"
                        ? resultado.mensagem
                        : "Tente novamente em alguns instantes.") + " Seus dados foram mantidos.");
                return;
            }

            confirmado = true;
            mostrarMensagem("success", "Solicitação enviada!",
                "Recebemos suas informações. Nossa equipe entrará em contato em breve.");
        } catch (error) {
            const detalhe = error.name === "AbortError"
                ? "O servidor demorou para responder. Tente novamente."
                : "Verifique sua conexão e tente novamente.";
            mostrarMensagem("error", "Não foi possível confirmar o envio.",
                detalhe + " Seus dados foram mantidos.");
        } finally {
            clearTimeout(timeout);
            controles.forEach(el => { el.disabled = false; });
            if (confirmado) {
                proposalForm.reset();
                whatsappInput.setCustomValidity("");
                requestId = null;
                ultimoConteudo = null;
            }
            // Tokens Turnstile são de uso único, inclusive em reenvios.
            resetarTurnstile();
            enviando = false;
            proposalSubmit.disabled = false;
            proposalSubmit.classList.remove("loading");
            proposalForm.removeAttribute("aria-busy");
        }
    });
}

function initSystemReveal() {
    const section = document.querySelector('#sistema-construtivo.fbx-section');
    if (!section || section.dataset.systemRevealReady === 'true')
        return;
    if (!('IntersectionObserver' in window))
        return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motion.matches)
        return;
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
        if (element.children.length)
            return;
        const original = element.textContent;
        const text = original.replace(/\s+/g, ' ').trim();
        if (!text)
            return;
        const node = element.firstChild;
        if (!node || node.nodeType !== Node.TEXT_NODE)
            return;
        const range = document.createRange();
        const lines = [];
        let previousTop = null;
        for (const match of original.matchAll(/\S+/g)) {
            range.setStart(node, match.index);
            range.setEnd(node, match.index + match[0].length);
            const rect = range.getBoundingClientRect();
            if (previousTop === null || Math.abs(rect.top - previousTop) > 2) {
                lines.push(match[0]);
                previousTop = rect.top;
            }
            else {
                lines[lines.length - 1] += ' ' + match[0];
            }
        }
        if (!lines.length)
            return;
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
        if (!section.classList.contains('reveal-pending'))
            return;
        observer.disconnect();
        if (!instant && !motion.matches) {
            try {
                section.querySelectorAll('.fbx-copy h2, .fbx-copy > p').forEach(splitLines);
            }
            catch (error) {
                restoreLines();
                lastLine = null;
                console.warn('Revelação de linhas indisponível:', error);
            }
        }
        section.classList.remove('reveal-pending');
        if (!instant && !motion.matches)
            section.classList.add('is-visible');
        if (lastLine) {
            lastLine.addEventListener('animationend', restoreLines, { once: true });
            timer = setTimeout(restoreLines, 8000);
            window.addEventListener('resize', restoreLines, { once: true });
            document.fonts?.addEventListener('loadingdone', restoreLines, { once: true });
        }
    }
    const observer = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting)
            reveal();
    }, { threshold: 0.10, rootMargin: '0px 0px -5% 0px' });
    section.classList.add('reveal-pending');
    observer.observe(section);
    section.addEventListener('focusin', () => reveal(true), { once: true });
    motion.addEventListener?.('change', event => {
        if (event.matches) {
            restoreLines();
            reveal(true);
        }
    });
}

function initPlantasModal() {
    const section = document.querySelector("#a-casa");
    if (!section || section.dataset.plantasModalReady === "true")
        return;
    if (!section.querySelector(".acasa-card__expandir"))
        return;
    let modal = document.getElementById("acasaModal");
    if (!modal || modal.tagName !== "DIALOG") {
        const novoModal = document.createElement("dialog");
        novoModal.id = "acasaModal";
        if (modal)
            modal.replaceWith(novoModal);
        else
            document.body.appendChild(novoModal);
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
                    id="acasaModalClose" aria-label="Fechar visualização"><i class="bi bi-x-lg" aria-hidden="true"></i></button>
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
        if (!botao)
            return;
        event.preventDefault();
        const card = botao.closest(".acasa-card");
        const imagem = card?.querySelector(".acasa-card__figure img");
        const titulo = card?.querySelector(".acasa-card__header h3");
        const src = imagem?.currentSrc || imagem?.getAttribute("src");
        if (!imagem || !src)
            return;
        ultimoBotao = botao;
        modalImg.src = src;
        modalImg.alt = imagem.alt || "Planta ampliada";
        modalTitle.textContent = titulo?.textContent.trim() || "Planta ampliada";
        if (!modal.open)
            modal.showModal();
        modal.scrollTop = 0;
        const conteudo = modal.querySelector(".acasa-modal__conteudo");
        if (conteudo)
            conteudo.scrollLeft = 0;
        modalClose.focus({ preventScroll: true });
    });
    modalClose.addEventListener("click", () => modal.close());
    modal.addEventListener("click", (event) => {
        if (event.target !== modal)
            return;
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

function initAdaptiveNavbar() {
    const header = document.querySelector("#header");
    const hero = document.querySelector(".hero-banner");
    if (!header || !hero)
        return;
    const navbar = header.querySelector(".navbar");
    if (!navbar)
        return;
    let ticking = false;
    function updateNavbar() {
        const heroBottom = hero.getBoundingClientRect().bottom;
        const navbarBottom = navbar.getBoundingClientRect().top + (parseFloat(getComputedStyle(navbar).minHeight) || navbar.getBoundingClientRect().height || 76);
        const isScrolled = heroBottom <= navbarBottom;
        header.classList.toggle("is-scrolled", isScrolled);
        ticking = false;
    }
    function requestUpdate() {
        if (ticking)
            return;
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

function initProcessReveal() {
    const section = document.querySelector(".pqconstruir");
    if (!section)
        return;
    if (section.dataset.revealReady === "true")
        return;
    if (!("IntersectionObserver" in window))
        return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches)
        return;
    section.dataset.revealReady = "true";
    const steps = section.querySelectorAll(".boxs-construir");
    steps.forEach((step, index) => {
        step.style.setProperty("--step-index", index);
    });
    section.classList.add("process-pending");
    function revealSection() {
        section.classList.remove("process-pending");
        section.classList.add("process-visible");
        observer.disconnect();
    }
    const observer = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) {
            revealSection();
        }
    }, {
        threshold: 0.10,
        rootMargin: "0px 0px -10% 0px"
    });
    observer.observe(section);
    section.addEventListener("focusin", revealSection, { once: true });
}

function initCinematicComparison() {
    const section = document.querySelector(".transformacao-casa");
    if (!section)
        return;
    if (section.dataset.cinematicReady === "true")
        return;
    if (!("IntersectionObserver" in window))
        return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches)
        return;
    const text = section.querySelector(".transformacao-texto");
    const comparator = section.querySelector(".comparador-casa");
    const range = section.querySelector(".comparador-range");
    if (!text || !comparator || !range)
        return;
    section.dataset.cinematicReady = "true";
    let cancelled = false;
    let animationFrame;
    let startTimer;
    function setPosition(value) {
        range.value = Math.round(value);
        range.dispatchEvent(new Event("input", { bubbles: true }));
    }
    function cancelDemo() {
        cancelled = true;
        clearTimeout(startTimer);
        cancelAnimationFrame(animationFrame);
    }
    comparator.addEventListener("pointerdown", cancelDemo);
    range.addEventListener("keydown", cancelDemo);
    range.addEventListener("focus", cancelDemo);
    function easeInOut(t) {
        return -(Math.cos(Math.PI * t) - 1) / 2;
    }
    function animateComparison() {
        if (cancelled)
            return;
        const points = [
            { time: 0, value: Number(range.value) },
            { time: 800, value: 78 },
            { time: 2000, value: 22 },
            { time: 2800, value: 50 }
        ];
        const start = performance.now();
        function frame(now) {
            if (cancelled)
                return;
            const elapsed = now - start;
            if (elapsed >= 2800) {
                setPosition(50);
                return;
            }
            for (let i = 0; i < points.length - 1; i++) {
                const a = points[i];
                const b = points[i + 1];
                if (elapsed <= b.time) {
                    const progress = (elapsed - a.time) /
                        (b.time - a.time);
                    const value = a.value +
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
    text.classList.add("cinematic-pending");
    comparator.classList.add("cinematic-pending");
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting)
                return;
            entry.target.classList.remove("cinematic-pending");
            entry.target.classList.add("cinematic-visible");
            if (entry.target === comparator) {
                startTimer = setTimeout(animateComparison, 1300);
            }
            observer.unobserve(entry.target);
        });
    }, {
        threshold: 0.20
    });
    observer.observe(text);
    observer.observe(comparator);
}

function initStructuralExplorerReveal() {
    const section = document.querySelector('#estrutura.estrutura');
    if (!section || section.dataset.pieceRevealReady === 'true')
        return;
    if (!('IntersectionObserver' in window))
        return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motion.matches)
        return;
    const intro = section.querySelector('.estrutura__introducao');
    const diagram = section.querySelector('.estrutura__diagrama');
    if (!intro || !diagram)
        return;
    section.dataset.pieceRevealReady = 'true';
    const order = ['pilares', 'ligacoes', 'bases', 'principais', 'secundarias', 'deck'];
    diagram.querySelectorAll('.estrutura__item, .estrutura__hotspot').forEach(el => {
        const index = order.indexOf(el.dataset.parte);
        if (index !== -1)
            el.style.setProperty('--piece-index', index);
    });
    let restoreText = () => { };
    let cleanupTimer;
    function prepareLines() {
        const originals = [];
        let index = 0;
        let lastLine = null;
        intro.querySelectorAll('[data-piece-lines]').forEach(element => {
            if (element.children.length)
                return;
            const original = element.textContent;
            const text = original.replace(/\s+/g, ' ').trim();
            if (!text)
                return;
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
                }
                else {
                    lines[lines.length - 1] += ' ' + match[0];
                }
            }
            if (!lines.length) {
                element.textContent = original;
                return;
            }
            originals.push({ element, original });
            const fragment = document.createDocumentFragment();
            lines.forEach((line, lineIndex) => {
                const mask = document.createElement('span');
                mask.className = 'piece-line';
                const inner = document.createElement('span');
                inner.className = 'piece-line-inner';
                inner.style.setProperty('--piece-index', index++);
                inner.textContent = line + (lineIndex < lines.length - 1 ? ' ' : '');
                mask.append(inner);
                fragment.append(mask);
                lastLine = inner;
            });
            element.replaceChildren(fragment);
        });
        restoreText = () => {
            clearTimeout(cleanupTimer);
            originals.forEach(({ element, original }) => { element.textContent = original; });
            restoreText = () => { };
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
        if (instant && target === diagram)
            target.classList.add('piece-instant');
        if (!target.classList.contains('piece-pending'))
            return;
        if (target === intro && !instant && !motion.matches) {
            try {
                prepareLines();
            }
            catch (error) {
                restoreText();
                console.warn('Revelação de linhas indisponível:', error);
            }
        }
        target.classList.remove('piece-pending');
        target.classList.add('piece-visible');
        observer.unobserve(target);
    }
    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting)
                reveal(entry.target);
        });
    }, { threshold: 0, rootMargin: '0px 0px -12% 0px' });
    [intro, diagram].forEach(target => {
        target.classList.add('piece-pending');
        observer.observe(target);
    });
    const showDiagram = () => reveal(diagram, true);
    diagram.addEventListener('pointerdown', showDiagram, { capture: true, once: true });
    diagram.addEventListener('focusin', showDiagram, { once: true });
    function reduceMotion(event) {
        if (!event.matches)
            return;
        restoreText();
        reveal(intro, true);
        reveal(diagram, true);
        observer.disconnect();
    }
    motion.addEventListener?.('change', reduceMotion);
}

function initCompraReveal() {
    const section = document.querySelector("#compra");
    if (!section)
        return;
    if (section.dataset.compraReady === "true")
        return;
    if (!("IntersectionObserver" in window))
        return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches)
        return;
    section.dataset.compraReady = "true";
    const header = section.querySelector(".compra-txt");
    const cards = [
        ...section.querySelectorAll(".boxs-etapas")
    ];
    function splitLines(element, startIndex = 0) {
        const original = element.innerHTML;
        const text = element.textContent
            .trim()
            .replace(/\s+/g, " ");
        if (!text)
            return 0;
        element.textContent = text;
        const textNode = element.firstChild;
        const range = document.createRange();
        const words = [...text.matchAll(/\S+/g)];
        const lines = [];
        let currentLine = [];
        let lastTop = null;
        words.forEach(word => {
            range.setStart(textNode, word.index);
            range.setEnd(textNode, word.index + word[0].length);
            const rect = range.getBoundingClientRect();
            if (lastTop !== null &&
                Math.abs(rect.top - lastTop) > 3) {
                lines.push(currentLine.join(" "));
                currentLine = [];
            }
            currentLine.push(word[0]);
            lastTop = rect.top;
        });
        if (currentLine.length) {
            lines.push(currentLine.join(" "));
        }
        element.replaceChildren();
        let lastInner;
        lines.forEach((line, index) => {
            const mask = document.createElement("span");
            mask.className = "compra-line-mask";
            const inner = document.createElement("span");
            inner.className = "compra-line-inner";
            inner.textContent = line;
            inner.style.setProperty("--line-index", startIndex + index);
            mask.appendChild(inner);
            element.appendChild(mask);
            lastInner = inner;
        });
        function restoreText() {
            element.innerHTML = original;
        }
        lastInner?.addEventListener("animationend", restoreText, { once: true });
        setTimeout(() => {
            if (element.contains(lastInner)) {
                restoreText();
            }
        }, 3000 + (startIndex + lines.length) * 150);
        return lines.length;
    }
    if (header) {
        header.classList.add("compra-motion-pending");
    }
    cards.forEach((card, index) => {
        card.style.setProperty("--card-index", index);
        card.classList.add("compra-motion-pending");
        const content = card.querySelectorAll(".compra-conteudo > *");
        content.forEach((item, contentIndex) => {
            item.style.setProperty("--content-index", contentIndex);
        });
    });
    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting)
                return;
            const target = entry.target;
            if (target === header) {
                let lineIndex = 0;
                const texts = header.querySelectorAll(":scope > span, :scope > h2");
                texts.forEach(text => {
                    lineIndex += splitLines(text, lineIndex);
                });
            }
            target.classList.remove("compra-motion-pending");
            target.classList.add("compra-motion-visible");
            observer.unobserve(target);
        });
    }, {
        threshold: 0.12,
        rootMargin: "0px 0px -4% 0px"
    });
    if (header) {
        observer.observe(header);
    }
    cards.forEach(card => {
        observer.observe(card);
    });
}

function initProposalReveal() {
    const section = document.querySelector("#proposta");
    if (!section)
        return;
    if (section.dataset.proposalRevealReady === "true")
        return;
    if (!("IntersectionObserver" in window))
        return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches)
        return;
    section.dataset.proposalRevealReady = "true";
    const content = section.querySelector(".proposal-content");
    const form = section.querySelector(".proposal-form-wrapper");
    const benefits = section.querySelectorAll(".proposal-benefit");
    benefits.forEach((benefit, index) => {
        benefit.style.setProperty("--benefit-index", index);
    });
    let lineIndex = 0;
    function splitLines(element, forceGreen = false) {
        if (!element)
            return;
        const original = element.innerHTML;
        const text = element.textContent
            .trim()
            .replace(/\s+/g, " ");
        if (!text)
            return;
        element.textContent = text;
        const node = element.firstChild;
        const range = document.createRange();
        const words = [...text.matchAll(/\S+/g)];
        const lines = [];
        let current = [];
        let previousTop = null;
        words.forEach(word => {
            range.setStart(node, word.index);
            range.setEnd(node, word.index + word[0].length);
            const rect = range.getBoundingClientRect();
            if (previousTop !== null &&
                Math.abs(rect.top - previousTop) > 3) {
                lines.push(current.join(" "));
                current = [];
            }
            current.push(word[0]);
            previousTop = rect.top;
        });
        if (current.length) {
            lines.push(current.join(" "));
        }
        element.replaceChildren();
        element.classList.add("proposal-lines-ready");
        let lastInner;
        lines.forEach((line, index) => {
            const mask = document.createElement("span");
            const inner = document.createElement("span");
            mask.className = "proposal-line-mask";
            inner.className = "proposal-line-inner";
            inner.textContent =
                line + (index < lines.length - 1 ? " " : "");
            inner.style.setProperty("--line-index", lineIndex++);
            if (forceGreen) {
                inner.style.color =
                    "var(--fb-color-green-light, #49bd69)";
            }
            mask.appendChild(inner);
            element.appendChild(mask);
            lastInner = inner;
        });
        let restored = false;
        let timer;
        function restore() {
            if (restored)
                return;
            restored = true;
            clearTimeout(timer);
            element.innerHTML = original;
            element.classList.remove("proposal-lines-ready");
            window.removeEventListener("resize", restore);
        }
        lastInner?.addEventListener("animationend", restore, { once: true });
        window.addEventListener("resize", restore, { once: true });
        timer = setTimeout(restore, 4000);
    }
    function prepareTitle() {
        const title = section.querySelector(".proposal-title");
        if (!title)
            return;
        const original = title.innerHTML;
        const greenText = title.querySelector("span");
        if (!greenText) {
            splitLines(title);
            return;
        }
        const firstText = [...title.childNodes]
            .filter(node => node.nodeType === Node.TEXT_NODE)
            .map(node => node.textContent)
            .join(" ")
            .trim();
        const secondText = greenText.textContent.trim();
        const first = document.createElement("span");
        const second = document.createElement("span");
        first.style.display = "block";
        first.style.color = "inherit";
        second.style.display = "block";
        first.textContent = firstText;
        second.textContent = secondText;
        title.replaceChildren(first, second);
        splitLines(first);
        splitLines(second, true);
        setTimeout(() => {
            title.innerHTML = original;
        }, 4000);
    }
    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting)
                return;
            const target = entry.target;
            if (target === content) {
                lineIndex = 0;
                splitLines(section.querySelector(".proposal-eyebrow"));
                prepareTitle();
                splitLines(section.querySelector(".proposal-description"));
            }
            target.classList.remove("proposal-motion-pending");
            target.classList.add("proposal-motion-visible");
            observer.unobserve(target);
        });
    }, {
        threshold: 0.10,
        rootMargin: "0px 0px -4% 0px"
    });
    [content, form].forEach(element => {
        if (!element)
            return;
        element.classList.add("proposal-motion-pending");
        observer.observe(element);
        element.addEventListener("focusin", () => {
            observer.unobserve(element);
            element.classList.remove("proposal-motion-pending", "proposal-motion-visible");
        }, { once: true });
    });
}

function initMobileFloorTabs() {
    const section = document.querySelector("#a-casa");
    if (!section)
        return;
    const container = section.querySelector(".acasa__cards");
    if (!container)
        return;
    if (container.dataset.floorTabsReady === "true")
        return;
    const cards = [
        ...container.querySelectorAll(".acasa-card")
    ];
    if (cards.length !== 2)
        return;
    container.dataset.floorTabsReady = "true";
    const mobile = window.matchMedia("(max-width: 650px)");
    let activeIndex = 0;
    const tabs = document.createElement("div");
    tabs.className = "acasa-mobile-tabs";
    tabs.setAttribute("role", "group");
    tabs.setAttribute("aria-label", "Selecionar pavimento");
    const labels = ["Térreo", "Superior"];
    const buttons = labels.map((label, index) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "acasa-mobile-tab";
        button.textContent = label;
        if (!cards[index].id) {
            cards[index].id = `acasa-pavimento-${index}`;
        }
        button.setAttribute("aria-controls", cards[index].id);
        button.addEventListener("click", () => {
            activeIndex = index;
            updateFloors();
        });
        tabs.appendChild(button);
        return button;
    });
    container.prepend(tabs);
    function updateFloors() {
        const isMobile = mobile.matches;
        cards.forEach((card, index) => {
            card.hidden =
                isMobile && index !== activeIndex;
        });
        buttons.forEach((button, index) => {
            const active = index === activeIndex;
            button.classList.toggle("is-active", active);
            button.setAttribute("aria-pressed", String(active));
        });
    }
    mobile.addEventListener("change", updateFloors);
    updateFloors();
}

function initMobileStructureDetails() {
    const section = document.querySelector("#estrutura");
    if (!section)
        return;
    if (section.dataset.mobileDetailsReady === "true")
        return;
    const diagram = section.querySelector(".estrutura__diagrama");
    if (!diagram)
        return;
    const items = [
        ...diagram.querySelectorAll(".estrutura__item")
    ];
    if (!items.length)
        return;
    section.dataset.mobileDetailsReady = "true";
    const panel = document.createElement("div");
    panel.className = "estrutura__mobile-detail";
    panel.setAttribute("aria-live", "polite");
    panel.setAttribute("aria-atomic", "true");
    panel.innerHTML = `
        <span class="estrutura__mobile-label">
            EXPLORE A ESTRUTURA
        </span>

        <h3>Conheça os componentes</h3>

        <p>
            Toque em um número ou componente
            para visualizar sua função.
        </p>
    `;
    diagram.appendChild(panel);
    const label = panel.querySelector(".estrutura__mobile-label");
    const title = panel.querySelector("h3");
    const description = panel.querySelector("p");
    function updateDetails() {
        const active = items.find(item => item.classList.contains("is-active") ||
            item.getAttribute("aria-pressed") === "true");
        if (!active) {
            label.textContent = "EXPLORE A ESTRUTURA";
            title.textContent = "Conheça os componentes";
            description.textContent =
                "Toque em um número ou componente para visualizar sua função.";
            return;
        }
        const number = active.querySelector(".estrutura__numero")?.textContent.trim();
        label.textContent = `COMPONENTE ${number}`;
        title.textContent =
            active.querySelector("strong")?.textContent || "";
        description.textContent =
            active.querySelector("small")?.textContent || "";
    }
    const observer = new MutationObserver(updateDetails);
    items.forEach(item => {
        observer.observe(item, {
            attributes: true,
            attributeFilter: [
                "class",
                "aria-pressed"
            ]
        });
    });
    section.classList.add("estrutura-mobile-ready");
    updateDetails();
}

function initFooterMobileLayout() {
    const footer = document.querySelector("#fb-footer");
    if (!footer)
        return;
    if (footer.dataset.mobileLayoutReady === "true")
        return;
    const main = footer.querySelector(".fb-footer__main");
    const nav = footer.querySelector(".fb-footer__nav");
    const contact = footer.querySelector(".fb-footer__contact");
    if (!main || !nav || !contact)
        return;
    footer.dataset.mobileLayoutReady = "true";
    const mobile = window.matchMedia("(max-width: 760px)");
    function updateLayout() {
        if (mobile.matches) {
            main.insertBefore(contact, nav);
        }
        else {
            main.insertBefore(nav, contact);
        }
    }
    mobile.addEventListener("change", updateLayout);
    updateLayout();
}

function initComparadorCasa() {
    document.querySelectorAll(".comparador-casa").forEach((comparador) => {
        const range = comparador.querySelector(".comparador-range");
        if (!range)
            return;
        let pointerId = null;
        let inicio = null;
        let arrastando = false;
        function renderizar(valor) {
            const pos = Math.max(0, Math.min(100, Math.round(Number(valor))));
            range.value = String(pos);
            comparador.style.setProperty("--posicao", `${pos}%`);
            range.setAttribute("aria-valuetext", `${pos}% estrutura metálica, ${100 - pos}% casa finalizada`);
            comparador.toggleAttribute("data-sem-estrutura", pos < 18);
            comparador.toggleAttribute("data-sem-final", pos > 82);
        }
        function atualizar(clientX) {
            const rect = comparador.getBoundingClientRect();
            if (rect.width)
                renderizar((clientX - rect.left) / rect.width * 100);
        }
        range.addEventListener("input", () => renderizar(range.value));
        comparador.addEventListener("pointerdown", (event) => {
            if (!event.isPrimary || event.button !== 0 || pointerId !== null)
                return;
            pointerId = event.pointerId;
            inicio = { x: event.clientX, y: event.clientY };
            arrastando = event.pointerType === "mouse";
            try { comparador.setPointerCapture(pointerId); } catch (_) { /* Captura indisponível. */ }
            if (arrastando) {
                atualizar(event.clientX);
                range.focus({ preventScroll: true });
            }
        });
        comparador.addEventListener("pointermove", (event) => {
            if (event.pointerId !== pointerId || !inicio)
                return;
            if (!arrastando) {
                const dx = Math.abs(event.clientX - inicio.x);
                const dy = Math.abs(event.clientY - inicio.y);
                if (dx < 8 || dx <= dy)
                    return;
                arrastando = true;
            }
            atualizar(event.clientX);
        });
        function finalizar(event) {
            if (event.pointerId !== pointerId)
                return;
            if (event.type === "pointerup" && inicio) {
                const distancia = Math.hypot(event.clientX - inicio.x, event.clientY - inicio.y);
                if (arrastando || distancia < 8)
                    atualizar(event.clientX);
            }
            pointerId = null;
            inicio = null;
            arrastando = false;
        }
        ["pointerup", "pointercancel", "lostpointercapture"].forEach(tipo => {
            comparador.addEventListener(tipo, finalizar);
        });
        renderizar(range.value);
    });
}

function initFooterYear() {
    const year = document.getElementById("fb-footer-year");
    if (year) year.textContent = new Date().getFullYear();
}

/* ===== Navegação mobile fullscreen ===== */
function initFullscreenMobileMenu() {
    const header = document.getElementById('header');
    const panel = header?.querySelector('#navbarNav');
    const toggle = header?.querySelector('.navbar-toggler');
    if (!header || !panel || !toggle || header.dataset.fullscreenMenuReady) return;

    const mobile = matchMedia('(max-width: 991.98px)');
    const icon = toggle.querySelector('.fb-menu-icon');
    const root = document.documentElement;
    let opened = false;

    // O módulo assume somente o toggle mobile, evitando duplicidade com Collapse.
    const instance = window.bootstrap?.Collapse?.getInstance(panel);
    instance?.dispose();
    toggle.removeAttribute('data-bs-toggle');
    header.dataset.fullscreenMenuReady = 'true';
    header.classList.add('fb-menu-ready');

    panel.querySelectorAll('.nav-link').forEach((link, index) => {
        link.dataset.menuNumber = String(index + 1).padStart(2, '0');
        link.closest('.nav-item')?.style.setProperty('--fb-menu-index', index);
        if (!link.querySelector('.fb-menu-arrow')) {
            const arrow = document.createElement('i');
            arrow.className = 'bi bi-arrow-up-right fb-menu-arrow';
            arrow.setAttribute('aria-hidden', 'true');
            link.append(arrow);
        }
    });

    function setOpen(value, restoreFocus = false) {
        opened = Boolean(value && mobile.matches);
        header.classList.toggle('fb-menu-open', opened);
        root.classList.toggle('fb-menu-open', opened);
        panel.classList.remove('collapsing');
        panel.classList.add('collapse');
        panel.classList.toggle('show', opened);
        panel.style.removeProperty('height');
        toggle.classList.toggle('collapsed', !opened);
        toggle.setAttribute('aria-expanded', String(opened));
        toggle.setAttribute('aria-label', opened ? 'Fechar menu' : 'Abrir menu');
        if (icon) {
            icon.classList.toggle('bi-list', !opened);
            icon.classList.toggle('bi-x-lg', opened);
        }
        if (opened) panel.scrollTop = 0;
        if (restoreFocus && mobile.matches) toggle.focus({ preventScroll: true });
    }

    toggle.addEventListener('click', () => {
        if (mobile.matches) setOpen(!opened, opened);
    });

    // Fecha antes que o navegador execute a navegação da âncora ou link externo.
    header.addEventListener('click', event => {
        const link = event.target.closest('a[href]');
        if (!opened || !link) return;
        setOpen(false);
        const href = link.getAttribute('href');
        if (href?.startsWith('#') && href.length > 1) {
            const target = document.getElementById(href.slice(1));
            if (target) requestAnimationFrame(() => {
                if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
                target.focus({ preventScroll: true });
            });
        }
    });

    // Escape e navegação por teclado dentro do painel aberto.
    document.addEventListener('keydown', event => {
        if (!opened) return;
        if (event.key === 'Escape') {
            event.preventDefault();
            setOpen(false, true);
        } else if (event.key === 'Tab') {
            const focusable = [...header.querySelectorAll('a[href], button:not([disabled])')]
                .filter(el => el.getClientRects().length > 0);
            if (!focusable.length) return;
            const first = focusable[0];
            const last = focusable[focusable.length - 1];
            const outside = !header.contains(document.activeElement);
            if (outside || (event.shiftKey && document.activeElement === first) ||
                (!event.shiftKey && document.activeElement === last)) {
                event.preventDefault();
                (event.shiftKey ? last : first).focus();
            }
        }
    });

    mobile.addEventListener('change', () => setOpen(false));
    window.addEventListener('pageshow', () => setOpen(false));
    setOpen(false);
}

/* ===== Conversão mobile: destinos e proteção de áreas interativas ===== */
function initMobileConversion() {
    const form = document.getElementById('proposalForm');
    const float = document.querySelector('.fb-whatsapp-float');
    if (!form || !float || float.dataset.ready) return;
    float.dataset.ready = 'true';
    const mobile = matchMedia('(max-width: 767.98px)');
    const existing = [...document.querySelectorAll('#btn-proposta, #btn-navbar, .fb-footer__cta-button')]
        .map(link => ({ link, href: link.getAttribute('href') }));

    function updateLinks() {
        existing.forEach(({ link, href }) => {
            if (mobile.matches) link.setAttribute('href', '#proposalForm');
            else if (href !== null) link.setAttribute('href', href);
        });
    }
    mobile.addEventListener('change', updateLinks);
    updateLinks();

    // Evita sobrepor controles e links de conversão quando próximos ao rodapé da tela.
    const targets = [form, ...document.querySelectorAll('.fb-mobile-cta, #btn-proposta, .fb-footer__cta-button')];
    let ticking = false;
    function updateFloat() {
        ticking = false;
        if (!mobile.matches) { float.hidden = false; return; }
        const height = window.innerHeight;
        const formRect = form.getBoundingClientRect();
        const formVisible = formRect.top < height && formRect.bottom > 0;
        const nearBottom = targets.slice(1).some(target => {
            const rect = target.getBoundingClientRect();
            return rect.width > 0 && rect.height > 0 && rect.top < height && rect.bottom > height - 100;
        });
        float.hidden = formVisible || nearBottom;
    }
    function scheduleUpdate() {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(updateFloat);
    }
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate);
    window.addEventListener('pageshow', scheduleUpdate);
    mobile.addEventListener('change', scheduleUpdate);
    if ('ResizeObserver' in window) {
        const observer = new ResizeObserver(scheduleUpdate);
        observer.observe(document.body);
    }
    updateFloat();
}

// Inicialização única; uma falha não impede os demais módulos.
function initFerrobran() {
    const modules = [
        initializeConstructionInteraction,
        initProposalForm,
        initSystemReveal,
        initPlantasModal,
        initAdaptiveNavbar,
        initFullscreenMobileMenu,
        initProcessReveal,
        initComparadorCasa,
        initCinematicComparison,
        initStructuralExplorerReveal,
        initCompraReveal,
        initProposalReveal,
        initMobileFloorTabs,
        initMobileStructureDetails,
        initFooterMobileLayout,
        initFooterYear,
        initMobileConversion
    ];
    const report = {};
    for (const init of modules) {
        try {
            init();
            report[init.name] = "executado";
        } catch (error) {
            report[init.name] = "erro: " + error.message;
            console.error(`[Ferrobran] Falha em ${init.name}:`, error);
        }
    }
    document.documentElement.dataset.ferrobranJs = "v5";
    console.info("[Ferrobran] script.js v5 carregado", report);
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initFerrobran, { once: true });
} else {
    initFerrobran();
}

})();
    
