(() => {
  'use strict';

  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

  window.cropArchivePhoto = async (file, { ratio, round = false, ja = false, local = false, preserveGif = false } = {}) => {
    const t = (ko, jp) => ja ? jp : ko;
    if (file.size > 10485760) throw Error(t('10MB 이하의 사진을 선택해 줘.', '10MB以下の写真を選んでください。'));
    const source = URL.createObjectURL(file);
    const image = new Image();
    try {
      image.src = source;
      try {
        await image.decode();
      } catch {
        throw Error(t('이 사진을 열 수 없어.', 'この写真を開けません。'));
      }
      const targetRatio = ratio > 0 ? ratio : image.naturalWidth / image.naturalHeight;
      const frameRatio = clamp(targetRatio, 1 / 40, 40);

      return await new Promise(resolve => {
        function element(tag, text, parent) {
          const el = document.createElement(tag);
          if (text) el.textContent = text;
          parent?.append(el);
          return el;
        }

        const dialog = element('dialog');
        dialog.className = 'archive-photo-crop';
        const title = element('h2', t('사진 자르기', '写真の切り抜き'), dialog);
        title.id = 'archivePhotoCropTitle';
        dialog.setAttribute('aria-labelledby', title.id);
        const frame = element('div', '', dialog);
        frame.className = 'archive-photo-crop-frame';
        frame.style.width = 'min(100%, ' + (290 * frameRatio) + 'px)';
        frame.style.aspectRatio = String(frameRatio);
        if (round) frame.classList.add('is-round');
        image.alt = '';
        image.draggable = false;
        frame.append(image);

        const controls = element('div', '', dialog);
        controls.className = 'archive-photo-crop-controls';
        function slider(label, min, max, value) {
          const wrapper = element('label', label, controls);
          const input = element('input', '', wrapper);
          Object.assign(input, { type: 'range', min, max, value, step: 0.01 });
          input.addEventListener('input', draw);
          return input;
        }
        const paddingLabel = element('label', t('여백 허용', '余白を許可'), controls);
        paddingLabel.className = 'archive-photo-crop-padding';
        const padding = element('input', '', paddingLabel);
        padding.type = 'checkbox';
        paddingLabel.hidden = preserveGif;
        const zoom = slider(t('크기', 'サイズ'), 1, 4, 1);
        padding.onchange = () => {
          zoom.min = padding.checked ? 0.25 : 1;
          if (!padding.checked && Number(zoom.value) < 1) zoom.value = 1;
          draw();
        };
        const x = slider(t('좌우', '左右'), 0, 1, 0.5);
        const y = slider(t('상하', '上下'), 0, 1, 0.5);
        const status = element('p', '', dialog);
        status.setAttribute('role', 'status');

        function crop() {
          const { naturalWidth: w, naturalHeight: h } = image;
          const width = Math.min(w, h * frameRatio) / Number(zoom.value);
          const height = width / frameRatio;
          return {
            width, height,
            left: (w - width) * Number(x.value),
            top: (h - height) * Number(y.value)
          };
        }
        function draw() {
          const box = crop();
          image.style.width = (image.naturalWidth / box.width * 100) + '%';
          image.style.height = (image.naturalHeight / box.height * 100) + '%';
          image.style.left = (-box.left / box.width * 100) + '%';
          image.style.top = (-box.top / box.height * 100) + '%';
        }

        let drag;
        frame.addEventListener('pointerdown', event => {
          if (event.button !== 0 || drag) return;
          const box = crop();
          drag = { id: event.pointerId, startX: event.clientX, startY: event.clientY,
            x: Number(x.value), y: Number(y.value), box };
          frame.setPointerCapture(event.pointerId);
        });
        frame.addEventListener('pointermove', event => {
          if (drag?.id !== event.pointerId) return;
          const { width, height } = frame.getBoundingClientRect();
          const rangeX = (image.naturalWidth / drag.box.width - 1) * width;
          const rangeY = (image.naturalHeight / drag.box.height - 1) * height;
          if (Math.abs(rangeX) > 0.01) x.value = clamp(drag.x - (event.clientX - drag.startX) / rangeX, 0, 1);
          if (Math.abs(rangeY) > 0.01) y.value = clamp(drag.y - (event.clientY - drag.startY) / rangeY, 0, 1);
          draw();
        });
        frame.addEventListener('lostpointercapture', event => {
          if (drag?.id === event.pointerId) drag = null;
        });

        const actions = element('div', '', dialog);
        actions.className = 'archive-photo-crop-actions';
        const cancel = element('button', t('취소', 'キャンセル'), actions);
        cancel.dataset.backdropClose = '';
        cancel.onclick = () => dialog.close();
        let result = null;
        if (file.type === 'image/gif' && !local) {
          const original = element('button', t('움직이는 원본 사용', 'アニメーションの原本を使用'), actions);
          original.onclick = () => { result = preserveGif ? { file, crop: null } : file; dialog.close(); };
        }
        const apply = element('button', t('자르기 적용', '切り抜きを適用'), actions);
        apply.onclick = () => {
          apply.disabled = true;
          const box = crop();
          if (preserveGif) {
            result = { file, crop: {
              x: box.left / image.naturalWidth, y: box.top / image.naturalHeight,
              w: box.width / image.naturalWidth, h: box.height / image.naturalHeight,
              ratio: frameRatio
            } };
            dialog.close();
            return;
          }
          const canvas = document.createElement('canvas');
          const scale = Math.min(1, (local ? 1200 : 2000) / Math.max(box.width, box.height));
          canvas.width = Math.max(1, Math.round(box.width * scale));
          canvas.height = Math.max(1, Math.round(box.height * scale));
          const context = canvas.getContext('2d');
          if (local || padding.checked) {
            context.fillStyle = '#fff';
            context.fillRect(0, 0, canvas.width, canvas.height);
          }
          const scaleX = canvas.width / box.width;
          const scaleY = canvas.height / box.height;
          context.drawImage(image, -box.left * scaleX, -box.top * scaleY,
            image.naturalWidth * scaleX, image.naturalHeight * scaleY);
          canvas.toBlob(blob => {
            if (!dialog.open) return;
            if (!blob) {
              status.textContent = t('사진을 자를 수 없어. 다시 시도해 줘.', '切り抜けません。もう一度お試しください。');
              apply.disabled = false;
              return;
            }
            result = blob;
            dialog.close();
          }, local ? 'image/jpeg' : 'image/webp', 0.88);
        };

        dialog.addEventListener('close', () => {
          dialog.remove();
          resolve(result);
        }, { once: true });
        document.body.append(dialog);
        draw();
        try {
          dialog.showModal();
        } catch {
          dialog.remove();
          resolve(null);
        }
      });
    } finally {
      URL.revokeObjectURL(source);
    }
  };
})();
