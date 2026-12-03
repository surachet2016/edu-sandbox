import path from 'node:path';
import { extractText } from 'unpdf';
import mammoth from 'mammoth';
import * as XLSX from 'xlsx';

export const MAX_UPLOAD_BYTES = 15 * 1024 * 1024; // 15 MB

export const SUPPORTED_EXTENSIONS = [
  '.pdf',
  '.docx',
  '.xlsx',
  '.xls',
  '.csv',
  '.txt',
  '.md',
  '.json',
];

export interface ExtractedFileResult {
  text: string;
  fileType: string;
  pageOrSheetCount?: number;
}

export async function extractTextFromUploadedFile(
  fileName: string,
  buffer: Uint8Array
): Promise<ExtractedFileResult> {
  if (buffer.byteLength === 0) {
    throw new Error('ไฟล์ที่อัปโหลดว่างเปล่า ไม่มีข้อมูล');
  }
  if (buffer.byteLength > MAX_UPLOAD_BYTES) {
    throw new Error('ไฟล์มีขนาดใหญ่เกินกำหนด (รองรับสูงสุด 15 MB)');
  }

  const ext = path.extname(fileName).toLowerCase();
  if (!SUPPORTED_EXTENSIONS.includes(ext)) {
    throw new Error(
      `ไม่รองรับนามสกุลไฟล์ "${ext || 'ไม่ระบุ'}" (รองรับเฉพาะ .pdf, .docx, .xlsx, .xls, .csv, .txt, .md, .json)`
    );
  }

  if (ext === '.pdf') {
    const result = await extractText(new Uint8Array(buffer), { mergePages: true });
    const cleaned = result.text.replace(/\s+/g, ' ').trim();
    if (cleaned.length < 5) {
      throw new Error(
        'ไม่พบข้อความในไฟล์ PDF นี้ (อาจเป็นไฟล์สแกนภาพล้วน กรุณาใช้ไฟล์ PDF ที่เลือกข้อความได้ หรือคัดลอกข้อความมาวาง)'
      );
    }
    return {
      text: cleaned,
      fileType: 'PDF',
      pageOrSheetCount: result.totalPages,
    };
  }

  if (ext === '.docx') {
    const result = await mammoth.extractRawText({ buffer: Buffer.from(buffer) });
    const cleaned = result.value.replace(/\r\n/g, '\n').trim();
    if (cleaned.length < 3) {
      throw new Error('ไม่พบข้อความภายในไฟล์ Word (.docx) นี้');
    }
    return {
      text: cleaned,
      fileType: 'DOCX',
    };
  }

  if (ext === '.xlsx' || ext === '.xls') {
    const workbook = XLSX.read(Buffer.from(buffer), { type: 'buffer' });
    const sheetTexts: string[] = [];

    for (const sheetName of workbook.SheetNames) {
      const sheet = workbook.Sheets[sheetName];
      if (!sheet) continue;
      const rows = XLSX.utils.sheet_to_json<unknown[]>(sheet, { header: 1, defval: '' });
      const formattedRows = rows
        .map((row) =>
          row
            .map((cell) => String(cell ?? '').trim())
            .filter(Boolean)
            .join(' | ')
        )
        .filter((line) => line.length > 0);

      if (formattedRows.length > 0) {
        sheetTexts.push(`--- ชีต: ${sheetName} ---\n${formattedRows.join('\n')}`);
      }
    }

    const joined = sheetTexts.join('\n\n').trim();
    if (joined.length < 3) {
      throw new Error('ไม่พบข้อมูลตารางภายในไฟล์ Excel นี้');
    }

    return {
      text: joined,
      fileType: ext === '.xls' ? 'XLS' : 'XLSX',
      pageOrSheetCount: workbook.SheetNames.length,
    };
  }

  // Plain text formats (.txt, .md, .csv, .json)
  const text = new TextDecoder('utf-8').decode(buffer).trim();
  if (text.length < 1) {
    throw new Error('ไฟล์ข้อความไม่มีเนื้อหา');
  }
  return {
    text,
    fileType: ext.replace('.', '').toUpperCase(),
  };
}
