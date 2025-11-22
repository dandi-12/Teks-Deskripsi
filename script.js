document.addEventListener('DOMContentLoaded', () => {

    // --- 1. Animasi Scroll ---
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

    // --- 2. Logika Analisis Teks (untuk halaman Materi) ---
    const feedbackEl = document.getElementById('text-analysis-feedback');
    if (feedbackEl) {
        let featureToCheck = null;

        window.setFeatureToCheck = (type) => {
            featureToCheck = type;
            feedbackEl.textContent = `Mode dipilih: ${type === 'indra' ? 'Pancaindra' : 'Kata Sifat'}. Klik kata/frasa pada teks.`;
            feedbackEl.className = '';
        };

        window.checkFeature = (el, correct) => {
            if (!featureToCheck) {
                feedbackEl.textContent = 'Pilih ciri kebahasaan dulu.';
                feedbackEl.className = 'wrong';
                return;
            }
            if (featureToCheck === correct) {
                feedbackEl.textContent = '✅ Benar! Itu adalah contoh dari ciri tersebut.';
                feedbackEl.className = 'correct';
            } else {
                feedbackEl.textContent = `❌ Kurang tepat. Coba lagi atau ganti mode.`;
                feedbackEl.className = 'wrong';
            }
        };
    }


    // --- 3. Logika Kuis (untuk halaman Kuis) ---
    const quizResultEl = document.getElementById('quiz-result');
    if (quizResultEl) {
        let score = 0;
        let answered = 0;
        const total = document.querySelectorAll('.answers').length;

        window.handleAnswer = (btn, isCorrect) => {
            const parent = btn.closest('.answers');
            if (!parent || parent.dataset.answered) return;

            parent.dataset.answered = 'true';
            answered++;

            parent.querySelectorAll('button').forEach(b => b.disabled = true);

            if (isCorrect) {
                btn.classList.add('correct');
                score++;
                btn.innerHTML = '✅ ' + btn.innerText;
            } else {
                btn.classList.add('wrong');
                btn.innerHTML = '❌ ' + btn.innerText;
                parent.querySelectorAll('button[onclick$="true)"]').forEach(correctBtn => {
                    if (correctBtn !== btn) {
                        correctBtn.classList.add('correct');
                    }
                });
            }

            if (answered >= total) {
                quizResultEl.innerText = `Skor kamu: ${score} / ${total}`;
                document.getElementById('reset-quiz-btn').style.display = 'inline-block';
            }
        };

        window.resetQuiz = () => {
            score = 0;
            answered = 0;

            document.querySelectorAll('.answers').forEach(g => {
                delete g.dataset.answered;
                g.querySelectorAll('button').forEach(btn => {
                    btn.disabled = false;
                    btn.classList.remove('correct', 'wrong');
                    btn.innerHTML = btn.innerText.replace(/^[✅❌]\s/, '');
                });
            });

            quizResultEl.innerText = '';
            document.getElementById('reset-quiz-btn').style.display = 'none';
        };
    }

    // --- 4. LOGIKA DRAG & DROP UMUM DAN MINI GAME (untuk halaman Permainan) ---

    // Variabel Drag & Drop Umum
    let draggedItem = null;

    // Menangani Drop pada area Target
    const handleDrop = (e) => {
        let dropTarget = e.target.closest('.drag-target');
        if (dropTarget && draggedItem) {
            e.preventDefault();
            
            // Logika untuk menghilangkan muted text
            const mutedText = dropTarget.querySelector('p.muted');
            if (mutedText) {
                mutedText.style.display = 'none';
            }

            // Pindahkan item ke target drop
            if (!dropTarget.contains(draggedItem)) {
                // Hapus border hasil cek sebelumnya
                draggedItem.style.border = '';
                dropTarget.appendChild(draggedItem);
            }
        }
    };
    
    // --- Desktop Drag Events ---
    document.addEventListener('dragstart', (e) => {
        if (e.target.classList.contains('draggable')) {
            draggedItem = e.target;
            e.dataTransfer.setData('text/plain', e.target.id);
            setTimeout(() => {
                e.target.style.opacity = '0.5';
            }, 0);
        }
    });

    document.addEventListener('dragend', (e) => {
        if (e.target.classList.contains('draggable')) {
            e.target.style.opacity = '1';
        }
        draggedItem = null;
    });

    document.addEventListener('dragover', (e) => {
        if (e.target.closest('.drag-target')) {
            e.preventDefault(); 
        }
    });

    document.addEventListener('drop', handleDrop);


    // --- Mobile Touch Support (Dioptimalkan) ---
    document.querySelectorAll('.draggable').forEach(item => {
        
        item.addEventListener("touchstart", (e) => {
            draggedItem = item;
            item.style.opacity = "0.5";
            // Kloning elemen untuk visual drag
            const clone = item.cloneNode(true);
            clone.id = 'drag-clone';
            clone.style.position = 'absolute';
            clone.style.zIndex = 10000;
            clone.style.pointerEvents = 'none';
            document.body.appendChild(clone);
            
            // Sembunyikan item asli
            item.style.visibility = 'hidden'; 
        });

        item.addEventListener("touchmove", (e) => {
            e.preventDefault();
            const touch = e.touches[0];
            const clone = document.getElementById('drag-clone');
            if(clone) {
                clone.style.left = touch.pageX - (item.offsetWidth / 2) + 'px';
                clone.style.top = touch.pageY - (item.offsetHeight / 2) + 'px';
            }
        });

        item.addEventListener("touchend", (e) => {
            item.style.visibility = 'visible'; // Tampilkan lagi item asli
            
            const clone = document.getElementById('drag-clone');
            if(clone) clone.remove(); // Hapus klon

            const touch = e.changedTouches[0];
            const target = document.elementFromPoint(touch.clientX, touch.clientY);
            const dropTarget = target ? target.closest('.drag-target') : null;

            if (dropTarget && draggedItem) {
                // Logika Drop
                const mutedText = dropTarget.querySelector('p.muted');
                if (mutedText) mutedText.style.display = 'none';
                
                // Pindahkan item asli ke target
                if (!dropTarget.contains(draggedItem)) {
                    draggedItem.style.border = '';
                    dropTarget.appendChild(draggedItem);
                }
            }
            draggedItem = null;
        });
    });
    
    
    // --- 4A. Logika Mini Game: Susun Struktur ---
    const dragTargetStructure = document.getElementById('drag-target');
    const dragSourceStructure = document.getElementById('drag-source');
    const dragMessageStructure = document.getElementById('drag-message');
    const correctStructure = ['d3', 'd1', 'd2']; // Identifikasi, Deskripsi Bagian, Penutup

    if (dragTargetStructure) {

        window.checkOrder = () => {
            const items = Array.from(dragTargetStructure.children).filter(child => child.classList.contains('draggable'));
            
            if (items.length !== 3) {
                dragMessageStructure.textContent = '❌ Mohon seret semua 3 blok terlebih dahulu.';
                dragMessageStructure.className = 'muted wrong';
                return;
            }

            const currentOrderIds = items.map(item => item.id);
            const isCorrect = JSON.stringify(currentOrderIds) === JSON.stringify(correctStructure);

            if (isCorrect) {
                dragMessageStructure.textContent = '🎉 Hebat! Urutan struktur teks deskripsi Anda benar.';
                dragMessageStructure.className = 'muted correct';
                items.forEach(item => item.draggable = false);
            } else {
                dragMessageStructure.textContent = '❌ Urutan Anda masih belum tepat. Ingat: mulai dari identifikasi umum!';
                dragMessageStructure.className = 'muted wrong';
            }
        };

        window.resetDragGame = () => {
            // Ambil SEMUA item draggable di board (dari source maupun target)
            const allItems = document.querySelectorAll('#drag-source .draggable, #drag-target .draggable');

            allItems.forEach(item => {
                item.draggable = true;
                item.style.border = '';
                // Kembalikan ke source
                dragSourceStructure.appendChild(item); 
            });

            // Tampilkan kembali pesan muted di target
            let mutedText = dragTargetStructure.querySelector('p.muted');
            if (!mutedText) {
                 dragTargetStructure.innerHTML = '<p class="muted">Letakkan di sini</p>';
                 mutedText = dragTargetStructure.querySelector('p.muted');
            }
            mutedText.style.display = 'block';
            
            dragMessageStructure.textContent = '';
            dragMessageStructure.className = 'muted';
            
            // Acak urutan awal
            const blocks = Array.from(dragSourceStructure.children);
            for (let i = blocks.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                dragSourceStructure.appendChild(blocks[j]);
            }
        };
        
        // Panggil reset saat DOM content dimuat untuk Susun Struktur
        window.resetDragGame(); 
    }
    
    
    // --- 4B. Logika Mini Game: Kelompokkan Kata Sifat ---
    const sourceAdjective = document.getElementById('source-kata-sifat');
    const targetAdj = document.getElementById('target-adjective');
    const targetNonAdj = document.getElementById('target-non-adjective');
    const messageAdjective = document.getElementById('adjective-message');
    const correctAdjectives = ['adj1', 'adj3', 'adj5']; // Indah, Sejuk, Ramai

    if (sourceAdjective) {
        window.checkAdjectiveSort = () => {
            const itemsAdj = Array.from(targetAdj.children).filter(child => child.classList.contains('draggable'));
            const itemsNonAdj = Array.from(targetNonAdj.children).filter(child => child.classList.contains('draggable'));
            const totalGrouped = itemsAdj.length + itemsNonAdj.length;
            
            let isCorrect = true;
            let wrongCount = 0;

            if (totalGrouped !== 6) {
                messageAdjective.textContent = '❌ Mohon kelompokkan semua 6 kata sebelum mengecek.';
                messageAdjective.className = 'muted wrong';
                document.querySelectorAll('.drag-board .draggable').forEach(item => item.style.border = '');
                return;
            }

            // Fungsi helper untuk cek dan beri border
            const checkItem = (item, isCorrectGroup) => {
                if (isCorrectGroup) {
                    item.style.border = '2px solid var(--green)';
                } else {
                    isCorrect = false;
                    wrongCount++;
                    item.style.border = '2px solid var(--red)';
                }
            };

            // Cek di Target Adjective: apakah itemnya benar-benar adjective?
            itemsAdj.forEach(item => checkItem(item, correctAdjectives.includes(item.id)));
            // Cek di Target Non-Adjective: apakah itemnya benar-benar bukan adjective?
            itemsNonAdj.forEach(item => checkItem(item, !correctAdjectives.includes(item.id)));


            if (isCorrect) {
                messageAdjective.textContent = '🎉 Luar biasa! Semua kata sifat dan bukan kata sifat sudah dikelompokkan dengan benar.';
                messageAdjective.className = 'muted correct';
                document.querySelectorAll('.drag-board .draggable').forEach(item => item.draggable = false);
            } else {
                messageAdjective.textContent = `❌ Terdapat ${wrongCount} kesalahan. Coba perhatikan lagi definisi kata sifat!`;
                messageAdjective.className = 'muted wrong';
            }
        };

        window.resetAdjectiveSort = () => {
            // Ambil SEMUA item draggable di board
            const allItems = document.querySelectorAll('#source-kata-sifat .draggable, #target-adjective .draggable, #target-non-adjective .draggable');

            allItems.forEach(item => {
                item.draggable = true;
                item.style.border = '';
                // Kembalikan ke source utama
                sourceAdjective.appendChild(item); 
            });
            
            // Tampilkan kembali pesan muted di kedua target
            targetAdj.querySelector('p.muted').style.display = 'block';
            targetNonAdj.querySelector('p.muted').style.display = 'block';


            messageAdjective.textContent = '';
            messageAdjective.className = 'muted';
            
            // Acak urutan di source
            const blocks = Array.from(sourceAdjective.children).filter(child => child.classList.contains('draggable'));
            for (let i = blocks.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                sourceAdjective.appendChild(blocks[j]);
            }
        };
        
        // Panggil reset saat DOM content dimuat untuk Kelompokkan Kata Sifat
        window.resetAdjectiveSort(); 
    }


    // --- 5. Logika Tugas Akhir (untuk halaman Tugas) ---
    const taskForm = document.getElementById('task-form');
    const finalTaskEl = document.getElementById('final-task');

    if (taskForm) {
        const finalMsgEl = document.getElementById('final-msg');
        const btnKirim = document.getElementById('btn-kirim');

        const showFinalMessage = (msg, err = false) => {
            finalMsgEl.innerText = msg;
            finalMsgEl.style.color = err ? 'var(--red)' : 'var(--green)';
        };

        window.handleAutoSend = async (event) => {
            event.preventDefault();

            const nama = document.getElementById('student-name').value;
            const tugas = finalTaskEl.value;

            if (!nama || !tugas) return showFinalMessage("Mohon lengkapi Nama dan Tugas.", true);

            btnKirim.innerHTML = "⏳ Mengirim...";
            btnKirim.disabled = true;

            try {
                // Ganti URL Formspree dengan URL Anda jika sudah disiapkan
                const res = await fetch("https://formspree.io/f/xeonqzap", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ Nama: nama, Tugas: tugas })
                });

                if (res.ok) {
                    showFinalMessage("✅ Tugas berhasil dikirim!");
                    taskForm.reset();
                } else {
                    showFinalMessage("❌ Gagal mengirim. Cek URL Formspree Anda.", true);
                }
            } catch {
                showFinalMessage("❌ Kesalahan jaringan.", true);
            }

            btnKirim.innerHTML = "🚀 Kirim Tugas (Otomatis)";
            btnKirim.disabled = false;
        };

        window.downloadTask = () => {
            const nama = document.getElementById('student-name').value || "Tanpa_Nama";
            const val = finalTaskEl.value;

            if (!val) return showFinalMessage("Tulis dulu tugasnya.", true);

            const blob = new Blob([`Nama: ${nama}\n\n${val}`], { type: "text/plain" });
            const a = document.createElement('a');

            a.href = URL.createObjectURL(blob);
            a.download = `Tugas_${nama}.txt`;
            a.click();

            showFinalMessage("File berhasil didownload!");
        };
    }

    // --- 6. Flipbook (untuk halaman Permainan) ---
    document.querySelectorAll(".flip-card").forEach(card => {
        card.addEventListener("click", () => {
            card.classList.toggle("flip");
        });
    });

});