# Security Policy

## 🔒 Supported Versions

We release patches for security vulnerabilities. Which versions are eligible for receiving such patches depends on the CVSS v3.0 Rating:

| Version | Supported          | Status      |
| ------- | ------------------ | ----------- |
| 1.0.x   | :white_check_mark: | Active      |
| < 1.0   | :x:                | Deprecated  |

## 🚨 Reporting a Vulnerability

The StockMaster team takes security bugs seriously. We appreciate your efforts to responsibly disclose your findings.

### How to Report a Security Vulnerability

**DO NOT** create a public GitHub issue for security vulnerabilities.

Instead, please report security vulnerabilities by emailing:

📧 **security@stockmaster.com**

Please include the following information:

1. **Type of vulnerability** (e.g., SQL injection, XSS, authentication bypass)
2. **Full paths of source file(s)** related to the vulnerability
3. **Location of the affected source code** (tag/branch/commit or direct URL)
4. **Step-by-step instructions** to reproduce the issue
5. **Proof-of-concept or exploit code** (if possible)
6. **Impact of the vulnerability** including how an attacker might exploit it

### What to Expect

- **Acknowledgment**: Within 48 hours of submission
- **Initial Response**: Within 5 business days with our evaluation
- **Status Updates**: Regular updates on the progress every 7 days
- **Resolution**: We aim to patch critical vulnerabilities within 30 days
- **Credit**: Public acknowledgment in our security advisories (if desired)

### Safe Harbor

We support safe harbor for security researchers who:

- Make a good faith effort to avoid privacy violations, data destruction, and service interruption
- Only interact with test accounts or their own accounts
- Do not exploit the vulnerability beyond what is necessary to demonstrate it
- Report the vulnerability promptly
- Keep the vulnerability details confidential until a fix is released

We will not pursue legal action against researchers who follow these guidelines.

## 🛡️ Security Measures

StockMaster implements multiple security layers:

### Authentication & Authorization

- **JWT Tokens**: Secure token-based authentication
- **Password Hashing**: bcryptjs with salt rounds (10)
- **Role-Based Access Control**: Admin, Manager, Warehouse Staff roles
- **Token Expiration**: Configurable JWT expiration (default: 7 days)
- **Secure Password Reset**: OTP-based with expiration (10 minutes)

### API Security

- **Rate Limiting**: Prevents brute force attacks
  - Login: 5 requests per 15 minutes per IP
  - Register: 3 requests per hour per IP
  - General API: 100 requests per 15 minutes
- **Helmet.js**: Sets secure HTTP headers
- **CORS**: Configured origin whitelist
- **Input Validation**: express-validator on all inputs
- **MongoDB Injection Prevention**: Query sanitization
- **File Upload Security**: 
  - File type validation (images only)
  - File size limits (5MB)
  - Filename sanitization

### Data Protection

- **Environment Variables**: Sensitive data in .env files (not committed)
- **MongoDB**: Database-level authentication
- **Password Policy**: Minimum 6 characters (recommend stronger in production)
- **Sensitive Data**: No passwords or tokens in logs

### Session Management

- **JWT Best Practices**: 
  - Tokens stored in localStorage/sessionStorage
  - Short expiration times
  - Token refresh capability
- **Logout**: Proper token invalidation

### Database Security

- **Connection Security**: MongoDB connection string with credentials
- **Query Parameterization**: Mongoose prevents SQL injection
- **Data Sanitization**: Input cleaning before database operations
- **Audit Trail**: StockLedger tracks all data changes

### Network Security

- **HTTPS**: Enforce in production
- **CORS Policy**: Strict origin checking
- **API Gateway**: Rate limiting and request filtering

## 🔧 Security Configuration

### Environment Variables (Backend)

```env
# Strong JWT secret (minimum 32 characters)
JWT_SECRET=use_a_strong_random_string_here_at_least_32_chars

# Secure MongoDB connection
MONGO_URI=mongodb+srv://user:password@cluster.mongodb.net/db?retryWrites=true&w=majority

# Email service (for password reset)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-specific-password

# Production settings
NODE_ENV=production
```

### Production Deployment Checklist

- [ ] Use environment variables for all sensitive data
- [ ] Set `NODE_ENV=production`
- [ ] Use strong JWT_SECRET (32+ random characters)
- [ ] Enable HTTPS/TLS
- [ ] Configure proper CORS origins
- [ ] Set up MongoDB authentication
- [ ] Enable rate limiting
- [ ] Use strong password policies (12+ characters)
- [ ] Regular security updates for dependencies
- [ ] Set up logging and monitoring
- [ ] Regular database backups
- [ ] Disable debug modes
- [ ] Remove console.log statements
- [ ] Implement CSRF protection
- [ ] Add security headers (CSP, HSTS, X-Frame-Options)

## 🚫 Known Security Considerations

### Current Limitations

1. **Password Strength**: Default minimum is 6 characters. Recommend 12+ in production.
2. **Token Storage**: Tokens stored in browser localStorage. Consider httpOnly cookies for enhanced security.
3. **2FA**: Not currently implemented. Planned for future release.
4. **Session Management**: No server-side session invalidation. Consider Redis for token blacklisting.
5. **API Documentation**: Ensure API docs are not exposed in production.

### Recommended Enhancements

1. Implement two-factor authentication (2FA/MFA)
2. Add CAPTCHA for login/register forms
3. Implement server-side session management with Redis
4. Add Content Security Policy (CSP) headers
5. Implement API versioning for gradual security updates
6. Add webhook signing for third-party integrations
7. Implement audit logging for all admin actions
8. Add IP whitelisting for admin accounts
9. Implement automatic account lockout after failed attempts
10. Add security headers monitoring (SecurityHeaders.com)

## 📊 Security Audit Log

| Date       | Issue Type      | Severity | Status  | Version |
|------------|----------------|----------|---------|---------|
| 2025-01-15 | Initial Release| N/A      | Audited | 1.0.0   |

## 🔍 Security Testing

### Manual Testing

We encourage security researchers to test:

- Authentication flows (login, register, password reset)
- Authorization (role-based access)
- Input validation (XSS, SQL injection)
- File upload vulnerabilities
- API rate limiting
- Session management

### Test Accounts

Do not use production data. Use the seeded test accounts:

- Admin: `admin@stockmaster.com` / `admin123`
- Manager: `manager@stockmaster.com` / `manager123`
- Staff: `staff@stockmaster.com` / `staff123`

## 📚 Security Resources

- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [Node.js Security Best Practices](https://nodejs.org/en/docs/guides/security/)
- [Express Security Best Practices](https://expressjs.com/en/advanced/best-practice-security.html)
- [MongoDB Security Checklist](https://docs.mongodb.com/manual/administration/security-checklist/)
- [React Security Best Practices](https://snyk.io/blog/10-react-security-best-practices/)

## 📞 Contact

- **Security Issues**: security@stockmaster.com
- **General Support**: support@stockmaster.com
- **GitHub Issues**: [Report here](https://github.com/yourusername/stockmaster/issues) (for non-security bugs)

## 🙏 Acknowledgments

We thank the following security researchers for responsible disclosure:

- (None yet - be the first!)

## 📄 Disclosure Policy

- **Disclosure Timeline**: 90 days from report to public disclosure
- **CVE Assignment**: We will request CVE IDs for confirmed vulnerabilities
- **Public Advisory**: Published on GitHub Security Advisories
- **Credit**: Public acknowledgment unless reporter requests anonymity

---

**Last Updated**: January 15, 2025

Thank you for helping keep StockMaster and its users safe! 🔒
