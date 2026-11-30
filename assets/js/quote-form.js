/* ==========================================================================
   Elite Auto Spa — quote-form.js
   Multi-step, accessible quote request form with client-side validation
   and a configurable fetch() POST submission.
   --------------------------------------------------------------------------
   IMPORTANT: Client-side validation is a UX convenience ONLY.
   Server-side validation, sanitization, and spam protection are MANDATORY.
   See README.md for the required backend responsibilities.
   ========================================================================== */

(function () {
  "use strict";

  /* =====================================================================
     CONFIG — change these values to point at your backend / automation.
     Do NOT place API keys or secrets in this front-end file. Send the
     request to a server endpoint (or automation webhook) that holds the
     secret and performs server-side validation + spam filtering.
  ===================================================================== */
  var CONFIG = {
    // Default: your own server route that validates + forwards the lead.
    endpoint: "/api/quote",

    // ---- Alternative endpoints (uncomment ONE and update the URL) --------
    // Zapier Catch Hook:
    // endpoint: "https://hooks.zapier.com/hooks/catch/XXXXXXX/XXXXXXX/",
    //
    // Make.com (Integromat) custom webhook:
    // endpoint: "https://hook.us1.make.com/XXXXXXXXXXXXXXXXXXXX",
    //
    // GoHighLevel inbound webhook:
    // endpoint: "https://services.leadconnectorhq.com/hooks/XXXX/webhook-trigger/XXXX",
    //
    // HubSpot Forms API (server-proxied recommended):
    // endpoint: "/api/hubspot-quote",
    // ----------------------------------------------------------------------

    method: "POST"
  };

  var form = document.querySelector("[data-quote-form]");
  if (!form) return;

  var steps = Array.prototype.slice.call(
    form.querySelectorAll("[data-step]")
  );
  // The progress rail and step label live in the modal chrome, OUTSIDE the
  // <form>. Scope them to the dialog (falling back to the form for any
  // inline instance) so the step indicator actually advances.
  var scope = form.closest("[data-quote-modal]") || form;
  var progressItems = Array.prototype.slice.call(
    scope.querySelectorAll("[data-progress] li")
  );
  var btnNext = form.querySelector("[data-next]");
  var btnPrev = form.querySelector("[data-prev]");
  var btnSubmit = form.querySelector("[data-submit]");
  var statusEl = form.querySelector("[data-form-status]");
  var stepLabel = scope.querySelector("[data-step-label]");
  var honeypot = form.querySelector("[data-honeypot]");

  var current = 0;
  var inFlight = false;
  var submissionLocked = false;
  var submissionId = "";
  var requestTimeoutMs = 15000;
  // Keep feedback visible when navigating steps or reopening the modal.
  if (statusEl) form.insertBefore(statusEl, form.querySelector('.form-nav'));

  var stepNames = ["Service", "Vehicle", "Contact", "Consent"];

  /* ------------------------------------------------------------------ */
  /* Step navigation                                                     */
  /* ------------------------------------------------------------------ */
  function showStep(index) {
    current = Math.max(0, Math.min(index, steps.length - 1));

    steps.forEach(function (step, i) {
      step.classList.toggle("is-active", i === current);
      step.setAttribute("aria-hidden", String(i !== current));
    });

    progressItems.forEach(function (item, i) {
      var state = i < current ? "done" : i === current ? "active" : "todo";
      item.setAttribute("data-state", state);
    });

    if (stepLabel) {
      stepLabel.textContent =
        "Step " + (current + 1) + " of " + steps.length + " — " +
        stepNames[current];
    }

    // Toggle nav buttons
    if (btnPrev) btnPrev.style.visibility = current === 0 ? "hidden" : "visible";
    if (btnNext) btnNext.hidden = current === steps.length - 1;
    if (btnSubmit) btnSubmit.hidden = current !== steps.length - 1;

    // Move focus to the step heading for screen readers
    var heading = steps[current].querySelector("h3, [data-step-heading]");
    var modal = form.closest('[data-quote-modal]');
    if (heading && (!modal || modal.getAttribute('aria-hidden') !== 'true')) {
      heading.setAttribute("tabindex", "-1");
      heading.focus({ preventScroll: true });
    }
  }

  /* ------------------------------------------------------------------ */
  /* Validation                                                          */
  /* ------------------------------------------------------------------ */
  function validateField(field) {
    var input = field.querySelector(".input, .select, .textarea");
    if (!input) return true;

    var valid = true;
    var value = (input.value || "").trim();

    if (input.required && !value) {
      valid = false;
    } else if (input.type === "email" && value) {
      valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
    } else if (input.type === "tel" && value) {
      // Accept 10+ digits, ignoring formatting characters
      valid = value.replace(/[^\d]/g, "").length >= 10;
    }

    field.classList.toggle("is-invalid", !valid);
    if (!valid) {
      input.setAttribute("aria-invalid", "true");
    } else {
      input.removeAttribute("aria-invalid");
    }
    return valid;
  }

  function validateStep(index) {
    var step = steps[index];
    // A radio group counts as required if it has data-required-group
    var groupOk = true;
    var group = step.querySelector("[data-required-group]");
    if (group) {
      var checked = group.querySelector("input:checked");
      var groupError = group.parentNode.querySelector(".error-msg");
      groupOk = !!checked;
      if (groupError) groupError.style.display = checked ? "none" : "block";
    }

    var fields = Array.prototype.slice.call(step.querySelectorAll(".field"));
    var fieldsOk = fields.reduce(function (ok, field) {
      // Consent checkbox validity handled separately
      return validateField(field) && ok;
    }, true);

    // Consent step: require the SMS/consent-agreement box only if flagged required
    var consentBox = step.querySelector("[data-consent-required]");
    var consentOk = true;
    if (consentBox) {
      consentOk = consentBox.checked;
      var consentWrap = consentBox.closest(".consent");
      if (consentWrap) {
        consentWrap.style.borderColor = consentOk ? "" : "#ff6b6b";
      }
    }

    return groupOk && fieldsOk && consentOk;
  }

  /* Live-clear invalid state as the user types */
  form.addEventListener("input", function (e) {
    var field = e.target.closest(".field");
    if (field && field.classList.contains("is-invalid")) {
      validateField(field);
    }
  });

  /* ------------------------------------------------------------------ */
  /* Button wiring                                                       */
  /* ------------------------------------------------------------------ */
  if (btnNext) {
    btnNext.addEventListener("click", function () {
      if (validateStep(current)) {
        showStep(current + 1);
      } else {
        announce("Please complete the highlighted fields to continue.", "error");
      }
    });
  }

  if (btnPrev) {
    btnPrev.addEventListener("click", function () {
      showStep(current - 1);
    });
  }

  /* ------------------------------------------------------------------ */
  /* File input label feedback                                           */
  /* ------------------------------------------------------------------ */
  var fileInput = form.querySelector('input[type="file"]');
  var fileLabelText = form.querySelector("[data-file-label]");
  if (fileInput && fileLabelText) {
    var defaultFileText = fileLabelText.textContent;
    fileInput.addEventListener("change", function () {
      if (fileInput.files && fileInput.files.length) {
        fileLabelText.textContent =
          fileInput.files.length === 1
            ? fileInput.files[0].name
            : fileInput.files.length + " files selected";
      } else {
        fileLabelText.textContent = defaultFileText;
      }
    });
  }

  /* ------------------------------------------------------------------ */
  /* Submission                                                          */
  /* ------------------------------------------------------------------ */
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (inFlight || submissionLocked) return;

    // Validate every step before sending
    for (var i = 0; i < steps.length; i++) {
      if (!validateStep(i)) {
        showStep(i);
        announce("Please complete the highlighted fields.", "error");
        return;
      }
    }

    // Honeypot check: if filled, silently treat as spam
    if (honeypot && honeypot.value) {
      announce("Thank you. Your request has been received.", "success");
      form.reset();
      return;
    }

    submitForm();
  });

  function submitForm() {
    var formData = new FormData(form);
    // Add metadata useful for routing/attribution
    formData.append("_page", window.location.pathname);
    formData.append("_submittedAt", new Date().toISOString());

    var payload = {};
    formData.forEach(function (value, key) {
      if (typeof value === "string") payload[key] = value;
    });
    // Unchecked checkboxes are omitted by FormData; the API must always receive
    // an explicit choice for both consent types.
    payload.sms_consent = form.elements.sms_consent.checked ? "yes" : "no";
    payload.sms_marketing_consent = form.elements.sms_marketing_consent.checked ? "yes" : "no";
    submissionId = submissionId || createSubmissionId();
    payload._submission_id = submissionId;
    inFlight = true;
    setLoading(true);
    if (statusEl) statusEl.hidden = true;
    // Freeze the submitted draft while pending, but keep modal dismissal usable.
    var controls = Array.prototype.slice.call(form.querySelectorAll('input, select, textarea, button'));
    var disabledBefore = controls.map(function (control) { return control.disabled; });
    controls.forEach(function (control) { control.disabled = true; });
    var controller = new AbortController();
    var timer;
    var fetchOptions = {
      method: CONFIG.method,
      signal: controller.signal,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    };

    var deadline = new Promise(function (_, reject) {
      timer = window.setTimeout(function () {
        reject(new Error('Delivery unconfirmed'));
        controller.abort();
      }, requestTimeoutMs);
    });
    // Race the entire response, including JSON parsing; late responses have no UI effects.
    var request = Promise.resolve().then(function () {
      return fetch(CONFIG.endpoint, fetchOptions);
    }).then(function (res) {
      return res.json().then(function (body) {
        if (res.ok && body && body.ok === true) return;
        var error = new Error('Delivery unconfirmed');
        // Only these endpoint responses establish rejection before provider delivery.
        error.safeToRetry = !res.ok && [400, 413, 415, 429, 503].indexOf(res.status) !== -1 && body && body.ok === false;
        throw error;
      });
    });
    Promise.race([request, deadline])
      .then(function () {
        submissionLocked = true;
        window.location.assign("/thank-you.html");
      })
      .catch(function (error) {
        submissionLocked = !error.safeToRetry;
        announce(
          error.safeToRetry
            ? "The request was not accepted. Your details are still here. Check the fields and try again, or call (830) 431-2088 or email contact@eliteautospasa.com."
            : "We couldn't confirm delivery. Your request may have been received. Your details are still here. Please call (830) 431-2088 or email contact@eliteautospasa.com to check before submitting again.",
          "error"
        );
      })
      .finally(function () {
        window.clearTimeout(timer);
        inFlight = false;
        controls.forEach(function (control, index) { control.disabled = disabledBefore[index]; });
        setLoading(false);
      });
  }

  function createSubmissionId() {
    if (window.crypto && typeof window.crypto.randomUUID === "function") {
      return window.crypto.randomUUID();
    }
    return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function (token) {
      var value = Math.floor(Math.random() * 16);
      return (token === "x" ? value : (value & 0x3) | 0x8).toString(16);
    });
  }

  function setLoading(isLoading) {
    if (!btnSubmit) return;
    form.setAttribute('aria-busy', String(isLoading));
    btnSubmit.disabled = isLoading || submissionLocked;
    btnSubmit.dataset.originalText =
      btnSubmit.dataset.originalText || btnSubmit.textContent;
    btnSubmit.textContent = isLoading
      ? "Sending…"
      : btnSubmit.dataset.originalText;
  }

  function announce(message, type) {
    if (!statusEl) return;
    statusEl.hidden = false;
    statusEl.textContent = message;
    statusEl.className =
      "form-status " +
      (type === "success" ? "form-status--success" : "form-status--error");
    statusEl.setAttribute("role", type === "success" ? "status" : "alert");
  }

  /* ------------------------------------------------------------------ */
  /* Init                                                                */
  /* ------------------------------------------------------------------ */
  showStep(0);
})();
