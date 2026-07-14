// Lógica de la escena "seguridad-operacional" (Web Animations API + interactividad).
// Generado por el pipeline — edítalo con /animar o a mano.
//
//   capa("nubes")        → el wrapper de la capa (div [data-capa])
//   dentro("nubes")      → el SVG/IMG interno de esa capa
//
// Todo dentro del IIFE: nada de variables globales.
(function () {
    const raiz = document.querySelector(".sd-escena");
    const capa = (n) => raiz.querySelector('[data-capa="' + n + '"]');
    const dentro = (n) => { const c = capa(n); return c ? c.firstElementChild : null; };

    // ── Secuencia de entrada de un botón (pastilla → palabra → flecha) ──
    // 1) se "construye" la pastilla (pop-in con overshoot),
    // 2) aparece la palabra letra a letra al cerrarse el botón,
    // 3) 1s DESPUÉS de construido el botón entra la flecha (desliza).
    // Con prefers-reduced-motion NO se ejecuta: el CSS deja el botón visible.
    const menosMovimiento = window.matchMedia &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const EASE_OUT  = "cubic-bezier(.22,1,.36,1)";    // entrada suave
    const EASE_BACK = "cubic-bezier(.34,1.56,.64,1)"; // ligero overshoot
    const forwards  = { fill: "both" };

    function secuenciaBoton(base, selPastilla, selFlecha, flechaDesdeX) {
        const cap = capa(base);
        if (!cap) return;
        const pastilla = cap.querySelector(selPastilla);
        const flecha   = cap.querySelector(selFlecha);
        const letras   = cap.querySelectorAll('g[isolation] path');
        if (!pastilla || !flecha) return;

        const T_PILL = 550;                 // duración de construcción del botón
        const INICIO_PALABRA = T_PILL - 60; // la palabra arranca al cerrarse el botón
        const STAGGER = 55;

        // 1) Construir el botón.
        pastilla.animate(
            [{ opacity: 0, transform: "scale(.7)" },
             { opacity: 1, transform: "scale(1)" }],
            { duration: T_PILL, easing: EASE_BACK, ...forwards }
        );

        // 2) La palabra, letra por letra.
        letras.forEach((l, i) => {
            l.animate(
                [{ opacity: 0, transform: "translateY(6px)" },
                 { opacity: 1, transform: "translateY(0)" }],
                { duration: 320, delay: INICIO_PALABRA + i * STAGGER, easing: EASE_OUT, ...forwards }
            );
        });

        // 3) La flecha, 1s después de construido el botón.
        flecha.animate(
            [{ opacity: 0, transform: "translateX(" + flechaDesdeX + "px)" },
             { opacity: 1, transform: "translateX(0)" }],
            { duration: 450, delay: T_PILL + 1000, easing: EASE_BACK, ...forwards }
        );
    }

    if (!menosMovimiento) {
        // BTN_anterior: flecha ← entra desde la derecha (+9), "retrocede" a su sitio.
        secuenciaBoton("anterior", 'path[stroke-width="2"]', 'path[stroke-width="2.4"]', 9);
        // BTN_continuar: flecha → entra desde la izquierda (-9), avanza hacia adelante.
        secuenciaBoton("continuar", 'path[stroke="#33abb7"]', 'path[stroke-width="2.4"]', -9);

        // BTN_continuar — loop SOLO de la flecha: tras entrar, hace un "beckon"
        // (empuja hacia adelante y vuelve) en bucle infinito, invitando a avanzar.
        // Arranca al terminar la entrada de la flecha (550 + 1000 + 450 = 2000ms).
        // Solo toca transform → la opacidad la mantiene el fill de la entrada.
        (function () {
            const cap = capa("continuar");
            const flecha = cap && cap.querySelector('path[stroke-width="2.4"]');
            if (!flecha) return;
            flecha.animate(
                [{ transform: "translateX(0)",   offset: 0    },
                 { transform: "translateX(5px)", offset: 0.30 },
                 { transform: "translateX(0)",   offset: 0.60 },
                 { transform: "translateX(0)",   offset: 1    }],
                { duration: 1600, delay: 2000, iterations: Infinity,
                  easing: "ease-in-out", fill: "backwards" }
            );
        })();

        // STATIC_foto — la foto se construye con triángulos que se ensamblan.
        (function () {
            const cap = capa("foto");
            const img = cap && cap.querySelector("image");
            if (!img) return;
            const href = img.getAttribute("href") || img.getAttribute("xlink:href");
            if (!href) return;

            // Rect visible (recorte redondeado) e imagen escalada, en coords de escena.
            const PX = 606, PY = 150, PW = 312, PH = 270, RAD = 26;
            const IMG_W = 3709 * 0.11, IMG_H = 2499 * 0.11;   // scale(.11) del <image>
            const IMG_LEFT = 591.56, IMG_TOP = 146.15;        // translate del <image>
            const bgX = -(PX - IMG_LEFT), bgY = -(PY - IMG_TOP);

            const cont = document.createElement("div");
            cont.className = "sd-foto-mosaico";
            cont.style.left = PX + "px"; cont.style.top = PY + "px";
            cont.style.width = PW + "px"; cont.style.height = PH + "px";
            cont.style.borderRadius = RAD + "px";
            cont.style.setProperty("--foto-src", "url('" + href + "')");
            cont.style.setProperty("--foto-w", IMG_W.toFixed(2) + "px");
            cont.style.setProperty("--foto-h", IMG_H.toFixed(2) + "px");
            cont.style.setProperty("--foto-x", bgX.toFixed(2) + "px");
            cont.style.setProperty("--foto-y", bgY.toFixed(2) + "px");

            // Malla de triángulos: COLS×ROWS celdas, 2 triángulos por celda.
            const COLS = 4, ROWS = 3, tiles = [];
            for (let r = 0; r < ROWS; r++) {
                for (let c = 0; c < COLS; c++) {
                    const L = c / COLS * 100, R = (c + 1) / COLS * 100;
                    const T = r / ROWS * 100, B = (r + 1) / ROWS * 100;
                    const polis = [
                        "polygon(" + L + "% " + T + "%, " + R + "% " + T + "%, " + L + "% " + B + "%)",
                        "polygon(" + R + "% " + T + "%, " + R + "% " + B + "%, " + L + "% " + B + "%)"
                    ];
                    const cx = (L + R) / 2 + "% ", cy = (T + B) / 2 + "%";
                    polis.forEach(function (poly) {
                        const t = document.createElement("div");
                        t.className = "sd-foto-tri";
                        t.style.clipPath = poly;
                        t.style.webkitClipPath = poly;
                        t.style.transformOrigin = cx + cy;   // escala/gira en el centro de su celda
                        cont.appendChild(t);
                        tiles.push(t);
                    });
                }
            }
            cap.appendChild(cont);

            // Orden de ensamblaje barajado (efecto disperso).
            const orden = tiles.map(function (_, i) { return i; });
            for (let i = orden.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                const tmp = orden[i]; orden[i] = orden[j]; orden[j] = tmp;
            }

            const STEP = 42, DUR = 520, EASE = "cubic-bezier(.22,1,.36,1)";
            let fin = 0;
            orden.forEach(function (idx, k) {
                const dx = (Math.random() * 2 - 1) * 22;
                const dy = (Math.random() * 2 - 1) * 22;
                const rot = (Math.random() * 2 - 1) * 12;
                const delay = k * STEP;
                fin = Math.max(fin, delay + DUR);
                tiles[idx].animate(
                    [{ opacity: 0, transform: "translate(" + dx + "px," + dy + "px) scale(.55) rotate(" + rot + "deg)" },
                     { opacity: 1, transform: "translate(0,0) scale(1) rotate(0deg)" }],
                    { duration: DUR, delay: delay, easing: EASE, fill: "both" }
                );
            });

            // Handoff: la foto original nítida aparece y el mosaico se desvanece.
            img.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320, delay: fin, easing: "ease-out", fill: "both" });
            cont.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 320, delay: fin, easing: "ease-out", fill: "both" });
        })();
    }
})();
