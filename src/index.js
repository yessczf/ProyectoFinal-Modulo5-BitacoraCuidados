import _ from 'lodash';
import { Chart, registerables } from 'chart.js';
import './styles/main.scss';
import logoUrl from './assets/logo.svg';
import catProfileUrl from './assets/cat.jpg';
import configData from './data/config.yaml';
import historialCSV from './data/historial.csv';

Chart.register(...registerables);

if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('./service-worker.js').catch(() => null);
    });
}

function renderLogo() {
    const logo = document.getElementById('logoImg');
    if (logo) logo.src = logoUrl;

    let favicon = document.querySelector("link[rel='icon']");
    if (!favicon) {
        favicon = document.createElement('link');
        favicon.rel = 'icon';
        document.head.appendChild(favicon);
    }

    favicon.href = logoUrl;
    favicon.type = 'image/svg+xml';
}

function calcularEdad(fechaNacimiento) {
    const hoy = new Date();
    const nac = new Date(fechaNacimiento);
    const totalMeses = (hoy.getFullYear() - nac.getFullYear()) * 12 + (hoy.getMonth() - nac.getMonth());
    if (totalMeses < 12) return `${totalMeses} meses`;
    const anios = Math.floor(totalMeses / 12);
    const meses = totalMeses % 12;
    return meses > 0 ? `${anios} años y ${meses} meses` : `${anios} años`;
}

function formatearFecha(fechaStr) {
    if (!fechaStr) return '—';
    const [anio, mes, dia] = fechaStr.split('-');
    const meses = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
    return `${parseInt(dia, 10)} ${meses[parseInt(mes, 10) - 1]} ${anio}`;
}


function renderPerfil() {
    const { gato } = configData;
    document.getElementById('catImg').src = catProfileUrl;
    document.getElementById('catImg').alt = gato.nombre;

    document.getElementById('cat-nombre').textContent = gato.nombre;
    document.getElementById('cat-raza').textContent = gato.raza;
    document.getElementById('cat-edad').textContent = calcularEdad(gato.fechaNacimiento);
    document.getElementById('cat-nacimiento').textContent = formatearFecha(gato.fechaNacimiento);
    document.getElementById('cat-color').textContent = gato.color;
    document.getElementById('cat-sexo').textContent = gato.sexo;
    document.getElementById('cat-microchip').textContent = gato.microchip;
    document.getElementById('cat-clinica').textContent = gato.veterinaria;
}


function renderGraficaPeso() {
    const pesos = configData.pesos;
    const promedio = _.meanBy(pesos, 'peso');
    document.getElementById('peso-promedio').textContent = `${promedio.toFixed(2)} kg`;

    const ctx = document.getElementById('grafica-peso');
    if (!ctx) return;

    new Chart(ctx, {
        type: 'line',
        data: {
            labels: pesos.map(p => formatearFecha(p.fecha)),
            datasets: [{
                label: `Peso de ${configData.gato.nombre} (kg)`,
                data: pesos.map(p => p.peso),
                borderColor: '#e67e22',
                backgroundColor: 'rgba(230, 126, 34, 0.12)',
                fill: true,
                tension: 0.35,
                borderWidth: 3
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { position: 'top' } },
            scales: {
                y: { title: { display: true, text: 'Peso (kg)' } },
                x: { title: { display: true, text: 'Fecha de consulta' } }
            }
        }
    });
}

function renderHistorial() {
    const filas = historialCSV;
    const ordenado = _.orderBy(filas, row => new Date(row[0]), ['desc']);

    const tbody = document.getElementById('historial-tbody');
    if (!tbody) return;
    tbody.innerHTML = '';

    ordenado.forEach(row => {
        const [fecha, tipo, descripcion, veterinario, peso, notas] = row;
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${formatearFecha(fecha)}</td>
            <td>${tipo}</td>
            <td>${descripcion}</td>
            <td>${veterinario}</td>
            <td>${peso} kg</td>
            <td>${notas}</td>
        `;
        tbody.appendChild(tr);
    });
}

function initNavegacion() {
    const tabs = document.querySelectorAll('.nav__tab');
    const secciones = document.querySelectorAll('.seccion');

    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const objetivo = tab.dataset.seccion;
            tabs.forEach(t => t.classList.remove('nav__tab--activo'));
            secciones.forEach(s => s.classList.remove('seccion--activa'));
            tab.classList.add('nav__tab--activo');
            const target = document.getElementById(objetivo);
            if (target) target.classList.add('seccion--activa');
        });
    });
}

document.addEventListener('DOMContentLoaded', () => {
    renderLogo();
    renderPerfil();
    renderGraficaPeso();
    renderHistorial();
    initNavegacion();
});
