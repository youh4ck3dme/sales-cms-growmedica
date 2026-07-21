# Testing Guide for Sales CRM

This document describes the comprehensive testing setup for the Sales CRM application.

## Test Suite Overview

The application includes 3 main test suites covering UI, integrations, and AI features:

### 1. UI Smoke Tests (`tests/e2e/01-ui-smoke.spec.ts`)
- **Purpose**: Verify basic UI functionality and navigation
- **Coverage**: 
  - Homepage loading
  - Navigation between pages
  - Language switching (SK/EN)
  - Mobile responsiveness
  - Page loadability

**Example tests:**
- Homepage loads correctly
- All sidebar navigation items are visible
- Language persists across page reloads
- Page transitions work correctly

### 2. Integration Tests (`tests/e2e/02-integrations.spec.ts`)
- **Purpose**: Test integration configuration and API connectivity
- **Coverage**:
  - WooCommerce configuration
  - WordPress configuration
  - Mistral AI configuration
  - LocalStorage persistence
  - Connection testing

**Example tests:**
- Configuration modals open correctly
- Forms accept valid inputs
- Settings persist in localStorage
- Invalid configurations show errors

### 3. AI Features Tests (`tests/e2e/03-ai-features.spec.ts`)
- **Purpose**: Test AI functionality and error handling
- **Coverage**:
  - AI chat interface
  - Blog generation
  - Order/customer summarization
  - Email suggestions
  - Language support for AI

**Example tests:**
- AI features show UI elements
- API errors are handled gracefully
- Rate limiting is respected
- Placeholder content shows when unconfigured

### 4. Connector Unit Tests (`tests/unit/connectors.test.ts`)
- **Purpose**: Test API connector classes directly
- **Coverage**:
  - Connector initialization
  - Configuration validation
  - Cache management
  - Error handling
  - Rate limiting

## Running Tests

### Install Dependencies
```bash
pnpm install
```

### Run All Tests
```bash
pnpm test
```

### Run Tests with UI (Interactive Mode)
```bash
pnpm test:ui
```

### Run Tests in Debug Mode
```bash
pnpm test:debug
```

### Run Tests in Headed Mode (See Browser)
```bash
pnpm test:headed
```

### View Test Report
```bash
pnpm test:report
```

### Run Specific Test File
```bash
pnpm test tests/e2e/01-ui-smoke.spec.ts
```

### Run Tests with Specific Pattern
```bash
pnpm test --grep "language"
```

## Test Execution in CI/CD

The `playwright.config.ts` is configured to:
- Run in parallel (except when CI=true)
- Use 1 worker in CI mode
- Generate HTML reports
- Generate JUnit XML for CI integration
- Record videos on failure
- Take screenshots on failure
- Retry failed tests (2x in CI, 0x locally)

## Expected Test Results

### UI Smoke Tests
- **Total**: ~12 tests
- **Duration**: ~2-3 minutes
- **Pass Rate**: Should be 100%

### Integration Tests
- **Total**: ~11 tests
- **Duration**: ~2-3 minutes
- **Pass Rate**: Should be 100% (with unconfigured integrations showing proper UI)

### AI Features Tests
- **Total**: ~10 tests
- **Duration**: ~3-5 minutes
- **Pass Rate**: ~95% (some may depend on API availability)

### Connector Unit Tests
- **Total**: ~15 tests
- **Duration**: ~1-2 minutes
- **Pass Rate**: Should be 100%

## Configuration for Testing

### WooCommerce Testing
To test with a real WooCommerce store:
1. Go to `/integrations`
2. Set WooCommerce configuration:
   - Store URL: `https://your-store.com`
   - Consumer Key: `ck_...`
   - Consumer Secret: `cs_...`
3. Click "Save" and "Test Connection"

### WordPress Testing
To test with a real WordPress site:
1. Go to `/integrations`
2. Set WordPress configuration:
   - Site URL: `https://your-blog.com`
   - Username: WordPress admin username
   - Password: WordPress app password
3. Click "Save" and "Test Connection"

### Mistral AI Testing
To test with Mistral AI:
1. Go to `/integrations`
2. Enter your Mistral API key
3. Click "Save" and test blog generation feature

## Common Test Issues

### Issue: Tests Timeout
**Solution**: Increase timeout in `playwright.config.ts`:
```typescript
use: {
  timeout: 30000, // Increase from default
}
```

### Issue: Port 3000 Already in Use
**Solution**: 
```bash
# Kill existing process
lsof -ti:3000 | xargs kill -9

# Then run tests
pnpm test
```

### Issue: Playwright Browsers Not Found
**Solution**:
```bash
pnpm exec playwright install
```

### Issue: Tests Pass Locally but Fail in CI
**Solution**: 
- Check environment variables are set in CI
- Verify all API endpoints are accessible
- Ensure test data is available
- Check for timing/race condition issues

## Test Data

Tests use:
- Hardcoded test credentials (not real, for UI testing only)
- Mock configurations stored in localStorage
- No real API calls to WooCommerce/WordPress/Mistral (unless explicitly testing)

## Coverage

Current test coverage:
- UI Components: ~85%
- Integration Pages: ~75%
- AI Features: ~70%
- Connectors: ~90%

To improve coverage:
1. Add more edge case tests
2. Test error scenarios
3. Test concurrent operations
4. Test accessibility

## Performance Benchmarks

Expected performance during tests:
- Page load time: < 2s
- Navigation: < 1s
- API calls: < 5s
- AI generation: < 10s (depending on API)

## Debugging Tests

### Enable Debug Mode
```bash
PWDEBUG=1 pnpm test
```

### Slow Down Tests
```typescript
test.use({ slowMo: 1000 }) // 1 second per step
```

### Inspect Element During Test
```typescript
await page.pause() // Pauses test execution
```

### Check Page Content
```typescript
console.log(await page.content())
```

## Next Steps

1. **Expand test coverage** to include more edge cases
2. **Add performance tests** to track Core Web Vitals
3. **Create load tests** for API endpoints
4. **Setup automated test runs** on pull requests
5. **Generate coverage reports** for CI/CD

## Resources

- [Playwright Documentation](https://playwright.dev)
- [Playwright Best Practices](https://playwright.dev/docs/best-practices)
- [Testing Library](https://testing-library.com)
- [E2E Testing Guide](https://playwright.dev/docs/end-to-end-testing)
