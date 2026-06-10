const modalBackdrops = [...document.querySelectorAll("[data-modal]")];
const modalByName = new Map(modalBackdrops.map((backdrop) => [backdrop.dataset.modal, backdrop]));
const openModalButtons = document.querySelectorAll("[data-open-modal]");
const closeModalButtons = document.querySelectorAll("[data-close-modal]");
let activeBackdrop = null;
let activeElementBeforeModal = null;

const focusableSelector = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "[tabindex]:not([tabindex='-1'])"
].join(",");

function getFocusableElements(scope) {
  return [...scope.querySelectorAll(focusableSelector)].filter((element) => {
    return element.offsetWidth > 0 || element.offsetHeight > 0 || element === document.activeElement;
  });
}

function resetFormState(scope) {
  scope.querySelectorAll("[data-demo-form]").forEach((form) => form.reset());
  scope.querySelectorAll("[data-form-error]").forEach((error) => {
    error.hidden = true;
    error.textContent = "";
  });
  scope.querySelectorAll("[data-form-success]").forEach((success) => {
    success.hidden = true;
  });
}

function openModal(name) {
  const nextBackdrop = modalByName.get(name);

  if (!nextBackdrop) {
    return;
  }

  if (activeBackdrop && activeBackdrop !== nextBackdrop) {
    activeBackdrop.hidden = true;
    resetFormState(activeBackdrop);
  }

  activeElementBeforeModal = document.activeElement;
  activeBackdrop = nextBackdrop;
  resetFormState(activeBackdrop);
  activeBackdrop.hidden = false;
  document.body.classList.add("modal-open");

  const modal = activeBackdrop.querySelector(".modal");
  const firstFocusable = getFocusableElements(modal)[0] || modal;
  window.setTimeout(() => firstFocusable.focus(), 0);
}

function closeModal() {
  if (!activeBackdrop) {
    return;
  }

  const closingBackdrop = activeBackdrop;
  closingBackdrop.hidden = true;
  resetFormState(closingBackdrop);
  activeBackdrop = null;
  document.body.classList.remove("modal-open");

  if (activeElementBeforeModal && typeof activeElementBeforeModal.focus === "function") {
    activeElementBeforeModal.focus();
  }
}

function getFieldLabel(field) {
  const label = field.closest("label");
  return label?.querySelector("span")?.textContent?.trim() || "This field";
}

function showFormError(form, message, field) {
  const error = form.querySelector("[data-form-error]");
  const success = form.querySelector("[data-form-success]");

  if (success) {
    success.hidden = true;
  }

  if (error) {
    error.textContent = message;
    error.hidden = false;
  }

  if (field && typeof field.focus === "function") {
    field.focus();
  }
}

function handleFormSubmit(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const requiredFields = [...form.querySelectorAll("[required]")];
  const invalidField = requiredFields.find((field) => !field.validity.valid);
  const error = form.querySelector("[data-form-error]");
  const success = form.querySelector("[data-form-success]");

  if (invalidField) {
    showFormError(form, `${getFieldLabel(invalidField)} is required or has an invalid value.`, invalidField);
    return;
  }

  if (error) {
    error.hidden = true;
    error.textContent = "";
  }

  if (success) {
    success.hidden = false;
    success.setAttribute("tabindex", "-1");
    success.focus({ preventScroll: true });
  }

  form.reset();
}

function handleModalKeydown(event) {
  if (!activeBackdrop || activeBackdrop.hidden) {
    return;
  }

  if (event.key === "Escape") {
    closeModal();
    return;
  }

  if (event.key !== "Tab") {
    return;
  }

  const modal = activeBackdrop.querySelector(".modal");
  const focusableElements = getFocusableElements(modal);
  const firstElement = focusableElements[0];
  const lastElement = focusableElements[focusableElements.length - 1];

  if (!firstElement || !lastElement) {
    event.preventDefault();
    return;
  }

  if (event.shiftKey && document.activeElement === firstElement) {
    event.preventDefault();
    lastElement.focus();
  } else if (!event.shiftKey && document.activeElement === lastElement) {
    event.preventDefault();
    firstElement.focus();
  }
}

openModalButtons.forEach((button) => {
  button.addEventListener("click", () => openModal(button.dataset.openModal));
});

closeModalButtons.forEach((button) => {
  button.addEventListener("click", closeModal);
});

modalBackdrops.forEach((backdrop) => {
  backdrop.addEventListener("click", (event) => {
    if (event.target === backdrop) {
      closeModal();
    }
  });
});

document.addEventListener("keydown", handleModalKeydown);

document.querySelectorAll("[data-demo-form]").forEach((form) => {
  form.addEventListener("submit", handleFormSubmit);
});
