const form = document.querySelector("#contact-form");
const messageField = document.querySelector("#message");
const messageCounter = document.querySelector("#message-counter");
const submitButton = document.querySelector("#submit-button");
const buttonText = submitButton.querySelector(".button-text");
const buttonLoader = submitButton.querySelector(".button-loader");
const statusBox = document.querySelector("#form-status");

const COOLDOWN_SECONDS = 30;
const defaultButtonText = buttonText.textContent;
let cooldownActive = false;

function startCooldown() {
  cooldownActive = true;
  let left = COOLDOWN_SECONDS;
  submitButton.disabled = true;
  buttonText.textContent = `Повторная отправка через ${left} с`;

  const timer = setInterval(() => {
    left -= 1;
    if (left > 0) {
      buttonText.textContent = `Повторная отправка через ${left} с`;
      return;
    }
    clearInterval(timer);
    cooldownActive = false;
    buttonText.textContent = defaultButtonText;
    submitButton.disabled = false;
  }, 1000);
}

function showStatus(message, type) {
  statusBox.textContent = message;
  statusBox.className = `form-status is-visible is-${type}`;
}

function setLoading(isLoading) {
  submitButton.disabled = isLoading || cooldownActive;
  buttonText.hidden = isLoading;
  buttonLoader.hidden = !isLoading;
}

messageField.addEventListener("input", () => {
  messageCounter.textContent = `${messageField.value.length} / 1500`;
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (cooldownActive) return;
  statusBox.className = "form-status";
  statusBox.textContent = "";

  if (!form.checkValidity()) {
    form.reportValidity();
    showStatus("Проверьте обязательные поля и формат введённых данных.", "error");
    return;
  }

  const formData = new FormData(form);
  const payload = {
    name: formData.get("name"),
    email: formData.get("email"),
    group: formData.get("group"),
    phone: formData.get("phone"),
    topic: formData.get("topic"),
    message: formData.get("message"),
    website: formData.get("website"),
    consent: formData.get("consent") === "on"
  };

  setLoading(true);

  try {
    const response = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    const result = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(result.error || "Сервис временно недоступен.");
    }

    form.reset();
    messageCounter.textContent = "0 / 1500";
    showStatus(result.message || "Сообщение успешно отправлено.", "success");
    startCooldown();
  } catch (error) {
    showStatus(error.message || "Не удалось отправить сообщение.", "error");
  } finally {
    setLoading(false);
  }
});
