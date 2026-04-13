const links = document.querySelectorAll('.minibox1 a');
const line = document.querySelector('.line');

links.forEach(link => {
    link.addEventListener('mouseenter', (e) => {
        const width = e.target.offsetWidth;
        const left = e.target.offsetLeft;

        line.style.width = `${width}px`;
        line.style.left = `${left}px`;
        line.style.opacity = "1";
    });

    link.addEventListener('mouseleave', () => {
        line.style.width = "0";
        line.style.opacity = "0";
    });
});



const builderScores = {
    cpu: {
        55000:  [20, 15, 60],
        95000:  [45, 35, 75],
        180000: [72, 65, 90],
        290000: [88, 82, 95],
        130000: [60, 55, 85],
        200000: [75, 72, 92],
        310000: [85, 92, 98]
    },
    gpu: {
        80000:  [30, 20, 5],
        130000: [55, 35, 8],
        220000: [70, 55, 10],
        320000: [82, 65, 12],
        480000: [92, 82, 14],
        750000: [99, 97, 16],
        160000: [62, 45, 10],
        280000: [78, 62, 12]
    }
};

const emptyLabels = {
    cpu:     '---',
    gpu:     '---',
    ram:     '---',
    storage: '---',
    mb:      '---',
    psu:     '---',
    case:    '---'
};

function builderGetVal(id) {
    const sel = document.getElementById(id);
    if (!sel) return { price: 0, name: '', detail: '' };
    const parts = sel.value.split('|');
    return {
        price:  parseInt(parts[0]) || 0,
        name:   parts[1] || '',
        detail: parts[2] || ''
    };
}

function updateBuilder() {
    const ids = ['cpu', 'gpu', 'ram', 'storage', 'mb', 'psu', 'case'];
    let total = 0;

    ids.forEach(function(id) {
        const v = builderGetVal(id);
        total += v.price;

        const el = document.getElementById('s-' + id);
        if (el) {
            if (v.name) {
                el.textContent = v.name;
                el.classList.remove('empty');
            } else {
                el.textContent = emptyLabels[id];
                el.classList.add('empty');
            }
        }

        const det = document.getElementById(id + '-detail');
        if (det) {
            if (v.detail) {
                det.innerHTML = v.detail
                    .split('·')
                    .map(function(s) {
                        return '<span class="part-badge">' + s.trim() + '</span>';
                    })
                    .join('');
            } else {
                det.innerHTML = '';
            }
        }
    });

    const totalEl = document.getElementById('total');
    if (totalEl) {
        totalEl.textContent = total.toLocaleString('ru-RU') + ' AMD';
    }

    const cpuPrice = builderGetVal('cpu').price;
    const gpuPrice = builderGetVal('gpu').price;
    const cs = builderScores.cpu[cpuPrice] || [0, 0, 0];
    const gs = builderScores.gpu[gpuPrice] || [0, 0, 0];

    const gaming = Math.min(100, Math.round(cs[0] * 0.3 + gs[0] * 0.7));
    const render = Math.min(100, Math.round(cs[1] * 0.6 + gs[1] * 0.4));
    const office = Math.min(100, Math.round(cs[2] * 0.8 + gs[2] * 0.2));

    builderSetBar('bar-game',   'val-game',   gaming);
    builderSetBar('bar-render', 'val-render', render);
    builderSetBar('bar-office', 'val-office', office);

    builderCheckCompat();
}

function builderSetBar(barId, valId, value) {
    const bar = document.getElementById(barId);
    const val = document.getElementById(valId);
    if (bar) bar.style.width = value + '%';
    if (val) val.textContent = value;
}

function builderCheckCompat() {
    const cpuVal = document.getElementById('cpu') ? document.getElementById('cpu').value : '';
    const mbVal  = document.getElementById('mb')  ? document.getElementById('mb').value  : '';
    const warn   = document.getElementById('compat-warn');
    if (!warn) return;

    let showWarn = false;

    if ((cpuVal.includes('i9') || cpuVal.includes('i7') || cpuVal.includes('i5') || cpuVal.includes('i3')) && mbVal.includes('AM5')) {
        showWarn = true;
    }

    if (cpuVal.includes('Ryzen') && mbVal.includes('LGA1700')) {
        showWarn = true;
    }

    warn.style.display = showWarn ? 'block' : 'none';
}

function builderAddToCart() {
    const ids = ['cpu', 'gpu', 'ram', 'storage', 'mb', 'psu', 'case'];
    const selected = ids
        .map(function(id) { return builderGetVal(id).name; })
        .filter(function(name) { return name !== ''; });

    if (selected.length < 3) {
        alert('Выбери хотя бы CPU, GPU и RAM!');
        return;
    }

    const totalEl = document.getElementById('total');
    const price = totalEl ? totalEl.textContent : '';

    alert('Сборка добавлена в корзину!\n\n' + selected.join('\n') + '\n\nИтого: ' + price);
}

function builderReset() {
    const ids = ['cpu', 'gpu', 'ram', 'storage', 'mb', 'psu', 'case'];
    ids.forEach(function(id) {
        const sel = document.getElementById(id);
        if (sel) sel.selectedIndex = 0;

        const det = document.getElementById(id + '-detail');
        if (det) det.innerHTML = '';
    });
    updateBuilder();
}

document.addEventListener('DOMContentLoaded', function() {
    updateBuilder();
});


window.addEventListener('scroll', function () {
    const nav = document.querySelector('.box');

    if (window.scrollY > 50) {
        nav.classList.add('scrolled');
    } else {
        nav.classList.remove('scrolled');
    }
});