
function pvNormalizeRegisterName(value) {
  return value.toLocaleLowerCase('tr-TR').replace(/(^|[\s'’\-])(\p{L})/gu, (_, separator, letter) => separator + letter.toLocaleUpperCase('tr-TR'));
}
(function () {
  const field = document.getElementById('pvRegisterName');
  if (!field) return;
  function normalize(event) {
    if (event.isComposing) return;
    const start = field.selectionStart, end = field.selectionEnd;
    const direction = field.selectionDirection;
    const value = pvNormalizeRegisterName(field.value);
    if (value !== field.value) {
      field.value = value;
      if (start !== null && end !== null) field.setSelectionRange(start, end, direction);
    }
  }
  field.addEventListener('input', normalize);
  field.addEventListener('compositionend', normalize);
  field.addEventListener('blur', normalize);
})();
