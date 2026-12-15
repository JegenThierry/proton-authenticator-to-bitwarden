const fs = require("fs");

function parseEntry(entry) {
  const uriString = entry.content?.uri || "";
  const fallbackName = (entry.content?.name || "").trim();
  let appName = fallbackName;
  let username = fallbackName;

  try {
    const url = new URL(uriString);
    const label = decodeURIComponent(url.pathname.replace(/^\/+/, "")).trim();
    const colonIdx = label.indexOf(":");
    const labelIssuer = colonIdx !== -1 ? label.slice(0, colonIdx).trim() : "";
    const labelAccount =
      colonIdx !== -1 ? label.slice(colonIdx + 1).trim() : label;
    const issuerParam = (url.searchParams.get("issuer") || "").trim();

    // Some exports repeat "Issuer:account" in the issuer param.
    const issuer =
      labelIssuer && issuerParam === label
        ? labelIssuer
        : issuerParam || labelIssuer;

    appName = issuer || fallbackName;
    username = labelAccount || fallbackName;
  } catch (e) {
    console.warn(`[Warning] Could not parse URI for ID: ${entry.id}`);
  }

  return {
    favorite: false,
    id: entry.id,
    login: {
      totp: uriString,
      username,
    },
    name: appName,
    type: 1,
  };
}

function convertFile() {
  const inputFile = "proton-codes.json";
  const outputFile = "converted.json";

  try {
    const rawData = fs.readFileSync(inputFile, "utf8");
    const sourceData = JSON.parse(rawData);

    const convertedData = {
      encrypted: false,
      items: sourceData.entries.map(parseEntry),
    };

    fs.writeFileSync(
      outputFile,
      JSON.stringify(convertedData, null, 2),
      "utf8",
    );
    console.log(
      `Successfully converted ${convertedData.items.length} items to ${outputFile}`,
    );
  } catch (err) {
    if (err.code === "ENOENT") {
      console.error(
        `Error: Could not find '${inputFile}'. Make sure the file is in the same folder as this script.`,
      );
    } else {
      console.error("An error occurred during conversion:", err.message);
    }
  }
}

if (require.main === module) {
  convertFile();
}

module.exports = { parseEntry };
