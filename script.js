document.addEventListener('DOMContentLoaded', () => {

  // --- 1. Animasi Scroll (Berjalan di semua halaman) ---
  const reveals = document.querySelectorAll('.reveal');
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('show');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.1 });
  reveals.forEach(r => io.observe(r));


  // --- 2. Logika Analisis Teks (Hanya di index.html) ---
  const feedbackEl = document.getElementById('text-analysis-feedback');
  if (feedbackEl) { 
    let featureToCheck = null;
    
    window.setFeatureToCheck = (featureType) => {
        featureToCheck = featureType;
        feedbackEl.textContent = `Mode dipilih: ${featureType === 'indra' ? 'Pancaindra' : 'Kata Sifat'}. Sekarang, klik teks yang sesuai.`;
        feedbackEl.className = '';
    };

    window.checkFeature = (element, correctFeature) => {
        if (!featureToCheck) {
            feedbackEl.textContent = 'Pilih dulu salah satu ciri kebahasaan (tombol di bawah) yang ingin kamu identifikasi.';
            feedbackEl.className = 'wrong';
            return;
        }
        if (featureToCheck === correctFeature) {
            feedbackEl.textContent = '✅ Benar! Itu adalah contoh yang tepat.';
            feedbackEl.className = 'correct';
        } else {
            feedbackEl.textContent = '❌ Kurang tepat. Coba lagi atau pilih ciri yang lain.';
            feedbackEl.className = 'wrong';
        }
    };
  }


  // --- 3. Logika Kuis (Hanya di quiz.html) ---
  const quizResultEl = document.getElementById('quiz-result');
  if (quizResultEl) { 
    let score = 0;
    let answeredQuestions = 0;
    const totalQuestions = 5;
    const resetQuizBtn = document.getElementById('reset-quiz-btn');

    window.handleAnswer = (btn, isCorrect) => {
      const parentAnswers = btn.closest('.answers');
      if (!parentAnswers || parentAnswers.dataset.answered) return;
      parentAnswers.dataset.answered = 'true';

      answeredQuestions++;

      if (isCorrect) {
        btn.classList.add('correct');
        score++;
        btn.innerHTML = '✅ ' + btn.innerText;
      } else {
        btn.classList.add('wrong');
        btn.innerHTML = '❌ ' + btn.innerText;
      }

      parentAnswers.querySelectorAll('button').forEach(button => {
        button.disabled = true;
      });

      if (answeredQuestions >= totalQuestions) {
        quizResultEl.innerText = `Skor kamu: ${score} / ${totalQuestions}`;
        resetQuizBtn.style.display = 'inline-block';
      }
    };
    
    window.resetQuiz = () => {
        score = 0;
        answeredQuestions = 0;
        document.querySelectorAll('.answers').forEach(answerGroup => {
            delete answerGroup.dataset.answered;
            answerGroup.querySelectorAll('button').forEach(btn => {
                btn.disabled = false;
                btn.classList.remove('correct', 'wrong');
                btn.innerHTML = btn.innerHTML.replace(/^[✅❌]\s/, '');
            });
        });
        quizResultEl.innerText = '';
        resetQuizBtn.style.display = 'none';
    };
  }


  // --- 4. Logika Drag Drop (Hanya di games.html) ---
  const dragTarget = document.getElementById('drag-target');
  if (dragTarget) { 
    let dragged = null;
    const dragSource = document.getElementById('drag-source');
    const dragMessage = document.getElementById('drag-message');
    
    document.querySelectorAll('.draggable').forEach(item => {
      item.addEventListener('dragstart', e => {
        dragged = item;
        setTimeout(() => item.style.display = 'none', 0);
      });
      item.addEventListener('dragend', () => {
        setTimeout(() => item.style.display = 'block', 0);
        dragged = null;
      });
    });

    dragTarget.addEventListener('dragover', e => e.preventDefault());
    dragTarget.addEventListener('drop', e => {
      e.preventDefault();
      if (dragged) {
        if(dragTarget.querySelector('p')) {
            dragTarget.querySelector('p').style.display = 'none';
        }
        dragTarget.appendChild(dragged);
      }
    });

    window.checkOrder = () => {
      const ids = Array.from(dragTarget.querySelectorAll('.draggable')).map(n => n.id);
      const correctOrder = ['d3', 'd1', 'd2'];
      if (JSON.stringify(ids) === JSON.stringify(correctOrder)) {
        dragMessage.innerText = '✨ Benar! Urutan sudah tepat.';
        dragMessage.style.color = 'var(--green)';
      } else {
        dragMessage.innerText = 'Yah, belum pas. Coba susun ulang, ya.';
        dragMessage.style.color = 'var(--red)';
      }
    };
    
    window.resetDragGame = () => {
        const items = Array.from(dragTarget.querySelectorAll('.draggable'));
        items.forEach(item => dragSource.appendChild(item));
        if(dragTarget.querySelector('p')) {
            dragTarget.querySelector('p').style.display = 'block';
        }
        dragMessage.innerText = '';
    };
  }


  // ... (Kode bagian atas biarkan saja) ...

  // --- 5. Logika Tugas Akhir (Hanya di tugas.html) ---
  const finalTaskEl = document.getElementById('final-task');
  
  // Cek apakah kita ada di halaman tugas (dengan mengecek keberadaan form)
  const taskForm = document.getElementById('task-form');
  
  if (taskForm) { 
    const finalMsgEl = document.getElementById('final-msg');
    const btnKirim = document.getElementById('btn-kirim');

    const showFinalMessage = (msg, isError = false) => {
        finalMsgEl.innerText = msg;
        finalMsgEl.style.color = isError ? 'var(--red)' : 'var(--green)';
    };

    // --- FUNGSI KIRIM OTOMATIS (AUTO SEND) ---
    window.handleAutoSend = async (event) => {
        event.preventDefault(); // Mencegah halaman refresh
        
        const nama = document.getElementById('student-name').value;
        const tugas = finalTaskEl.value;

        if(!nama || !tugas) {
            showFinalMessage('Mohon lengkapi Nama dan Tugas.', true);
            return;
        }

        // Ubah tombol jadi loading
        btnKirim.innerHTML = '⏳ Sedang Mengirim...';
        btnKirim.disabled = true;

        // --- SETTING URL FORMSPREE ---
        // 👇👇 GANTI LINK DI BAWAH INI DENGAN LINK KAMU 👇👇
        const formspreeURL = "https://formspree.io/f/xldaynyk"; 

        try {
            const response = await fetch(formspreeURL, {
                method: 'POST',
                body: JSON.stringify({
                    Nama: nama,
                    Tugas: tugas
                }),
                headers: {
                    'Accept': 'application/json',
                    'Content-Type': 'application/json'
                }
            });

            if (response.ok) {
                showFinalMessage('✅ Sukses! Tugas berhasil dikirim ke Guru.');
                taskForm.reset(); // Kosongkan form
            } else {
                showFinalMessage('❌ Gagal mengirim. Coba lagi nanti.', true);
            }
        } catch (error) {
            showFinalMessage('❌ Terjadi kesalahan jaringan.', true);
        }

        // Kembalikan tombol seperti semula
        btnKirim.innerHTML = '🚀 Kirim Tugas (Otomatis)';
        btnKirim.disabled = false;
    };

    // --- DOWNLOAD FILE ---
    window.downloadTask = () => {
        const nama = document.getElementById('student-name').value || "Tanpa_Nama";
        const val = finalTaskEl.value;
        
        if (!val) {
          showFinalMessage('Tulis dulu tugasnya.', true);
          return;
        }
        
        const textToSave = `Nama: ${nama}\n\nIsi Tugas:\n${val}`;
        const blob = new Blob([textToSave], { type: 'text/plain' });
        const anchor = document.createElement('a');
        
        anchor.href = URL.createObjectURL(blob);
        anchor.download = `Tugas_${nama.replace(/\s+/g, '_')}.txt`;
        anchor.click();
        
        showFinalMessage('File berhasil didownload!');
    };
  }

  

});