// ==========================
// CONFIG API
// ==========================
const COURSE_API = 'http://localhost:8001/courses';
const REVIEW_API = 'http://localhost:8002/reviews';

// ==========================
// MODAL FUNCTIONS
// ==========================
function showSuccessModal(message) {
    const modal = document.getElementById('successModal');
    if (!modal) return alert(message); // fallback
    modal.querySelector('.modal-text').innerText = message;
    modal.classList.add('show');
}

function closeSuccessModal() {
    const modal = document.getElementById('successModal');
    if (!modal) return;
    modal.classList.remove('show');
}

function showErrorModal(message) {
    const modal = document.getElementById('errorModal');
    if (!modal) return alert(message); // fallback
    modal.querySelector('.modal-text').innerText = message;
    modal.classList.add('show');
}

function closeErrorModal() {
    const modal = document.getElementById('errorModal');
    if (!modal) return;
    modal.classList.remove('show');
}

// ==========================
// COUNTERS FOR ADD COURSE
// ==========================
const judulInput = document.getElementById('judul');
const deskripsiInput = document.getElementById('deskripsi');
const titleCounter = document.getElementById('title-counter');
const descCounter = document.getElementById('desc-counter');

if (judulInput && titleCounter) {
    judulInput.addEventListener('input', () => titleCounter.textContent = judulInput.value.length);
}

if (deskripsiInput && descCounter) {
    deskripsiInput.addEventListener('input', () => descCounter.textContent = deskripsiInput.value.length);
}

// ==========================
// LOAD COURSES
// ==========================
async function loadCourses() {
    try {
        const res = await fetch(COURSE_API);
        if (!res.ok) throw new Error('Gagal mengambil kursus');
        const data = await res.json();

        const container = document.getElementById('courses');
        if (!container) return;
        container.innerHTML = '';

        data.data.forEach(course => {
            const card = document.createElement('div');
            card.className = 'col-md-4 mb-4';
            card.innerHTML = `
                <div class="card h-100 shadow-sm">
                    <div class="card-body">
                        <h5 class="card-title">${course.judul}</h5>
                        <p class="card-text">${course.tanggal || '-'}</p>
                        <a href="course-detail.html?id=${course.id}" class="btn btn-primary">Detail</a>
                    </div>
                </div>
            `;
            container.appendChild(card);
        });

    } catch (err) {
        console.error(err);
        showErrorModal('Gagal memuat daftar kursus');
    }
}

// ==========================
// ADD COURSE
// ==========================
async function addCourse() {
    const judul = judulInput?.value.trim();
    const deskripsi = deskripsiInput?.value.trim();
    const tanggalInput = document.getElementById('tanggal');
    const tanggal = tanggalInput ? tanggalInput.value : new Date().toISOString().split('T')[0];
    const submitBtn = document.getElementById('submitBtn');

    if (!judul || !deskripsi || !tanggal) return showErrorModal('Semua field wajib diisi!');

    submitBtn.disabled = true;
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = `<span class="loading-spinner"></span> Menyimpan...`;

    try {
        const res = await fetch(COURSE_API, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ judul, deskripsi, tanggal })
        });

        const data = await res.json().catch(() => ({}));

        if (!res.ok) {
            const msg = data.errors ? JSON.stringify(data.errors) : data.message || 'Gagal menyimpan kursus';
            throw new Error(msg);
        }

        showSuccessModal('Kursus berhasil ditambahkan!');
        setTimeout(() => window.location.href = 'index.html', 1500);

    } catch (err) {
        console.error(err);
        showErrorModal('Gagal menyimpan kursus: ' + err.message);
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalText;
    }
}

// ==========================
// LOAD COURSE DETAIL
// ==========================
async function loadCourseDetail(id) {
    try {
        const res = await fetch(COURSE_API);
        if (!res.ok) throw new Error('Gagal mengambil data kursus');
        const data = await res.json();

        const course = data.data.find(c => c.id == id);
        if (!course) return showErrorModal('Kursus tidak ditemukan');

        document.getElementById('courseTitle').innerText = course.judul;
        document.getElementById('courseDesc').innerText = course.deskripsi;

    } catch (err) {
        console.error(err);
        showErrorModal('Gagal memuat detail kursus');
    }
}

// ==========================
// LOAD REVIEWS
// ==========================
async function loadReviews(courseId) {
    try {
        const res = await fetch(`${REVIEW_API}/${courseId}`);
        if (!res.ok) throw new Error('Gagal mengambil review');
        const data = await res.json();

        const container = document.getElementById('reviews');
        if (!container) return;
        container.innerHTML = '';

        data.data.forEach(r => {
            const div = document.createElement('div');
            div.className = 'mb-2 p-2 border rounded';
            div.innerHTML = `<strong>Rating:</strong> ${r.rating} <br> ${r.review_text}`;
            container.appendChild(div);
        });

    } catch (err) {
        console.error(err);
        showErrorModal('Gagal memuat review kursus');
    }
}

// ==========================
// ADD REVIEW
// ==========================
async function addReview(courseId) {
    const ratingInput = document.getElementById('rating');
    const reviewInput = document.getElementById('review_text');
    const rating = ratingInput ? parseInt(ratingInput.value) : 0;
    const review_text = reviewInput ? reviewInput.value.trim() : '';
    const reviewForm = document.getElementById('reviewForm');

    if (rating < 1 || rating > 5) return showErrorModal('Rating harus 1-5');
    if (!review_text) return showErrorModal('Review tidak boleh kosong');

    try {
        const res = await fetch(REVIEW_API, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ course_id: parseInt(courseId), rating, review_text })
        });

        const data = await res.json().catch(() => ({}));

        if (!res.ok) {
            const msg = data.errors ? JSON.stringify(data.errors) : data.message || 'Gagal menambahkan review';
            throw new Error(msg);
        }

        showSuccessModal('Review berhasil ditambahkan!');
        if (reviewForm) reviewForm.reset();
        await loadReviews(courseId);

    } catch (err) {
        console.error(err);
        showErrorModal('Gagal menambahkan review: ' + err.message);
    }
}

// ==========================
// INIT EVENT LISTENERS
// ==========================
document.addEventListener('DOMContentLoaded', () => {
    if (judulInput) judulInput.dispatchEvent(new Event('input'));
    if (deskripsiInput) deskripsiInput.dispatchEvent(new Event('input'));
});
