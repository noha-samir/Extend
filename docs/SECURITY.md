# Security Documentation

## Overview

This document outlines the comprehensive security measures implemented in the eCommerce API to protect against various security threats and vulnerabilities.

## Security Architecture

### Layer-Based Security Approach

The API implements a multi-layered security architecture:

```
┌─────────────────────────────────────────────────────────────┐
│                    Security Layers                          │
├─────────────────────────────────────────────────────────────┤
│ 1. Network Layer (Rate Limiting, CORS, Headers)            │
│ 2. Input Validation & Sanitization                         │
│ 3. Authentication & Authorization (JWT)                     │
│ 4. Data Access Layer (DAL) Security                        │
│ 5. Database Security (Parameterized Queries)               │
│ 6. Logging & Monitoring                                     │
└─────────────────────────────────────────────────────────────┘
```

## Security Features

### 1. Rate Limiting

**Protection Against**: Brute force attacks, API abuse, DDoS

**Implementation**:
- Global rate limiting: 100 requests per 15 minutes per IP
- Slow-down middleware: Progressive delays for repeated requests
- Configurable limits via environment variables
- Custom error responses with retry information

**Configuration**:
```env
RATE_LIMIT_WINDOW_MS=900000    # 15 minutes
RATE_LIMIT_MAX_REQUESTS=100    # Max requests per window
```

### 2. Input Validation & Sanitization

**Protection Against**: XSS, NoSQL injection, malformed data

**Layers**:
1. **Joi Validation**: Schema-based validation with strict types
2. **XSS Protection**: Sanitizes HTML/JavaScript in inputs
3. **NoSQL Injection Prevention**: Removes suspicious keys (`$`, `.`)
4. **Parameter Pollution Protection**: Prevents HTTP parameter pollution
5. **Input Sanitization**: Trims strings, removes suspicious patterns

**Example Validation**:
```typescript
const productSchema = Joi.object({
  name: Joi.string().trim().min(1).max(255).required(),
  price: Joi.number().positive().precision(2).required(),
  description: Joi.string().trim().min(1).required()
});
```

### 3. SQL Injection Prevention

**Protection Against**: SQL injection attacks

**Implementation**:
- **Parameterized Queries**: All database queries use Sequelize ORM
- **DAL Layer**: Abstraction layer with input validation
- **Operator Whitelisting**: Only safe Sequelize operators allowed
- **Query Validation**: Suspicious patterns detection

**Example Safe Query**:
```typescript
// Safe - uses parameterized query
await Product.findAll({
  where: {
    name: { [Op.like]: `%${searchTerm}%` }
  }
});
```

### 4. Authentication & Authorization

**Protection Against**: Unauthorized access, privilege escalation

**Features**:
- **JWT Tokens**: Secure token-based authentication
- **Role-Based Access Control**: Admin/Customer roles
- **Token Expiration**: Configurable token lifetime
- **Secure Headers**: Authorization header validation

**JWT Configuration**:
```env
JWT_SECRET=your-super-secure-secret-key-min-32-chars
JWT_EXPIRES_IN=24h
```

### 5. HTTP Security Headers

**Protection Against**: Clickjacking, MIME sniffing, XSS

**Headers Applied**:
- `X-Frame-Options: DENY`
- `X-Content-Type-Options: nosniff`
- `X-XSS-Protection: 1; mode=block`
- `Strict-Transport-Security: max-age=31536000`
- `Content-Security-Policy: default-src 'self'`
- `Referrer-Policy: same-origin`

### 6. CORS Protection

**Protection Against**: Cross-origin attacks

**Configuration**:
- Configurable allowed origins
- Restricted methods and headers
- Credentials handling control
- Preflight request support

```env
CORS_ORIGIN=https://yourdomain.com,https://admin.yourdomain.com
CORS_CREDENTIALS=true
```

### 7. Data Access Layer (DAL) Security

**Protection Against**: Direct database manipulation, unsafe queries

**Features**:
- **Input Validation**: All inputs validated before database operations
- **Query Limits**: Maximum result set sizes enforced
- **Safe Operators**: Only whitelisted Sequelize operators
- **Audit Logging**: All database operations logged

**Example DAL Validation**:
```typescript
private validateSearchInput(searchTerm: string): void {
  if (searchTerm.length > 100) {
    throw new Error('Search term too long');
  }
  
  const suspiciousPatterns = [/[<>'"]/, /javascript:/i, /script/i];
  if (suspiciousPatterns.some(pattern => pattern.test(searchTerm))) {
    throw new Error('Invalid search term detected');
  }
}
```

### 8. Request Size Validation

**Protection Against**: Large payload attacks, memory exhaustion

**Limits**:
- Maximum request size: 10MB (configurable)
- Maximum URL length: 2048 characters
- Maximum parameter length: 1000 characters
- Parameter count limits

### 9. Suspicious Activity Detection

**Protection Against**: Various attack patterns

**Detection Patterns**:
- SQL injection attempts
- XSS attempts
- Path traversal attempts
- Command injection attempts
- Script injection attempts

**Response**: Automatic request blocking with security event logging

### 10. Logging & Monitoring

**Security Event Logging**:
- Failed authentication attempts
- Rate limit violations
- Input validation failures
- Suspicious activity detection
- Database security events

**Log Format**:
```json
{
  "type": "SECURITY_EVENT",
  "event": "RATE_LIMIT_EXCEEDED",
  "ip": "192.168.1.1",
  "userAgent": "...",
  "path": "/api/v1/products",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

## Security Configuration

### Environment Variables

| Variable | Purpose | Default | Security Level |
|----------|---------|---------|----------------|
| `JWT_SECRET` | JWT signing key | N/A | **Critical** |
| `RATE_LIMIT_MAX_REQUESTS` | Rate limit threshold | 100 | High |
| `CORS_ORIGIN` | Allowed origins | * | High |
| `HELMET_CSP_ENABLED` | Content Security Policy | true | Medium |
| `LOG_SECURITY_EVENTS` | Security event logging | true | Medium |

### Production Security Checklist

- [ ] **JWT_SECRET**: Use a strong, random 32+ character secret
- [ ] **CORS_ORIGIN**: Restrict to specific domains (never use `*` in production)
- [ ] **HTTPS**: Always use HTTPS in production
- [ ] **Database**: Enable SSL for database connections
- [ ] **Rate Limits**: Adjust based on expected traffic patterns
- [ ] **Monitoring**: Set up security event monitoring and alerting
- [ ] **Updates**: Keep all dependencies updated
- [ ] **Audit**: Regular security audits and penetration testing

## API Security Testing

### Security Test Coverage

1. **Input Validation Tests**
   - XSS payload testing
   - SQL injection attempts
   - NoSQL injection attempts
   - Path traversal attempts

2. **Authentication Tests**
   - Invalid token handling
   - Expired token handling
   - Role-based access control

3. **Rate Limiting Tests**
   - Threshold validation
   - IP-based limiting
   - Bypass attempt detection

4. **Security Header Tests**
   - Presence of security headers
   - Proper header values
   - CORS policy enforcement

### Example Security Tests

```bash
# Test XSS protection
curl -X POST http://localhost:3000/api/v1/products \
  -H "Content-Type: application/json" \
  -d '{"name": "<script>alert(\"xss\")</script>"}'

# Test SQL injection protection
curl -X GET "http://localhost:3000/api/v1/products?name='; DROP TABLE products; --"

# Test rate limiting
for i in {1..101}; do
  curl http://localhost:3000/api/v1/products
done
```

## Security Incident Response

### Detection
- Monitor security event logs
- Set up alerts for suspicious patterns
- Regular security audit reports

### Response Process
1. **Immediate**: Block malicious IPs/patterns
2. **Investigation**: Analyze attack vectors and impact
3. **Mitigation**: Apply security patches/updates
4. **Recovery**: Restore services if compromised
5. **Review**: Update security measures based on lessons learned

## Security Best Practices

### For Developers

1. **Input Validation**: Always validate and sanitize user inputs
2. **Parameterized Queries**: Never use string concatenation for queries
3. **Principle of Least Privilege**: Grant minimum necessary permissions
4. **Error Handling**: Don't expose sensitive information in errors
5. **Logging**: Log security events but not sensitive data
6. **Dependencies**: Keep dependencies updated and audit regularly

### For Operations

1. **Environment Separation**: Use different secrets for different environments
2. **Secret Management**: Use secure secret management systems
3. **Network Security**: Implement firewalls and network segmentation
4. **Monitoring**: Set up comprehensive security monitoring
5. **Backup Security**: Secure and test backup systems
6. **Access Control**: Implement strong access controls for infrastructure

## Security Compliance

### Standards Compliance

- **OWASP Top 10**: Protection against all OWASP Top 10 vulnerabilities
- **GDPR**: Data protection and privacy measures
- **SOC 2**: Security controls for service organizations
- **ISO 27001**: Information security management standards

### Vulnerability Assessment

Regular security assessments should include:
- Static code analysis
- Dynamic application security testing (DAST)
- Dependency vulnerability scanning
- Penetration testing
- Security code reviews

## Contact

For security concerns or to report vulnerabilities:
- Email: security@yourcompany.com
- Responsible disclosure policy applies
- Security bug bounty program available
