const VALUE_OPERATORS = {
  site: "site:",
  title: "intitle:",
  url: "inurl:",
  after: "after:",
  before: "before:",
  exclude: "-",
  exact: "\"",
  related: "related:",
  link: "link:",
  define: "define:",
  cache: "cache:",
  author: "author:",
  source: "source:",
};

const NO_VALUE_OPERATORS = {
  pdf: "filetype:pdf",
  doc: "filetype:doc",
  xlsx: "filetype:xlsx",
};

const OPERATOR_PATTERN = Object.keys({
  ...VALUE_OPERATORS,
  ...NO_VALUE_OPERATORS,
})
  .sort((left, right) => right.length - left.length)
  .join("|");

function isSearchField(element) {
  return Boolean(
    element &&
      (element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement) &&
      element.name === "q",
  );
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function replaceValueOperators(value) {
  let nextValue = value;

  for (const [shortcut, expanded] of Object.entries(VALUE_OPERATORS)) {
    const pattern = new RegExp(`(^|\\s)\\/${escapeRegExp(shortcut)}\\s+`, "gi");
    nextValue = nextValue.replace(pattern, (_, leadingWhitespace) => `${leadingWhitespace}${expanded}`);
  }

  return nextValue;
}

function replaceNoValueOperators(value) {
  let nextValue = value;

  for (const [shortcut, expanded] of Object.entries(NO_VALUE_OPERATORS)) {
    const pattern = new RegExp(`(^|\\s)\\/${escapeRegExp(shortcut)}(?=$|\\s)`, "gi");
    nextValue = nextValue.replace(pattern, (_, leadingWhitespace) => `${leadingWhitespace}${expanded}`);
  }

  return nextValue;
}

function closeExactQuotesBeforeNextOperator(value) {
  const pattern = new RegExp(`"([^"]*?)\\s(\\/(?=${OPERATOR_PATTERN})(?:${OPERATOR_PATTERN})(?=$|\\s))`, "gi");
  return value.replace(pattern, "\"$1\" $2");
}

function closeTrailingExactQuote(value) {
  const quoteCount = (value.match(/"/g) || []).length;
  if (quoteCount % 2 === 0) {
    return value;
  }

  return `${value}"`;
}

function transformSearchText(value, finalize = false) {
  let nextValue = replaceValueOperators(value);
  nextValue = replaceNoValueOperators(nextValue);
  nextValue = closeExactQuotesBeforeNextOperator(nextValue);

  if (finalize) {
    nextValue = closeTrailingExactQuote(nextValue);
  }

  return nextValue;
}

function setFieldValue(field, value, selectionStart, selectionEnd = selectionStart) {
  const prototype =
    field instanceof HTMLTextAreaElement
      ? window.HTMLTextAreaElement.prototype
      : window.HTMLInputElement.prototype;
  const descriptor = Object.getOwnPropertyDescriptor(prototype, "value");

  if (descriptor?.set) {
    descriptor.set.call(field, value);
  } else {
    field.value = value;
  }

  if (typeof field.setSelectionRange === "function") {
    field.setSelectionRange(selectionStart, selectionEnd);
  }

  field.dispatchEvent(new Event("input", { bubbles: true }));
}

function applyTransformation(field, finalize = false) {
  const value = String(field.value || "");
  const selectionStart = field.selectionStart ?? value.length;
  const selectionEnd = field.selectionEnd ?? selectionStart;

  const transformedBeforeStart = transformSearchText(value.slice(0, selectionStart), finalize);
  const transformedBeforeEnd = transformSearchText(value.slice(0, selectionEnd), finalize);
  const transformedValue = transformSearchText(value, finalize);

  if (transformedValue === value) {
    return false;
  }

  setFieldValue(
    field,
    transformedValue,
    transformedBeforeStart.length,
    transformedBeforeEnd.length,
  );

  return true;
}

function handleSearchFieldInput(event) {
  const field = event.target;
  if (!isSearchField(field) || !event.isTrusted) {
    return;
  }

  applyTransformation(field, false);
}

function handleSearchFieldKeydown(event) {
  const field = event.target;
  if (!isSearchField(field)) {
    return;
  }

  if (event.key === "Enter") {
    applyTransformation(field, true);
  }
}

document.addEventListener("input", handleSearchFieldInput, true);
document.addEventListener("keydown", handleSearchFieldKeydown, true);
