//pdf.ts
import pdfMake from 'pdfmake/build/pdfmake';
import pdfFonts from 'pdfmake/build/vfs_fonts';

// ⚠️ obligatoire : charge la police intégrée
(pdfMake as any).vfs = pdfFonts.vfs;

export { pdfMake };