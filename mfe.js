/*
Simple Microfrontend (MFE) that renders a single image with support for custom input parameters.

Usage (classic script tag):
  <div id="mfe-root"></div>
  <script src="/path/to/simple-mfe-render-image.js"></script>
  <script>
    window.MyImageMFE.mount(document.getElementById('mfe-root'), {
      src: 'https://example.com/photo.jpg',
      alt: 'Example image',
      kiosk_id: 'K1234', // custom parameter
      width: 400,
      height: 300
    });
  </script>

Usage (module/bundler):
  import { mount, unmount } from './simple-mfe-render-image.js'
  mount(container, { src: '...', alt: '...', kiosk_id: '...' })

This file exports two functions: mount(container, options) and unmount(container).
It also attaches a UMD-style global `MyImageMFE` for easy integration.
*/

(function (global, factory) {
  if (typeof module === 'object' && typeof module.exports === 'object') {
    module.exports = factory();
  } else if (typeof define === 'function' && define.amd) {
    define([], factory);
  } else {
    global.MyImageMFE = factory();
  }
})(typeof window !== 'undefined' ? window : this, function () {
  function createImageElement(opts) {
    const img = document.createElement('img');
    img.src = opts.src || '';
    img.alt = opts.alt || '';
    if (opts.width) img.width = opts.width;
    if (opts.height) img.height = opts.height;

    // Basic styling
    img.style.display = 'block';
    img.style.maxWidth = '100%';
    img.style.height = opts.height ? '' : 'auto';
    img.style.margin = '0 auto';

    return img;
  }

  function createInfoElement(opts) {
    const info = document.createElement('div');
    info.className = 'my-image-mfe-info';
    info.style.textAlign = 'center';
    info.style.marginTop = '10px';
    info.style.fontFamily = 'Arial, sans-serif';
    info.style.color = '#333';

    if (opts.kiosk_id) {
      info.textContent = `Kiosk ID: ${opts.kiosk_id}`;
    }

    return info;
  }

  function mount(container, options) {
    if (!container) {
      throw new Error('Mount failed: container element is required.');
    }
    if (!options || !options.src) {
      throw new Error('Mount failed: options.src (image URL) is required.');
    }

    if (container.__myImageMFE) {
      unmount(container);
    }

    const wrapper = document.createElement('div');
    wrapper.className = 'my-image-mfe-wrapper';
    wrapper.style.display = 'flex';
    wrapper.style.flexDirection = 'column';
    wrapper.style.justifyContent = 'center';
    wrapper.style.alignItems = 'center';
    wrapper.style.width = '100%';

    const img = createImageElement(options);
    wrapper.appendChild(img);

    // Add kiosk_id info if provided
    if (options.kiosk_id) {
      const info = createInfoElement(options);
      wrapper.appendChild(info);
    }

    container.__myImageMFE = { wrapper, img };
    container.appendChild(wrapper);

    if (typeof options.onMount === 'function') options.onMount({ container, img });

    return { container, img };
  }

  function unmount(container) {
    if (!container || !container.__myImageMFE) return;
    const { wrapper } = container.__myImageMFE;
    if (wrapper && wrapper.parentNode === container) container.removeChild(wrapper);
    delete container.__myImageMFE;
  }

  return {
    mount,
    unmount,
  };
});
