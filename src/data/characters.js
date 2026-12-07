// Kucing-kucing di Desa Paws. Semua teks dalam game berbahasa Indonesia.
// Hanya gunakan karakter ASCII: font piksel belum punya huruf beraksen atau tanda kutip miring.
//
// greeting:      obrolan biasa saat bertemu di desa
// customer:      apa yang mereka katakan di loket kantor pos sebelum menyerahkan kartu pos
// thanks:        saat Jumbo mengantar kartu pos langsung ke mereka (atau mereka menemukannya di kotak surat)

export const PLAYER_CHARACTER = Object.freeze({
  id: 'jumbo',
  name: 'Jumbo',
  texture: 'jumbo',
  portrait: 'portrait-jumbo',
});

export const NPCS = Object.freeze({
  cat_putih: {
    id: 'cat_putih',
    name: 'Putih',
    texture: 'npc-putih',
    portrait: 'portrait-putih',
    personality: 'pemalu, baik hati',
    homeId: 'house_putih',
    description: 'Kucing ramping berbulu pendek, putih bersih. Pemalu, tapi sangat baik hati.',
    greeting: [
      'Oh! J-Jumbo... hai. Maaf, aku sedikit kaget.',
      'Aku suka ke taman bunga kalau sedang sepi. Bunga-bunga tidak menatapku balik.',
      'Umm... aku membuat kue ikan. Nanti kubawakan sedikit... kalau boleh.',
    ],
    customer: [
      'P-permisi... Jumbo? Aku mau mengirim kartu pos...',
      'Ini... tolong ya. Jangan dibaca keras-keras, hehe.',
    ],
    thanks: ['Eh? Kartu pos untukku? Te-terima kasih, Jumbo...', 'Aku akan menyimpannya baik-baik.'],
  },
  cat_oyeng: {
    id: 'cat_oyeng',
    name: 'Oyeng',
    texture: 'npc-oyeng',
    portrait: 'portrait-oyeng',
    personality: 'pemalas, baik hati',
    homeId: 'house_oyeng',
    description: 'Kucing gemuk berbulu pendek, dominan oranye dengan sedikit putih. Pemalas, tapi baik hati.',
    greeting: [
      'Hmmh... Jumbo... *menguap*... sudah pagi ya?',
      'Kalau ada yang tanya, aku tidak tidur. Aku sedang menjaga bangku ini. Tugas penting.',
      '...Kamu boleh duduk juga kok. Masih muat. Zzz...',
    ],
    customer: [
      '*hosh hosh* Jauh juga ya jalan ke sini... Jumbo, tolong kirimkan ini.',
      'Aku mau saja mengantarnya sendiri, tapi... kasurku memanggil.',
    ],
    thanks: ['Hm? Kartu pos? Untukku? Wah...', 'Nanti kubaca... habis tidur siang. Makasih, Jumbo.'],
  },
  cat_cireng: {
    id: 'cat_cireng',
    name: 'Cireng',
    texture: 'npc-cireng',
    portrait: 'portrait-cireng',
    personality: 'cuek, baik hati',
    homeId: 'house_cireng',
    description: 'Kucing tabby ramping berbulu pendek, warnanya mirip sekali dengan Jumbo. Cuek, tapi baik hati.',
    greeting: [
      'Oh. Hai, Jumbo.',
      'Katanya kita mirip. Aku sih tidak lihat miripnya. Bulumu jauh lebih berantakan.',
      'Butuh bantuan? ...Ya sudah. Bilang saja. Bukan masalah besar.',
    ],
    customer: [
      'Yo. Kirim ini, ya.',
      'Bukan apa-apa kok. Cuma kartu pos. ...Pastikan sampai, ya.',
    ],
    thanks: ['Kartu pos? Buatku? ...Hm.', '...Makasih. Bukan berarti aku senang atau apa.'],
  },
  cat_zolo: {
    id: 'cat_zolo',
    name: 'Zolo',
    texture: 'npc-zolo',
    portrait: 'portrait-zolo',
    personality: 'galak, pemberani',
    homeId: 'house_zolo',
    description: 'Kucing ramping berbulu panjang, hitam putih dominan hitam. Galak dan pemberani.',
    greeting: [
      'Hmph. Mau apa, kucing pos?',
      'Aku sedang mengawasi kolam. Ada katak yang menatapku aneh.',
      '...Kalau ada yang mengganggumu saat mengantar surat, bilang padaku. Biar kuurus.',
    ],
    customer: [
      'Kucing pos. Kirim ini. Sekarang.',
      '...Tolong. Dan jangan sampai lecek.',
    ],
    thanks: ['Kartu pos? Untukku? ...Hmph.', 'Kerja bagus, kucing pos. Jangan bilang siapa-siapa aku tersenyum.'],
  },
  cat_sherif: {
    id: 'cat_sherif',
    name: 'Sherif',
    texture: 'npc-sherif',
    portrait: 'portrait-sherif',
    personality: 'disiplin, melindungi',
    homeId: null, // berpatroli keliling desa; pos jaga sherif mungkin menyusul
    description: 'Kucing ramping berbulu panjang, hitam putih dominan hitam. Sherif yang menjaga Desa Paws tetap aman.',
    greeting: [
      'Halo, Jumbo. Desa Paws aman terkendali hari ini.',
      'Aku mengawasi setiap jalan dan setiap teras. Tidak ada yang lolos dari topi ini.',
      'Teruskan antar kartu posnya, kawan. Desa ini hidup dari kata-kata baik.',
    ],
    customer: [
      'Selamat siang, petugas pos. Ada kiriman resmi dari pos jaga.',
      'Tolong antarkan dengan aman. Aku percaya padamu, kawan.',
    ],
    thanks: ['Kartu pos untukku? Terima kasih, kawan.'],
  },
});

/** Semua kucing (termasuk Jumbo) berdasarkan id, untuk nama pengirim dan potret. */
export function characterById(id) {
  if (id === PLAYER_CHARACTER.id) return PLAYER_CHARACTER;
  return NPCS[id] ?? null;
}
