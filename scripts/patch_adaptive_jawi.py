def main():
    with open('frontend/src/components/AdaptiveLearningView.tsx', 'r', encoding='utf-8') as f:
        code = f.read()

    # Quizzes: add questionJawi, explanationJawi, and textJawi to options
    node3_old = """    if (node.id === 'node-3') {
      return {
        questionTh: 'ในการเจรจาซื้อขายผลผลิตยางพารากับพ่อค้ามาเลเซีย หากต้องการถามว่า "ลดราคาได้ไหม" ในภาษามลายูถิ่นควรพูดว่าอย่างไร?',
        questionMsa: 'Dalam rundingan jual beli getah dengan peniaga, bagaimanakah cara bertanya "Boleh kurang harga?" dalam dialek Melayu tempatan?',
        options: [
          { text: 'Boleh kurang harga? (ลดราคาได้ไหม) [คำตอบถูกต้อง]', isCorrect: true },
          { text: 'Harga se-kilo berapa? (ราคากิโลละเท่าไหร่)', isCorrect: false },
          { text: 'Timbang sini (ชั่งตรงนี้)', isCorrect: false },
          { text: 'Barang gred A (สินค้าเกรด A)', isCorrect: false },
        ],
        explanationTh: 'วิธีใช้: "Boleh kurang harga?" แปลว่า "ลดราคาได้ไหม" เป็นประโยคสำคัญในการเจรจาต่อรองการค้าชายแดนสุไหงโก-ลกและตากใบ',
        explanationMsa: 'Penyelesaian: "Boleh kurang harga?" ialah frasa penting semasa tawar-menawar di sempadan Sungai Golok & Tak Bai.',
      };
    }"""

    node3_new = """    if (node.id === 'node-3') {
      return {
        questionTh: 'ในการเจรจาซื้อขายผลผลิตยางพารากับพ่อค้ามาเลเซีย หากต้องการถามว่า "ลดราคาได้ไหม" ในภาษามลายูถิ่นควรพูดว่าอย่างไร?',
        questionMsa: 'Dalam rundingan jual beli getah dengan peniaga, bagaimanakah cara bertanya "Boleh kurang harga?" dalam dialek Melayu tempatan?',
        questionJawi: 'دالم رونديڠن جوال بلي ݢته دڠن ڤنياݢ، باݢايماناکه چارا برتاڽ "بوليه کورڠ هرݢ؟" دالم ديالک ملايو تماڤتن؟',
        options: [
          { text: 'Boleh kurang harga? (ลดราคาได้ไหม) [คำตอบถูกต้อง]', textJawi: 'بوليه کورڠ هرݢ؟ (جواڤن بتول)', isCorrect: true },
          { text: 'Harga se-kilo berapa? (ราคากิโลละเท่าไหร่)', textJawi: 'هرݢ سکيلو براڤ؟', isCorrect: false },
          { text: 'Timbang sini (ชั่งตรงนี้)', textJawi: 'تيمبڠ سيني', isCorrect: false },
          { text: 'Barang gred A (สินค้าเกรด A)', textJawi: 'بارڠ ݢريد A', isCorrect: false },
        ],
        explanationTh: 'วิธีใช้: "Boleh kurang harga?" แปลว่า "ลดราคาได้ไหม" เป็นประโยคสำคัญในการเจรจาต่อรองการค้าชายแดนสุไหงโก-ลกและตากใบ',
        explanationMsa: 'Penyelesaian: "Boleh kurang harga?" ialah frasa penting semasa tawar-menawar di sempadan Sungai Golok & Tak Bai.',
        explanationJawi: 'ڤڽلساين: "بوليه کورڠ هرݢ؟" اياله فـراسا ڤنتيڠ سماس تاور-مناور دسمڤادن سوڠاي ݢولوق دان تاق باي.',
      };
    }"""

    code = code.replace(node3_old, node3_new)

    node4_old = """    if (node.id === 'node-4') {
      return {
        questionTh: 'การเชื่อมต่อเซนเซอร์วัดความชื้นในดิน (Capacitive Soil Sensor) กับบอร์ดไมโครคอนโทรลเลอร์ ESP32 ขา Signal อะนาล็อกต้องต่อเข้ากับพอร์ตใด?',
        questionMsa: 'Untuk menyambung sensor kelembapan tanah ke mikropengawal ESP32, pin Signal analog perlu disambungkan ke port mana?',
        options: [
          { text: 'พอร์ตจ่ายไฟ 5V โดยตรง (Direct Power)', isCorrect: false },
          { text: 'พอร์ต ADC / อะนาล็อก เช่น GPIO34 / A0 [คำตอบถูกต้อง]', isCorrect: true },
          { text: 'พอร์ต Ground (GND) เท่านั้น', isCorrect: false },
          { text: 'พอร์ต Digital RX/TX สื่อสารข้อมูลอนุกรม', isCorrect: false },
        ],
        explanationTh: 'วิธีทำ: เซนเซอร์ความชื้นส่งสัญญาณค่าความต่างศักย์อะนาล็อก จึงต้องต่อเข้าพอร์ต ADC (เช่น GPIO34) เพื่อให้ ESP32 อ่านค่าความชื้นในดินแปลงลองกองได้',
        explanationMsa: 'Penyelesaian: Sensor kelembapan menghantar isyarat analog voltan, jadi ia mesti disambung ke pin ADC (seperti GPIO34) untuk membaca nilai kelembapan tanah.',
      };
    }"""

    node4_new = """    if (node.id === 'node-4') {
      return {
        questionTh: 'การเชื่อมต่อเซนเซอร์วัดความชื้นในดิน (Capacitive Soil Sensor) กับบอร์ดไมโครคอนโทรลเลอร์ ESP32 ขา Signal อะนาล็อกต้องต่อเข้ากับพอร์ตใด?',
        questionMsa: 'Untuk menyambung sensor kelembapan tanah ke mikropengawal ESP32, pin Signal analog perlu disambungkan ke port mana?',
        questionJawi: 'اونتوق مڽامبوڠ سينسور کلمباڤن تانه کڤد ميکروکونترولر ESP32، ڤين انالوݢ (Signal) ڤرلو دسامبوڠکن کڤد ڤورت مان؟',
        options: [
          { text: 'พอร์ตจ่ายไฟ 5V โดยตรง (Direct Power)', textJawi: 'ڤورت 5V لڠسوڠ', isCorrect: false },
          { text: 'พอร์ต ADC / อะนาล็อก เช่น GPIO34 / A0 [คำตอบถูกต้อง]', textJawi: 'ڤورت ADC / انالوݢ سڤرتي GPIO34 / A0 [جواڤن بتول]', isCorrect: true },
          { text: 'พอร์ต Ground (GND) เท่านั้น', textJawi: 'ڤورت Ground (GND) سهاج', isCorrect: false },
          { text: 'พอร์ต Digital RX/TX สื่อสารข้อมูลอนุกรม', textJawi: 'ڤورت ديجيتل RX/TX', isCorrect: false },
        ],
        explanationTh: 'วิธีทำ: เซนเซอร์ความชื้นส่งสัญญาณค่าความต่างศักย์อะนาล็อก จึงต้องต่อเข้าพอร์ต ADC (เช่น GPIO34) เพื่อให้ ESP32 อ่านค่าความชื้นในดินแปลงลองกองได้',
        explanationMsa: 'Penyelesaian: Sensor kelembapan menghantar isyarat analog voltan, jadi ia mesti disambung ke pin ADC (seperti GPIO34) untuk membaca nilai kelembapan tanah.',
        explanationJawi: 'ڤڽلساين: سينسور کلمباڤن مڠهانتر ايسيارت انالوݢ ۏولتن، جادي اي مستي دسامبوڠ ک ڤين ADC (سڤرتي GPIO34).',
      };
    }"""

    code = code.replace(node4_old, node4_new)

    node2_old = """    return {
      questionTh: 'สวนยางพาราของชุมชนผลิตน้ำยางได้วันละ x กิโลกรัม หากขายได้กิโลกรัมละ 60 บาท และมีต้นทุนคงที่วันละ 300 บาท ถ้าต้องการกำไรสุทธิ 1,500 บาทต่อวัน จะต้องผลิตน้ำยางวันละกี่กิโลกรัม? (60x - 300 = 1500)',
      questionMsa: 'Kebun getah komuniti menghasilkan x kg getah beku sehari. Jika harga jualan 60 Baht/kg dan kos tetap 300 Baht/hari, berapakah kg getah diperlukan untuk untung bersih 1,500 Baht sehari?',
      options: [
        { text: '25 กิโลกรัม (Kilogram)', isCorrect: false },
        { text: '30 กิโลกรัม (Kilogram) [คำตอบถูกต้อง]', isCorrect: true },
        { text: '35 กิโลกรัม (Kilogram)', isCorrect: false },
        { text: '40 กิโลกรัม (Kilogram)', isCorrect: false },
      ],
      explanationTh: 'วิธีทำ: 60x - 300 = 1,500 ➔ 60x = 1,800 ➔ x = 30 กิโลกรัม',
      explanationMsa: 'Penyelesaian: 60x - 300 = 1,500 ➔ 60x = 1,800 ➔ x = 30 kg',
    };"""

    node2_new = """    return {
      questionTh: 'สวนยางพาราของชุมชนผลิตน้ำยางได้วันละ x กิโลกรัม หากขายได้กิโลกรัมละ 60 บาท และมีต้นทุนคงที่วันละ 300 บาท ถ้าต้องการกำไรสุทธิ 1,500 บาทต่อวัน จะต้องผลิตน้ำยางวันละกี่กิโลกรัม? (60x - 300 = 1500)',
      questionMsa: 'Kebun getah komuniti menghasilkan x kg getah beku sehari. Jika harga jualan 60 Baht/kg dan kos tetap 300 Baht/hari, berapakah kg getah diperlukan untuk untung bersih 1,500 Baht sehari?',
      questionJawi: 'کبون ݢته کومونيتي مڠحاصيلکن x کيلو ݢته بوکو سهاري. جک هرݢ جوالن 60 باهت/کيلو دان کوس تتڤ 300 باهت/هاري، براڤکه کيلو ݢته دڤرلوکن اونتوق اونتوڠ برسيه 1,500 باهت سهاري؟ (60x - 300 = 1500)',
      options: [
        { text: '25 กิโลกรัม (Kilogram)', textJawi: '٢٥ کيلوݢرام', isCorrect: false },
        { text: '30 กิโลกรัม (Kilogram) [คำตอบถูกต้อง]', textJawi: '٣٠ کيلوݢرام [جواڤن بتول]', isCorrect: true },
        { text: '35 กิโลกรัม (Kilogram)', textJawi: '٣٥ کيلوݢرام', isCorrect: false },
        { text: '40 กิโลกรัม (Kilogram)', textJawi: '٤٠ کيلوݢرام', isCorrect: false },
      ],
      explanationTh: 'วิธีทำ: 60x - 300 = 1,500 ➔ 60x = 1,800 ➔ x = 30 กิโลกรัม',
      explanationMsa: 'Penyelesaian: 60x - 300 = 1,500 ➔ 60x = 1,800 ➔ x = 30 kg',
      explanationJawi: 'ڤڽلساين: 60x - 300 = 1,500 ➔ 60x = 1,800 ➔ x = 30 کيلو',
    };"""

    code = code.replace(node2_old, node2_new)

    with open('frontend/src/components/AdaptiveLearningView.tsx', 'w', encoding='utf-8') as f:
        f.write(code)

    print("Updated AdaptiveLearningView quizzes with Jawi successfully!")

if __name__ == '__main__':
    main()
