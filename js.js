(() => {

    gsap.registerPlugin(ScrollTrigger);

    const target = document.documentElement.dataset.grid || ".animation-block";

    const defaultSize = 120;
    const defaultStart = 50; 
    const defaultDur = .05;
    const defaultAmount = .25;

    const blockClass = "transition-image";

    const queue = new Set();
    let raf = 0;

    const build = (el) => {
        const r = el.getBoundingClientRect();
        if (!r.width || !r.height) return;

        const size = +el.dataset.size || defaultSize;

        el.querySelectorAll("." + blockClass).forEach(n => n.remove());

        const dpr = window.devicePixelRatio || 1;

        const W = Math.round(r.width * dpr);
        const H = Math.round(r.height * dpr);

        const cols = Math.max(1, Math.ceil(W / Math.round(size * dpr)));
        const rows = Math.max(1, Math.ceil(H / Math.round(size * dpr)));

        const baseW = Math.floor(W / cols);
        const baseH = Math.floor(H / rows);

        let remW = W - baseW * cols;
        let remH = H - baseH * rows;

        const blocks = [];

        let top = 0;
        for (let y = 0; y < rows; y++) {
            const hh = baseH + (remH-- > 0 ? 1 : 0);

            let left = 0;
            let rw = remW;

            for (let x = 0; x < cols; x++) {
                const ww = baseW + (rw-- > 0 ? 1 : 0);

                const d = document.createElement("div");
                d.className = blockClass;
                d.style.cssText = `
                    width:${ww / dpr}px;
                    height:${hh / dpr}px;
                    left:${left / dpr}px;
                    top:${top / dpr}px;
                    opacity:0;
                `;
                el.appendChild(d);
                blocks.push(d);

                left += ww;
            }

            top += hh;
        }

        if (el.hasAttribute("data-animate")) {
            const start = +(el.dataset.start || defaultStart);
            const dur = +(el.dataset.dur || defaultDur);
            const amount = +(el.dataset.amount || defaultAmount);

            gsap.set(blocks, { opacity: 1 });

            ScrollTrigger.create({
                trigger: el,
                start: `top ${start}%`,
                onEnter: () => gsap.to(blocks, { opacity: 0, duration: dur, ease: "power2.out", stagger: { amount, from: "random" }, overwrite: true }),
                onLeaveBack: () => gsap.to(blocks, { opacity: 1, duration: dur, ease: "power2.in", stagger: { amount, from: "random" }, overwrite: true })
            });
        }
    };

    const schedule = (el) => {
        queue.add(el);
        if (raf) return;

        raf = requestAnimationFrame(() => {
            raf = 0;
            queue.forEach(build);
            queue.clear();
        });
    };

    const ro = new ResizeObserver(entries => {
        entries.forEach(e => schedule(e.target));
    });

    const init = () => {
        document.querySelectorAll(target).forEach(el => {
            if (el.__gridReady) return;
            el.__gridReady = 1;

            ro.observe(el);
            schedule(el);
        });
    };

    requestAnimationFrame(init);

})();
