let qrCodeObj = null;
let autoFlipInterval = null;
let isAutoFlipOn = true;

window.onload = function() {
    loadSavedData();
    qrCodeObj = new QRCode(document.getElementById("qrcode"), {
        width: 120, height: 120, colorDark : "#000000", colorLight : "#ffffff", correctLevel : QRCode.CorrectLevel.H
    });
    updateCard();
    setupTilt();
    setupEnterKeyNavigation();
    startAutoFlip();
};

function setupEnterKeyNavigation() {
    const inputs = document.querySelectorAll('.nav-input');
    inputs.forEach((input, index) => {
        input.addEventListener('keydown', function(e) {
            if (e.key === 'Enter') {
                e.preventDefault();
                const nextInput = inputs[index + 1];
                if (nextInput) nextInput.focus();
                else input.blur();
            }
        });
    });
}

function startAutoFlip() {
    if(autoFlipInterval) clearInterval(autoFlipInterval);
    autoFlipInterval = setInterval(() => {
        if(isAutoFlipOn) manualFlip();
    }, 5000);
}

function manualFlip() {
    const cardWrapper = document.getElementById('cardWrapper');
    cardWrapper.classList.toggle('is-flipped');
}

document.getElementById('tiltContainer').addEventListener('mouseenter', () => {
    isAutoFlipOn = false;
    document.getElementById('autoFlipBadge').style.background = '#e74c3c';
    document.getElementById('autoFlipBadge').innerText = 'Paused';
});

document.getElementById('tiltContainer').addEventListener('mouseleave', () => {
    isAutoFlipOn = true;
    document.getElementById('autoFlipBadge').style.background = '#27ae60';
    document.getElementById('autoFlipBadge').innerText = 'Auto On';
});

function loadSavedData() {
    const fields = ['inName', 'inID', 'inSession', 'inLevel', 'inBatch', 'inGroup', 'inIssue', 'inExpiry'];
    fields.forEach(id => {
        const saved = localStorage.getItem(id);
        if (saved) document.getElementById(id).value = saved;
    });
}

function updateCard() {
    const name = document.getElementById('inName').value || "Student Name";
    const id = document.getElementById('inID').value || "123456";
    const session = document.getElementById('inSession').value || "2024-2025";
    const level = document.getElementById('inLevel').value || "HSC";
    const batch = document.getElementById('inBatch').value || "29";
    const group = document.getElementById('inGroup').value || "Science";
    const issue = document.getElementById('inIssue').value || "30/08/2024";
    const expiry = document.getElementById('inExpiry').value || "30/08/2026";
    
    document.getElementById('outName').innerText = name;
    document.getElementById('outID').innerText = id;
    document.getElementById('outSession').innerText = session;
    document.getElementById('outLevel').innerText = level;
    document.getElementById('outBatch').innerText = batch;
    document.getElementById('outGroup').innerText = group;
    document.getElementById('outIssue').innerText = issue;
    document.getElementById('outExpiry').innerText = expiry;

    const qrText = `Name: ${name}\nID: ${id}\nSession: ${session}\nGroup: ${group}`;
    qrCodeObj.clear();
    qrCodeObj.makeCode(qrText);

    localStorage.setItem('inName', name);
    localStorage.setItem('inID', id);
    localStorage.setItem('inIssue', issue);
    localStorage.setItem('inExpiry', expiry);
}

function validateNumber(input, errId) {
    if(/[^0-9]/.test(input.value)) {
        document.getElementById(errId).style.display = 'block';
        input.value = input.value.replace(/[^0-9]/g, '');
    } else {
        document.getElementById(errId).style.display = 'none';
    }
    updateCard();
}

function validateName(input, errId) {
    if(/[0-9]/.test(input.value)) {
        document.getElementById(errId).style.display = 'block';
        input.value = input.value.replace(/[0-9]/g, '');
    } else {
        document.getElementById(errId).style.display = 'none';
    }
    updateCard();
}

function loadPhoto(event) {
    if(event.target.files[0]){
        document.getElementById('previewPhoto').src = URL.createObjectURL(event.target.files[0]);
    }
}

function resetForm() {
    if(confirm("Clear all data?")) {
        localStorage.clear();
        location.reload();
    }
}

function setupTilt() {
    const wrapper = document.getElementById('tiltContainer');
    const card = document.getElementById('cardWrapper');
    
    wrapper.addEventListener('mousemove', (e) => {
        const rect = wrapper.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const cx = rect.width / 2;
        const cy = rect.height / 2;
        const rotX = (y - cy) / -20;
        const rotY = (x - cx) / 20;

        let currentTransform = card.classList.contains('is-flipped') ? 'rotateY(180deg)' : 'rotateY(0deg)';
        card.style.transform = `${currentTransform} rotateX(${rotX}deg) rotateY(${rotY}deg)`;
    });

    wrapper.addEventListener('mouseleave', () => {
        let currentTransform = card.classList.contains('is-flipped') ? 'rotateY(180deg)' : 'rotateY(0deg)';
        card.style.transform = currentTransform;
    });
}

async function downloadJPG() {
    showToast();
    const cardWrapper = document.getElementById('cardWrapper');
    const front = document.getElementById('frontFace');
    const back = document.getElementById('backFace');
    const originalStyle = cardWrapper.getAttribute('style');
    
    const wasAutoFlip = isAutoFlipOn;
    isAutoFlipOn = false;

    cardWrapper.style.transition = 'none';
    cardWrapper.style.transform = 'none';
    
    front.style.display = 'flex'; back.style.display = 'none';
    const canvasFront = await html2canvas(front, { scale: 3, backgroundColor: "#ffffff" });
    const linkF = document.createElement('a');
    linkF.download = 'ID_Front.jpg';
    linkF.href = canvasFront.toDataURL('image/jpeg', 0.9);
    linkF.click();

    front.style.display = 'none'; back.style.display = 'flex'; back.style.transform = 'none';
    const canvasBack = await html2canvas(back, { scale: 3, backgroundColor: "#ffffff" });
    const linkB = document.createElement('a');
    linkB.download = 'ID_Back.jpg';
    linkB.href = canvasBack.toDataURL('image/jpeg', 0.9);
    linkB.click();

    back.style.transform = '';
    front.style.display = '';
    back.style.display = '';
    cardWrapper.style.transition = '';
    cardWrapper.setAttribute('style', originalStyle || '');
    if(cardWrapper.classList.contains('is-flipped')) cardWrapper.style.transform = 'rotateY(180deg)';
    
    isAutoFlipOn = wasAutoFlip;
}

async function downloadPDF() {
    showToast();
    const cardWrapper = document.getElementById('cardWrapper');
    const front = document.getElementById('frontFace');
    const back = document.getElementById('backFace');
    
    const wasAutoFlip = isAutoFlipOn;
    isAutoFlipOn = false;

    cardWrapper.style.transition = 'none'; cardWrapper.style.transform = 'none';

    front.style.display = 'flex'; back.style.display = 'none';
    const canvasFront = await html2canvas(front, { scale: 3, backgroundColor: "#ffffff" });

    front.style.display = 'none'; back.style.display = 'flex'; back.style.transform = 'none';
    const canvasBack = await html2canvas(back, { scale: 3, backgroundColor: "#ffffff" });

    back.style.transform = ''; front.style.display = ''; back.style.display = '';
    cardWrapper.style.transition = '';
    if(cardWrapper.classList.contains('is-flipped')) cardWrapper.style.transform = 'rotateY(180deg)';

    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF('p', 'mm', 'a4');
    const w = 55; const h = 88; const gap = 10;
    const x = (210 - (w * 2) - gap) / 2; const y = 20;

    pdf.addImage(canvasFront.toDataURL('image/jpeg'), 'JPEG', x, y, w, h);
    pdf.addImage(canvasBack.toDataURL('image/jpeg'), 'JPEG', x + w + gap, y, w, h);
    pdf.save('ID_Card.pdf');
    
    isAutoFlipOn = wasAutoFlip;
}

function showToast() {
    const t = document.getElementById('toast');
    t.classList.remove('hidden');
    setTimeout(() => t.classList.add('hidden'), 3000);
}