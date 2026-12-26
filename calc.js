(function (root) {
  "use strict";
  var FIELDS = ["name", "monthly_salary", "present", "half_days", "paid_leave"];

  // Reads CSV text, including quoted values, into rows of cells.
  function parseCsv(text) {
    var rows = [], row = [], cell = "", quoted = false;
    text = text.replace(/^\uFEFF/, "");
    for (var i = 0; i < text.length; i++) {
      var c = text[i];
      if (quoted) {
        if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
        else if (c === '"') quoted = false;
        else cell += c;
      } else if (c === '"') quoted = true;
      else if (c === ",") { row.push(cell); cell = ""; }
      else if (c === "\n") { row.push(cell); rows.push(row); row = []; cell = ""; }
      else if (c !== "\r") cell += c;
    }
    row.push(cell); rows.push(row);
    return rows.filter(function (r) { return r.some(function (v) { return v.trim(); }); });
  }

  function calculate(text, workingDays) {
    if (!(workingDays > 0 && workingDays <= 31)) throw new Error("Working days must be between 1 and 31.");
    var rows = parseCsv(text);
    if (!rows.length) throw new Error("The CSV is empty.");
    var head = rows[0].map(function (h) { return h.trim().toLowerCase(); });
    FIELDS.forEach(function (f) { if (head.indexOf(f) < 0) throw new Error("Missing column: " + f); });
    return rows.slice(1).map(function (r, i) {
      function num(f) {
        var raw = (r[head.indexOf(f)] || "").trim(), n = raw === "" ? 0 : Number(raw);
        if (!isFinite(n) || n < 0) throw new Error("Record " + (i + 1) + ": " + f + " is not a valid number.");
        return n;
      }
      var name = (r[head.indexOf("name")] || "").trim(), salary = num("monthly_salary");
      var paid = num("present") + num("half_days") / 2 + num("paid_leave");
      if (!name) throw new Error("Record " + (i + 1) + ": name is empty.");
      if (paid > workingDays) throw new Error("Record " + (i + 1) + ": paid days are more than working days.");
      return { name: name, salary: salary, paidDays: paid, unpaidDays: workingDays - paid,
        payable: Math.round(salary * paid / workingDays * 100) / 100 };
    });
  }

  function toCsv(results) {
    function q(v) {
      v = String(v);
      if (/^[=+\-@\t]/.test(v)) v = "'" + v; // stop spreadsheets running a name as a formula
      return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v;
    }
    return [["name", "monthly_salary", "paid_days", "unpaid_days", "payable"]].concat(results.map(function (r) {
      return [r.name, r.salary, r.paidDays, r.unpaidDays, r.payable];
    })).map(function (r) { return r.map(q).join(","); }).join("\n");
  }

  var api = { parseCsv: parseCsv, calculate: calculate, toCsv: toCsv };
  if (typeof module !== "undefined") module.exports = api; else root.SalaryCalc = api;
})(this);
