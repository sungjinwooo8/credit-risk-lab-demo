"use strict";

function scoreApplication(model, inputs) {
  const values = inputs.map(Math.fround);
  let margin = 0;
  for (const [tests, leaves] of model.trees) {
    let leaf = 0;
    tests.forEach(([field, border], bit) => {
      if (values[field] > border) leaf |= 1 << bit;
    });
    margin += leaves[leaf];
  }
  return 1 / (1 + Math.exp(-(margin * model.scale + model.bias)));
}

function initializeLivePrediction() {
  const form = document.getElementById("live-form");
  const result = document.getElementById("live-result");
  const fields = ["live-income", "live-credit", "live-annuity", "live-paid", "live-late"];
  const input = fields.map(id => document.getElementById(id));
  const late = input[4];
  const clearResult = () => {
    late.setCustomValidity("");
    result.textContent = "Select Predict risk to score these inputs.";
  };
  form.addEventListener("input", clearResult);
  form.addEventListener("submit", event => {
    event.preventDefault();
    const [income, credit, annuity, paid, overdue] = input.map(field => field.valueAsNumber);
    if (!form.reportValidity()) return;
    if (overdue > paid) {
      late.setCustomValidity("Late installments cannot exceed recorded installments.");
      late.reportValidity();
      return;
    }
    const score = scoreApplication(window.liveModel, [income, credit, annuity, paid, overdue / paid]);
    result.textContent = "Estimated risk of repayment difficulty " + (score * 100).toFixed(2) + "%";
  });
}

if (typeof document !== "undefined") initializeLivePrediction();