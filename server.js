const express = require("express");
const fs = require("fs");
const path = require("path");
const ejs = require("ejs");
const puppeteer = require("puppeteer");
const cron = require("node-cron");
require("dotenv").config();

const app = express();

// Create directory for invoices if it doesn't exist
const pdfDirectory = process.env.PDF_DIRECTORY || "public/generatedInvoices";
const generatedInvoicesDir = path.join(__dirname, pdfDirectory);
if (!fs.existsSync(generatedInvoicesDir)) {
    fs.mkdirSync(generatedInvoicesDir, { recursive: true });
}

// Read configuration data
const configData = fs.readFileSync("./config.json");
const config = JSON.parse(configData);

// Set EJS as the view engine
app.use(express.static("public"));
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// Home route: Renders the invoice in HTML
app.get("/", (req, res) => {
    const { formattedDate, invoiceNumber, itemName } = getInvoiceDetails();

    const currentBank = config.banks[config.current_receiving_bank];
    const optionalLabels = ["bic/swift", "bic", "iban", "address"];
    const details = Object.values(currentBank.details);

    const mandatoryDetails = details.filter(
        (detail) =>
            !optionalLabels.some((label) =>
                detail.label.toLowerCase().includes(label)
            ) &&
            detail.data &&
            detail.data.trim() !== ""
    );
    const optionalDetails = details.filter(
        (detail) =>
            optionalLabels.some((label) =>
                detail.label.toLowerCase().includes(label)
            ) &&
            detail.data &&
            detail.data.trim() !== ""
    );

    res.render("invoiceTemplate", {
        config,
        date: formattedDate,
        invoiceNumber,
        itemName,
        mandatoryDetails,
        optionalDetails,
        currencySymbol: getCurrencySymbol(config.currency),
    });
});

// PDF download route
app.get("/pdf", async (req, res) => {
    try {
        console.log("Generating PDF for download...");
        const { pdfBuffer, filename } = await generateInvoicePDF();
        res.setHeader("Content-Type", "application/pdf");
        res.setHeader(
            "Content-Disposition",
            `attachment; filename="${filename}"`
        );
        res.send(pdfBuffer);
        console.log("PDF successfully sent for download.");
    } catch (err) {
        console.error("Error during manual PDF generation:", err);
        res.status(500).send("Error generating PDF");
    }
});

// Reusable function to generate the invoice PDF
async function generateInvoicePDF() {
    const { itemName } = getInvoiceDetails();
    const filename = `Invoice of ${itemName} | ${config.name}.pdf`;

    const browser = await puppeteer.launch({
        headless: "new",
        args: ["--no-sandbox", "--disable-setuid-sandbox"],
    });
    const page = await browser.newPage();

    const appUrl = process.env.APP_URL || "http://localhost:30005";
    await page.goto(appUrl, {
        waitUntil: "networkidle0",
    });

    const pdfBuffer = await page.pdf({
        format: "A4",
        printBackground: true,
    });

    await browser.close();
    return { pdfBuffer, filename };
}

// Helper function to get currency symbol
function getCurrencySymbol(currency) {
    const currencyMap = {
        usd: "$",
        gbp: "£",
        eur: "€",
    };
    return currencyMap[currency.toLowerCase()] || "$"; // Default to GBP if not found
}

// Helper function to format date and invoice details
function getInvoiceDetails() {
    const currentDate = new Date();
    const day = String(currentDate.getDate()).padStart(2, "0");
    const month = currentDate.toLocaleString("en-US", { month: "long" });
    const year = currentDate.getFullYear();

    const formattedDate = `${day} ${month} ${year}`;
    const mm = String(currentDate.getMonth() + 1).padStart(2, "0");
    const yyyy = currentDate.getFullYear();

    const invoiceNumber = `${config.monthName[mm]}-${yyyy}`;
    const itemName = `${config.monthName[mm]} ${yyyy}`;

    return { formattedDate, invoiceNumber, itemName };
}

// Scheduled task to generate and save the invoice
cron.schedule(
    process.env.CRON_SCHEDULE,
    async () => {
        console.log("Running scheduled task: generating monthly invoice...");
        try {
            const { pdfBuffer, filename } = await generateInvoicePDF();
            const savePath = path.join(generatedInvoicesDir, filename);
            fs.writeFileSync(savePath, pdfBuffer);
            console.log(
                `Invoice successfully generated and saved to ${savePath}`
            );
        } catch (err) {
            console.error("Error during scheduled PDF generation:", err);
        }
    },
    {
        scheduled: true,
        timezone: "UTC",
    }
);

// Start the server
app.listen(30005, () => {
    console.log("Invoice generator running on http://localhost:30005");
    console.log(
        `Scheduled PDF generation will run on as per the cron schedule`
    );
});
