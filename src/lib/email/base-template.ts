import { EmailVariables } from './types';

export interface BaseTemplateProps {
  title: string;
  preheader?: string;
  content: string;
  cta_button?: {
    text: string;
    url: string;
    style?: 'primary' | 'secondary';
  };
  variables: EmailVariables;
}

export const generateBaseEmailHTML = ({
  title,
  preheader,
  content,
  cta_button,
  variables
}: BaseTemplateProps): string => {
  const logoUrl = variables.logo_url || 'https://via.placeholder.com/150x50/222222/ffffff?text=Urembo+Hub';
  const supportEmail = variables.support_email || 'support@urembohub.com';
  const baseUrl = variables.base_url || 'https://urembohub.com';
  const companyName = variables.company_name || 'Urembo Hub';

  return `
<!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="X-UA-Compatible" content="IE=edge">
  <meta name="x-apple-disable-message-reformatting">
  <title>${title}</title>
  ${preheader ? `<meta name="description" content="${preheader}">` : ''}
  
  <!--[if mso]>
  <noscript>
    <xml>
      <o:OfficeDocumentSettings>
        <o:PixelsPerInch>96</o:PixelsPerInch>
      </o:OfficeDocumentSettings>
    </xml>
  </noscript>
  <![endif]-->
  
  <style>
    /* Reset and base styles */
    body, table, td, p, a, li, blockquote { -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%; }
    table, td { mso-table-lspace: 0pt; mso-table-rspace: 0pt; }
    img { -ms-interpolation-mode: bicubic; }
    
    /* Remove default styling */
    img { border: 0; height: auto; line-height: 100%; outline: none; text-decoration: none; }
    table { border-collapse: collapse !important; }
    body { height: 100% !important; margin: 0 !important; padding: 0 !important; width: 100% !important; }
    
    /* iOS BLUE LINKS */
    a[x-apple-data-detectors] {
      color: inherit !important;
      text-decoration: none !important;
      font-size: inherit !important;
      font-family: inherit !important;
      font-weight: inherit !important;
      line-height: inherit !important;
    }
    
    /* MOBILE STYLES */
    @media screen and (max-width: 600px) {
      .mobile-hide { display: none !important; }
      .mobile-center { text-align: center !important; }
      .mobile-padding { padding: 20px !important; }
      .mobile-button { width: 100% !important; }
    }
    
    /* Brand colors based on design system */
    .brand-primary { color: hsl(222.2, 47.4%, 11.2%); }
    .brand-secondary { color: hsl(215.4, 16.3%, 46.9%); }
    .bg-brand-primary { background-color: hsl(222.2, 47.4%, 11.2%); }
    .bg-brand-secondary { background-color: hsl(210, 40%, 96.1%); }
  </style>
</head>

<body style="background-color: hsl(210, 40%, 96.1%); margin: 0; padding: 0; width: 100%; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;">
  ${preheader ? `
  <!-- Preheader text (hidden) -->
  <div style="display: none; font-size: 1px; color: hsl(210, 40%, 96.1%); line-height: 1px; max-height: 0px; max-width: 0px; opacity: 0; overflow: hidden;">
    ${preheader}
  </div>` : ''}
  
  <!-- Main container -->
  <table border="0" cellpadding="0" cellspacing="0" width="100%">
    <tr>
      <td align="center" style="padding: 40px 20px;">
        
        <!-- Email wrapper -->
        <table border="0" cellpadding="0" cellspacing="0" width="600" style="max-width: 600px; background-color: #ffffff; border-radius: 8px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
          
          <!-- Header -->
          <tr>
            <td align="center" style="padding: 40px 40px 20px 40px;">
              <img src="${logoUrl}" alt="${companyName}" style="display: block; width: auto; max-width: 200px; height: auto; max-height: 60px;">
            </td>
          </tr>
          
          <!-- Main content -->
          <tr>
            <td style="padding: 20px 40px;">
              <h1 style="margin: 0 0 20px 0; font-size: 24px; font-weight: 600; color: hsl(222.2, 47.4%, 11.2%); line-height: 1.3;">
                ${title}
              </h1>
              
              <div style="font-size: 16px; line-height: 1.6; color: hsl(222.2, 84%, 4.9%); margin: 0 0 30px 0;">
                ${content}
              </div>
              
              ${cta_button ? `
              <!-- CTA Button -->
              <table border="0" cellspacing="0" cellpadding="0" style="margin: 30px 0;">
                <tr>
                  <td align="left">
                    <a href="${cta_button.url}" style="
                      display: inline-block;
                      padding: 14px 28px;
                      background-color: ${cta_button.style === 'secondary' ? 'hsl(210, 40%, 96.1%)' : 'hsl(222.2, 47.4%, 11.2%)'};
                      color: ${cta_button.style === 'secondary' ? 'hsl(222.2, 47.4%, 11.2%)' : 'hsl(210, 40%, 98%)'};
                      text-decoration: none;
                      border-radius: 6px;
                      font-weight: 500;
                      font-size: 16px;
                      ${cta_button.style === 'secondary' ? 'border: 1px solid hsl(214.3, 31.8%, 91.4%);' : ''}
                    " class="mobile-button">
                      ${cta_button.text}
                    </a>
                  </td>
                </tr>
              </table>` : ''}
            </td>
          </tr>
          
          <!-- Footer -->
          <tr>
            <td style="padding: 30px 40px; border-top: 1px solid hsl(214.3, 31.8%, 91.4%);">
              <table border="0" cellspacing="0" cellpadding="0" width="100%">
                <tr>
                  <td style="font-size: 14px; color: hsl(215.4, 16.3%, 46.9%); line-height: 1.5;">
                    <p style="margin: 0 0 10px 0;">
                      Best regards,<br>
                      The ${companyName} Team
                    </p>
                    <p style="margin: 0 0 15px 0;">
                      Need help? Contact us at <a href="mailto:${supportEmail}" style="color: hsl(222.2, 47.4%, 11.2%); text-decoration: none;">${supportEmail}</a>
                    </p>
                    <p style="margin: 0; font-size: 12px; color: hsl(215.4, 16.3%, 46.9%);">
                      © ${new Date().getFullYear()} ${companyName}. All rights reserved.<br>
                      <a href="${baseUrl}/unsubscribe" style="color: hsl(215.4, 16.3%, 46.9%); text-decoration: underline;">Unsubscribe</a> | 
                      <a href="${baseUrl}/privacy" style="color: hsl(215.4, 16.3%, 46.9%); text-decoration: underline;">Privacy Policy</a>
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
};