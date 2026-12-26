const t = require("node:test"), a = require("node:assert"), s = require("./calc.js");
const h = "name,monthly_salary,present,half_days,paid_leave\n";
t("pays for present, half days and paid leave", () => {
  const [r] = s.calculate(h + "Asha,26000,20,2,1", 26);
  a.equal(r.paidDays, 22); a.equal(r.unpaidDays, 4); a.equal(r.payable, 22000);
});
t("reads quoted names", () => a.equal(s.calculate(h + '"Rao, Asha",26000,26,0,0', 26)[0].name, "Rao, Asha"));
t("rejects too many days", () => a.throws(() => s.calculate(h + "A,1000,27,0,0", 26), /more than/));
t("rejects bad numbers and missing columns", () => {
  a.throws(() => s.calculate(h + "A,abc,1,0,0", 26), /valid number/);
  a.throws(() => s.calculate("name\nA", 26), /Missing column/);
});
t("export neutralises formulas", () => a.match(s.toCsv(s.calculate(h + "=1+1,1000,1,0,0", 26)), /'=1\+1/));
