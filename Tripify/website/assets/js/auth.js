// Simple localStorage-based auth for static site
(function() {
    const AUTH_KEY = 'tripify_user';

    function getUser() {
        try {
            return JSON.parse(localStorage.getItem(AUTH_KEY) || 'null');
        } catch (_) {
            return null;
        }
    }

    function setUser(user) {
        localStorage.setItem(AUTH_KEY, JSON.stringify(user));
    }

    function clearUser() {
        localStorage.removeItem(AUTH_KEY);
    }

    function updateAuthNav() {
        const authNav = document.getElementById('authNav');
        if (!authNav) return;
        const user = getUser();
        if (user) {
            authNav.innerHTML = `<button id="logoutBtn" class="btn btn-secondary" style="padding: 8px 16px;">Logout</button>`;
            const btn = document.getElementById('logoutBtn');
            if (btn) {
                btn.addEventListener('click', () => {
                    clearUser();
                    window.location.href = 'index.html';
                });
            }
        } else {
            authNav.innerHTML = `<a href="login.html" class="nav-link">Login</a>`;
        }
    }

    function handleSignup(e) {
        e.preventDefault();
        const name = document.getElementById('name')?.value.trim();
        const email = document.getElementById('email')?.value.trim().toLowerCase();
        const password = document.getElementById('password')?.value;
        const confirmPassword = document.getElementById('confirmPassword')?.value;
        if (!name || !email || !password || !confirmPassword) return;
        if (password !== confirmPassword) {
            window.tripifyApp?.showNotification('Passwords do not match', 'error');
            return;
        }
        // Store a pseudo user; NEVER for production
        setUser({ name, email, createdAt: new Date().toISOString() });
        window.tripifyApp?.showNotification('Account created. Welcome to Tripify-AI!');
        const redirect = new URLSearchParams(window.location.search).get('redirect') || 'index.html';
        window.location.href = redirect;
    }

    function handleLogin(e) {
        e.preventDefault();
        const email = document.getElementById('email')?.value.trim().toLowerCase();
        const password = document.getElementById('password')?.value;
        if (!email || !password) return;
        // For this static demo, accept any non-empty values
        const name = email.split('@')[0];
        setUser({ name, email, lastLoginAt: new Date().toISOString() });
        window.tripifyApp?.showNotification('Logged in successfully');
        const redirect = new URLSearchParams(window.location.search).get('redirect') || 'index.html';
        window.location.href = redirect;
    }

    function personalize() {
        const user = getUser();
        const profileAnchors = document.querySelectorAll('[data-requires-auth]');
        profileAnchors.forEach(el => {
            el.style.display = user ? '' : 'none';
        });
    }

    document.addEventListener('DOMContentLoaded', () => {
        updateAuthNav();
        personalize();

        const signupForm = document.getElementById('signupForm');
        if (signupForm) signupForm.addEventListener('submit', handleSignup);

        const loginForm = document.getElementById('loginForm');
        if (loginForm) loginForm.addEventListener('submit', handleLogin);
    });
})();


