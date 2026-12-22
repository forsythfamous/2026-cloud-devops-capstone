const form = document.getElementById('form');
const result = document.getElementById('result');

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  try {
    const response = await fetch(`/api/estimate?${new URLSearchParams(new FormData(form))}`);
    const data = await response.json();
    result.textContent = response.ok
      ? `Always on: ${data.alwaysOn.toFixed(2)}. Scheduled: ${data.scheduled.toFixed(2)}. You save ${data.saving.toFixed(2)} per month.`
      : data.error;
  } catch {
    result.textContent = 'Could not reach the server. Please try again.';
  }
});

fetch('/version')
  .then((response) => response.text())
  .then((version) => { document.getElementById('version').textContent = version.slice(0, 7); });
