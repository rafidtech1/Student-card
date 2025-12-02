// টেক্সট আপডেট ফাংশন
function updateCard() {
    const name = document.getElementById('inName').value;
    const id = document.getElementById('inID').value;
    const session = document.getElementById('inSession').value;
    const level = document.getElementById('inLevel').value;
    const batch = document.getElementById('inBatch').value;
    const group = document.getElementById('inGroup').value;

    document.getElementById('outName').innerText = name ? name : "Student Name";
    document.getElementById('outID').innerText = id ? id : "123456";
    document.getElementById('outSession').innerText = session ? session : "2024-2025";
    document.getElementById('outLevel').innerText = level;
    document.getElementById('outBatch').innerText = batch ? batch : "29";
    document.getElementById('outGroup').innerText = group ? group : "Science";
}

// ছবি আপলোড ফাংশন
function loadPhoto(event) {
    const image = document.getElementById('previewPhoto');
    image.src = URL.createObjectURL(event.target.files[0]);
}

// কার্ড ডাউনলোড ফাংশন (html2canvas)
function downloadCardImage() {
    const cardElement = document.getElementById("cardCapture");
    
    // হাই কোয়ালিটি ইমেজ পাওয়ার জন্য scale ব্যবহার করা হয়েছে
    html2canvas(cardElement, { 
        scale: 3, // রেজোলিউশন ৩ গুণ ভালো হবে
        useCORS: true, // বাইরের লোগো লিংকের জন্য
        backgroundColor: "#ffffff" // ব্যাকগ্রাউন্ড সাদা নিশ্চিত করা
    }).then(canvas => {
        // ইমেজ লিঙ্ক তৈরি করা
        const link = document.createElement("a");
        link.document = document;
        link.download = "Student_ID_Card.png"; // ফাইলের নাম
        link.href = canvas.toDataURL("image/png"); // ইমেজ ফরম্যাট
        link.click(); // অটোমেটিক ক্লিক হয়ে ডাউনলোড হবে
    });
}