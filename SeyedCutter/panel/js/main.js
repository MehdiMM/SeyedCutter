var cs = new CSInterface();

var csvRows = [];



function parseCSV(text){
  var lines = text.replace(/\r/g,"").split("\n");
  var rows = [];
  for(var i=0;i<lines.length;i++){
    var line = lines[i].trim();
    if(!line) continue;
    if(i===0 && line.toLowerCase().indexOf("start_seconds")>=0) continue;
    // split by comma, label may contain commas -> join rest
    var parts = line.split(",");
    if(parts.length<2) continue;
    var s = parseFloat(parts[0]), e = parseFloat(parts[1]);
    if(!isFinite(s)||!isFinite(e)||e<=s) continue;
    var label = parts.length>=5 ? parts.slice(4).join(",") : ("Cut "+(rows.length+1));
    rows.push({start:s, end:e, label:label.trim()});
  }
  return rows;
}

var fileInput = document.getElementById("csvFile");
var choose = document.getElementById("choose");
var cut = document.getElementById("btnCut");

function setStatus(message, error) {
  var statusBox = document.getElementById("status");
  statusBox.className = error ? "error" : "";
  statusBox.textContent = message || "No response from Premiere Pro.";
  statusBox.scrollTop = 0;
}

choose.addEventListener("click", function(){
  fileInput.click();
});

fileInput.addEventListener("change", function(){
  var file = fileInput.files[0];
  if (!file) return;
  fileInput.value = "";
  document.getElementById("filename").textContent = file.name;
  choose.disabled = true;
  csvRows = [];
  renderList();
  setStatus("Reading CSV...");
  var reader = new FileReader();
  reader.onload = function(){
    choose.disabled = false;
    csvRows = parseCSV(reader.result);
    renderList();
    if (!csvRows.length) {
      setStatus("No valid ranges. Check the start and end seconds.", true);
      return;
    }
    var boundaries = {};
    csvRows.forEach(function(row){
      boundaries[row.start] = boundaries[row.end] = true;
    });
    setStatus(Object.keys(boundaries).length + " cut points. Check the active sequence.");
  };
  reader.onerror = function(){
    choose.disabled = false;
    setStatus("Could not read the file. Choose another CSV.", true);
  };
  reader.readAsText(file);
});

function renderList(){
  var list = document.getElementById("list");
  var timeline = document.getElementById("timeline");
  timeline.textContent = "";
  list.textContent = "";
  cut.disabled = !csvRows.length;
  document.getElementById("count").textContent = csvRows.length +
    (csvRows.length === 1 ? " range" : " ranges");
  if (!csvRows.length) {
    list.innerHTML = '<div class="empty">No ranges to preview.</div>';
    return;
  }
  var table = document.createElement("table");
  table.innerHTML = "<thead><tr><th>Label</th><th>Start (s)</th><th>End (s)</th></tr></thead>";
  var body = table.createTBody();
  var last = csvRows.reduce(function(end, row){ return Math.max(end, row.end); }, 0);
  timeline.title = "CSV ranges from 0 to " + last + " seconds";
  var bars = document.createDocumentFragment();
  csvRows.forEach(function(row){
    var tr = body.insertRow(-1);
    [row.label, row.start, row.end].forEach(function(value){
      var cell = tr.insertCell(-1);
      cell.textContent = cell.title = String(value);
    });
    var bar = document.createElement("span");
    bar.style.left = (row.start / last * 100) + "%";
    bar.style.width = ((row.end - row.start) / last * 100) + "%";
    bars.appendChild(bar);
  });
  timeline.appendChild(bars);
  list.appendChild(table);
  list.scrollTop = 0;
}

cut.addEventListener("click", function(){
  if(!csvRows.length){ setStatus("Load a CSV first."); return; }
  var withMarkers = "0"; // markers removed per request - cut only (Ctrl+Shift+K) + red
  // NOTE: ExtendScript in Premiere has NO JSON object -> send plain pipe-delimited text, no JSON.
  var lines = csvRows.map(function(r){
    var safeLabel = String(r.label).replace(/[|;'\r\n]+/g, " ").replace(/\\/g, " ").substring(0, 120);
    return r.start + "|" + r.end + "|" + safeLabel;
  });
  var payload = lines.join("\n").replace(/\\/g,"\\\\").replace(/'/g,"\\'").replace(/\n/g,"\\n");
  choose.disabled = cut.disabled = true;
  setStatus("Cutting "+csvRows.length+" ranges... (check Premiere)");
  cs.evalScript("seyedCutFromCSVText('"+payload+"',"+withMarkers+")", function(res){
    choose.disabled = cut.disabled = false;
    setStatus(res, !res || /^err/i.test(res) || /fail:[1-9]/.test(res));
  });
});
