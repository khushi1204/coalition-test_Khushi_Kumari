// js/app.js

const API_URL = "https://fedskillstest.coalitiontechnologies.workers.dev/";

// fallback data in case API is blocked by CORS or unreachable
const FALLBACK = [
  {
    "name": "Jessica Taylor",
    "gender": "Female",
    "age": 28,
    "profile_picture": "https://fedskillstest.ct.digital/4.png",
    "date_of_birth": "1996-08-23",
    "phone_number": "(415) 555-1234",
    "emergency_contact": "(415) 555-5678",
    "insurance_type": "Sunrise Health Assurance",
    "diagnosis_history": [
      {"month":"Oct","year":2023,"blood_pressure":{"systolic":{"value":120,"levels":"Normal"},"diastolic":{"value":100,"levels":"Normal"}},"heart_rate":{"value":85,"levels":"Normal"},"respiratory_rate":{"value":18,"levels":"Normal"},"temperature":{"value":98.4,"levels":"Normal"}},
      {"month":"Nov","year":2023,"blood_pressure":{"systolic":{"value":140,"levels":"Higher than Average"},"diastolic":{"value":95,"levels":"Higher than Average"}},"heart_rate":{"value":82,"levels":"Normal"},"respiratory_rate":{"value":19,"levels":"Normal"},"temperature":{"value":98.6,"levels":"Normal"}},
      {"month":"Dec","year":2023,"blood_pressure":{"systolic":{"value":160,"levels":"Higher than Average"},"diastolic":{"value":110,"levels":"Higher than Average"}},"heart_rate":{"value":90,"levels":"Normal"},"respiratory_rate":{"value":20,"levels":"Normal"},"temperature":{"value":99.0,"levels":"Slightly High"}},
      {"month":"Jan","year":2024,"blood_pressure":{"systolic":{"value":130,"levels":"Normal"},"diastolic":{"value":85,"levels":"Normal"}},"heart_rate":{"value":80,"levels":"Normal"},"respiratory_rate":{"value":20,"levels":"Normal"},"temperature":{"value":98.7,"levels":"Normal"}},
      {"month":"Feb","year":2024,"blood_pressure":{"systolic":{"value":150,"levels":"Higher than Average"},"diastolic":{"value":82,"levels":"Normal"}},"heart_rate":{"value":78,"levels":"Lower than Average"},"respiratory_rate":{"value":20,"levels":"Normal"},"temperature":{"value":98.6,"levels":"Normal"}},
      {"month":"Mar","year":2024,"blood_pressure":{"systolic":{"value":160,"levels":"Higher than Average"},"diastolic":{"value":78,"levels":"Lower than Average"}},"heart_rate":{"value":78,"levels":"Lower than Average"},"respiratory_rate":{"value":20,"levels":"Normal"},"temperature":{"value":98.6,"levels":"Normal"}}
    ],
    "diagnostic_list":[{"name":"Hypertension","description":"Chronic high blood pressure","status":"Under Observation"}],
    "lab_results":["Blood Tests","CT Scans"]
  }
];

function makeBasicHeader(username, password) {
  const token = btoa(`${username}:${password}`);
  return `Basic ${token}`;
}

async function fetchPatients(authHeader) {
  try {
    const res = await fetch(API_URL, {
      method: 'GET',
      headers: authHeader ? { 'Authorization': authHeader } : {}
    });
    if(!res.ok) throw new Error("Network response not ok: " + res.status);
    const data = await res.json();
    return data;
  } catch (err) {
    console.warn("API fetch failed, using fallback data. Error:", err);
    return FALLBACK;
  }
}

function findJessica(patients) {
  return patients.find(p => p.name && p.name.toLowerCase().includes("jessica taylor")) || patients[0];
}

function populateProfile(p) {
  document.getElementById('profilePic').src = p.profile_picture || '';
  document.getElementById('patientName').textContent = p.name || '--';
  const info = document.getElementById('profileInfo');
  info.innerHTML = `
    <li><strong>Date Of Birth</strong><span>${p.date_of_birth || '--'}</span></li>
    <li><strong>Gender</strong><span>${p.gender || '--'}</span></li>
    <li><strong>Contact Info</strong><span>${p.phone_number || '--'}</span></li>
    <li><strong>Emergency Contacts</strong><span>${p.emergency_contact || '--'}</span></li>
    <li><strong>Insurance Provider</strong><span>${p.insurance_type || '--'}</span></li>
  `;
}

let bpChart = null;
function buildBPChart(diagnosisHistory) {
  const labels = diagnosisHistory.map(d => `${d.month} ${d.year}`);
  const systolic = diagnosisHistory.map(d => (d.blood_pressure && d.blood_pressure.systolic) ? d.blood_pressure.systolic.value : null);
  const diastolic = diagnosisHistory.map(d => (d.blood_pressure && d.blood_pressure.diastolic) ? d.blood_pressure.diastolic.value : null);

  const ctx = document.getElementById('bpChart').getContext('2d');

  if (bpChart) bpChart.destroy();

  bpChart = new Chart(ctx, {
    type: 'line',
    data: {
      labels,
      datasets: [
        {
          label: 'Systolic',
          data: systolic,
          tension: 0.35,
          borderWidth: 3,
          borderColor: '#ff7fbf',
          pointBackgroundColor: '#ff7fbf',
          fill: false
        },
        {
          label: 'Diastolic',
          data: diastolic,
          tension: 0.35,
          borderWidth: 3,
          borderColor: '#6d63ff',
          pointBackgroundColor: '#6d63ff',
          fill: false
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: {mode:'index',intersect:false},
      scales: {
        y: {beginAtZero:false, suggestedMin:60, suggestedMax:180},
        x: {display:true}
      }
    }
  });

  const latest = diagnosisHistory[diagnosisHistory.length - 1];
  const summary = document.getElementById('bpSummary');
  if (latest && latest.blood_pressure) {
    summary.innerHTML = `
      <div class="bp-box">
        <div><strong>Systolic</strong></div>
        <div style="font-size:20px">${latest.blood_pressure.systolic.value}</div>
        <div style="color:var(--muted)">${latest.blood_pressure.systolic.levels || ''}</div>
      </div>
      <div class="bp-box">
        <div><strong>Diastolic</strong></div>
        <div style="font-size:20px">${latest.blood_pressure.diastolic.value}</div>
        <div style="color:var(--muted)">${latest.blood_pressure.diastolic.levels || ''}</div>
      </div>
    `;
  } else {
    summary.innerHTML = '';
  }
}

function populateMetrics(latest) {
  if (!latest) return;
  document.getElementById('respValue').textContent = (latest.respiratory_rate && latest.respiratory_rate.value) ? `${latest.respiratory_rate.value} bpm` : '--';
  document.getElementById('respLevel').textContent = (latest.respiratory_rate && latest.respiratory_rate.levels) ? latest.respiratory_rate.levels : '';
  document.getElementById('tempValue').textContent = (latest.temperature && latest.temperature.value) ? `${latest.temperature.value}°F` : '--';
  document.getElementById('tempLevel').textContent = (latest.temperature && latest.temperature.levels) ? latest.temperature.levels : '';
  document.getElementById('hrValue').textContent = (latest.heart_rate && latest.heart_rate.value) ? `${latest.heart_rate.value} bpm` : '--';
  document.getElementById('hrLevel').textContent = (latest.heart_rate && latest.heart_rate.levels) ? latest.heart_rate.levels : '';
}

async function main() {
  let username = sessionStorage.getItem('ct_username') || null;
  let password = sessionStorage.getItem('ct_password') || null;

  if (!username || !password) {
    username = prompt("Enter API username (for test use 'coalition'):", "coalition");
    password = prompt("Enter API password (for test use 'skills-test'):", "skills-test");
    if (username && password) {
      sessionStorage.setItem('ct_username', username);
      sessionStorage.setItem('ct_password', password);
    }
  }

  let authHeader = '';
  if (username && password) {
    authHeader = makeBasicHeader(username, password);
  } else {
    authHeader = '';
  }

  const data = await fetchPatients(authHeader);
  const patient = findJessica(data);

  populateProfile(patient);

  const history = patient.diagnosis_history || [];
  buildBPChart(history);

  const latest = history[history.length - 1] || {};
  populateMetrics(latest);

  document.getElementById('showAllBtn').addEventListener('click', () => {
    alert("Show full info (diagnostics & labs):\n\n" + JSON.stringify(patient, null, 2));
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'c') {
      sessionStorage.removeItem('ct_username');
      sessionStorage.removeItem('ct_password');
      alert('Credentials cleared from session. Reload and enter again.');
    }
  });
}

document.addEventListener('DOMContentLoaded', main);
