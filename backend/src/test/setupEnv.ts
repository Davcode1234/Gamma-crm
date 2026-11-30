// Runs before every test file (jest "setupFiles" in package.json).
// Passport reads the secret when it is first imported, so it has to be set
// before any test imports a router.
process.env.JWT_SECRET = 'test-secret';
