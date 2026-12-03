import re

def enrich_jawi():
    with open('frontend/src/mock/data.ts', 'r', encoding='utf-8') as f:
        content = f.read()

    # Node 1
    content = content.replace(
        "    titleMsa: '1. Nombor dan Operasi Asas Harian',",
        "    titleMsa: '1. Nombor dan Operasi Asas Harian',\n    titleJawi: '١. نومبور دان اوڤراسي اساس كهيدوڤن هارين',\n    descriptionMsa: 'Kiraan pantas, kos & hasil jualan di pasar tempatan Narathiwat',\n    descriptionJawi: 'کيرا٢ چڤت دان ڤڠيراٴن کوس سرتا حاصيل دڤاسر تماڤتن نราธิวาส',"
    )

    # Node 2
    content = content.replace(
        "    titleMsa: '2. Persamaan Linear & Perancangan Hasil Komuniti',",
        "    titleMsa: '2. Persamaan Linear & Perancangan Hasil Komuniti',\n    titleJawi: '٢. ڤرسماٴن لينير دان ڤرانچڠن حاصيل کومونيتي',\n    descriptionMsa: 'Membina pembolehubah hasil getah & buah bermusim di Narathiwat',\n    descriptionJawi: 'ممبنتوق ڤمبوله اوبه اونتوق مڠيرا حاصيل ݢته دان بواه-بواهن موسيم د نราธิวาส',"
    )

    # Node rem 1
    content = content.replace(
        "    titleMsa: '★ Bimbingan Khas: Menyelesaikan Persamaan Visual',",
        "    titleMsa: '★ Bimbingan Khas: Menyelesaikan Persamaan Visual',\n    titleJawi: '★ بيمبيڠن خاص: مڽلسايکن ڤرسماٴن دڠن ݢمبران ۏيسوال',\n    descriptionMsa: 'Cabang adaptif asas persamaan matematik',\n    descriptionJawi: 'ݢايڠ تمبهن خاص اوتوماتيک باݢي مريک يڠ ممرلوکن اساس ڤرسماٴن تمبهن',"
    )

    # Node 3
    content = content.replace(
        "    titleMsa: '3. Komunikasi Dwibahasa Fungsional (Thai - Melayu)',",
        "    titleMsa: '3. Komunikasi Dwibahasa Fungsional (Thai - Melayu)',\n    titleJawi: '٣. کومونيکاسي دويبهاس فوڠسيونل (تھاي - ملايو ڤطاني)',\n    descriptionMsa: 'Kemahiran berunding di sempadan Sungai Golok & Tak Bai serta istilah digital',\n    descriptionJawi: 'کماھيرن برنينديڠ دڤينتو ݢربڠ سمڤادن سوڠاي ݢولوق دان تاق باي سرتا کات٢ ديجيتل',"
    )

    # Node 3 ebook pages
    content = content.replace(
        "        illustration: '🏪 ด่านศุลกากรสุไหงโก-ลก • การค้าชายแดนไทย-มาเลเซีย'\n      },",
        "        titleMsa: 'Pengenalan: Perniagaan Sempadan',\n        titleJawi: 'ڤڠنلن: ڤرنياݢاٴن سمڤادن سوڠاي ݢولوق دان تاق باي',\n        contentJawi: 'ڤرنياݢاٴن دسمڤادن سلاتن مڠݢوناکن دوا بهاس سرنتق. کلمبڠن کوساکات اساس برکناٴن تاور-مناور هرݢ دان کواليتي حاصيل ڤرتانين سڤرتي ݢته بوکو دان بواه-بواهن امت ڤنتيڠ دالم ممبينا کڤرچاياٴن.',\n        illustration: '🏪 ด่านศุลกากรสุไหงโก-ลก • การค้าชายแดนไทย-มาเลเซีย'\n      },"
    )

    content = content.replace(
        "        illustration: '⚖️ ตลาดนัดชายแดน • ศัพท์การค้าสองภาษา'\n      },",
        "        titleMsa: 'Kosa Kata: Timbang & Tawar',\n        titleJawi: 'کيمڤولن کات٢: تيمبڠ، سوکت، دان تاور-مناور',\n        contentJawi: '١. تيمبڠ (Timbang) • ٢. هرݢ سکيلو (Harga se-kilo) • ٣. بوليه کورڠ هرݢ؟ (?Boleh kurang harga) • ٤. بارڠ کواليتي ايلوق (Barang kualiti elok)',\n        illustration: '⚖️ ตลาดนัดชายแดน • ศัพท์การค้าสองภาษา'\n      },"
    )

    content = content.replace(
        "        illustration: '🤝 การตกลงราคาผลผลิตทางการเกษตร'\n      }\n    ]",
        "        titleMsa: 'Situasi Contoh: Persetujuan Hasil Getah',\n        titleJawi: 'چونتوه سيتواسي: ڤرسفاکتن جوال بلي حاصيل ݢته',\n        contentJawi: 'ڤمبلي: \"سوسو ݢته هاري اين باݢوس، 60 باهت سکيلو. کالاو هانتر 100 کيلو بوليه باݢي هرݢ استيميوا؟\" ڤنجوال: \"بوليه، جک هانتر ستياڤ ميڠݢو ساي باݢي 58 باهت سکيلو.\"',\n        illustration: '🤝 การตกลงราคาผลผลิตทางการเกษตร'\n      }\n    ]"
    )

    # Node 4
    content = content.replace(
        "    titleMsa: '4. Asas Sistem Sensor IoT Pertanian Pintar',",
        "    titleMsa: '4. Asas Sistem Sensor IoT Pertanian Pintar',\n    titleJawi: '٤. اساس سيستم سينسور IoT ڤرتانين ڤينتر',\n    descriptionMsa: 'Sambungan mikropengawal mengesan kelembapan tanah di kebun getah & duku Tanjong Mas',\n    descriptionJawi: 'سامبوڠن ڤاڤن ميکروکونترولر اونتوق مڠوکور کلمباڤن تانه دکبون ݢته دان لوڠکوڠ تญุงมัส',"
    )

    # Node 4 materials and steps
    content = content.replace(
        "      steps: [",
        "      materialsJawi: [\n        'ڤاڤن ESP32 اتاو NodeMCU (١ بواه)',\n        'سينسور کلمباڤن تانه Capacitive Soil Sensor (١ بواه)',\n        'واير جومڤر (٤ هላይ)',\n        'ڤاسو چوڤاٴن تانه کبون لوڠکوڠ (١ ڤاسو)'\n      ],\n      steps: ["
    )

    content = content.replace(
        "      badgeRewardCode: 'BADGE-AGRI-IOT'",
        "      stepsJawi: [\n        'لڠکه ١: سامبوڠکن ڤين VCC دان GND کڤد ڤاڤن ESP32 (ۏولتن 3.3V)',\n        'لڠکه ٢: سامبوڠکن ڤين انالوݢ (A0) کڤد ڤين GPIO34',\n        'لڠکه ٣: چوجوق سينسور ک دالم تانه ڤاسو دان ڤرهاتيکن نيلاي ADC',\n        'لڠکه ٤: راقم ݢمبر اتاو ۏيديو 30 ساءت اونتوق منريما بينتڠ كجاياءن'\n      ],\n      badgeRewardCode: 'BADGE-AGRI-IOT'"
    )

    # Node 5
    content = content.replace(
        "    titleMsa: '5. Literasi Kewangan & Keusahawanan Komuniti',",
        "    titleMsa: '5. Literasi Kewangan & Keusahawanan Komuniti',\n    titleJawi: '٥. ليتراسي کواڠن دان کاوسهاوانن کومونيتي',\n    descriptionMsa: 'Kiraan titik pulang modal, urus hutang & koperasi halal',\n    descriptionJawi: 'ڤڠيراٴن تيتيق ڤولڠ مودل، ڤڠوروسن هوتڠ دان موديل کوڤراسي حلال د نราธิวาส',"
    )

    with open('frontend/src/mock/data.ts', 'w', encoding='utf-8') as f:
        f.write(content)
    print("Successfully enriched data.ts with Jawi content!")

if __name__ == '__main__':
    enrich_jawi()
