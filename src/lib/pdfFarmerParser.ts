import { FarmerCardData, LandRecord } from "./types";

interface TextToken {
  str: string;
  x: number;
  y: number;
  w: number;
}

function toTitleCase(input: string): string {
  return input
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

/**
 * Joins wrapped cell fragments cleanly:
 * - Numeric/survey wraps like "10//" + "17/1" or "0.00505857000" + "00" -> no space
 * - Mid-word wraps like "KURUKS" + "HETRA" or "Shahba" + "d" -> no space
 * - Normal words like "Dau" + "Majra" + "(230)" -> single space
 */
function joinCellFragments(parts: string[], mode: "word" | "code" | "number" | "name"): string {
  const cleaned = parts.map((p) => p.trim()).filter(Boolean);
  if (!cleaned.length) return "";
  if (mode === "code" || mode === "number") {
    return cleaned.join("").replace(/\s+/g, "");
  }
  if (mode === "name") {
    return cleaned.join(" ").replace(/\s+/g, " ").trim();
  }
  let out = cleaned[0];
  for (let i = 1; i < cleaned.length; i++) {
    const prev = out;
    const cur = cleaned[i];
    const isBrokenAllCaps = /^[A-Z]{2,}$/.test(prev) && /^[A-Z]{2,}$/.test(cur);
    const isSingleTrailingLetter = /^[A-Za-z]{3,}$/.test(prev) && /^[a-z]{1,2}$/.test(cur);
    if (isBrokenAllCaps || isSingleTrailingLetter) {
      out += cur;
    } else {
      out += " " + cur;
    }
  }
  return out.replace(/\s+/g, " ").trim();
}

function formatHectare(raw: string): string {
  // e.g. "0.0050585700000,2.0000," -> "0.00506"
  const m = raw.replace(/\s+/g, "").match(/(\d+\.\d+)/);
  if (!m) return raw.trim();
  const num = parseFloat(m[1]);
  if (Number.isNaN(num)) return m[1];
  return parseFloat(num.toFixed(6)).toString();
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function extractPhotoFromPage(page: any, pdfjs: any): Promise<string | null> {
  try {
    const opList = await page.getOperatorList();
    const imgNames: string[] = [];

    for (let i = 0; i < opList.fnArray.length; i++) {
      const fn = opList.fnArray[i];
      if (
        fn === pdfjs.OPS.paintImageXObject ||
        fn === pdfjs.OPS.paintJpegXObject ||
        fn === pdfjs.OPS.paintImageXObjectRepeat
      ) {
        const name = opList.argsArray[i]?.[0];
        if (typeof name === "string" && !imgNames.includes(name)) {
          imgNames.push(name);
        }
      }
    }

    for (const name of imgNames) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const imgObj: any = await new Promise((resolve) => {
        try {
          if (page.objs.has(name)) {
            resolve(page.objs.get(name));
          } else {
            page.objs.get(name, (obj: unknown) => resolve(obj));
          }
        } catch {
          resolve(null);
        }
      });

      if (!imgObj || !imgObj.width || !imgObj.height) continue;
      // Filter out tiny icons/lines; portrait farmer photos are typically >= 60x60
      if (imgObj.width < 50 || imgObj.height < 50) continue;

      const canvas = document.createElement("canvas");
      canvas.width = imgObj.width;
      canvas.height = imgObj.height;
      const ctx = canvas.getContext("2d");
      if (!ctx) continue;

      if (imgObj.bitmap) {
        ctx.drawImage(imgObj.bitmap, 0, 0);
        return canvas.toDataURL("image/jpeg", 0.92);
      }

      if (imgObj.data) {
        const imgData = ctx.createImageData(imgObj.width, imgObj.height);
        const src: Uint8ClampedArray = imgObj.data;
        const dst = imgData.data;
        const pixelCount = imgObj.width * imgObj.height;

        if (src.length === pixelCount * 4) {
          dst.set(src);
        } else if (src.length === pixelCount * 3) {
          for (let p = 0, j = 0; p < pixelCount; p++, j += 3) {
            dst[p * 4] = src[j];
            dst[p * 4 + 1] = src[j + 1];
            dst[p * 4 + 2] = src[j + 2];
            dst[p * 4 + 3] = 255;
          }
        } else if (src.length === pixelCount) {
          for (let p = 0; p < pixelCount; p++) {
            dst[p * 4] = src[p];
            dst[p * 4 + 1] = src[p];
            dst[p * 4 + 2] = src[p];
            dst[p * 4 + 3] = 255;
          }
        } else {
          continue;
        }
        ctx.putImageData(imgData, 0, 0);
        return canvas.toDataURL("image/jpeg", 0.92);
      }
    }
  } catch {
    // Non-fatal: user can still upload photo manually
  }
  return null;
}

export interface FarmerPdfParseResult {
  data: Partial<FarmerCardData>;
  missingFarmerId: boolean;
  extractedPhoto: boolean;
  landCount: number;
  fieldsExtracted: number;
}

/**
 * Extracts farmer details, land ownership records, and embedded farmer photograph
 * from both:
 *   1. Official AgriStack "Farmer Registration Form" PDF slips (multi-page)
 *   2. Generated AgriStack Farmer ID Card PDFs
 * Runs 100% client-side in the browser via pdfjs-dist.
 */
export async function parseFarmerPdfSlip(file: File): Promise<FarmerPdfParseResult> {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";

  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjs.getDocument({ data: arrayBuffer }).promise;

  const pageTokens: TextToken[][] = [];
  const pageTexts: string[] = [];

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    const tokens: TextToken[] = [];
    for (const item of content.items) {
      if ("str" in item && item.str.trim()) {
        tokens.push({
          str: item.str.trim(),
          x: item.transform[4],
          y: item.transform[5],
          w: item.width || 0,
        });
      }
    }
    pageTokens.push(tokens);
    pageTexts.push(tokens.map((t) => t.str).join("\n"));
  }

  const fullText = pageTexts.join("\n");
  const page1Text = pageTexts[0] || "";
  const isRegistrationForm = /Farmer\s+Registration\s+Form/i.test(page1Text);

  const result: Partial<FarmerCardData> = {};

  // 1. Try extracting embedded Farmer Photograph from Page 1
  let extractedPhoto = false;
  try {
    const page1 = await pdf.getPage(1);
    const photoUrl = await extractPhotoFromPage(page1, pdfjs);
    if (photoUrl) {
      result.photoDataUrl = photoUrl;
      extractedPhoto = true;
    }
  } catch {
    // ignore
  }

  if (isRegistrationForm) {
    // --- FORMAT A: Official AgriStack "Farmer Registration Form" Slip ---
    const p1 = page1Text;

    // Farmer ID (may be present or absent on freshly applied slips)
    const fidMatch = p1.match(/Farmer\s*ID\s*[:\-]?\s*\n?\s*(\d[\d\s]{8,16})/i);
    if (fidMatch) {
      const cleanId = fidMatch[1].replace(/\s+/g, "");
      if (cleanId.length >= 9) {
        result.farmerId = cleanId;
      }
    }

    // Farmer Name as per Aadhaar in English
    const nameEngMatch = p1.match(
      /Farmer\s+Name\s+as\s+per\s+Aadhaar\s+in\s+English\s*[:\-]?\s*\n?\s*([^\n]+)/i
    );
    if (nameEngMatch && !/Farmer's\s+Name|Gender|Local\s+Language/i.test(nameEngMatch[1])) {
      result.nameEng = nameEngMatch[1].trim();
    }

    // Farmer's Name in Local Language (Page 1)
    const nameLocalMatch = p1.match(
      /Farmer['’]?s\s+Name\s+in\s+Local\s+Language\s*[:\-]?\s*\n?\s*([^\n]+)/i
    );
    if (
      nameLocalMatch &&
      !/Gender|Caste|Date\s+of\s+Birth|Identifier/i.test(nameLocalMatch[1])
    ) {
      result.nameHin = nameLocalMatch[1].trim();
    }

    // Gender
    const genderMatch = p1.match(/Gender\s*[:\-]?\s*\n?\s*(Male|Female|Transgender|Other)/i);
    if (genderMatch) {
      const g = genderMatch[1].toLowerCase();
      result.gender = g === "female" ? "Female" : g === "male" ? "Male" : "Other";
    }

    // Caste Category
    const casteMatch = p1.match(/Caste\s+Category\s*[:\-]?\s*\n?\s*(General|OBC|SC|ST|EWS|GEN)/i);
    if (casteMatch) {
      const c = casteMatch[1].toUpperCase();
      result.caste = c === "GEN" || c === "GENERAL" ? "General" : c;
    }

    // Date of Birth
    const dobMatch = p1.match(/Date\s+of\s+Birth\s*[:\-]?\s*\n?\s*(\d{2}[\/\-]\d{2}[\/\-]\d{4})/i);
    if (dobMatch) result.dob = dobMatch[1];

    // Identifier Name In English (Father / Husband Name)
    const idNameMatch = p1.match(
      /Identifier\s+Name\s+In\s+English\s*[:\-]?\s*\n?\s*([^\n]+)/i
    );
    if (idNameMatch && !/Identifier\s+Name|Contact\s+Details|Local\s+Language/i.test(idNameMatch[1])) {
      result.relativeName = idNameMatch[1].trim();
      result.relationType = "S/O";
    }

    // Mobile Number (accepts 9-10 digits in case a slip has truncated/masked digits)
    const mobMatch = p1.match(/Mobile\s+Number\s*[:\-]?\s*\n?\s*(\d{9,10})/i);
    if (mobMatch) result.mobile = mobMatch[1];

    // Address In English
    const addrMatch = p1.match(/Address\s+In\s+English\s*[:\-]?\s*\n?\s*([^\n]+)/i);
    if (addrMatch && !/Address\s+In\s+Local|Farmer\s+type|Occupations/i.test(addrMatch[1])) {
      result.address = addrMatch[1].trim();
    }

    // Registration / Approval Date on last page ("Date: 10/01/2026")
    const regDateMatch = fullText.match(/Date\s*:\s*(\d{2}[\/\-]\d{2}[\/\-]\d{4})/i);
    if (regDateMatch) {
      result.approvalDate = regDateMatch[1];
    }

    // Today's date as downloadDate
    const now = new Date();
    result.downloadDate = `${String(now.getDate()).padStart(2, "0")}/${String(
      now.getMonth() + 1
    ).padStart(2, "0")}/${now.getFullYear()}`;

    // --- Coordinate-Based Land Ownership Table Extraction (Pages 2..N) ---
    let colBounds: number[] | null = null;
    const landRecords: LandRecord[] = [];
    let firstHindiOwnerName = "";

    for (let pIdx = 1; pIdx < pageTokens.length; pIdx++) {
      const tokens = pageTokens[pIdx];
      if (!tokens.length) continue;

      // Detect column header X-positions on the first table page
      if (!colBounds) {
        const stateHdr = tokens.find((t) => /^State\/UT$/i.test(t.str));
        const distHdr = tokens.find((t) => /^District$/i.test(t.str));
        const subHdr = tokens.find((t) => /^Sub$/i.test(t.str) || /^Sub\s*District$/i.test(t.str));
        const villHdr = tokens.find((t) => /^Village$/i.test(t.str));
        const sNoHdr = tokens.find((t) => /^S$/i.test(t.str) || /^S\s*No\.?$/i.test(t.str));
        const ssNoHdr = tokens.find((t) => /^S\/S$/i.test(t.str));
        const ownerHdr = tokens.find((t) => /^Owner$/i.test(t.str) && t.x > (ssNoHdr?.x || 0));
        const identHdr = tokens.find((t) => /^Identifier$/i.test(t.str));
        const areaHdr = tokens.find(
          (t) => /^Extent$/i.test(t.str) && t.x > (identHdr?.x || 0)
        );
        const assignedHdr = tokens.find(
          (t) => /^Extent$/i.test(t.str) && areaHdr && t.x > areaHdr.x + 30
        );

        if (stateHdr && distHdr && villHdr && areaHdr) {
          colBounds = [
            stateHdr.x - 10,
            distHdr.x - 6,
            (subHdr?.x ?? distHdr.x + 55) - 6,
            villHdr.x - 6,
            (sNoHdr?.x ?? villHdr.x + 55) - 6,
            (ssNoHdr?.x ?? villHdr.x + 95) - 6,
            (ownerHdr?.x ?? villHdr.x + 125) - 6,
            (identHdr?.x ?? villHdr.x + 185) - 6,
            areaHdr.x - 6,
            (assignedHdr?.x ?? areaHdr.x + 95) - 6,
          ];
        }
      }

      if (!colBounds) continue;

      // Find Y cutoff if "Total Land Area Owned" or "Annexure" appears on this page
      const stopToken = tokens.find(
        (t) => /^Total\s+Land\s+Area/i.test(t.str) || /^Annexure$/i.test(t.str)
      );
      const stopY = stopToken ? stopToken.y + 4 : -Infinity;

      // Find header bottom Y if header is on this page
      const hdrToken = tokens.find((t) => /^State\/UT$/i.test(t.str));
      const headerMinY = hdrToken ? hdrToken.y - 32 : Infinity;

      // Filter table body tokens (top-to-bottom: higher Y first in PDF coordinate space)
      const bodyTokens = tokens
        .filter((t) => t.y < headerMinY && t.y > stopY)
        .sort((a, b) => b.y - a.y || a.x - b.x);

      // Identify row starts by tokens in Column 0 (State/UT)
      const rowStarts = bodyTokens
        .filter((t) => t.x >= colBounds![0] && t.x < colBounds![1] && /^[A-Z\s]{3,}$/i.test(t.str))
        .sort((a, b) => b.y - a.y);

      for (let r = 0; r < rowStarts.length; r++) {
        const topY = rowStarts[r].y + 8;
        const bottomY = r + 1 < rowStarts.length ? rowStarts[r + 1].y + 8 : stopY;

        const rowToks = bodyTokens.filter((t) => t.y <= topY && t.y > bottomY);
        const col = (idx: number) =>
          rowToks
            .filter((t) => t.x >= colBounds![idx] && t.x < colBounds![idx + 1])
            .sort((a, b) => b.y - a.y || a.x - b.x)
            .map((t) => t.str);

        const stateRaw = joinCellFragments(col(0), "word");
        const districtRaw = joinCellFragments(col(1), "word");
        const subDistRaw = joinCellFragments(col(2), "word");
        const villageRaw = joinCellFragments(col(3), "word");
        const sNoRaw = joinCellFragments(col(4), "code");
        const ssNoRaw = joinCellFragments(col(5), "code");
        const ownerLocalRaw = joinCellFragments(col(6), "name");
        const areaRaw = joinCellFragments(col(8), "number");

        if (!firstHindiOwnerName && /[\u0900-\u097F]/.test(ownerLocalRaw)) {
          firstHindiOwnerName = ownerLocalRaw;
        }

        if (stateRaw || villageRaw || sNoRaw) {
          landRecords.push({
            id: `land_${landRecords.length}_${Date.now()}`,
            state: toTitleCase(stateRaw),
            district: toTitleCase(districtRaw),
            subDist: toTitleCase(subDistRaw),
            village: villageRaw,
            khata: sNoRaw || "—",
            khasra: ssNoRaw && ssNoRaw !== "*" ? ssNoRaw : "0",
            area: formatHectare(areaRaw),
          });
        }
      }

      if (stopToken) break;
    }

    if (landRecords.length > 0) {
      result.landRecords = landRecords;
      if (!result.stateName && landRecords[0].state) {
        result.stateName = landRecords[0].state;
      }
      if (!result.nameHin && firstHindiOwnerName) {
        result.nameHin = firstHindiOwnerName;
      }
      // Enrich short residential address with SubDist, District, State from land records
      if (result.address && landRecords[0].district && !result.address.toLowerCase().includes(landRecords[0].district.toLowerCase())) {
        const prefix = result.relativeName ? `S/o ${result.relativeName}, ` : "";
        result.address = `${prefix}${toTitleCase(result.address)}, ${landRecords[0].subDist}, ${landRecords[0].district}, ${landRecords[0].state}`;
      }
    }

    return {
      data: result,
      missingFarmerId: !result.farmerId,
      extractedPhoto,
      landCount: landRecords.length,
      fieldsExtracted: Object.keys(result).length,
    };
  }

  // --- FORMAT B: Fallback for Generated AgriStack Farmer Card PDFs ---
  const lines = fullText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const farmerIdMatch =
    fullText.match(/Farmer\s*ID\s*[:\-]?\s*([0-9\s]{9,18})/i) ||
    fullText.match(/\b(\d{4}\s\d{4}\s\d{3,4})\b/);
  if (farmerIdMatch) {
    result.farmerId = farmerIdMatch[1].replace(/\s+/g, " ").trim();
  }

  const aadhaarMatch =
    fullText.match(/Aadhaar\s*(?:No\.?)?\s*[:\-]?\s*([0-9X]{4}\s?[0-9X]{4}\s?[0-9X]{4})/i) ||
    fullText.match(/\b(\d{4}\s\d{4}\s\d{4})\b/);
  if (aadhaarMatch) result.aadhaar = aadhaarMatch[1].trim();

  const dobMatch =
    fullText.match(/(?:DOB|Date\s*of\s*Birth|जन्म)\s*[:\-]?\s*(\d{2}[\/\-]\d{2}[\/\-]\d{4})/i) ||
    fullText.match(/\b(\d{2}\/\d{2}\/\d{4})\b/);
  if (dobMatch) result.dob = dobMatch[1];

  const approvalMatch = fullText.match(/Approval\s*Date\s*[:\-]?\s*(\d{2}[\/\-]\d{2}[\/\-]\d{4})/i);
  if (approvalMatch) result.approvalDate = approvalMatch[1];

  const downloadMatch = fullText.match(/Download\s*Date\s*[:\-]?\s*(\d{2}[\/\-]\d{2}[\/\-]\d{4})/i);
  if (downloadMatch) result.downloadDate = downloadMatch[1];

  const genderMatch = fullText.match(/\b(Male|Female|Transgender|Other)\b/i);
  if (genderMatch) {
    const g = genderMatch[1].toLowerCase();
    result.gender = g === "female" ? "Female" : g === "male" ? "Male" : "Other";
  }

  const casteMatch = fullText.match(/\b(OBC|SC|ST|General|GEN|EWS)\b/);
  if (casteMatch) result.caste = casteMatch[1];

  const areaMatch = fullText.match(/\b(Rural|Urban)\b/i);
  if (areaMatch) result.areaType = areaMatch[1].toLowerCase() === "urban" ? "Urban" : "Rural";

  const registryMatch = fullText.match(/([A-Za-z\s]+?)\s+Farmer\s+Registry/i);
  if (registryMatch && !registryMatch[1].includes("_")) {
    result.stateName = registryMatch[1].trim();
  }

  const mobileMatch = fullText.match(/\b([6-9]\d{9})\b/);
  if (mobileMatch) result.mobile = mobileMatch[1];

  const addrLineIdx = lines.findIndex((l) => /^(?:S\/o|W\/o|D\/o|C\/o|Vill\s*-|पता)/i.test(l));
  if (addrLineIdx >= 0) {
    const combined = [lines[addrLineIdx], lines[addrLineIdx + 1]]
      .filter((l) => l && !/^(Village|Khata|Khasra|State|Farmer|1800)/i.test(l))
      .join(" ")
      .replace(/^पता\s*:\s*/i, "")
      .trim();
    result.address = combined;
    const relMatch = combined.match(/^(S\/O|W\/O|D\/O|C\/O)[,:\s]+([^,]+)/i);
    if (relMatch) {
      result.relationType = relMatch[1].toUpperCase() as FarmerCardData["relationType"];
      result.relativeName = relMatch[2].trim();
    }
  }

  const nameAfterLabel = fullText.match(/Name\s*[:\-]\s*([A-Z][a-zA-Z\s]{2,40})/);
  if (nameAfterLabel) {
    result.nameEng = nameAfterLabel[1].trim();
  } else {
    const registryIdx = lines.findIndex((l) => /Farmer\s+Registry/i.test(l) && !l.includes("_"));
    if (registryIdx >= 0 && lines[registryIdx + 1] && /^[A-Za-z\s]{3,40}$/.test(lines[registryIdx + 1])) {
      result.nameEng = lines[registryIdx + 1].trim();
    }
  }

  const landRecords: LandRecord[] = [];
  for (const line of lines) {
    const m = line.match(/^([A-Za-z0-9\s()\-]+?)\s+(\d+)\s+(\d+)\s+(\d+\.\d+)\s+([A-Za-z\s]+?)\s+([A-Za-z\s]+)$/);
    if (m) {
      landRecords.push({
        id: `land_${landRecords.length}_${Date.now()}`,
        village: m[1].trim(),
        khata: m[2].trim(),
        khasra: m[3].trim(),
        area: m[4].trim(),
        state: m[5].trim(),
        district: "",
        subDist: m[6].trim(),
      });
    }
  }
  if (landRecords.length > 0) result.landRecords = landRecords;

  return {
    data: result,
    missingFarmerId: !result.farmerId,
    extractedPhoto,
    landCount: landRecords.length,
    fieldsExtracted: Object.keys(result).length,
  };
}
