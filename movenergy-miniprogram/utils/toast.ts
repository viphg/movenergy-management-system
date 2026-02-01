export function showToast(options) {
  if (typeof options === 'string') {
    options = { title: options };
  }
  return uni.showToast({
    ...options,
    icon: options.icon || 'none',
    duration: options.duration || 2000,
  });
}

export function showLoading(title = '加载中...') {
  return uni.showLoading({ title });
}

export function hideLoading() {
  return uni.hideLoading();
}

export function showModal(options) {
  return uni.showModal({
    title: '提示',
    ...options,
  });
}

export function showSuccess(title) {
  return showToast({ title, icon: 'success' });
}

export function showError(title) {
  return showToast({ title, icon: 'error' });
}

export function navigateTo(url) {
  return uni.navigateTo({ url });
}

export function redirectTo(url) {
  return uni.redirectTo({ url });
}

export function reLaunch(url) {
  return uni.reLaunch({ url });
}

export function switchTab(url) {
  return uni.switchTab({ url });
}

export function navigateBack(delta = 1) {
  return uni.navigateBack({ delta });
}

export function setStorage(key, data) {
  return uni.setStorageSync(key, data);
}

export function getStorage(key) {
  return uni.getStorageSync(key);
}

export function removeStorage(key) {
  return uni.removeStorageSync(key);
}

export function clearStorage() {
  return uni.clearStorageSync();
}
