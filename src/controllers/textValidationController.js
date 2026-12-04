import { TEXTS } from '../config/texts.js';

export function validateTextKey(where, textKey) {
  if (Object.hasOwn(TEXTS, textKey)) {
    return [];
  }
  return [`${where}: o texto "${textKey}" não existe em texts.js`];
}
