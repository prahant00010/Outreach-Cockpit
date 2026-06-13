import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import companyRoutes from './routes/companyRoutes.js';
import contactRoutes from './routes/contactRoutes.js';
import emailRoutes from './routes/emailRoutes.js';
import trackingRoutes from './routes/trackingRoutes.js';
import errorHandler from './middleware/errorHandler.js';

const app = express();

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  const isDbConnected = mongoose.connection.readyState === 1;
  const dbStatusText = isDbConnected ? 'Connected (Live Atlas)' : 'Fallback (In-Memory)';
  const dbStatusColor = isDbConnected ? 'var(--accentGreen)' : 'var(--accentOrange)';
  const dbIndicatorClass = isDbConnected ? 'green' : 'orange';

  res.setHeader('Content-Type', 'text/html');
  res.status(200).send(`
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>B2B Outreach Cockpit - API Gateway Status</title>
  <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;600;800&family=Space+Grotesk:wght@400;700&display=swap" rel="stylesheet">
  <style>
    :root {
      --darkBg: #0e0e11;
      --cardBg: #16161a;
      --borderColor: #24262c;
      --accentBlue: #0084ff;
      --accentOrange: #ff9500;
      --accentGreen: #10b981;
      --textMuted: #9ca3af;
    }
    body {
      background-color: var(--darkBg);
      color: #f3f4f6;
      font-family: 'Outfit', -apple-system, sans-serif;
      margin: 0;
      padding: 0;
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 100vh;
      overflow-x: hidden;
    }
    .container {
      max-width: 680px;
      width: 90%;
      margin: 40px auto;
      padding: 40px;
      background-color: var(--cardBg);
      border: 1px solid var(--borderColor);
      border-radius: 24px;
      box-shadow: 0 20px 40px rgba(0,0,0,0.5);
      position: relative;
    }
    .badge {
      display: inline-block;
      padding: 6px 14px;
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 1.5px;
      border-radius: 9999px;
      background-color: rgba(255, 149, 0, 0.1);
      color: var(--accentOrange);
      border: 1px solid rgba(255, 149, 0, 0.2);
      margin-bottom: 20px;
    }
    h1 {
      font-family: 'Space Grotesk', sans-serif;
      font-weight: 700;
      font-size: 2.2rem;
      margin: 0 0 16px 0;
      background: linear-gradient(135deg, #fff 30%, #0084ff 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      letter-spacing: -1px;
    }
    p {
      color: var(--textMuted);
      font-size: 0.95rem;
      line-height: 1.6;
      margin: 0 0 24px 0;
    }
    .warning-box {
      background: rgba(255, 149, 0, 0.04);
      border: 1px solid rgba(255, 149, 0, 0.15);
      border-radius: 16px;
      padding: 20px;
      margin-bottom: 30px;
    }
    .warning-box h3 {
      margin: 0 0 8px 0;
      color: var(--accentOrange);
      font-size: 1rem;
      font-weight: 600;
    }
    .warning-box p {
      margin: 0;
      font-size: 0.88rem;
      color: #dfa04c;
      line-height: 1.5;
    }
    .grid {
      display: grid;
      grid-template-cols: 1fr 1fr;
      gap: 16px;
      margin-bottom: 30px;
    }
    @media (max-width: 600px) {
      .grid {
        grid-template-cols: 1fr;
      }
    }
    .stat-card {
      background-color: rgba(14, 14, 17, 0.5);
      border: 1px solid var(--borderColor);
      border-radius: 12px;
      padding: 16px;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .stat-card .info {
      display: flex;
      flex-direction: column;
    }
    .stat-card .info span:first-child {
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      color: #6b7280;
    }
    .stat-card .info span:last-child {
      font-size: 13px;
      font-weight: 600;
      margin-top: 4px;
    }
    .indicator {
      width: 8px;
      height: 8px;
      border-radius: 50%;
    }
    .indicator.green {
      background-color: var(--accentGreen);
      box-shadow: 0 0 10px var(--accentGreen);
    }
    .indicator.orange {
      background-color: var(--accentOrange);
      box-shadow: 0 0 10px var(--accentOrange);
    }
    .action-btn {
      display: inline-block;
      width: 100%;
      box-sizing: border-box;
      text-align: center;
      padding: 14px;
      background: linear-gradient(135deg, var(--accentBlue) 0%, #005cc5 100%);
      color: #fff;
      font-size: 0.9rem;
      font-weight: 600;
      text-decoration: none;
      border-radius: 12px;
      transition: opacity 0.2s;
    }
    .action-btn:hover {
      opacity: 0.9;
    }
    .footer {
      text-align: center;
      margin-top: 24px;
      font-size: 11px;
      color: #4b5563;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="badge">Sandbox Environment</div>
    <h1>Outreach Pipeline API Gateway</h1>
    <p>This is the production backend API server for the B2B Outreach Cockpit application. Active routes are served under the <code>/api</code> prefix.</p>
    
    <div class="warning-box">
      <h3>⚠️ B2B API Key Availability Notice</h3>
      <p>The GitHub Student Developer Pack was not received for this deployment. As a result, live production API credentials for third-party B2B providers (such as <strong>Ocean.io</strong>, <strong>Prospeo</strong>, and <strong>Eazyreach</strong>) are not provisioned out-of-the-box. The application is running using a robust, high-fidelity <strong>Mock Data Engine</strong> as a fallback to ensure the entire outreach loop remains 100% interactive for testers.</p>
    </div>

    <div class="grid">
      <div class="stat-card">
        <div class="info">
          <span>MongoDB Database</span>
          <span style="color: ${dbStatusColor};">${dbStatusText}</span>
        </div>
        <div class="indicator ${dbIndicatorClass}"></div>
      </div>
      <div class="stat-card">
        <div class="info">
          <span>Ocean.io Discovery</span>
          <span style="color: var(--accentOrange);">Mock Fallback Engine</span>
        </div>
        <div class="indicator orange"></div>
      </div>
      <div class="stat-card">
        <div class="info">
          <span>Prospeo Contact Finder</span>
          <span style="color: var(--accentOrange);">Mock Fallback Engine</span>
        </div>
        <div class="indicator orange"></div>
      </div>
      <div class="stat-card">
        <div class="info">
          <span>Eazyreach Email Tracker</span>
          <span style="color: var(--accentOrange);">Mock Fallback Engine</span>
        </div>
        <div class="indicator orange"></div>
      </div>
    </div>

    <a href="https://github.com/prahant00010/Outreach-Cockpit" target="_blank" class="action-btn">View Outreach Cockpit Source Code</a>
    
    <div class="footer">
      Outreach Pipeline Backend • Running on Render Port ${process.env.PORT || 10000}
    </div>
  </div>
</body>
</html>
  `);
});

app.use('/api/companies', companyRoutes);
app.use('/api/contacts', contactRoutes);
app.use('/api/emails', emailRoutes);
app.use('/api/tracking', trackingRoutes);

app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok', time: new Date() });
});

app.use('*', (req, res) => {
  res.status(404).json({ success: false, message: 'Resource not found' });
});

app.use(errorHandler);

export default app;
