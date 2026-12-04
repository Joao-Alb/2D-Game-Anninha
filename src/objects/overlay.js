export function createOverlay(className) {
  const overlay = document.createElement('div');
  overlay.className = `overlay ${className}`;
  document.body.appendChild(overlay);
  return overlay;
}

export function addTextElement(parent, tagName, className, text) {
  const element = document.createElement(tagName);
  element.className = className;
  element.textContent = text;
  parent.appendChild(element);
  return element;
}

export function addButton(parent, label, onClick) {
  const button = addTextElement(parent, 'button', 'overlay-button', label);
  button.addEventListener('click', onClick);
  button.focus();
  return button;
}

export function setOverlayVariable(overlay, name, value) {
  overlay.style.setProperty(name, value);
}

export function setOverlayHidden(overlay, hidden) {
  overlay.classList.toggle('overlay-hidden', hidden);
}

export function removeOverlay(overlay) {
  overlay.remove();
}
