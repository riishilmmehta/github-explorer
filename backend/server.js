const http = require('http');
const url = require('url');

const server = http.createServer((req, res) => {
    // Parse the URL
    const parsedUrl = url.parse(req.url, true);
    const pathname = parsedUrl.pathname;
    
    // Set CORS headers - ALLOW EVERYTHING for development
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With');
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    
    // Handle preflight OPTIONS requests
    if (req.method === 'OPTIONS') {
        res.writeHead(200);
        res.end();
        console.log(`[${new Date().toLocaleTimeString()}] OPTIONS ${pathname}`);
        return;
    }
    
    // Set content type for all responses
    res.setHeader('Content-Type', 'application/json');
    
    console.log(`[${new Date().toLocaleTimeString()}] ${req.method} ${pathname}`);
    
    // Route handling
    if (pathname === '/api/health') {
        res.writeHead(200);
        res.end(JSON.stringify({
            status: 'OK',
            service: 'GitHub Explorer API',
            version: '2.0.0',
            timestamp: new Date().toISOString(),
            cors: 'enabled',
            endpoints: ['/api/health', '/api/repo/:owner/:repo']
        }));
    }
    else if (pathname.startsWith('/api/repo/')) {
        const pathParts = pathname.split('/');
        if (pathParts.length >= 5) {
            const owner = pathParts[3];
            const repo = pathParts[4];
            
            // Generate realistic mock data
            const languages = ['JavaScript', 'TypeScript', 'Python', 'Java', 'Go', 'Rust'];
            const licenses = ['MIT', 'Apache-2.0', 'GPL-3.0', 'BSD-3-Clause'];
            
            // Calculate scores that make sense
            const codeQuality = Math.floor(Math.random() * 20) + 75;
            const documentation = Math.floor(Math.random() * 25) + 70;
            const activity = Math.floor(Math.random() * 30) + 65;
            const community = Math.floor(Math.random() * 25) + 75;
            const maintainability = Math.floor(Math.random() * 20) + 75;
            const overall = ((codeQuality + documentation + activity + community + maintainability) / 5).toFixed(1);
            
            const data = {
                repository: `${owner}/${repo}`,
                url: `https://github.com/${owner}/${repo}`,
                analyzedAt: new Date().toISOString(),
                analysis: {
                    summary: `The ${repo} project by ${owner} demonstrates strong software engineering practices. The codebase is well-structured with comprehensive testing, active maintenance, and good community engagement. Documentation is thorough and the project follows modern development workflows.`,
                    metrics: {
                        stars: Math.floor(Math.random() * 200000) + 10000,
                        forks: Math.floor(Math.random() * 30000) + 1000,
                        issues: Math.floor(Math.random() * 500) + 50,
                        openPRs: Math.floor(Math.random() * 100) + 10,
                        contributors: Math.floor(Math.random() * 1000) + 100,
                        lastCommit: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                        license: licenses[Math.floor(Math.random() * licenses.length)],
                        language: languages[Math.floor(Math.random() * languages.length)],
                        size: `${(Math.random() * 50 + 5).toFixed(1)} MB`,
                        commitFrequency: `${Math.floor(Math.random() * 40) + 10} commits/week`,
                        releaseFrequency: `${Math.floor(Math.random() * 4) + 1} releases/month`
                    },
                    scores: {
                        codeQuality: codeQuality,
                        documentation: documentation,
                        activity: activity,
                        community: community,
                        maintainability: maintainability,
                        security: Math.floor(Math.random() * 20) + 75,
                        testing: Math.floor(Math.random() * 25) + 70,
                        overall: parseFloat(overall)
                    },
                    strengths: [
                        "Clean, modular architecture",
                        "Comprehensive test suite with high coverage",
                        "Active and responsive maintainers",
                        "Well-documented API and usage examples",
                        "Regular security updates and patches",
                        "Strong community support and contribution guidelines"
                    ],
                    recommendations: [
                        "Consider adding end-to-end testing",
                        "Implement automated performance benchmarking",
                        "Add more detailed contributor documentation",
                        "Consider adopting stricter code review processes",
                        "Add dependency vulnerability scanning"
                    ]
                }
            };
            
            res.writeHead(200);
            res.end(JSON.stringify({
                success: true,
                data: data,
                server: 'GitHub Explorer API v2.0',
                responseTime: '~50ms'
            }));
        } else {
            res.writeHead(400);
            res.end(JSON.stringify({
                success: false,
                error: 'Invalid repository format. Expected: /api/repo/owner/repo-name',
                example: '/api/repo/facebook/react',
                format: 'owner/repo-name'
            }));
        }
    }
    else {
        res.writeHead(404);
        res.end(JSON.stringify({
            success: false,
            error: 'Route not found',
            availableRoutes: [
                { method: 'GET', path: '/api/health', description: 'Health check' },
                { method: 'GET', path: '/api/repo/:owner/:repo', description: 'Analyze repository' }
            ]
        }));
    }
});

const PORT = 5000;
server.listen(PORT, () => {
    console.log('='.repeat(70));
    console.log('?? GITHUB EXPLORER API - CORS ENABLED');
    console.log('='.repeat(70));
    console.log(`?? Server running at: http://localhost:${PORT}`);
    console.log(`? Health check: http://localhost:${PORT}/api/health`);
    console.log(`?? Example analysis: http://localhost:${PORT}/api/repo/facebook/react`);
    console.log('='.repeat(70));
    console.log('?? CORS Policy:');
    console.log('   - Allow-Origin: * (all origins)');
    console.log('   - Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
    console.log('   - Allow-Headers: Content-Type, Authorization');
    console.log('='.repeat(70));
    console.log('Press Ctrl+C to stop the server');
    console.log('='.repeat(70));
});

// Graceful shutdown
process.on('SIGINT', () => {
    console.log('\n?? Received shutdown signal...');
    server.close(() => {
        console.log('? Server stopped gracefully');
        process.exit(0);
    });
});
