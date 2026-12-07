// Postcard content. Customers bring these to the counter, in order, then random ones after that.
// A template is content only; PostalSystem turns it into a postcard instance with an id and a status.
//
// special: true -> pays the special rate (config/economy.js) regardless of distance.

export const POSTCARD_TEMPLATES = Object.freeze([
  {
    id: 'tpl_putih_oyeng',
    senderId: 'cat_putih',
    recipientId: 'cat_oyeng',
    message: 'Oyeng, terima kasih sudah menjaga bangku taman. Aku titip kue ikan di kotak suratmu. - Putih',
  },
  {
    id: 'tpl_oyeng_zolo',
    senderId: 'cat_oyeng',
    recipientId: 'cat_zolo',
    message: 'Zolo, katak di kolam itu temanku. Jangan dipelototi terus ya. Salam ngantuk, Oyeng.',
  },
  {
    id: 'tpl_cireng_putih',
    senderId: 'cat_cireng',
    recipientId: 'cat_putih',
    message: 'Bunga di taman lagi mekar. Kalau mau ke sana bareng, ya... boleh. - Cireng',
  },
  {
    id: 'tpl_zolo_cireng',
    senderId: 'cat_zolo',
    recipientId: 'cat_cireng',
    message: 'Cireng. Kemarin kamu bantu aku mengambil bola benang dari pohon. Terima kasih. Jangan dibahas. - Zolo',
  },
  {
    id: 'tpl_sherif_oyeng',
    senderId: 'cat_sherif',
    recipientId: 'cat_oyeng',
    message: 'PEMBERITAHUAN RESMI: Tidur siang di tengah jalan dilarang. Bangku taman tetap boleh. - Sherif',
  },
  {
    id: 'tpl_putih_zolo',
    senderId: 'cat_putih',
    recipientId: 'cat_zolo',
    message: 'Zolo... terima kasih sudah mengusir anjing liar minggu lalu. Kamu sangat berani. - Putih',
    special: true,
  },
  {
    id: 'tpl_sherif_cireng',
    senderId: 'cat_sherif',
    recipientId: 'cat_cireng',
    message: 'Laporan: ada yang mirip sekali denganmu tertidur di depan kantor pos. Itu Jumbo, kan? - Sherif',
  },
  {
    id: 'tpl_oyeng_putih',
    senderId: 'cat_oyeng',
    recipientId: 'cat_putih',
    message: 'Kue ikanmu enak sekali. Aku makan tiga. Eh, lima. Boleh minta resepnya? - Oyeng',
  },
]);

/** Short friendly messages used once the hand-written templates run out. */
export const GENERIC_MESSAGES = Object.freeze([
  'Semoga harimu menyenangkan!',
  'Aku lihat kupu-kupu cantik hari ini dan langsung ingat kamu.',
  'Ayo minum teh bersama akhir pekan ini.',
  'Terima kasih sudah jadi tetangga yang baik.',
  'Jangan lupa istirahat dan makan yang banyak ya.',
  'Cuaca hari ini cerah, cocok untuk berjemur.',
]);
