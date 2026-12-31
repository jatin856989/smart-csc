import { FarmerCardData, LandRecord } from "./types";

/**
 * Extracts farmer details and land records from an uploaded AgriStack / Farmer Registry PDF slip
 * directly in the browser using pdfjs-dist (no server upload required).
 */
export async function parseFarmerPdfSlip(file: File): Promise<Partial<FarmerCardData>> {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";

  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjs.getDocument({ data: arrayBuffer }).promise;

  let fullText = "";
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    const strings = content.items
      .map((item) => ("str" in item ? item.str : ""))
      .filter(Boolean);
    fullText += strings.join("\n") + "\n";
  }

  const lines = fullText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const result: Partial<FarmerCardData> = {};

  // Farmer ID (10-14 digits, often formatted as 1409 5645 929 or 64681925722)
  const farmerIdMatch =
    fullText.match(/Farmer\s*ID\s*[:\-]?\s*([0-9\s]{9,18})/i) ||
    fullText.match(/\b(\d{4}\s\d{4}\s\d{3,4})\b/);
  if (farmerIdMatch) {
    result.farmerId = farmerIdMatch[1].replace(/\s+/g, " ").trim();
  }

  // Aadhaar (12 digits or masked XXXX 6718 XXXX)
  const aadhaarMatch =
    fullText.match(/Aadhaar\s*(?:No\.?)?\s*[:\-]?\s*([0-9X]{4}\s?[0-9X]{4}\s?[0-9X]{4})/i) ||
    fullText.match(/\b(\d{4}\s\d{4}\s\d{4})\b/);
  if (aadhaarMatch) {
    result.aadhaar = aadhaarMatch[1].trim();
  }

  // DOB (DD/MM/YYYY or DD-MM-YYYY)
  const dobMatch =
    fullText.match(/(?:DOB|Date\s*of\s*Birth|जन्म)\s*[:\-]?\s*(\d{2}[\/\-]\d{2}[\/\-]\d{4})/i) ||
    fullText.match(/\b(\d{2}\/\d{2}\/\d{4})\b/);
  if (dobMatch) {
    result.dob = dobMatch[1];
  }

  // Approval Date & Download Date
  const approvalMatch = fullText.match(/Approval\s*Date\s*[:\-]?\s*(\d{2}[\/\-]\d{2}[\/\-]\d{4})/i);
  if (approvalMatch) result.approvalDate = approvalMatch[1];

  const downloadMatch = fullText.match(/Download\s*Date\s*[:\-]?\s*(\d{2}[\/\-]\d{2}[\/\-]\d{4})/i);
  if (downloadMatch) result.downloadDate = downloadMatch[1];

  // Gender
  const genderMatch = fullText.match(/\b(Male|Female|Transgender|Other)\b/i);
  if (genderMatch) {
    const g = genderMatch[1].toLowerCase();
    result.gender = g === "female" ? "Female" : g === "male" ? "Male" : "Other";
  }

  // Caste
  const casteMatch = fullText.match(/\b(OBC|SC|ST|General|GEN|EWS)\b/);
  if (casteMatch) result.caste = casteMatch[1];

  // Area type
  const areaMatch = fullText.match(/\b(Rural|Urban)\b/i);
  if (areaMatch) result.areaType = areaMatch[1].toLowerCase() === "urban" ? "Urban" : "Rural";

  // State Registry name
  const registryMatch = fullText.match(/([A-Za-z\s]+?)\s+Farmer\s+Registry/i);
  if (registryMatch && !registryMatch[1].includes("_")) {
    result.stateName = registryMatch[1].trim();
  }

  // Mobile number (10 digits starting with 6-9)
  const mobileMatch = fullText.match(/\b([6-9]\d{9})\b/);
  if (mobileMatch) result.mobile = mobileMatch[1];

  // Address (S/o, W/o, D/o, C/o pattern)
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

  // Name heuristics: look for a capitalized 2-3 word name line near State Registry or after "Name"
  const nameAfterLabel = fullText.match(/Name\s*[:\-]\s*([A-Z][a-zA-Z\s]{2,40})/);
  if (nameAfterLabel) {
    result.nameEng = nameAfterLabel[1].trim();
  } else {
    const registryIdx = lines.findIndex((l) => /Farmer\s+Registry/i.test(l) && !l.includes("_"));
    if (registryIdx >= 0 && lines[registryIdx + 1] && /^[A-Za-z\s]{3,40}$/.test(lines[registryIdx + 1])) {
      result.nameEng = lines[registryIdx + 1].trim();
    }
  }

  // Land records lines (e.g. "Surkhpur (268) 1 0 0.02184 Haryana Shahbad")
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
  if (landRecords.length > 0) {
    result.landRecords = landRecords;
  }

  return result;
}
