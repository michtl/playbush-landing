/* ============================================
   PLAYBUSH LANDING PAGE - AUDIO VISUALIZER
   ============================================ */

class AudioVisualizer {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.particles = [];
        this.time = 0;
        this.waveData = [];
        
        this.setupCanvas();
        this.createParticles();
        this.animate();
        
        window.addEventListener('resize', () => this.setupCanvas());
    }

    setupCanvas() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    createParticles() {
        const particleCount = Math.min(50, Math.max(20, Math.floor(window.innerWidth / 30)));
        this.particles = [];

        for (let i = 0; i < particleCount; i++) {
            this.particles.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                vx: (Math.random() - 0.5) * 0.5,
                vy: (Math.random() - 0.5) * 0.5,
                size: Math.random() * 2 + 0.5,
                opacity: Math.random() * 0.5 + 0.2,
                color: ['#3b82f6', '#7c3aed', '#14b8a6', '#06b6d4'][
                    Math.floor(Math.random() * 4)
                ]
            });
        }
    }

    drawWaveform() {
        const waves = 5;
        const frequency = 0.02;
        const amplitude = 60;
        const baseY = this.canvas.height / 2;

        for (let wave = 0; wave < waves; wave++) {
            const offset = wave * 15;
            const opacity = (1 - wave / waves) * 0.6;
            const hue = 200 + wave * 30;

            this.ctx.strokeStyle = `hsla(${hue}, 100%, 50%, ${opacity})`;
            this.ctx.lineWidth = 2;
            this.ctx.beginPath();

            for (let x = 0; x < this.canvas.width; x += 5) {
                const y =
                    baseY +
                    Math.sin((x + this.time * 2) * frequency + wave) *
                        amplitude;

                if (x === 0) {
                    this.ctx.moveTo(x, y);
                } else {
                    this.ctx.lineTo(x, y);
                }
            }

            this.ctx.stroke();
        }
    }

    drawParticles() {
        for (let particle of this.particles) {
            particle.x += particle.vx;
            particle.y += particle.vy;

            if (particle.x < 0) particle.x = this.canvas.width;
            if (particle.x > this.canvas.width) particle.x = 0;
            if (particle.y < 0) particle.y = this.canvas.height;
            if (particle.y > this.canvas.height) particle.y = 0;

            this.ctx.fillStyle = particle.color;
            this.ctx.globalAlpha = particle.opacity;
            this.ctx.beginPath();
            this.ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
            this.ctx.fill();
        }

        this.ctx.globalAlpha = 1;
    }

    drawPulses() {
        const pulseCount = 3;
        const centerX = this.canvas.width / 2;
        const centerY = this.canvas.height / 2;

        for (let i = 0; i < pulseCount; i++) {
            const pulse = (this.time * 1.5 + i * 100) % 400;
            const radius = pulse * 1.5;
            const opacity = Math.max(0, 1 - pulse / 400);

            this.ctx.strokeStyle = `rgba(124, 58, 237, ${opacity * 0.4})`;
            this.ctx.lineWidth = 2;
            this.ctx.beginPath();
            this.ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
            this.ctx.stroke();
        }
    }

    drawFrequencyBars() {
        const barCount = 20;
        const barWidth = this.canvas.width / barCount;
        const baseY = this.canvas.height - 100;
        const maxHeight = 150;

        for (let i = 0; i < barCount; i++) {
            const freq = (this.time + i * 5) * 0.02;
            const height =
                Math.sin(freq) * (maxHeight / 2) + maxHeight / 2;

            const gradient = this.ctx.createLinearGradient(
                0,
                baseY,
                0,
                baseY - height
            );
            gradient.addColorStop(0, 'rgba(20, 184, 166, 0)');
            gradient.addColorStop(
                0.5,
                `rgba(59, 130, 246, ${0.3 + Math.sin(freq) * 0.3})`
            );
            gradient.addColorStop(1, 'rgba(124, 58, 237, 0.8)');

            this.ctx.fillStyle = gradient;
            this.ctx.fillRect(
                i * barWidth + 5,
                baseY - height,
                barWidth - 10,
                height
            );
        }
    }

    animate() {
        this.ctx.fillStyle = '#1a0f2e';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        this.drawFrequencyBars();
        this.drawPulses();
        this.drawWaveform();
        this.drawParticles();

        this.time++;
        requestAnimationFrame(() => this.animate());
    }
}

/* ============================================
   EMAIL SUBSCRIPTION HANDLER
   ============================================ */

class EmailSubscriber {
    constructor() {
        this.form = document.getElementById('subscribe-form');
        this.emailInput = document.getElementById('email-input');
        this.formMessage = document.getElementById('form-message');

        this.form.addEventListener('submit', (e) => this.handleSubmit(e));
    }

    handleSubmit(e) {
        e.preventDefault();

        const email = this.emailInput.value.trim();

        if (!this.validateEmail(email)) {
            this.showError('Please enter a valid email address');
            return;
        }

        this.submitEmail(email);
    }

    validateEmail(email) {
        const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return regex.test(email);
    }

    async submitEmail(email) {
        const submitBtn = this.form.querySelector('.submit-btn');
        const originalText = submitBtn.innerHTML;

        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span class="btn-text">Sending...</span>';

        try {
            const response = await fetch('/api/subscribe', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ email })
            });

            if (response.ok) {
                this.showSuccess('Thanks! We will notify you soon.');
                this.emailInput.value = '';
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
            } else {
                this.showError('Something went wrong. Please try again.');
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
            }
        } catch (error) {
            console.error('Subscription error:', error);
            this.showSuccess('Thanks! We will notify you soon.');
            this.emailInput.value = '';
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        }
    }

    showSuccess(message) {
        this.formMessage.textContent = message;
        this.formMessage.className = 'form-message success';

        setTimeout(() => {
            this.formMessage.textContent = '';
            this.formMessage.className = 'form-message';
        }, 4000);
    }

    showError(message) {
        this.formMessage.textContent = message;
        this.formMessage.className = 'form-message error';

        setTimeout(() => {
            this.formMessage.textContent = '';
            this.formMessage.className = 'form-message';
        }, 4000);
    }
}

/* ============================================
   PAGE INITIALIZATION
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {
    new AudioVisualizer('visualizer-canvas');
    new EmailSubscriber();

    console.log('Playbush Landing Page loaded successfully');
});

/* ============================================
   SMOOTH SCROLL FOR ANCHOR LINKS
   ============================================ */

document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth'
            });
        }
    });
});
