// Local-preview stand-in for @devvit/web/client. Never bundled into the Reddit build.
const params = new URLSearchParams(window.location.search);
const loggedOut = params.get('loggedOut') === '1';

export const context = {
  subredditName: 'HamletPreview',
  postId: 't3_preview',
  userId: loggedOut ? undefined : 't2_preview',
  username: loggedOut ? undefined : 'preview_villager',
};

export const requestExpandedMode = (_event: MouseEvent, entry: string): void => {
  window.location.href = `/${entry}.html${window.location.search}`;
};

export const navigateTo = (url: string | { url: string }): void => {
  console.info('[preview] navigateTo', typeof url === 'string' ? url : url.url);
};

export const showToast = (toast: string | { text: string }): void => {
  const text = typeof toast === 'string' ? toast : toast.text;
  const el = document.createElement('div');
  el.textContent = text;
  el.setAttribute(
    'style',
    'position:fixed;bottom:24px;left:50%;transform:translateX(-50%);background:#222;color:#fff;padding:10px 16px;border-radius:10px;font:14px sans-serif;z-index:9999'
  );
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 2200);
};

export const showLoginPrompt = (): void => {
  params.delete('loggedOut');
  window.location.search = params.toString();
};
