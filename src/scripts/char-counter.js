export function initCharCounter() {
    // ========== Platform Data ==========
    const platforms = [
        { id: 'twitter', name: 'Twitter / X', type: 'Post', limit: 280, icon: '𝕏' },
        { id: 'threads', name: 'Threads', type: 'Post', limit: 500, icon: '@' },
        { id: 'pinterest', name: 'Pinterest', type: 'Pin Description', limit: 500, icon: '📌' },
        { id: 'instagram', name: 'Instagram', type: 'Caption', limit: 2200, icon: '📷' },
        { id: 'tiktok', name: 'TikTok', type: 'Caption', limit: 2200, icon: '🎵' },
        { id: 'linkedin', name: 'LinkedIn', type: 'Post', limit: 3000, icon: 'in' },
        { id: 'youtube', name: 'YouTube', type: 'Description', limit: 5000, icon: '▶️' },
        { id: 'facebook', name: 'Facebook', type: 'Post', limit: 63206, icon: 'f' }
    ];

    // ========== DOM Elements ==========
    const textInput = document.getElementById('textInput');
    const platformsGrid = document.getElementById('platformsGrid');
    const charCount = document.getElementById('charCount');
    const wordCount = document.getElementById('wordCount');
    const readTime = document.getElementById('readTime');
    const copyBtn = document.getElementById('copyBtn');
    const clearBtn = document.getElementById('clearBtn');
    const toast = document.getElementById('toast');

    if (!textInput || !platformsGrid) return; // Guard clause

    // ========== Initialize Platform Cards ==========
    function createPlatformCards() {
        platformsGrid.innerHTML = ''; // Clear existing
        platforms.forEach(platform => {
            const card = document.createElement('div');
            card.className = 'platform-card safe';
            card.id = `card-${platform.id}`;

            card.innerHTML = `
          <div class="platform-header">
            <div class="platform-icon ${platform.id}">${platform.icon}</div>
            <div>
              <div class="platform-name">${platform.name}</div>
              <div class="platform-type">${platform.type}</div>
            </div>
          </div>
          <div class="count-display">
            <span class="remaining safe" id="remaining-${platform.id}">${platform.limit.toLocaleString()}</span>
            <span class="limit">/ ${platform.limit.toLocaleString()}</span>
          </div>
          <div class="progress-container">
            <div class="progress-bar safe" id="progress-${platform.id}"></div>
          </div>
          <div class="status-message safe" id="status-${platform.id}">
            ✓ Ready to post
          </div>
        `;

            platformsGrid.appendChild(card);
        });
    }

    // ========== Update All Counts ==========
    function updateCounts() {
        const text = textInput.value;
        const length = text.length;

        // Update basic stats
        charCount.textContent = length.toLocaleString();

        // Word count (split by whitespace, filter empty)
        const words = text.trim() ? text.trim().split(/\s+/).length : 0;
        wordCount.textContent = words.toLocaleString();

        // Reading time (average 200 words per minute)
        const minutes = words / 200;
        if (minutes < 1) {
            readTime.textContent = `${Math.ceil(minutes * 60)} sec`;
        } else {
            readTime.textContent = `${Math.ceil(minutes)} min`;
        }

        // Update each platform
        platforms.forEach(platform => {
            const remaining = platform.limit - length;
            const percentage = (length / platform.limit) * 100;

            // Determine status
            let status;
            if (percentage >= 100) {
                status = 'danger';
            } else if (percentage >= 80) {
                status = 'warning';
            } else {
                status = 'safe';
            }

            // Update card class
            const card = document.getElementById(`card-${platform.id}`);
            if (card) card.className = `platform-card ${status}`;

            // Update remaining count
            const remainingEl = document.getElementById(`remaining-${platform.id}`);
            if (remainingEl) {
                remainingEl.textContent = remaining.toLocaleString();
                remainingEl.className = `remaining ${status}`;
            }

            // Update progress bar
            const progressBar = document.getElementById(`progress-${platform.id}`);
            if (progressBar) {
                progressBar.style.width = `${Math.min(percentage, 100)}%`;
                progressBar.className = `progress-bar ${status}`;
            }

            // Update status message
            const statusEl = document.getElementById(`status-${platform.id}`);
            if (statusEl) {
                if (status === 'danger') {
                    const over = length - platform.limit;
                    statusEl.innerHTML = `⚠️ ${over.toLocaleString()} characters over limit`;
                } else if (status === 'warning') {
                    statusEl.innerHTML = `⚡ ${remaining.toLocaleString()} characters left`;
                } else {
                    statusEl.innerHTML = `✓ Ready to post`;
                }
                statusEl.className = `status-message ${status}`;
            }
        });
    }

    // ========== Show Toast ==========
    function showToast(message, type = 'success') {
        toast.textContent = message;
        toast.className = `toast ${type} show`;

        setTimeout(() => {
            toast.className = 'toast';
        }, 2500);
    }

    // ========== Copy to Clipboard ==========
    async function copyText() {
        const text = textInput.value;

        if (!text.trim()) {
            showToast('⚠️ Nothing to copy!', 'warning');
            return;
        }

        try {
            await navigator.clipboard.writeText(text);
            showToast('✅ Copied to clipboard!', 'success');
        } catch (err) {
            // Fallback for older browsers
            textInput.select();
            document.execCommand('copy');
            showToast('✅ Copied to clipboard!', 'success');
        }
    }

    // ========== Clear Text ==========
    function clearText() {
        textInput.value = '';
        updateCounts();
        textInput.focus();
    }

    // ========== Event Listeners ==========
    textInput.addEventListener('input', updateCounts);
    copyBtn.addEventListener('click', copyText);
    clearBtn.addEventListener('click', clearText);

    // ========== Keyboard Shortcuts ==========
    document.addEventListener('keydown', (e) => {
        // Ctrl/Cmd + Shift + C = Copy
        if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'C') {
            e.preventDefault();
            copyText();
        }
        // Escape = Clear
        if (e.key === 'Escape' && document.activeElement === textInput) {
            clearText();
        }
    });

    // ========== Initialize ==========
    createPlatformCards();
    updateCounts();
    textInput.focus();
}

// Run immediately if document is ready, or wait
// In Astro, scripts in body usually run after parsing, but DOMContentLoaded is safer
// document.addEventListener('DOMContentLoaded', initCharCounter);
// Better yet, just export it and call it from the astro page script tag
