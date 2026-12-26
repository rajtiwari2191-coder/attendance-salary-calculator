# Attendance salary calculator

A small browser tool that works out each person's payable salary from an attendance CSV.
It needs no server or installation, and the data stays in your browser.

## Use

1. Open `index.html` in a browser.
2. Open or paste a CSV with these columns: `name,monthly_salary,present,half_days,paid_leave`
3. Enter the working days in the month and press **Calculate**.

## How it calculates

    paid days = present + half days / 2 + paid leave
    payable   = monthly salary × paid days / working days

Do not count weekly offs in any column. The tool does not cover PF, ESI, tax or overtime.

## Test

Run `node --test` (Node.js 18 or later).

## Status

New project. Bug reports and suggestions are welcome in Issues.
Built with help from an AI assistant.

## License

MIT
