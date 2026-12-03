import urllib.request
import csv
import zipfile
import io
import xml.etree.ElementTree as ET
import re

def update_system_data():
    print("Fetching Drive files for baseline sync...")
    # 1. Drive CSV
    url_csv = 'https://drive.google.com/uc?export=download&id=1rpOxq7y4YZF40lJHp3MlOoDJjdlCQW9S'
    csv_bytes = urllib.request.urlopen(urllib.request.Request(url_csv, headers={'User-Agent': 'Mozilla/5.0'})).read()
    drive_schools = list(csv.DictReader(csv_bytes.decode('utf-8-sig', errors='ignore').splitlines()))

    # 2. Drive Docx
    docx_fid = '1sI7_njhJl7HqSxTD3u6K6avlwfZrQG3l'
    url_docx = f'https://drive.google.com/uc?export=download&id={docx_fid}'
    docx_bytes = urllib.request.urlopen(urllib.request.Request(url_docx, headers={'User-Agent': 'Mozilla/5.0'})).read()
    tree = ET.fromstring(zipfile.ZipFile(io.BytesIO(docx_bytes)).read('word/document.xml'))
    namespaces = {'w': 'http://schemas.openxmlformats.org/wordprocessingml/2006/main'}
    tbl = tree.find('.//w:tbl', namespaces)
    docx_rows = []
    for r in tbl.findall('.//w:tr', namespaces):
        docx_rows.append([''.join(n.text or '' for n in c.iter('{http://schemas.openxmlformats.org/wordprocessingml/2006/main}t')).strip() for c in r.findall('.//w:tc', namespaces)])

    docx_dict = {}
    for r in docx_rows[2:]:
        if len(r) >= 8:
            sname = r[1].replace('โรงเรียน', '').strip()
            docx_dict[sname] = {
                'fullName': r[1],
                'affiliation': r[2],
                'district': r[3],
                'curriculum': r[4] if r[4] else '-',
                'coord_name': r[5] if r[5] else '-',
                'coord_role': r[6] if r[6] else '-',
                'coord_phone': r[7] if r[7] else '-'
            }

    # Director directory
    director_info = {
        'โรงเรียนนราสิกขาลัย': ('นายสัญญา สุขเพชร', '084-194-4646'),
        'โรงเรียนบ้านมูโนะ': ('นางโสรยา อาแซ', '089-977-6037'),
        'โรงเรียนพิมานวิทย์นราธิวาส': ('ดร.ปริญดา พิมานแมน', '062-324-3988'),
        'โรงเรียนอนุบาลบ้านสมถวิล': ('นายวิสูตร บกสกุล', '081-807-5331'),
        'โรงเรียนแหลมทองวิทยา': ('นายศราวุฒิ แจ้งศิริ', '087-799-7951'),
        'โรงเรียนอัตตัรกียะห์อิสลามียะห์': ('นายมะยิ ยะยา / นายไพศาล ตอยิบ (ผจก.)', '-'),
        'โรงเรียนบ้านคลองตัน': ('นายอุเส็น เกษตรกาลาม์', '-'),
        'โรงเรียนบ้านกลูบี': ('นางสาวมัญจนา หมู่เก็ม', '-'),
        'โรงเรียนบ้านบาตู มิตรภาพที่ 66': ('นางฮัสซือน๊ะ อูแล', '-'),
        'โรงเรียนบ้านมะนังกาหยี': ('นายประจวบ จันทร์สุวรรณ', '-'),
        'โรงเรียนร่มเกล้า': ('นางนินูรไอนี หะยีนิเลาะ', '-'),
        'โรงเรียนสวนพระยาวิทยา': ('นายทินกร ชาแท่น', '-'),
        'โรงเรียนบูกิตประชาอุปถัมภ์': ('นายมาหะมะ ดือราซอ', '-'),
        'โรงเรียนนราธิวาส': ('นางสาวอภิวรรณ ยอดมงคล', '-'),
    }

    # 3. Local 23 Schools
    with open('mydata/Export_23_สถานศึกษา_จ.นราธิวาส_ปัจจุบัน.csv', 'r', encoding='utf-8') as f:
        local_schools = list(csv.DictReader(f))

    name_map = {
        'โรงเรียนอัชฌชากีน': 'อัชฌากีรีน',
        'โรงเรียนญะบัญนูร': 'ญะบัลนูร',
        'โรงเรียนพิมานวิทย์นราธิวาส': 'พิมานวิทย์นราธิวาส',
        'โรงเรียนนราธิวาส': 'นราธิวาส',
    }

    docx_name_map = {
        'โรงเรียนอัชฌชากีน': 'อัชฌชากีน',
        'โรงเรียนญะบัญนูร': 'ญะบัญนูร',
        'โรงเรียนบ้านคลองตัน': 'บ้านคลองตัน',
        'โรงเรียนบ้านมูโนะ': 'บ้านมูโนะ',
        'โรงเรียนนราสิกขาลัย': 'นราสิกขาลัย',
        'โรงเรียนนราธิวาส': 'นราธิวาส',
    }

    compiled = []
    for idx, ls in enumerate(local_schools, 1):
        orig_name = ls['ชื่อสถานศึกษา']
        clean_n = orig_name.replace('โรงเรียน', '').strip()

        # Drive CSV match
        s_drive_name = name_map.get(orig_name, clean_n)
        matched_drive = None
        for ds in drive_schools:
            dname = ds['B โรงเรียน'].strip()
            if s_drive_name == dname or (s_drive_name in dname and len(s_drive_name) > 4):
                matched_drive = ds
                break

        # Docx match
        s_docx_key = docx_name_map.get(orig_name, clean_n)
        matched_docx = docx_dict.get(s_docx_key)
        if not matched_docx:
            for k, v in docx_dict.items():
                if k in clean_n or clean_n in k:
                    matched_docx = v
                    break

        # นราสิกขาลัย fallback coordinator
        if orig_name == 'โรงเรียนนราสิกขาลัย' and (not matched_docx or matched_docx['coord_name'] == '-'):
            matched_docx = {
                'fullName': 'โรงเรียนนราสิกขาลัย',
                'affiliation': 'สพม.',
                'district': 'เมือง',
                'curriculum': 'หลักสูตรฐานสมรรถนะ',
                'coord_name': 'นายสุพจน์ อรุณพูลทรัพย์',
                'coord_role': 'รองผู้อำนวยการ',
                'coord_phone': '073-511-115'
            }

        compiled.append({
            'idx': idx,
            'local': ls,
            'drive': matched_drive,
            'docx': matched_docx
        })

    print(f"Total compiled: {len(compiled)}")

    # 4. Generate TypeScript initialSchools
    ts_entries = []
    for it in compiled:
        idx = it['idx']
        ls = it['local']
        ds = it['drive']
        dx = it['docx']
        name = ls['ชื่อสถานศึกษา']

        school_id = f"sch-nara-{idx:02d}"
        code = ds['A รหัสสถานศึกษา'] if ds else ls['รหัสสถานศึกษา']
        province = 'นราธิวาส'
        district = ds['I ระดับ'] if ds else ls['อำเภอ']
        subdistrict = ds['H ประเภท'] if ds else '-'
        lat = float(ds['M Lat']) if ds and ds['M Lat'] else float(ls['ละติจูด (lat)'])
        lng = float(ds['N Lng']) if ds and ds['N Lng'] else float(ls['ลองจิจูด (lng)'])
        pilot_yr = ds['K ปีการศึกษาที่เป็นนำร่อง'] if (ds and ds['K ปีการศึกษาที่เป็นนำร่อง'] != '#N/A') else '2565'
        curriculum_model = dx['curriculum'] if (dx and dx['curriculum'] != '-') else 'หลักสูตรฐานสมรรถนะเชิงบูรณาการ'
        
        # Affiliation
        aff_raw = dx['affiliation'] if (dx and dx['affiliation'] != '-') else ls['สังกัด']
        if aff_raw == 'สช.':
            affiliation = 'สำนักงานคณะกรรมการส่งเสริมการศึกษาเอกชน (สช.)'
        elif 'สพม' in aff_raw:
            affiliation = 'สำนักงานเขตพื้นที่การศึกษามัธยมศึกษานราธิวาส (สพม.)'
        elif 'เขต 1' in aff_raw:
            affiliation = 'สำนักงานเขตพื้นที่การศึกษาประถมศึกษานราธิวาส เขต 1'
        elif 'เขต 2' in aff_raw:
            affiliation = 'สำนักงานเขตพื้นที่การศึกษาประถมศึกษานราธิวาส เขต 2'
        else:
            affiliation = aff_raw

        # Coordinator
        coord_name = f"{dx['coord_name']} ({dx['coord_role']}) โทร. {dx['coord_phone']}" if dx else ls['ผู้ประสานงาน / เบอร์โทร']

        # Director
        d_name, d_phone = director_info.get(name, (ls['ผู้อำนวยการ'], ''))
        dir_str = d_name if d_name != '-' else 'ผู้รับใบอนุญาต'
        if d_phone and d_phone != '-':
            dir_str += f" (โทร. {d_phone})"

        student_count = int(ls.get('จำนวนนักเรียน (คน)', '500').replace(',', ''))
        dropout_risk = float(ls.get('อัตราเสี่ยงหลุด (%)', '5.0'))
        mastery_avg = float(ls.get('คะแนนสมรรถนะเฉลี่ย (%)', '72.0'))
        is_core = True if name in ['โรงเรียนอัตตัรกียะห์อิสลามียะห์', 'โรงเรียนนราธิวาส', 'โรงเรียนนราสิกขาลัย', 'โรงเรียนร่มเกล้า', 'โรงเรียนสวนพระยาวิทยา'] else False
        levels = ls.get('ระดับชั้นที่เปิดสอน', 'ประถมศึกษา-มัธยมศึกษา')
        focus = ls.get('จุดเน้นนวัตกรรม', 'การเรียนรู้ฐานสมรรถนะ')

        entry_ts = f"""  // {idx}. {name}
  {{
    id: '{school_id}',
    code: '{code}',
    name: '{name}',
    province: '{province}',
    district: '{district}',
    subdistrict: '{subdistrict}',
    isCoreSchool: {str(is_core).lower()},
    studentCount: {student_count},
    dropoutRiskRate: {dropout_risk},
    masteryAvg: {mastery_avg},
    lat: {lat},
    lng: {lng},
    status: 'active',
    affiliation: '{affiliation}',
    directorName: '{dir_str}',
    coordinatorName: '{coord_name}',
    levels: '{levels}',
    innovationFocus: '{focus}',
    pilotYear: '{pilot_yr}',
    curriculumModel: '{curriculum_model}'
  }},"""
        ts_entries.append(entry_ts)

    ts_block = "export const initialSchools: School[] = [\n" + "\n".join(ts_entries) + "\n];"

    # Read data.ts and replace initialSchools
    with open('frontend/src/mock/data.ts', 'r', encoding='utf-8') as f:
        data_ts_content = f.read()

    # Find where export const initialSchools starts and ends
    start_pos = data_ts_content.find('export const initialSchools: School[] = [')
    end_marker = 'export const initialCompetencies: CompetencyNode[] ='
    end_pos = data_ts_content.find(end_marker)

    if start_pos != -1 and end_pos != -1:
        new_data_ts = data_ts_content[:start_pos] + ts_block + "\n\n" + data_ts_content[end_pos:]
        with open('frontend/src/mock/data.ts', 'w', encoding='utf-8') as f:
            f.write(new_data_ts)
        print("Updated frontend/src/mock/data.ts successfully!")
    else:
        print("Could not find start/end markers in data.ts!")

    # 5. Update mydata/Export_23_สถานศึกษา_จ.นราธิวาส_ปัจจุบัน.csv with exact government codes, subdistricts, coordinates
    csv_rows = []
    fieldnames = [
        'ลำดับ', 'รหัสสถานศึกษา', 'ชื่อสถานศึกษา', 'จังหวัด', 'อำเภอ', 'ตำบล',
        'ประเภทโรงเรียน', 'จำนวนนักเรียน (คน)', 'อัตราเสี่ยงหลุด (%)', 'คะแนนสมรรถนะเฉลี่ย (%)',
        'ละติจูด (lat)', 'ลองจิจูด (lng)', 'สถานะ', 'สังกัด', 'ปีที่เริ่มนำร่อง',
        'โมเดลหลักสูตร', 'ผู้อำนวยการ', 'ผู้ประสานงาน / เบอร์โทร', 'ระดับชั้นที่เปิดสอน', 'จุดเน้นนวัตกรรม'
    ]

    for it in compiled:
        idx = it['idx']
        ls = it['local']
        ds = it['drive']
        dx = it['docx']
        name = ls['ชื่อสถานศึกษา']

        code = ds['A รหัสสถานศึกษา'] if ds else ls['รหัสสถานศึกษา']
        district = ds['I ระดับ'] if ds else ls['อำเภอ']
        subdistrict = ds['H ประเภท'] if ds else '-'
        lat = ds['M Lat'] if ds else ls['ละติจูด (lat)']
        lng = ds['N Lng'] if ds else ls['ลองจิจูด (lng)']
        pilot_yr = ds['K ปีการศึกษาที่เป็นนำร่อง'] if (ds and ds['K ปีการศึกษาที่เป็นนำร่อง'] != '#N/A') else '2565'
        curr = dx['curriculum'] if (dx and dx['curriculum'] != '-') else 'หลักสูตรฐานสมรรถนะ'
        coord = f"{dx['coord_name']} ({dx['coord_role']}) Tel: {dx['coord_phone']}" if dx else ls['ผู้ประสานงาน / เบอร์โทร']
        
        d_name, d_phone = director_info.get(name, (ls['ผู้อำนวยการ'], ''))
        dir_str = d_name if d_name != '-' else 'ผู้รับใบอนุญาต'
        if d_phone and d_phone != '-':
            dir_str += f" (โทร: {d_phone})"

        aff_raw = dx['affiliation'] if (dx and dx['affiliation'] != '-') else ls['สังกัด']

        csv_rows.append({
            'ลำดับ': idx,
            'รหัสสถานศึกษา': code,
            'ชื่อสถานศึกษา': name,
            'จังหวัด': 'นราธิวาส',
            'อำเภอ': district,
            'ตำบล': subdistrict,
            'ประเภทโรงเรียน': ls.get('ประเภทโรงเรียน', 'โรงเรียนนำร่องพื้นที่นวัตกรรม'),
            'จำนวนนักเรียน (คน)': ls.get('จำนวนนักเรียน (คน)', '500'),
            'อัตราเสี่ยงหลุด (%)': ls.get('อัตราเสี่ยงหลุด (%)', '5.0'),
            'คะแนนสมรรถนะเฉลี่ย (%)': ls.get('คะแนนสมรรถนะเฉลี่ย (%)', '72.0'),
            'ละติจูด (lat)': lat,
            'ลองจิจูด (lng)': lng,
            'สถานะ': 'active',
            'สังกัด': aff_raw,
            'ปีที่เริ่มนำร่อง': pilot_yr,
            'โมเดลหลักสูตร': curr,
            'ผู้อำนวยการ': dir_str,
            'ผู้ประสานงาน / เบอร์โทร': coord,
            'ระดับชั้นที่เปิดสอน': ls.get('ระดับชั้นที่เปิดสอน', 'ประถมศึกษา-มัธยมศึกษา'),
            'จุดเน้นนวัตกรรม': ls.get('จุดเน้นนวัตกรรม', 'การเรียนรู้ฐานสมรรถนะ')
        })

    with open('mydata/Export_23_สถานศึกษา_จ.นราธิวาส_ปัจจุบัน.csv', 'w', encoding='utf-8-sig', newline='') as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(csv_rows)
    print("Updated mydata/Export_23_สถานศึกษา_จ.นราธิวาส_ปัจจุบัน.csv successfully!")

    # 6. Update supabase/seed.sql
    seed_lines = []
    seed_lines.append("-- ====================================================================")
    seed_lines.append("-- EDU-Sandbox Master Seed Data (23 Active Pilot Schools in Narathiwat)")
    seed_lines.append("-- ข้อมูลทางการจาก Google Drive (Edu_Sandbox) ณ 10 ตุลาคม 2569")
    seed_lines.append("-- ====================================================================")
    seed_lines.append("")
    seed_lines.append("insert into schools (id, school_code, name, province, district, subdistrict, latitude, longitude, is_core_school, is_sandbox_pilot, student_count, affiliation, curriculum_model, pilot_year)")
    seed_lines.append("values")

    val_lines = []
    for it in compiled:
        idx = it['idx']
        ls = it['local']
        ds = it['drive']
        dx = it['docx']
        name = ls['ชื่อสถานศึกษา']
        uuid_str = f"11111111-1111-1111-1111-1111111111{idx:02d}"
        code = ds['A รหัสสถานศึกษา'] if ds else ls['รหัสสถานศึกษา']
        district = ds['I ระดับ'] if ds else ls['อำเภอ']
        subdistrict = ds['H ประเภท'] if ds else '-'
        lat = ds['M Lat'] if ds else ls['ละติจูด (lat)']
        lng = ds['N Lng'] if ds else ls['ลองจิจูด (lng)']
        pilot_yr = ds['K ปีการศึกษาที่เป็นนำร่อง'] if (ds and ds['K ปีการศึกษาที่เป็นนำร่อง'] != '#N/A') else '2565'
        curr = dx['curriculum'] if (dx and dx['curriculum'] != '-') else 'หลักสูตรฐานสมรรถนะ'
        aff = dx['affiliation'] if (dx and dx['affiliation'] != '-') else ls['สังกัด']
        is_core = 'true' if name in ['โรงเรียนอัตตัรกียะห์อิสลามียะห์', 'โรงเรียนนราธิวาส', 'โรงเรียนนราสิกขาลัย', 'โรงเรียนร่มเกล้า', 'โรงเรียนสวนพระยาวิทยา'] else 'false'
        student_cnt = int(ls.get('จำนวนนักเรียน (คน)', '500').replace(',', ''))

        val_lines.append(f"  ('{uuid_str}', '{code}', '{name}', 'นราธิวาส', '{district}', '{subdistrict}', {lat}, {lng}, {is_core}, true, {student_cnt}, '{aff}', '{curr}', '{pilot_yr}')")

    seed_lines.append(",\n".join(val_lines) + ";")
    seed_lines.append("")
    seed_lines.append("update schools set location = ST_SetSRID(ST_MakePoint(longitude, latitude), 4326);")

    # Read existing seed.sql to keep competencies and rest
    with open('supabase/seed.sql', 'r', encoding='utf-8') as f:
        existing_seed = f.read()

    comp_marker = '-- 2. Insert Competencies (DAG Knowledge Graph)'
    pos_comp = existing_seed.find(comp_marker)
    if pos_comp != -1:
        rest_seed = existing_seed[pos_comp:]
        full_seed = "\n".join(seed_lines) + "\n\n" + rest_seed
        with open('supabase/seed.sql', 'w', encoding='utf-8') as f:
            f.write(full_seed)
        print("Updated supabase/seed.sql successfully!")

if __name__ == '__main__':
    update_system_data()
