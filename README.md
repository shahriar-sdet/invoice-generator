# Invoice Generator

A invoice generator application built with Node.js, Express, and EJS. It generates HTML invoices with automatic PDF conversion and scheduled monthly invoice generation.

## Features

-   🧾 **HTML Invoice Generation** - Clean, professional invoice templates
-   📄 **PDF Export** - Automatic PDF conversion using Puppeteer
-   ⏰ **Scheduled Generation** - Automatic monthly invoice creation via cron jobs
-   🏦 **Multi-Bank Support** - Configure multiple bank accounts for payments
-   🎨 **Customizable Templates** - Modify invoice appearance via EJS templates
-   🐳 **Docker Ready** - Complete containerization support

## Technology Stack

-   **Backend**: Node.js, Express.js
-   **Template Engine**: EJS
-   **PDF Generation**: Puppeteer
-   **Scheduling**: node-cron
-   **Containerization**: Docker & Docker Compose

## Project Structure

```
invoice-genarator/
├── config.json              # Invoice and business configuration
├── server.js                # Main application server
├── package.json              # Dependencies and scripts
├── Dockerfile               # Docker container configuration
├── docker-compose.yml       # Docker Compose setup
├── .env                     # Environment variables (create this)
├── public/
│   ├── style.css           # Invoice styling
│   └── generatedInvoices/   # Auto-generated PDF storage
└── views/
    └── invoiceTemplate.ejs  # Invoice HTML template
```

## Getting Started

### Prerequisites

-   [Node.js](https://nodejs.org/) (v18 or higher)
-   [Docker](https://docker.com/) (optional, for containerized deployment)

### Installation

1. **Clone the repository:**

    ```bash
    git clone https://github.com/your-username/invoice-genarator-tvs.git
    cd invoice-genarator-tvs
    ```

2. **Install dependencies:**

    ```bash
    npm install
    ```

3. **Create environment file:**

    ```bash
    cp .env.example .env
    ```

    Or create `.env` manually with the following content:

    ```env
    # Application URL (used by Puppeteer for PDF generation)
    APP_URL=http://localhost:30005

    # Directory for storing generated PDFs
    PDF_DIRECTORY=public/generatedInvoices

    # Cron schedule for automatic invoice generation (monthly on 1st at 9 AM)
    CRON_SCHEDULE=0 9 1 * *

    Or you can chose your own cron schedule.
    ```
4. Create a copy of `config.json.example` and name it `config.json`.

5. **Configure your invoice details:**
   Edit `config.json` with your business information (see Configuration section below).

### Running the Application

#### Local Development

**Production Mode:**

```bash
npm start
```

**Development Mode (with auto-restart):**

```bash
npm run dev
```

**Debug Mode (with auto-restart + Node.js inspector):**

```bash
npm run debug
```

The application will be available at `http://localhost:30005`.

#### Development Scripts

| Script          | Description                                       |
| --------------- | ------------------------------------------------- |
| `npm start`     | Run in production mode                            |
| `npm run dev`   | Run with nodemon for auto-restart on file changes |
| `npm run debug` | Run with nodemon + Node.js debugger inspector     |

**Debug Mode Features:**

-   Auto-restart when files change
-   Node.js inspector enabled on port `9229`
-   Attach debugger from Chrome DevTools (`chrome://inspect`)
-   Attach debugger from VS Code or other IDEs

#### Docker Deployment

```bash
# Build and run with Docker Compose
docker-compose up -d

# Or build manually
docker build -t invoice-generator .
docker run -p 30005:30005 --env-file .env invoice-generator
```

## Configuration

### Environment Variables (.env)

| Variable        | Description                              | Example                            |
| --------------- | ---------------------------------------- | ---------------------------------- |
| `APP_URL`       | Application URL for PDF generation       | `http://localhost:30005`           |
| `PDF_DIRECTORY` | Directory for storing PDFs               | `public/generatedInvoices`         |
| `CRON_SCHEDULE` | Cron expression for scheduled generation | `0 9 1 * *` (1st of month at 9 AM) |

### Invoice Configuration (config.json)

The `config.json` file contains all your business and invoice details:

```json
{
    "current_receiving_bank": "bank_1",
    "name": "Your Business Name",
    "address": "Your Business Address",
    "phone": "Your Phone Number",
    "email_work": "work@example.com",
    "email_personal": "personal@example.com",
    "serviceName": "Consulting Services",
    "monthlyFee": 5000.0,
    "vat_percentage": 15,
    "banks": {
        "bank_1": {
            "name": "Primary Bank",
            "details": {
                "account_name": {
                    "label": "Account Name",
                    "value": "Your Name"
                },
                "account_number": {
                    "label": "Account Number",
                    "value": "123456789"
                },
                "routing_number": {
                    "label": "Routing Number",
                    "value": "987654321"
                },
                "swift": { "label": "SWIFT Code", "value": "BANKUS33" },
                "iban": { "label": "IBAN", "value": "US12345678901234567890" }
            }
        }
    }
}
```

### Scheduled Invoice Generation

The application automatically generates monthly invoices based on the `CRON_SCHEDULE` environment variable:

-   **Default**: `0 9 1 * *` (1st day of each month at 9:00 AM UTC)
-   **Format**: Standard cron expression (minute hour day month day-of-week)
-   **Examples**:
    -   `0 9 1 * *` - 1st of month at 9 AM
    -   `0 18 28 * *` - 28th of month at 6 PM
    -   `0 12 * * 1` - Every Monday at noon

Generated PDFs are automatically saved to the `PDF_DIRECTORY` with filename format: `Invoice of {Month} {Year} | {Your Name}.pdf`

## Docker Deployment

### Using Docker Compose (Recommended)

```bash
# Start the application
docker-compose up -d

# View logs
docker-compose logs -f

# Stop the application
docker-compose down
```

### Manual Docker Commands

```bash
# Build the image
docker build -t invoice-generator .

# Run the container
docker run -d \
  --name invoice-app \
  -p 30005:3000 \
  --env-file .env \
  -v $(pwd)/public/generatedInvoices:/usr/src/app/public/generatedInvoices \
  invoice-generator
```

## Troubleshooting

### Common Issues

**1. PDF Generation Fails**

-   Ensure `APP_URL` in `.env` is accessible
-   Check if Puppeteer dependencies are installed
-   For Docker: Verify Chromium is properly installed

**2. Scheduled Tasks Not Running**

-   Verify `CRON_SCHEDULE` format is correct
-   Check server logs for cron execution
-   Ensure timezone is set correctly (default: UTC)

**3. Port Conflicts**

-   Application runs on port 30005 by default
-   Change port in `server.js` if needed
-   Update Docker port mapping accordingly

**4. Missing Environment Variables**

-   Ensure `.env` file exists and is properly formatted
-   Check all required variables are set
-   Restart application after changes

## Customization

### Modifying Invoice Template

Edit `views/invoiceTemplate.ejs` to customize:

-   Invoice layout and design
-   Company branding
-   Additional fields
-   Styling and colors

### Styling Changes

Modify `public/style.css` for:

-   Colors and fonts
-   Layout adjustments
-   Print-specific styles
-   Responsive design

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request
