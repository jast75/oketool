export function initSRTShifter() {
    // State
    let originalContent = '';
    let parsedSubtitles = [];
    let isDelay = true;
    let previewMode = 'modified';

    // DOM Elements
    const dropZone = document.getElementById('dropZone');
    const fileInput = document.getElementById('fileInput');
    const fileInfo = document.getElementById('fileInfo');
    const fileName = document.getElementById('fileName');
    const fileMeta = document.getElementById('fileMeta');
    const removeFileBtn = document.getElementById('removeFile');
    const shiftSecondsInput = document.getElementById('shiftSeconds');
    const delayBtn = document.getElementById('delayBtn');
    const advanceBtn = document.getElementById('advanceBtn');
    const previewContainer = document.getElementById('previewContainer');
    const previewBox = document.getElementById('previewBox');
    const stats = document.getElementById('stats');
    const downloadBtn = document.getElementById('downloadBtn');
    const resetBtn = document.getElementById('resetBtn');
    const quickButtons = document.querySelectorAll('.quick-btn');
    const previewToggles = document.querySelectorAll('.preview-toggle button');

    // Toast Elements
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toastMessage');

    if (!dropZone || !fileInput) return; // Guard clause

    // Parse SRT timestamp to milliseconds
    function parseTimestamp(timestamp) {
        const regex = /(\d{2}):(\d{2}):(\d{2})[,.](\d{3})/;
        const match = timestamp.match(regex);
        if (!match) return 0;

        const hours = parseInt(match[1]);
        const minutes = parseInt(match[2]);
        const seconds = parseInt(match[3]);
        const milliseconds = parseInt(match[4]);

        return (hours * 3600 + minutes * 60 + seconds) * 1000 + milliseconds;
    }

    // Convert milliseconds to SRT timestamp
    function formatTimestamp(ms) {
        if (ms < 0) ms = 0;

        const hours = Math.floor(ms / 3600000);
        ms %= 3600000;
        const minutes = Math.floor(ms / 60000);
        ms %= 60000;
        const seconds = Math.floor(ms / 1000);
        const milliseconds = ms % 1000;

        return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')},${String(milliseconds).padStart(3, '0')}`;
    }

    // Parse SRT content
    function parseSRT(content) {
        const subtitles = [];
        const blocks = content.trim().split(/\n\s*\n/);

        for (const block of blocks) {
            const lines = block.trim().split('\n');
            if (lines.length < 3) continue;

            const index = parseInt(lines[0]);
            const timeLine = lines[1];
            const timeMatch = timeLine.match(/(.+?)\s*-->\s*(.+)/);

            if (!timeMatch) continue;

            const startTime = timeMatch[1].trim();
            const endTime = timeMatch[2].trim();
            const text = lines.slice(2).join('\n');

            subtitles.push({
                index,
                startTime,
                endTime,
                startMs: parseTimestamp(startTime),
                endMs: parseTimestamp(endTime),
                text
            });
        }

        return subtitles;
    }

    // Shift subtitles
    function shiftSubtitles(subtitles, shiftMs) {
        return subtitles.map(sub => ({
            ...sub,
            shiftedStartMs: Math.max(0, sub.startMs + shiftMs),
            shiftedEndMs: Math.max(0, sub.endMs + shiftMs),
            shiftedStartTime: formatTimestamp(Math.max(0, sub.startMs + shiftMs)),
            shiftedEndTime: formatTimestamp(Math.max(0, sub.endMs + shiftMs))
        }));
    }

    // Generate SRT content
    function generateSRT(subtitles) {
        return subtitles.map(sub =>
            `${sub.index}\n${sub.shiftedStartTime} --> ${sub.shiftedEndTime}\n${sub.text}`
        ).join('\n\n');
    }

    // Get current shift in milliseconds
    function getCurrentShiftMs() {
        const seconds = parseFloat(shiftSecondsInput.value) || 0;
        return isDelay ? seconds * 1000 : -seconds * 1000;
    }

    // Update preview
    function updatePreview() {
        if (parsedSubtitles.length === 0) return;

        const shiftMs = getCurrentShiftMs();
        const shifted = shiftSubtitles(parsedSubtitles, shiftMs);

        // Update stats
        document.getElementById('statSubtitles').textContent = parsedSubtitles.length;

        const lastSub = shifted[shifted.length - 1];
        const duration = lastSub.shiftedEndMs;
        const hours = Math.floor(duration / 3600000);
        const minutes = Math.floor((duration % 3600000) / 60000);
        const seconds = Math.floor((duration % 60000) / 1000);
        document.getElementById('statDuration').textContent =
            `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

        const shiftSeconds = shiftMs / 1000;
        document.getElementById('statShift').textContent =
            (shiftSeconds >= 0 ? '+' : '') + shiftSeconds.toFixed(1) + 's';

        // Render preview (first 10 subtitles)
        const previewSubs = shifted.slice(0, 10);
        let html = '';

        if (previewMode === 'original') {
            html = previewSubs.map(sub => `
                <div class="subtitle-block">
                    <div class="index">${sub.index}</div>
                    <div class="timestamp">${sub.startTime} --> ${sub.endTime}</div>
                    <div class="text">${escapeHtml(sub.text)}</div>
                </div>
            `).join('');
        } else if (previewMode === 'modified') {
            html = previewSubs.map(sub => `
                <div class="subtitle-block">
                    <div class="index">${sub.index}</div>
                    <div class="timestamp">${sub.shiftedStartTime} --> ${sub.shiftedEndTime}</div>
                    <div class="text">${escapeHtml(sub.text)}</div>
                </div>
            `).join('');
        } else {
            html = previewSubs.map(sub => `
                <div class="subtitle-block">
                    <div class="index">${sub.index}</div>
                    <div>
                        <span class="old-time">${sub.startTime} --> ${sub.endTime}</span>
                        <span class="new-time">${sub.shiftedStartTime} --> ${sub.shiftedEndTime}</span>
                    </div>
                    <div class="text">${escapeHtml(sub.text)}</div>
                </div>
            `).join('');
        }

        previewBox.innerHTML = html;
    }

    // Escape HTML
    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // Show toast
    function showToast(message, type = 'success') {
        toast.className = 'toast ' + type;
        toastMessage.textContent = message;
        toast.classList.add('show');

        setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    }

    // Handle file selection
    function handleFile(file) {
        if (!file.name.endsWith('.srt')) {
            showToast('Please upload an SRT file', 'error');
            return;
        }

        if (file.size > 10 * 1024 * 1024) {
            showToast('File too large (max 10MB)', 'error');
            return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
            originalContent = e.target.result;
            parsedSubtitles = parseSRT(originalContent);

            if (parsedSubtitles.length === 0) {
                showToast('Could not parse SRT file', 'error');
                return;
            }

            // Update UI
            fileName.textContent = file.name;
            fileMeta.textContent = `${parsedSubtitles.length} subtitles • ${(file.size / 1024).toFixed(1)} KB`;
            fileInfo.classList.add('show');
            previewContainer.style.display = 'block';
            stats.style.display = 'grid';
            downloadBtn.disabled = false;

            updatePreview();
            showToast(`Loaded ${parsedSubtitles.length} subtitles`);
        };
        reader.readAsText(file);
    }

    // Download file
    function downloadFile() {
        if (parsedSubtitles.length === 0) return;

        const shiftMs = getCurrentShiftMs();
        const shifted = shiftSubtitles(parsedSubtitles, shiftMs);
        const content = generateSRT(shifted);

        const blob = new Blob([content], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = fileName.textContent.replace('.srt', '_synced.srt');
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        showToast('Downloaded successfully!');
    }

    // Reset
    function reset() {
        originalContent = '';
        parsedSubtitles = [];
        fileInput.value = '';
        shiftSecondsInput.value = '0';
        fileInfo.classList.remove('show');
        previewContainer.style.display = 'none';
        stats.style.display = 'none';
        downloadBtn.disabled = true;
        isDelay = true;
        delayBtn.classList.add('active');
        advanceBtn.classList.remove('active');
    }

    // Event Listeners
    dropZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropZone.classList.add('drag-over');
    });

    dropZone.addEventListener('dragleave', () => {
        dropZone.classList.remove('drag-over');
    });

    dropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropZone.classList.remove('drag-over');
        const file = e.dataTransfer.files[0];
        if (file) handleFile(file);
    });

    fileInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) handleFile(file);
    });

    removeFileBtn.addEventListener('click', reset);
    resetBtn.addEventListener('click', reset);
    downloadBtn.addEventListener('click', downloadFile);

    shiftSecondsInput.addEventListener('input', updatePreview);

    delayBtn.addEventListener('click', () => {
        isDelay = true;
        delayBtn.classList.add('active');
        advanceBtn.classList.remove('active');
        updatePreview();
    });

    advanceBtn.addEventListener('click', () => {
        isDelay = false;
        advanceBtn.classList.add('active');
        delayBtn.classList.remove('active');
        updatePreview();
    });

    quickButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const value = parseFloat(btn.dataset.value);
            if (value < 0) {
                isDelay = false;
                advanceBtn.classList.add('active');
                delayBtn.classList.remove('active');
                shiftSecondsInput.value = Math.abs(value);
            } else {
                isDelay = true;
                delayBtn.classList.add('active');
                advanceBtn.classList.remove('active');
                shiftSecondsInput.value = value;
            }
            updatePreview();
        });
    });

    const showOriginal = document.getElementById('showOriginal');
    if (showOriginal) {
        showOriginal.addEventListener('click', () => {
            previewMode = 'original';
            previewToggles.forEach(b => b.classList.remove('active'));
            showOriginal.classList.add('active');
            updatePreview();
        });
    }

    const showModified = document.getElementById('showModified');
    if (showModified) {
        showModified.addEventListener('click', () => {
            previewMode = 'modified';
            previewToggles.forEach(b => b.classList.remove('active'));
            showModified.classList.add('active');
            updatePreview();
        });
    }

    const showComparison = document.getElementById('showComparison');
    if (showComparison) {
        showComparison.addEventListener('click', () => {
            previewMode = 'comparison';
            previewToggles.forEach(b => b.classList.remove('active'));
            showComparison.classList.add('active');
            updatePreview();
        });
    }

    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        if (e.ctrlKey || e.metaKey) {
            if (e.key === 's') {
                e.preventDefault();
                if (!downloadBtn.disabled) downloadFile();
            }
        }
    });
}
