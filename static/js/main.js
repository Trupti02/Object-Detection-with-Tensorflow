// static/js/main.js
const fileInput = document.getElementById('fileInput');
const detectBtn = document.getElementById('detectBtn');
const outImage = document.getElementById('outImage');
const camBtn = document.getElementById('camBtn');
const video = document.getElementById('video');
const captureCanvas = document.getElementById('captureCanvas');

let currentFile = null;


fileInput.addEventListener('change', e => {
    const file = e.target.files[0];
    if (!file) return;
    currentFile = file;
    const url = URL.createObjectURL(file);
    outImage.src = url;
});


async function sendImageFile(file){
    const form = new FormData();
    form.append('image', file, 'upload.jpg');
    const res = await fetch('/detect', { method: 'POST', body: form });
    if (!res.ok) {
        alert('Detection failed');
        return;
    }
    const blob = await res.blob();
    outImage.src = URL.createObjectURL(blob);
}


async function sendImageDataURL(dataURL){
    const res = await fetch('/detect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: dataURL })
    });
    if (!res.ok) { alert('Detection failed'); return; }
    const blob = await res.blob();
    outImage.src = URL.createObjectURL(blob);
}


detectBtn.addEventListener('click', async () => {
    if (currentFile) {
        await sendImageFile(currentFile);
        return;
    }
    // if using webcam, capture
    if (video.style.display !== 'none'){
        captureCanvas.width = video.videoWidth;
        captureCanvas.height = video.videoHeight;
        const ctx = captureCanvas.getContext('2d');
        ctx.drawImage(video, 0, 0);
        const dataURL = captureCanvas.toDataURL('image/png');
        await sendImageDataURL(dataURL);
        return;
    }
    alert('Choose an image or enable webcam.');
});


camBtn.addEventListener('click', async () => {
    if (video.style.display === 'none'){
        // start webcam
        try{
            const stream = await navigator.mediaDevices.getUserMedia({ video: true });
            video.srcObject = stream;
            video.style.display = 'block';
        } catch (e){
            alert('Could not access webcam: ' + e.message);
        }
    } else {
    // stop webcam
        const stream = video.srcObject;
        if (stream){
            stream.getTracks().forEach(t=>t.stop());
        }
        video.srcObject = null;
        video.style.display = 'none';
    }
});