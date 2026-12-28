export {};

function initCvActions() {
  const data = document.querySelector('#cv-json')?.textContent;
  const toast = document.querySelector<HTMLElement>('#cv-notification');
  const manual = document.querySelector<HTMLDialogElement>('#cv-manual-copy');
  const field = manual?.querySelector('textarea');
  if (!data || !toast || !manual || !field) return;

  let timeout: number;
  const hide = () => {
    window.clearTimeout(timeout);
    toast.classList.remove('show');
    toast.inert = true;
  };
  toast.querySelector('.toast-close')?.addEventListener('click', hide);
  for (const button of document.querySelectorAll('[data-action="copy"]')) {
    button.addEventListener('click', async () => {
      hide();
      try {
        await navigator.clipboard.writeText(data);
      } catch {
        // Clipboard permission was denied or the browser lacks clipboard support.
        if (!manual.isConnected) return;
        field.value = data;
        manual.showModal();
        field.select();
        return;
      }
      toast.inert = false;
      toast.classList.add('show');
      timeout = window.setTimeout(hide, 3000);
    });
  }
}

document.addEventListener('astro:page-load', initCvActions);
