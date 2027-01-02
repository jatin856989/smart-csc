import { toPng } from "html-to-image";
import { jsPDF } from "jspdf";

// Standard ISO/IEC 7810 ID-1 (CR80 PVC Card) dimensions in millimeters
export const CR80_WIDTH_MM = 85.6;
export const CR80_HEIGHT_MM = 54.0;

async function captureElementPng(node: HTMLElement, pixelRatio = 3): Promise<string> {
  // Ensure fonts are loaded before rasterizing
  if (typeof document !== "undefined" && document.fonts?.ready) {
    await document.fonts.ready;
  }
  const width = node.offsetWidth || 428;
  const height = node.offsetHeight || 270;
  const baseOptions = {
    width,
    height,
    pixelRatio,
    cacheBust: true,
    backgroundColor: "#ffffff",
    style: {
      transform: "none",
      margin: "0",
    },
  };
  try {
    return await toPng(node, baseOptions);
  } catch {
    // Fallback if cross-origin stylesheet font rules throw SecurityError
    return await toPng(node, { ...baseOptions, skipFonts: true });
  }
}

export async function downloadNodeAsPng(node: HTMLElement, filename: string): Promise<void> {
  const dataUrl = await captureElementPng(node, 3);
  const link = document.createElement("a");
  link.download = filename.endsWith(".png") ? filename : `${filename}.png`;
  link.href = dataUrl;
  link.click();
}

export async function downloadCardsAsA4Pdf(
  frontNode: HTMLElement,
  backNode: HTMLElement,
  filename: string
): Promise<void> {
  const [frontPng, backPng] = await Promise.all([
    captureElementPng(frontNode, 3),
    captureElementPng(backNode, 3),
  ]);

  const pdf = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  // A4 width = 210mm. Two CR80 cards side-by-side = 85.6 * 2 + 10mm gap = 181.2mm
  const gap = 10;
  const totalWidth = CR80_WIDTH_MM * 2 + gap;
  const startX = (210 - totalWidth) / 2; // 14.4mm
  const startY = 18;

  pdf.addImage(frontPng, "PNG", startX, startY, CR80_WIDTH_MM, CR80_HEIGHT_MM, undefined, "FAST");
  pdf.addImage(
    backPng,
    "PNG",
    startX + CR80_WIDTH_MM + gap,
    startY,
    CR80_WIDTH_MM,
    CR80_HEIGHT_MM,
    undefined,
    "FAST"
  );

  // Subtle cut guide border around each card
  pdf.setDrawColor(210, 214, 220);
  pdf.setLineWidth(0.2);
  pdf.rect(startX, startY, CR80_WIDTH_MM, CR80_HEIGHT_MM);
  pdf.rect(startX + CR80_WIDTH_MM + gap, startY, CR80_WIDTH_MM, CR80_HEIGHT_MM);

  pdf.save(filename.endsWith(".pdf") ? filename : `${filename}.pdf`);
}

export async function printCards(
  frontNode: HTMLElement,
  backNode: HTMLElement,
  title = "SevaCraft Card Print"
): Promise<void> {
  const [frontPng, backPng] = await Promise.all([
    captureElementPng(frontNode, 3),
    captureElementPng(backNode, 3),
  ]);

  const printWin = window.open("", "_blank", "width=900,height=700");
  if (!printWin) {
    alert("Please allow pop-ups in your browser to print the card.");
    return;
  }

  printWin.document.write(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>${title}</title>
        <style>
          @page { size: A4 portrait; margin: 12mm; }
          * { box-sizing: border-box; margin: 0; padding: 0; }
          body {
            background: #fff;
            display: flex;
            flex-direction: column;
            align-items: center;
            padding-top: 8mm;
            font-family: system-ui, sans-serif;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          .sheet {
            display: flex;
            gap: 10mm;
            justify-content: center;
            align-items: flex-start;
          }
          .card-img {
            width: ${CR80_WIDTH_MM}mm;
            height: ${CR80_HEIGHT_MM}mm;
            object-fit: fill;
            border: 0.25mm solid #cbd5e1;
            border-radius: 2mm;
            display: block;
          }
        </style>
      </head>
      <body>
        <div class="sheet">
          <img class="card-img" src="${frontPng}" alt="Card Front" />
          <img class="card-img" src="${backPng}" alt="Card Back" />
        </div>
        <script>
          window.onload = function() {
            setTimeout(function() {
              window.focus();
              window.print();
            }, 250);
          };
        </script>
      </body>
    </html>
  `);
  printWin.document.close();
}

export async function downloadA4SheetAsPdf(
  sheetNode: HTMLElement,
  filename: string
): Promise<void> {
  const sheetPng = await captureElementPng(sheetNode, 2.5);
  const pdf = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });
  // Fit neatly inside A4 (210 x 297 mm) with 6mm margin
  const margin = 6;
  const maxW = 210 - margin * 2;
  const maxH = 297 - margin * 2;
  const w = sheetNode.offsetWidth || 794;
  const h = sheetNode.offsetHeight || 1123;
  const ratio = Math.min(maxW / w, maxH / h);
  const drawW = w * ratio;
  const drawH = h * ratio;
  const x = (210 - drawW) / 2;
  const y = margin;
  pdf.addImage(sheetPng, "PNG", x, y, drawW, drawH, undefined, "FAST");
  pdf.save(filename.endsWith(".pdf") ? filename : `${filename}.pdf`);
}

export async function printA4Sheet(
  sheetNode: HTMLElement,
  title = "SevaCraft e-PAN Print"
): Promise<void> {
  const sheetPng = await captureElementPng(sheetNode, 2.5);
  const printWin = window.open("", "_blank", "width=900,height=1000");
  if (!printWin) {
    alert("Please allow pop-ups in your browser to print the sheet.");
    return;
  }
  printWin.document.write(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>${title}</title>
        <style>
          @page { size: A4 portrait; margin: 6mm; }
          * { box-sizing: border-box; margin: 0; padding: 0; }
          body {
            background: #fff;
            display: flex;
            justify-content: center;
            align-items: flex-start;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          img {
            width: 198mm;
            height: auto;
            display: block;
          }
        </style>
      </head>
      <body>
        <img src="${sheetPng}" alt="e-PAN Sheet" />
        <script>
          window.onload = function() {
            setTimeout(function() {
              window.focus();
              window.print();
            }, 250);
          };
        </script>
      </body>
    </html>
  `);
  printWin.document.close();
}
