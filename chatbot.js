/* ============================================
   CROSSBOT - CHATBOT LOGIC & AI ENGINE
   A rule-based + lightweight NLP chatbot
   ============================================ */

class CrossBot {
    constructor() {
        // Initialize DOM elements
        this.chatMessages = document.getElementById('chat-messages');
        this.userInput = document.getElementById('user-input');
        this.sendBtn = document.getElementById('send-btn');
        this.chatbotToggle = document.getElementById('chatbot-toggle');
        this.closeBtn = document.getElementById('close-chat-btn');
        this.chatbotContainer = document.getElementById('chatbot-widget');

        // Bot state
        this.isOpen = false;
        this.conversationHistory = [];

        // Initialize event listeners
        this.initializeEventListeners();

        // Show greeting on load
        this.showGreeting();
    }

    /**
     * Initialize all event listeners
     */
    initializeEventListeners() {
        // Toggle chat window
        this.chatbotToggle.addEventListener('click', () => this.toggleChat());
        this.closeBtn.addEventListener('click', () => this.toggleChat());

        // Send message on button click
        this.sendBtn.addEventListener('click', () => this.handleSendMessage());

        // Send message on Enter key
        this.userInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                this.handleSendMessage();
            }
        });
    }

    /**
     * Toggle chat window visibility
     */
    toggleChat() {
        this.isOpen = !this.isOpen;
        
        if (this.isOpen) {
            this.chatbotContainer.classList.add('visible');
            this.chatbotToggle.classList.add('hidden');
            this.userInput.focus();
        } else {
            this.chatbotContainer.classList.remove('visible');
            this.chatbotToggle.classList.remove('hidden');
        }
    }

    /**
     * Show greeting message when chat opens
     */
    showGreeting() {
        const greeting = "Hi there! 👋 I'm CrossBot, your AI assistant for CrossFix. I can help you with:\n\n• Creating jobs\n• Checking job status\n• FAQs and privacy information\n• Navigation help\n\nWhat can I help you with today?";
        this.addMessage(greeting, 'bot');
    }

    /**
     * Handle user message sending
     */
    handleSendMessage() {
        const message = this.userInput.value.trim();
        
        if (message === '') return;

        // Add user message to chat
        this.addMessage(message, 'user');
        
        // Reset input
        this.userInput.value = '';
        
        // Store in conversation history
        this.conversationHistory.push({
            type: 'user',
            message: message
        });

        // Show typing indicator
        this.showTypingIndicator();

        // Process user message and get response
        setTimeout(() => {
            this.removeTypingIndicator();
            const response = this.processUserMessage(message);
            this.addMessage(response.text, 'bot', response.type);
            
            // Store in conversation history
            this.conversationHistory.push({
                type: 'bot',
                message: response.text,
                intent: response.intent
            });
        }, 800); // Simulate processing delay
    }

    /**
     * Add message to chat window
     * @param {string} message - The message text
     * @param {string} sender - 'user' or 'bot'
     * @param {string} messageType - Optional: 'success', 'warning', 'error'
     */
    addMessage(message, sender, messageType = null) {
        const messageElement = document.createElement('div');
        messageElement.className = `message ${sender}`;

        const contentElement = document.createElement('div');
        contentElement.className = 'message-content';
        
        if (messageType) {
            contentElement.classList.add(messageType);
        }

        contentElement.textContent = message;
        messageElement.appendChild(contentElement);
        this.chatMessages.appendChild(messageElement);

        // Scroll to bottom
        this.scrollToBottom();
    }

    /**
     * Show typing indicator
     */
    showTypingIndicator() {
        const messageElement = document.createElement('div');
        messageElement.className = 'message bot';
        messageElement.innerHTML = `
            <div class="typing-indicator">
                <div class="typing-dot"></div>
                <div class="typing-dot"></div>
                <div class="typing-dot"></div>
            </div>
        `;
        this.chatMessages.appendChild(messageElement);
        this.scrollToBottom();
    }

    /**
     * Remove typing indicator
     */
    removeTypingIndicator() {
        const indicator = this.chatMessages.querySelector('.typing-indicator');
        if (indicator) {
            indicator.parentElement.remove();
        }
    }

    /**
     * Scroll chat to bottom
     */
    scrollToBottom() {
        this.chatMessages.scrollTop = this.chatMessages.scrollHeight;
    }

    /**
     * ============================================
     * NLP & INTENT RECOGNITION ENGINE
     * ============================================
     */

    /**
     * Main message processor - analyzes intent and generates response
     * @param {string} userMessage - User input
     * @returns {Object} - {text: response, intent: intentName, type: messageType}
     */
    processUserMessage(userMessage) {
        // Normalize input
        const normalized = userMessage.toLowerCase().trim();

        // Extract intent from user message
        const intent = this.recognizeIntent(normalized);

        // Generate response based on intent
        const response = this.generateResponse(intent, normalized);

        return response;
    }

    /**
     * Recognize user intent using keyword matching
     * @param {string} message - Normalized user message
     * @returns {string} - Intent name
     */
    recognizeIntent(message) {
        // Intent keywords mapping
        const intentMap = {
            'create_job': {
                keywords: ['create', 'new', 'post', 'submit', 'start', 'make', 'launch', 'job', 'task', 'project'],
                minKeywords: 1
            },
            'check_status': {
                keywords: ['check', 'status', 'progress', 'where', 'how is my', 'my job', 'job status', 'update'],
                minKeywords: 1
            },
            'navigation': {
                keywords: ['help', 'navigate', 'guide', 'where', 'how to', 'find', 'locate', 'direction', 'menu'],
                minKeywords: 1
            },
            'faq': {
                keywords: ['question', 'how does', 'what is', 'explain', 'tell me', 'faq', 'help', 'understand'],
                minKeywords: 1
            },
            'privacy': {
                keywords: ['privacy', 'security', 'data', 'personal', 'safe', 'protect', 'confidential'],
                minKeywords: 1
            },
            'supported_tasks': {
                keywords: ['what can', 'support', 'available', 'do you', 'services', 'features', 'capabilities'],
                minKeywords: 1
            },
            'pricing': {
                keywords: ['price', 'cost', 'fee', 'charge', 'payment', 'plan', 'subscription'],
                minKeywords: 1
            },
            'contact': {
                keywords: ['contact', 'call', 'email', 'phone', 'reach', 'support', 'team'],
                minKeywords: 1
            }
        };

        // Score each intent based on keyword matches
        let bestIntent = 'unknown';
        let highestScore = 0;

        for (const [intent, config] of Object.entries(intentMap)) {
            let matchCount = 0;
            for (const keyword of config.keywords) {
                if (message.includes(keyword)) {
                    matchCount++;
                }
            }

            const score = matchCount / config.keywords.length;
            if (score > highestScore && matchCount >= config.minKeywords) {
                highestScore = score;
                bestIntent = intent;
            }
        }

        return bestIntent;
    }

    /**
     * Generate response based on recognized intent
     * @param {string} intent - Recognized intent
     * @param {string} message - Original user message
     * @returns {Object} - {text: response, intent: intent, type: messageType}
     */
    generateResponse(intent, message) {
        switch (intent) {
            case 'create_job':
                return this.handleCreateJob(message);
            case 'check_status':
                return this.handleCheckStatus(message);
            case 'navigation':
                return this.handleNavigation(message);
            case 'faq':
                return this.handleFAQ(message);
            case 'privacy':
                return this.handlePrivacy(message);
            case 'supported_tasks':
                return this.handleSupportedTasks(message);
            case 'pricing':
                return this.handlePricing(message);
            case 'contact':
                return this.handleContact(message);
            default:
                return this.handleFallback(message);
        }
    }

    /**
     * ============================================
     * INTENT HANDLERS
     * ============================================
     */

    /**
     * Handle "Create Job" intent
     */
    handleCreateJob(message) {
        const responses = [
            "Great! To create a new job on CrossFix:\n\n1. Click 'Post a Job' in the main menu\n2. Fill in the job details\n3. Set your budget and timeline\n4. Review and publish\n\nWould you like detailed steps for any particular part?",
            "To create a job:\n✓ Go to Dashboard > New Job\n✓ Describe what you need done\n✓ Add budget and deadline\n✓ Publish and wait for proposals\n\nNeed help with something specific?",
            "I can help you create a job! Visit the 'Post Job' section and:\n\n1. Add job title\n2. Describe the work\n3. Set budget range\n4. Add skills required\n5. Publish\n\nDo you need more details?"
        ];
        return {
            text: this.getRandomResponse(responses),
            intent: 'create_job',
            type: 'success'
        };
    }

    /**
     * Handle "Check Status" intent
     */
    handleCheckStatus(message) {
        // Simulate backend call to check job status
        const jobId = this.extractJobId(message);
        
        if (jobId) {
            const status = this.checkJobStatusBackend(jobId);
            return {
                text: status,
                intent: 'check_status',
                type: 'success'
            };
        }

        const responses = [
            "To check your job status:\n\n1. Go to Dashboard\n2. Click 'My Jobs'\n3. Select the job to view details\n\nOr tell me your job ID and I can check for you!",
            "You can check job status in your Dashboard under 'Active Jobs'. Just tell me your job ID and I can look it up!",
            "Want to check a specific job? Please provide the job ID (e.g., JOB-12345) and I'll get you the details!"
        ];

        return {
            text: this.getRandomResponse(responses),
            intent: 'check_status',
            type: null
        };
    }

    /**
     * Handle "Navigation" intent
     */
    handleNavigation(message) {
        const responses = [
            "Here's how to navigate CrossFix:\n\n📍 Dashboard - View your jobs and activity\n📍 Post a Job - Create new jobs\n📍 Browse Jobs - Find available work\n📍 Messages - Chat with clients/freelancers\n📍 Settings - Manage your account\n\nWhere would you like to go?",
            "CrossFix Navigation Guide:\n\n🔹 Home - Main dashboard\n🔹 My Jobs - View all your jobs\n🔹 Create Job - Post new work\n🔹 Profile - Edit your details\n🔹 Help Center - Browse articles\n\nWhich section interests you?"
        ];

        return {
            text: this.getRandomResponse(responses),
            intent: 'navigation',
            type: null
        };
    }

    /**
     * Handle "FAQ" intent
     */
    handleFAQ(message) {
        const faqResponse = this.searchKnowledgeBase(message);
        return {
            text: faqResponse,
            intent: 'faq',
            type: 'success'
        };
    }

    /**
     * Handle "Privacy" intent
     */
    handlePrivacy(message) {
        const responses = [
            "🔒 Privacy & Security:\n\n✓ Your data is encrypted end-to-end\n✓ We never share your information\n✓ Payments are processed securely\n✓ You control who sees your profile\n✓ GDPR compliant\n\nRead our full Privacy Policy on the website.",
            "CrossFix takes privacy seriously:\n\n🛡️ AES-256 encryption\n🛡️ Secure payment gateway\n🛡️ No third-party data sharing\n🛡️ Regular security audits\n🛡️ User data control\n\nMore info in Settings > Privacy."
        ];

        return {
            text: this.getRandomResponse(responses),
            intent: 'privacy',
            type: 'success'
        };
    }

    /**
     * Handle "Supported Tasks" intent
     */
    handleSupportedTasks(message) {
        return {
            text: this.getKnowledgeBaseItem('supported_tasks'),
            intent: 'supported_tasks',
            type: 'success'
        };
    }

    /**
     * Handle "Pricing" intent
     */
    handlePricing(message) {
        return {
            text: this.getKnowledgeBaseItem('pricing'),
            intent: 'pricing',
            type: null
        };
    }

    /**
     * Handle "Contact" intent
     */
    handleContact(message) {
        return {
            text: this.getKnowledgeBaseItem('contact'),
            intent: 'contact',
            type: null
        };
    }

    /**
     * Fallback response for unrecognized intents
     */
    handleFallback(message) {
        const responses = [
            "I didn't quite understand that. Could you rephrase? I can help with:\n• Creating jobs\n• Checking job status\n• FAQs\n• Privacy information\n• Navigation\n• Supported tasks",
            "Hmm, I'm not sure what you mean. Try asking me about:\n✓ How to post a job\n✓ Job status\n✓ Features\n✓ Privacy & security\n\nOr type 'help'!",
            "I didn't catch that. Could you provide more details? I specialize in:\n• Job posting and management\n• Status updates\n• Account help\n• General FAQs\n\nWhat would you like to know?"
        ];

        return {
            text: this.getRandomResponse(responses),
            intent: 'unknown',
            type: null
        };
    }

    /**
     * ============================================
     * KNOWLEDGE BASE
     * ============================================
     */

    /**
     * Knowledge Base - FAQs and information
     */
    getKnowledgeBase() {
        return {
            'what is crossfix': {
                question: 'What is CrossFix?',
                answer: 'CrossFix is a peer-to-peer platform that connects businesses with skilled freelancers for various tasks and projects. It\'s secure, transparent, and easy to use!'
            },
            'how does crossfix work': {
                question: 'How does CrossFix work?',
                answer: 'Step 1: Post a job with details and budget\nStep 2: Receive proposals from freelancers\nStep 3: Hire the best candidate\nStep 4: Work and communicate securely\nStep 5: Release payment upon completion'
            },
            'supported_tasks': {
                question: 'What tasks are supported?',
                answer: '📋 Supported Tasks on CrossFix:\n\n✓ Web Development (HTML, CSS, JS, React, Vue)\n✓ Mobile App Development (iOS, Android)\n✓ Graphic Design & UI/UX\n✓ Content Writing & Copywriting\n✓ Data Entry & Analysis\n✓ Virtual Assistant Work\n✓ Digital Marketing\n✓ Video Editing\n✓ Illustration & Animation\n✓ SEO & SEM\n✓ Cloud & DevOps\n✓ Database Design\n\nAnd many more! Choose from 50+ categories.'
            },
            'pricing': {
                question: 'What are the fees?',
                answer: '💰 CrossFix Pricing:\n\nClient Fees: 5% on total project cost\nFreelancer Fees: None (earn 100%!)\n\nPayment Methods:\n✓ Credit/Debit Card\n✓ Bank Transfer\n✓ Digital Wallets\n\nNo hidden charges. Transparent pricing always!'
            },
            'how to post a job': {
                question: 'How do I post a job?',
                answer: '1. Log in to your account\n2. Click "Post a Job"\n3. Select job category\n4. Add title and description\n5. Set budget and deadline\n6. Add skills required\n7. Review and publish\n\nThat\'s it! You\'ll receive proposals within hours.'
            },
            'contact': {
                question: 'How do I contact support?',
                answer: '📞 Contact CrossFix Support:\n\n💬 Live Chat: Available 24/7\n📧 Email: support@crossfix.com\n📱 Phone: +1-800-CROSSFIX\n🌐 Help Center: help.crossfix.com\n\nAverage response time: <2 hours'
            },
            'payment security': {
                question: 'Is payment secure?',
                answer: '✅ Payment Security Features:\n\n🔐 SSL/TLS Encryption\n🔐 PCI DSS Compliance\n🔐 Two-Factor Authentication\n🔐 Fraud Detection System\n🔐 Money-back Guarantee\n🔐 Escrow System\n\nYour payments are always protected!'
            },
            'how long does it take': {
                question: 'How long do projects typically take?',
                answer: 'Project duration depends on complexity:\n\n⏱️ Small tasks: 1-3 days\n⏱️ Medium projects: 1-4 weeks\n⏱️ Large projects: 1-3 months\n\nYou set the deadline when posting. Freelancers will commit to your timeline!'
            }
        };
    }

    /**
     * Get item from knowledge base
     */
    getKnowledgeBaseItem(key) {
        const kb = this.getKnowledgeBase();
        return kb[key]?.answer || 'I don\'t have information on that. Please contact support@crossfix.com';
    }

    /**
     * Search knowledge base
     */
    searchKnowledgeBase(query) {
        const kb = this.getKnowledgeBase();
        const normalized = query.toLowerCase();

        // Search in questions and answers
        for (const [key, item] of Object.entries(kb)) {
            const questionMatch = item.question.toLowerCase().includes(normalized);
            const answerMatch = item.answer.toLowerCase().includes(normalized);
            
            if (questionMatch || answerMatch) {
                return item.answer;
            }
        }

        // Return generic response if no match
        const responses = [
            "I couldn't find that information in my knowledge base. Here are some popular topics:\n\n• How CrossFix works\n• Pricing\n• Payment security\n• How to post a job\n• Contact support\n\nWhich interests you?",
            "I don't have that specific information. Try asking about:\n✓ Supported tasks\n✓ How to get started\n✓ Security features\n✓ Project timeline\n\nOr contact us directly!"
        ];

        return this.getRandomResponse(responses);
    }

    /**
     * ============================================
     * BACKEND SIMULATION FUNCTIONS
     * ============================================
     */

    /**
     * Simulate checking job status
     * @param {string} jobId - Job ID to check
     * @returns {string} - Status message
     */
    checkJobStatusBackend(jobId) {
        // Simulate different statuses
        const statuses = [
            `✅ Job ${jobId}:\nStatus: In Progress\nProposals: 5 received\nHired: 1 freelancer\nProgress: 60% complete\nDeadline: 5 days remaining\n\nEverything is on track!`,
            
            `✅ Job ${jobId}:\nStatus: Pending Proposal Review\nProposals: 8 received\nProgress: Reviewing candidates\nAvg. Quote: $850\n\nQuick tip: Reply to proposals within 24 hours for better response rates!`,
            
            `✅ Job ${jobId}:\nStatus: Completed ✓\nFinal Cost: $1,200\nCompanies Completed On: 2025-12-15\nRating Given: ⭐⭐⭐⭐⭐ (5/5)\n\nGreat job working with your freelancer!`,
            
            `⏳ Job ${jobId}:\nStatus: Open - Recruitment Phase\nProposals: 3 received\nViews: 127\nTime Posted: 2 hours ago\n\nMore proposals coming soon!`
        ];

        return this.getRandomResponse(statuses);
    }

    /**
     * Extract job ID from user message
     */
    extractJobId(message) {
        // Look for job ID pattern (e.g., JOB-12345 or job 12345)
        const match = message.match(/(?:job[:\s-]*)(\d{4,6})/i);
        return match ? `JOB-${match[1]}` : null;
    }

    /**
     * ============================================
     * UTILITY FUNCTIONS
     * ============================================
     */

    /**
     * Get random response from array
     */
    getRandomResponse(responses) {
        return responses[Math.floor(Math.random() * responses.length)];
    }

    /**
     * Format response with line breaks
     */
    formatResponse(text) {
        return text.replace(/\n/g, '<br>');
    }

    /**
     * Get conversation history
     */
    getConversationHistory() {
        return this.conversationHistory;
    }

    /**
     * Clear conversation
     */
    clearConversation() {
        this.conversationHistory = [];
        this.chatMessages.innerHTML = '';
    }

    /**
     * Export conversation as text
     */
    exportConversation() {
        let transcript = 'CrossBot Conversation Export\n';
        transcript += `Date: ${new Date().toLocaleString()}\n`;
        transcript += '='.repeat(50) + '\n\n';

        this.conversationHistory.forEach(msg => {
            const sender = msg.type === 'user' ? 'You' : 'CrossBot';
            transcript += `${sender}: ${msg.message}\n\n`;
        });

        return transcript;
    }
}

/**
 * Initialize CrossBot when DOM is ready
 */
document.addEventListener('DOMContentLoaded', () => {
    window.crossBot = new CrossBot();
});

/**
 * ============================================
 * INTEGRATION NOTES FOR PHP WEBSITES
 * ============================================
 * 
 * To integrate CrossBot into your PHP website:
 * 
 * 1. Copy the three files (index.html, style.css, chatbot.js) to your web directory
 * 
 * 2. In your PHP page, include the chatbot files in the footer (before closing body tag):
 *    ```html
 *    <link rel="stylesheet" href="path/to/style.css">
 *    <script src="path/to/chatbot.js"></script>
 *    ```
 * 
 * 3. Or embed it as an iframe in your PHP:
 *    ```php
 *    echo '<iframe src="crossbot.html" style="border:none;"></iframe>';
 *    ```
 * 
 * 4. For backend integration, modify chatbot.js functions like:
 *    - checkJobStatusBackend() - Call your API endpoint
 *    - Add new functions for real database calls
 * 
 * 5. Example: Replace the simulation with actual API call:
 *    ```javascript
 *    checkJobStatusBackend(jobId) {
 *        fetch('/api/job-status.php?id=' + jobId)
 *            .then(res => res.json())
 *            .then(data => {
 *                // Process response
 *            });
 *    }
 *    ```
 * 
 * ============================================
 */
