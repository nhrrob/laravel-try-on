/* laravel-try-on: lays a garment photo over the shopper's own photo, in the
 * browser. The photo is read from the file input and drawn on a canvas; it is
 * never uploaded. Plain script, no build step and no library. */
(function () {
    'use strict';

    // Makes near-white pixels see-through, softly at the edge, so the person shows through.
    function cutOut(img, threshold) {
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0);
        try {
            const data = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const px = data.data;
            const soft = 25;
            for (let i = 0; i < px.length; i += 4) {
                const light = Math.min(px[i], px[i + 1], px[i + 2]);
                const spread = Math.max(px[i], px[i + 1], px[i + 2]) - light;
                if (spread > 30 || light < threshold - soft) continue; // coloured or dark: the garment
                px[i + 3] = light >= threshold ? 0 : Math.round(px[i + 3] * (threshold - light) / soft);
            }
            ctx.putImageData(data, 0, 0);
        } catch (e) {
            // A photo from another site can't be read; it is drawn as it is.
        }
        return canvas;
    }

    function loadImage(src) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => resolve(img);
            img.onerror = reject;
            img.src = src;
        });
    }

    function setUp(root) {
        const dialog = root.querySelector('dialog');
        const start = root.querySelector('[data-try-on-start]');
        const stage = root.querySelector('[data-try-on-stage]');
        const canvas = root.querySelector('[data-try-on-canvas]');
        const ctx = canvas.getContext('2d');
        const size = root.querySelector('[data-try-on-size]');
        const turn = root.querySelector('[data-try-on-turn]');
        const save = root.querySelector('[data-try-on-save]');
        const error = root.querySelector('[data-try-on-error]');
        const maxSize = parseInt(root.dataset.maxSize, 10) || 1600;

        let photo = null;    // the shopper's photo, scaled
        let garment = null;  // the garment, cut out
        let garmentLoading = null;
        let saveUrl = null;
        // Where the garment is: its centre in canvas pixels, width as a share of the photo's width, turn in degrees.
        const pos = { x: 0, y: 0, width: 0.5, angle: 0 };

        function loadGarment() {
            garmentLoading = garmentLoading || loadImage(root.dataset.garment).then((img) => {
                garment = root.dataset.removeBackground === 'true'
                    ? cutOut(img, parseInt(root.dataset.threshold, 10) || 235)
                    : img;
            });
            return garmentLoading;
        }

        function draw() {
            if (!photo || !garment) return;
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(photo, 0, 0, canvas.width, canvas.height);
            const w = canvas.width * pos.width;
            const h = w * (garment.height / garment.width);
            ctx.save();
            ctx.translate(pos.x, pos.y);
            ctx.rotate(pos.angle * Math.PI / 180);
            ctx.drawImage(garment, -w / 2, -h / 2, w, h);
            ctx.restore();
            scheduleSave();
        }

        // The download link gets a fresh picture a moment after the last change.
        let saveTimer = null;
        function scheduleSave() {
            clearTimeout(saveTimer);
            saveTimer = setTimeout(() => {
                try {
                    canvas.toBlob((blob) => {
                        if (!blob) return;
                        if (saveUrl) URL.revokeObjectURL(saveUrl);
                        saveUrl = URL.createObjectURL(blob);
                        save.href = saveUrl;
                        save.download = root.dataset.fileName || 'try-on.jpg';
                        save.hidden = false;
                    }, 'image/jpeg', 0.9);
                } catch (e) {
                    save.hidden = true; // a garment from another site: the picture can't be saved
                }
            }, 300);
        }

        async function usePhoto(file) {
            if (!file) return;
            error.hidden = true;
            const url = URL.createObjectURL(file);
            try {
                const [img] = await Promise.all([loadImage(url), loadGarment()]);
                const scale = Math.min(1, maxSize / Math.max(img.naturalWidth, img.naturalHeight));
                canvas.width = Math.round(img.naturalWidth * scale);
                canvas.height = Math.round(img.naturalHeight * scale);
                photo = img;
                // Start over the upper body: centred, a little above the middle.
                pos.width = 0.5;
                pos.angle = 0;
                pos.x = canvas.width / 2;
                pos.y = canvas.height * 0.45;
                size.value = 50;
                turn.value = 0;
                start.hidden = true;
                stage.hidden = false;
                draw();
            } catch (e) {
                start.hidden = true;
                stage.hidden = false;
                error.hidden = false;
            } finally {
                setTimeout(() => URL.revokeObjectURL(url), 1000);
            }
        }

        root.querySelectorAll('[data-try-on-file]').forEach((input) => {
            input.addEventListener('change', () => {
                usePhoto(input.files[0]);
                input.value = '';
            });
        });

        root.querySelector('[data-try-on-open]').addEventListener('click', () => {
            loadGarment().catch(() => {});
            dialog.showModal();
        });
        root.querySelector('[data-try-on-close]').addEventListener('click', () => dialog.close());
        dialog.addEventListener('close', () => {
            // Forget the photo when the dialog closes.
            photo = null;
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            if (saveUrl) URL.revokeObjectURL(saveUrl);
            saveUrl = null;
            save.removeAttribute('href');
            start.hidden = false;
            stage.hidden = true;
        });

        size.addEventListener('input', () => { pos.width = size.value / 100; draw(); });
        turn.addEventListener('input', () => { pos.angle = Number(turn.value); draw(); });

        // Drag with one finger or the mouse; pinch with two to resize.
        const pointers = new Map();
        let pinch = null;
        const toCanvas = (e) => {
            const box = canvas.getBoundingClientRect();
            return { x: (e.clientX - box.left) * canvas.width / box.width, y: (e.clientY - box.top) * canvas.height / box.height };
        };
        canvas.addEventListener('pointerdown', (e) => {
            canvas.setPointerCapture(e.pointerId);
            pointers.set(e.pointerId, toCanvas(e));
            if (pointers.size === 2) {
                const [a, b] = [...pointers.values()];
                pinch = { distance: Math.hypot(a.x - b.x, a.y - b.y), width: pos.width };
            }
        });
        canvas.addEventListener('pointermove', (e) => {
            if (!pointers.has(e.pointerId)) return;
            const before = pointers.get(e.pointerId);
            const now = toCanvas(e);
            pointers.set(e.pointerId, now);
            if (pointers.size === 1) {
                pos.x += now.x - before.x;
                pos.y += now.y - before.y;
            } else if (pinch && pinch.distance > 0) {
                const [a, b] = [...pointers.values()];
                pos.width = Math.min(2, Math.max(0.1, pinch.width * Math.hypot(a.x - b.x, a.y - b.y) / pinch.distance));
                size.value = Math.round(pos.width * 100);
            }
            draw();
        });
        const lift = (e) => {
            pointers.delete(e.pointerId);
            if (pointers.size < 2) pinch = null;
        };
        canvas.addEventListener('pointerup', lift);
        canvas.addEventListener('pointercancel', lift);
    }

    function init() {
        document.querySelectorAll('[data-try-on]:not([data-try-on-ready])').forEach((root) => {
            root.setAttribute('data-try-on-ready', '');
            setUp(root);
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
