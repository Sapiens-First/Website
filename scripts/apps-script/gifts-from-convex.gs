var TAB_NAME = "Gifts (from Convex)";
var BASE_COLUMNS = [
  "gift_id",
  "date",
  "month",
  "donor_ref",
  "amount",
  "gross",
  "type",
  "channel",
  "fund",
  "fee",
  "net",
  "recurring",
  "stage",
  "mercury_match",
  "project",
  "notes",
  "tags",
];

function scriptProperty_(name) {
  var value = PropertiesService.getScriptProperties().getProperty(name);
  if (!value) throw new Error("Missing Script Property " + name);
  return value;
}

function includeNames_() {
  return (
    PropertiesService.getScriptProperties().getProperty("INCLUDE_NAMES") === "1"
  );
}

function sheetColumns_() {
  return includeNames_() ? BASE_COLUMNS.concat(["donor_name"]) : BASE_COLUMNS;
}

function fetchGiftRows_() {
  var base = scriptProperty_("CONVEX_SITE_URL").replace(/\/$/, "");
  var secret = scriptProperty_("GIFT_TOTALS_SECRET");
  var url = base + "/gift-totals?view=rows";
  if (includeNames_()) url += "&includeNames=1";
  var response = UrlFetchApp.fetch(url, {
    method: "get",
    muteHttpExceptions: true,
    headers: { Authorization: "Bearer " + secret },
  });
  if (response.getResponseCode() !== 200)
    throw new Error("Gift rows request failed");
  var rows = JSON.parse(response.getContentText());
  if (!Array.isArray(rows))
    throw new Error("Gift rows response was not a list");
  return rows;
}

function protectTab_(sheet) {
  var protections = sheet.getProtections(SpreadsheetApp.ProtectionType.SHEET);
  for (var i = 0; i < protections.length; i += 1) protections[i].remove();
  var protection = sheet.protect().setDescription(TAB_NAME);
  protection.setWarningOnly(true);
}

function refreshGiftsFromConvex() {
  var book = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = book.getSheetByName(TAB_NAME);
  if (!sheet) sheet = book.insertSheet(TAB_NAME);
  var columns = sheetColumns_();
  var gifts = fetchGiftRows_();
  var values = [columns];
  for (var i = 0; i < gifts.length; i += 1) {
    var row = [];
    for (var c = 0; c < columns.length; c += 1) {
      var value = gifts[i][columns[c]];
      row.push(value === undefined || value === null ? "" : value);
    }
    values.push(row);
  }
  sheet.clear();
  sheet.getRange(1, 1, values.length, columns.length).setValues(values);
  protectTab_(sheet);
}

function installHourlyGiftsRefresh() {
  var triggers = ScriptApp.getProjectTriggers();
  for (var i = 0; i < triggers.length; i += 1) {
    if (triggers[i].getHandlerFunction() === "refreshGiftsFromConvex")
      ScriptApp.deleteTrigger(triggers[i]);
  }
  ScriptApp.newTrigger("refreshGiftsFromConvex")
    .timeBased()
    .everyHours(1)
    .create();
}
