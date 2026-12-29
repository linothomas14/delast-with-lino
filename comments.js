const firebaseConfig = {
  apiKey: 'AIzaSyA0eOOIpWnZ6qm0bUxXShvv9k21mYeulyk',
  authDomain: 'delast-with-lino.firebaseapp.com',
  projectId: 'delast-with-lino',
  storageBucket: 'delast-with-lino.firebasestorage.app',
  messagingSenderId: '716924234970',
  appId: '1:716924234970:web:29b6a6e35a87c48f20c9e3',
  measurementId: 'G-3B6KL6S76W',
};

const recaptchaEnterpriseSiteKey = '6LeDWlMuAAAAAKMIsycjwLuVyY0qHLck5YvQ1P7l';
const guestbookSection = document.querySelector('#ucapan');
const wishesForm = document.querySelector('#wishes-form');
const nameInput = document.querySelector('#wishes-name');
const guestName = new URLSearchParams(window.location.search).get('to')?.trim();
const messageInput = document.querySelector('#wishes-message');
const submitButton = document.querySelector('#wishes-submit');
const feedback = document.querySelector('#wishes-feedback');
const listStatus = document.querySelector('#wishes-list-status');
const commentsList = document.querySelector('#wishes-comments');
if (guestName) {
  nameInput.value = guestName;
}

const commentDateFormatter = new Intl.DateTimeFormat('id-ID', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'Asia/Jakarta',
});

const createCommentElement = (data) => {
  if (typeof data.name !== 'string' || typeof data.message !== 'string') {
    return null;
  }

  const item = document.createElement('li');
  const header = document.createElement('div');
  const name = document.createElement('h3');
  const message = document.createElement('p');

  item.className = 'wishes-page__comment';
  header.className = 'wishes-page__comment-header';
  name.className = 'wishes-page__comment-name';
  message.className = 'wishes-page__comment-message';
  name.textContent = data.name;
  message.textContent = data.message;
  header.append(name);

  if (typeof data.createdAt?.toDate === 'function') {
    const date = data.createdAt.toDate();
    const time = document.createElement('time');

    time.className = 'wishes-page__comment-date';
    time.dateTime = date.toISOString();
    time.textContent = commentDateFormatter.format(date);
    header.append(time);
  }

  item.append(header, message);
  return item;
};

const initializeGuestbook = async () => {
  try {
    if (['localhost', '127.0.0.1'].includes(window.location.hostname)) {
      self.FIREBASE_APPCHECK_DEBUG_TOKEN = true;
    }

    const [appSdk, appCheckSdk, firestoreSdk] = await Promise.all([
      import('https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js'),
      import('https://www.gstatic.com/firebasejs/13.5.1/firebase-app-check.js'),
      import('https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js'),
    ]);
    const app = appSdk.initializeApp(firebaseConfig);
    appCheckSdk.initializeAppCheck(app, {
      provider: new appCheckSdk.ReCaptchaEnterpriseProvider(
        recaptchaEnterpriseSiteKey,
      ),
      isTokenAutoRefreshEnabled: true,
    });
    const db = firestoreSdk.getFirestore(app);
    const comments = firestoreSdk.collection(db, 'comments');
    const latestComments = firestoreSdk.query(
      comments,
      firestoreSdk.orderBy('createdAt', 'desc'),
      firestoreSdk.limit(100),
    );

    submitButton.disabled = false;
    feedback.textContent = 'Tulis nama dan ucapan terbaikmu.';

    firestoreSdk.onSnapshot(
      latestComments,
      (snapshot) => {
        commentsList.replaceChildren();

        if (snapshot.empty) {
          const emptyMessage = document.createElement('li');

          emptyMessage.className = 'wishes-page__empty';
          emptyMessage.textContent = 'Belum ada ucapan. Jadilah yang pertama!';
          commentsList.append(emptyMessage);
        } else {
          snapshot.forEach((commentDocument) => {
            const comment = createCommentElement(commentDocument.data());

            if (comment) {
              commentsList.append(comment);
            }
          });
        }

        listStatus.textContent = `Menampilkan ${snapshot.size} ucapan.`;
      },
      (error) => {
        console.error('Gagal memuat ucapan dari Firestore.', error);
        guestbookSection.hidden = true;
      },
    );

    wishesForm.addEventListener('submit', async (event) => {
      event.preventDefault();

      if (!wishesForm.reportValidity()) {
        return;
      }

      const name = nameInput.value.trim();
      const message = messageInput.value.trim();

      if (!name || !message) {
        feedback.textContent = 'Nama dan ucapan tidak boleh kosong.';
        return;
      }

      submitButton.disabled = true;
      feedback.textContent = 'Mengirim ucapan...';

      try {
        await firestoreSdk.addDoc(comments, {
          name,
          message,
          createdAt: firestoreSdk.serverTimestamp(),
        });

        wishesForm.reset();
        feedback.textContent = 'Terima kasih, ucapanmu berhasil dikirim.';
      } catch (error) {
        console.error('Gagal menyimpan ucapan ke Firestore.', error);
        feedback.textContent =
          'Ucapan belum terkirim. Periksa koneksi atau aturan akses Firestore, lalu coba lagi.';
      } finally {
        submitButton.disabled = false;
      }
    });
  } catch (error) {
    console.error('Firebase gagal diinisialisasi.', error);
    guestbookSection.hidden = true;
  }
};

initializeGuestbook();
