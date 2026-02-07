
import { GoogleGenAI } from "@google/genai";

// --- geminiService ---
const geminiService = {
    async getAstrology(data) {
        // ALWAYS use process.env.API_KEY directly and initialize inside the method.
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        const prompt = `Действуй как мастер-астролог. Составь интерпретацию натальной карты и прогнозы для: 
        Имя: ${data.name}, Дата: ${data.date}, Время: ${data.time}, Место: ${data.place}. 
        Верни JSON с полями: zodiacSign, dailyMantra, luckyNumbers (array), personalitySecrets, yearlyPredictions (object с ключами finance, love, career, health).`;
        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: prompt,
            config: { responseMimeType: "application/json" }
        });
        return JSON.parse(response.text);
    },
    async getTarotReading(spreadId, cards) {
        // ALWAYS use process.env.API_KEY directly and initialize inside the method.
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        const prompt = `Интерпретируй расклад Таро (${spreadId}). Карты: ${cards.join(', ')}. 
        Дай ответ на русском в JSON: summary, advice, cards (array с объектами {name, position, description}).`;
        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: prompt,
            config: { responseMimeType: "application/json" }
        });
        return JSON.parse(response.text);
    },
    async getDreamInterpretation(dreamText) {
        // ALWAYS use process.env.API_KEY directly and initialize inside the method.
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        const prompt = `Ты — мудрый толкователь снов. Проанализируй этот сон: "${dreamText}". 
        Ответ на русском в JSON: summary, symbols (array {name, meaning}), spiritualAdvice.`;
        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: prompt,
            config: { responseMimeType: "application/json" }
        });
        return JSON.parse(response.text);
    },
    async getStyleMetamorphosis(imageBase64, userPrompt) {
        // ALWAYS use process.env.API_KEY directly and initialize inside the method.
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        const prompt = `High-end fashion editorial, aesthetic 2026. ${userPrompt || 'avant-garde futuristic design'}. 
        Focus on hyper-modern materials: neural-knit, liquid chrome, bioluminescent accents. 
        Maintain face identity. Ultra-realistic, 8k, professional lighting.`;
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image',
            contents: {
                parts: [
                    { inlineData: { data: imageBase64.split(',')[1], mimeType: 'image/jpeg' } },
                    { text: prompt }
                ]
            },
            config: { imageConfig: { aspectRatio: "3:4" } }
        });
        // Iterate through all parts to find the image part as recommended.
        for (const part of response.candidates[0].content.parts) {
            if (part.inlineData) return `data:image/png;base64,${part.inlineData.data}`;
        }
        return null;
    },
    async getAIStylistAdvice(imageBase64) {
        // ALWAYS use process.env.API_KEY directly and initialize inside the method.
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        const instruction = `Ты — ведущий футуролог моды 2026 года. Твоя база: кибер-минимализм, биоморфный дизайн, жидкие ткани. 
        Проанализируй фото и дай экспертный совет на русском. Опиши концептуальный образ.`;
        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: {
                parts: [
                    { inlineData: { data: imageBase64.split(',')[1], mimeType: 'image/jpeg' } },
                    { text: "Анализ стиля будущего." }
                ]
            },
            config: { systemInstruction: instruction }
        });
        return response.text;
    }
};

// --- Роутинг ---
const appContainer = document.getElementById('app-container');
const routes = {
    home: renderHome,
    astrology: renderAstrology,
    tarot: renderTarot,
    dreams: renderDreams,
    style: renderStyle,
    services: renderServices
};

function navigate() {
    const hash = window.location.hash.replace('#', '') || 'home';
    const renderer = routes[hash] || renderHome;
    
    // Обновление активного состояния ссылок
    document.querySelectorAll('.nav-link').forEach(link => {
        const linkHash = link.getAttribute('href').replace('#', '') || 'home';
        const isActive = linkHash === hash;
        link.classList.toggle('active-nav', isActive);
    });

    appContainer.innerHTML = '';
    const section = document.createElement('div');
    section.className = 'page-content';
    renderer(section);
    appContainer.appendChild(section);
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

window.addEventListener('hashchange', navigate);
window.addEventListener('load', navigate);

// --- Отрисовка страниц ---

function renderHome(container) {
    container.innerHTML = `
        <div class="max-w-7xl mx-auto px-8 py-20 space-y-40">
            <section class="text-center space-y-12">
                <h1 class="text-7xl md:text-[10rem] italic font-black leading-none glow-text-gold">NeuroArt</h1>
                <p class="max-w-4xl mx-auto text-lg md:text-2xl text-amber-200/70 font-bold tracking-[0.5em] uppercase leading-relaxed glow-text-gold font-sans">
                    Исследуй бесконечность через призму <br/>высшего интеллекта
                </p>
                <div class="pt-10">
                    <a href="#services" class="inline-block px-12 py-6 bg-amber-500 text-[#1a0b2e] font-black tracking-widest uppercase rounded-full hover:scale-105 transition-all shadow-xl">Посмотреть Услуги</a>
                </div>
            </section>

            <div class="grid md:grid-cols-2 lg:grid-cols-5 gap-8">
                ${renderPortalCard('#astrology', 'Звезды', 'Натальная карта', 'https://images.unsplash.com/photo-1534796636912-3b95b3ab5986?w=600')}
                ${renderPortalCard('#tarot', 'Таро', 'Расклады судьбы', 'https://images.unsplash.com/photo-1635627408144-6bf36d28fb98?w=600')}
                ${renderPortalCard('#dreams', 'Сны', 'Тайные смыслы', 'https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?w=600')}
                ${renderPortalCard('#style', 'Стиль', 'Метаморфоза ИИ', 'https://images.unsplash.com/photo-1635776062127-d379bfcba9f8?w=600')}
                ${renderPortalCard('#services', 'Услуги', 'Проекты под ключ', 'https://images.unsplash.com/photo-1620641788421-7a1c342ea42e?w=600')}
            </div>
        </div>
    `;
}

function renderPortalCard(href, title, desc, img) {
    return `
        <a href="${href}" class="group relative glass rounded-[40px] aspect-[3/4] overflow-hidden transition-all duration-700 hover:scale-105 hover:border-amber-400 border border-transparent flex flex-col justify-end p-8">
            <img src="${img}" class="absolute inset-0 w-full h-full object-cover opacity-30 group-hover:opacity-60 transition-all duration-1000">
            <div class="relative z-20 space-y-2">
                <h2 class="text-2xl font-bold uppercase glow-text-gold">${title}</h2>
                <p class="text-[9px] text-amber-100/60 uppercase tracking-widest font-black font-sans">${desc}</p>
            </div>
        </a>
    `;
}

function renderAstrology(container) {
    container.innerHTML = `
        <div class="max-w-7xl mx-auto px-8 py-20 space-y-24">
            <div class="text-center space-y-12 max-w-5xl mx-auto">
                <div class="space-y-4">
                    <h1 class="text-7xl md:text-[8rem] font-bold text-amber-100 glow-text-gold uppercase tracking-tight leading-none">Звездный Путь</h1>
                    <p class="text-amber-500 font-black uppercase tracking-[0.8em] text-sm glow-text-gold">Персональное прочтение вашей судьбы</p>
                </div>
                <p class="text-xl md:text-2xl text-amber-200/60 font-light leading-relaxed uppercase tracking-[0.2em] italic border-y border-amber-500/10 py-10 px-4 glow-text-gold font-sans">
                    Наш продукт использует квантовые алгоритмы Gemini для анализа параметров вашей судьбы. Это не просто гороскоп — это карта вашей личной эволюции.
                </p>
            </div>
            
            <form id="astrology-form" class="glass p-12 md:p-20 rounded-[60px] space-y-16 border-2 border-amber-500/20 max-w-4xl mx-auto shadow-2xl">
                <div class="grid md:grid-cols-2 gap-12">
                    <div class="space-y-4">
                        <label class="text-xs font-black tracking-[0.4em] text-amber-500 uppercase px-4 glow-text-gold">Ваше Имя</label>
                        <input required name="name" class="w-full rounded-[30px] px-8 py-6 text-xl" placeholder="Странник">
                    </div>
                    <div class="space-y-4">
                        <label class="text-xs font-black tracking-[0.4em] text-amber-500 uppercase px-4 glow-text-gold">Место Рождения</label>
                        <input required name="place" class="w-full rounded-[30px] px-8 py-6 text-xl" placeholder="Ваш город">
                    </div>
                    <div class="space-y-4">
                        <label class="text-xs font-black tracking-[0.4em] text-amber-500 uppercase px-4 glow-text-gold">Дата Рождения</label>
                        <input required type="date" name="date" class="w-full rounded-[30px] px-8 py-6 text-xl">
                    </div>
                    <div class="space-y-4">
                        <label class="text-xs font-black tracking-[0.4em] text-amber-500 uppercase px-4 glow-text-gold">Время Рождения</label>
                        <input required type="time" name="time" class="w-full rounded-[30px] px-8 py-6 text-xl">
                    </div>
                </div>
                <button type="submit" id="astro-btn" class="w-full py-10 bg-amber-500 text-[#1a0b2e] rounded-[40px] font-black tracking-[0.6em] uppercase text-sm shadow-[0_20px_50px_rgba(251,191,36,0.3)] hover:bg-amber-400 transition-all">Узнать свою Судьбу</button>
            </form>
            <div id="astrology-result"></div>
        </div>
    `;

    document.getElementById('astrology-form').onsubmit = async (e) => {
        e.preventDefault();
        const resDiv = document.getElementById('astrology-result');
        const btn = document.getElementById('astro-btn');
        btn.disabled = true;
        btn.innerText = 'Настройка космических частот...';
        
        try {
            const formData = Object.fromEntries(new FormData(e.target));
            const result = await geminiService.getAstrology(formData);
            
            resDiv.innerHTML = `
                <div class="space-y-32 animate-in fade-in slide-in-from-bottom-20 duration-1000 mt-20">
                    <div class="glass p-16 md:p-32 rounded-[80px] border-2 border-amber-500/20 space-y-16 text-center bg-[#1a0b2e]/40 shadow-2xl">
                        <div class="space-y-6">
                            <span class="text-amber-500 font-black tracking-[1em] text-sm uppercase glow-text-gold">Глава I</span>
                            <h2 class="text-5xl md:text-8xl text-amber-100 uppercase leading-none glow-text-gold">Тайны Вашей Личности</h2>
                            <div class="flex justify-center py-8">
                                <div class="px-12 py-4 bg-amber-500/10 rounded-full border-2 border-amber-500/40 text-amber-300 text-lg font-black tracking-[0.4em] uppercase shadow-[0_0_30px_rgba(251,191,36,0.2)]">Знак: ${result.zodiacSign}</div>
                            </div>
                        </div>
                        <p class="text-2xl md:text-5xl leading-tight text-amber-100 font-light italic max-w-6xl mx-auto glow-text-gold font-sans">"${result.personalitySecrets}"</p>
                    </div>
                    <div class="grid md:grid-cols-2 gap-12">
                        <div class="glass p-16 rounded-[70px] border-2 border-amber-500/20 text-center space-y-8 bg-[#1a0b2e]/40 shadow-2xl">
                            <h3 class="text-sm font-black tracking-[0.6em] text-amber-100/40 uppercase">Мантра Вашей Силы</h3>
                            <p class="text-3xl md:text-5xl text-amber-300 italic glow-text-gold">"${result.dailyMantra}"</p>
                        </div>
                        <div class="glass p-16 rounded-[70px] border-2 border-amber-500/20 text-center space-y-8 bg-[#1a0b2e]/40 shadow-2xl">
                            <h3 class="text-sm font-black tracking-[0.6em] text-amber-100/40 uppercase">Числа Гармонии</h3>
                            <div class="flex flex-wrap justify-center gap-8">
                                ${result.luckyNumbers.map(n => `<div class="w-20 h-20 rounded-full border-4 border-amber-500 flex items-center justify-center text-3xl font-black text-amber-100 shadow-[0_0_20px_rgba(251,191,36,0.2)]">${n}</div>`).join('')}
                            </div>
                        </div>
                    </div>
                </div>
            `;
        } catch (err) {
            resDiv.innerHTML = '<p class="text-red-400 text-center uppercase py-20">Космический сбой. Проверьте параметры.</p>';
        } finally {
            btn.disabled = false;
            btn.innerText = 'Узнать свою Судьбу';
        }
    };
}

function renderTarot(container) {
    container.innerHTML = `
        <div class="max-w-7xl mx-auto px-8 py-20 space-y-24">
            <div class="text-center space-y-12 max-w-5xl mx-auto">
                <div class="space-y-4">
                    <h1 class="text-7xl md:text-9xl font-bold text-amber-100 glow-text-gold uppercase tracking-tight leading-none">Таро расклады</h1>
                    <p class="text-amber-500 font-black uppercase tracking-[1em] text-sm glow-text-gold">Древние архетипы в нейронном пространстве</p>
                </div>
            </div>
            
            <div id="tarot-selection" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
                ${renderTarotBtn('feelings', 'Его Чувства', 'Отношения', '💓')}
                ${renderTarotBtn('future', 'Будущее', 'Судьба', '🔮')}
                ${renderTarotBtn('career', 'Карьера', 'Жизнь', '⚖️')}
                ${renderTarotBtn('love', 'О Любви', 'Отношения', '🕯️')}
                ${renderTarotBtn('near_future', 'Ближайшее', 'Судьба', '⌛')}
                ${renderTarotBtn('yes_no', 'Да / Нет', 'Оракул', '☯️')}
            </div>
            <div id="tarot-result"></div>
        </div>
    `;

    document.querySelectorAll('.tarot-btn').forEach(btn => {
        btn.onclick = async () => {
            const spreadId = btn.dataset.id;
            const resDiv = document.getElementById('tarot-result');
            resDiv.innerHTML = '<div class="flex flex-col items-center gap-12 py-32 animate-in zoom-in duration-500"><div class="w-24 h-24 border-4 border-amber-500/20 border-t-amber-500 rounded-full animate-spin"></div><p class="text-sm font-black tracking-[1em] uppercase text-amber-500 animate-pulse">Перемешивание Космоса...</p></div>';
            
            try {
                const cards = ["Маг", "Верховная Жрица", "Звезда"].sort(() => Math.random() - 0.5);
                const result = await geminiService.getTarotReading(spreadId, cards);
                
                resDiv.innerHTML = `
                    <div class="space-y-24 animate-in fade-in duration-1000 mt-20">
                        <div class="flex flex-wrap justify-center gap-12">
                            ${result.cards.map((c, i) => `
                                <div class="group w-full md:w-80 glass p-10 rounded-[50px] border-2 border-amber-500/40 bg-gradient-to-b from-amber-500/10 to-transparent space-y-8 shadow-2xl text-center">
                                    <div class="aspect-[2/3] w-full bg-black rounded-[40px] border-2 border-amber-500/30 flex flex-col items-center justify-center p-8 space-y-6">
                                        <span class="text-xs font-black tracking-[0.4em] uppercase text-amber-500 glow-text-gold font-sans">${c.position}</span>
                                        <h4 class="text-3xl font-bold text-amber-100 glow-text-gold uppercase">${c.name}</h4>
                                    </div>
                                    <p class="text-base leading-relaxed text-amber-100 font-bold italic glow-text-gold font-sans">${c.description}</p>
                                </div>
                            `).join('')}
                        </div>
                        <div class="relative glass p-16 md:p-32 rounded-[80px] border-4 border-amber-500/40 bg-[#1a0b2e]/60 shadow-2xl text-center space-y-16">
                             <p class="text-3xl md:text-5xl leading-tight text-amber-100 font-light italic glow-text-gold font-sans">"${result.summary}"</p>
                             <div class="space-y-8">
                                <h5 class="text-sm font-black tracking-[1em] uppercase text-amber-500">Совет Вселенной</h5>
                                <p class="text-2xl md:text-4xl text-amber-100 font-bold glow-text-gold uppercase">${result.advice}</p>
                             </div>
                        </div>
                    </div>
                `;
            } catch (err) {
                resDiv.innerHTML = '<p class="text-red-400 text-center uppercase py-20">Колода заблокирована.</p>';
            }
        };
    });
}

function renderTarotBtn(id, label, cat, icon) {
    return `
        <button data-id="${id}" class="tarot-btn group glass p-12 rounded-[60px] border-2 border-amber-500/20 hover:border-amber-500 transition-all flex flex-col items-center gap-10 text-center shadow-xl">
            <div class="w-32 h-32 rounded-full bg-amber-500/10 flex items-center justify-center text-6xl group-hover:scale-125 transition-transform">${icon}</div>
            <div>
                <span class="text-xs font-black tracking-[0.6em] text-amber-500 uppercase mb-4 block glow-text-gold font-sans">${cat}</span>
                <h3 class="text-4xl font-bold text-amber-100 glow-text-gold uppercase">${label}</h3>
            </div>
        </button>
    `;
}

function renderDreams(container) {
    container.innerHTML = `
        <div class="max-w-4xl mx-auto px-8 py-20 space-y-12">
            <div class="text-center space-y-4">
                <h1 class="text-5xl md:text-7xl font-bold text-blue-300 glow-text-gold uppercase tracking-tight leading-none">Мир Сновидений</h1>
                <p class="text-blue-400/60 uppercase tracking-[0.5em] text-[10px] font-bold">Расшифровка сигналов подсознания</p>
            </div>
            <form id="dream-form" class="glass p-10 rounded-[40px] border-blue-500/20 space-y-8 shadow-2xl">
                <div class="space-y-4">
                    <label class="text-[10px] font-black tracking-widest text-blue-300/40 uppercase px-2">Ваше видение</label>
                    <textarea required name="dream" placeholder="Опишите ваш сон во всех деталях..." class="w-full h-48 rounded-3xl px-8 py-6 text-white resize-none font-sans"></textarea>
                </div>
                <button type="submit" id="dream-btn" class="w-full py-6 bg-blue-600 rounded-2xl font-black tracking-[0.4em] uppercase shadow-[0_0_30px_rgba(37,99,235,0.4)] hover:brightness-125 transition-all">Разбудить Смысл</button>
            </form>
            <div id="dream-result"></div>
        </div>
    `;

    document.getElementById('dream-form').onsubmit = async (e) => {
        e.preventDefault();
        const text = e.target.dream.value;
        const resDiv = document.getElementById('dream-result');
        const btn = document.getElementById('dream-btn');
        btn.disabled = true;
        resDiv.innerHTML = '<p class="text-center animate-pulse py-20 tracking-widest uppercase">Входим в транс...</p>';

        try {
            const result = await geminiService.getDreamInterpretation(text);
            resDiv.innerHTML = `
                <div class="glass p-12 rounded-[50px] border-blue-500/30 space-y-12 bg-gradient-to-b from-blue-950/20 to-black/80 animate-in fade-in">
                    <div class="space-y-6 text-center">
                        <h3 class="text-2xl text-blue-200 uppercase tracking-widest">Суть Видения</h3>
                        <p class="text-xl leading-relaxed text-white/80 italic font-light font-sans">"${result.summary}"</p>
                    </div>
                    <div class="grid md:grid-cols-2 gap-6">
                        ${result.symbols.map(s => `
                            <div class="glass p-6 rounded-3xl border-white/5 space-y-2">
                                <h4 class="text-blue-400 font-bold uppercase text-[10px] tracking-widest font-sans">${s.name}</h4>
                                <p class="text-sm text-white/60 leading-relaxed font-sans">${s.meaning}</p>
                            </div>
                        `).join('')}
                    </div>
                    <div class="border-t border-white/5 pt-8 text-center space-y-4">
                        <span class="text-[10px] font-black tracking-[0.5em] text-blue-400/40 uppercase">Совет Оракула</span>
                        <p class="text-lg text-white font-bold uppercase">${result.spiritualAdvice}</p>
                    </div>
                </div>
            `;
        } catch (err) {
            resDiv.innerHTML = '<p class="text-red-400 text-center uppercase py-20">Ошибка сигнала.</p>';
        } finally {
            btn.disabled = false;
        }
    };
}

function renderStyle(container) {
    container.innerHTML = `
        <div class="max-w-7xl mx-auto px-8 py-20 space-y-24 pb-32">
            <div class="text-center space-y-12 max-w-5xl mx-auto">
                <div class="space-y-4">
                    <h1 class="text-7xl md:text-[10rem] font-bold text-amber-100 glow-text-gold uppercase tracking-tight leading-none">Метаморфоза</h1>
                    <p class="text-amber-500 font-black tracking-[0.8em] text-sm uppercase glow-text-gold">Синтез вашего облика с модой 2026</p>
                </div>
            </div>

            <div class="grid lg:grid-cols-2 gap-24 items-start">
                <div class="space-y-16">
                    <div class="glass p-16 rounded-[80px] border-4 border-amber-500/20 space-y-16 bg-[#1a0b2e]/40 shadow-2xl">
                        <div class="space-y-8">
                            <h3 class="text-sm font-black tracking-[0.6em] uppercase text-amber-500 px-4">I. Исходный Облик</h3>
                            <div id="drop-zone" class="aspect-square rounded-[60px] border-4 border-dashed border-amber-500/20 flex items-center justify-center cursor-pointer overflow-hidden group hover:border-amber-400 transition-all bg-[#1a0b2e]/60 relative">
                                <div class="text-center space-y-6 opacity-30 group-hover:opacity-100 transition-all duration-700">
                                    <div class="text-8xl animate-pulse">🌌</div>
                                    <p class="text-xs font-black uppercase tracking-[0.5em] text-amber-500">Загрузить Портрет</p>
                                </div>
                                <input type="file" id="file-input" hidden accept="image/*">
                            </div>
                        </div>
                        <div class="space-y-8">
                            <h3 class="text-sm font-black tracking-[0.6em] uppercase text-amber-500 px-4">II. Вектор Трендов</h3>
                            <textarea id="style-prompt" placeholder="Примеры: кибер-минимализм, жидкое серебро, биоморфные кристаллы..." class="w-full h-64 rounded-[40px] px-10 py-10 text-xl resize-none font-sans"></textarea>
                        </div>
                        <button id="transform-btn" class="w-full py-12 rounded-[45px] font-black tracking-[0.8em] uppercase text-sm shadow-[0_20px_60px_rgba(251,191,36,0.2)] bg-gradient-to-r from-amber-600 via-amber-700 to-amber-800 text-[#1a0b2e] hover:brightness-125 transition-all">Запустить Синтез</button>
                    </div>
                </div>
                <div id="style-output" class="aspect-[3/4] rounded-[80px] bg-black glass border-4 border-amber-500/20 overflow-hidden relative shadow-2xl flex items-center justify-center">
                    <div class="text-center opacity-10"><div class="text-[200px] leading-none text-amber-500">Φ</div><p class="text-sm font-black uppercase tracking-[1em] text-amber-500">Ожидание</p></div>
                </div>
                <div id="stylist-advice" class="lg:col-span-2 hidden"></div>
            </div>
        </div>
    `;

    const dropZone = document.getElementById('drop-zone');
    const fileInput = document.getElementById('file-input');
    const transformBtn = document.getElementById('transform-btn');
    let currentImage = null;

    dropZone.onclick = () => fileInput.click();
    fileInput.onchange = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (re) => {
                currentImage = re.target.result;
                dropZone.innerHTML = `<img src="${currentImage}" class="w-full h-full object-cover">`;
            };
            reader.readAsDataURL(file);
        }
    };

    transformBtn.onclick = async () => {
        if (!currentImage) return alert('Пожалуйста, загрузите фото');
        const output = document.getElementById('style-output');
        const adviceDiv = document.getElementById('stylist-advice');
        const prompt = document.getElementById('style-prompt').value;
        transformBtn.disabled = true;
        
        output.innerHTML = `
            <div class="absolute inset-0 flex flex-col items-center justify-center space-y-12 bg-black/90 backdrop-blur-3xl z-30">
                <div class="w-32 h-32 border-2 border-amber-500/20 rounded-full animate-ping"></div>
                <p class="text-xl tracking-[1em] font-black uppercase text-amber-100 animate-pulse glow-text-gold">Трансфигурация</p>
            </div>
        `;
        
        try {
            const resultUrl = await geminiService.getStyleMetamorphosis(currentImage, prompt);
            const advice = await geminiService.getAIStylistAdvice(currentImage);
            
            output.innerHTML = `<img src="${resultUrl}" class="w-full h-full object-cover animate-in fade-in duration-1000">`;
            adviceDiv.classList.remove('hidden');
            adviceDiv.innerHTML = `
                <div class="relative glass p-16 rounded-[70px] border-4 border-amber-500/40 bg-[#1a0b2e]/60 shadow-2xl mt-12 text-center">
                    <span class="text-xs font-black tracking-[0.6em] uppercase text-amber-500 glow-text-gold mb-6 block">Протокол Эстетики 2026</span>
                    <p class="text-2xl md:text-3xl leading-tight text-amber-100 italic glow-text-gold font-bold font-sans">${advice}</p>
                </div>
            `;
        } catch (err) {
            output.innerHTML = '<p class="p-20 text-center text-red-400 uppercase">Ошибка синтеза.</p>';
        } finally {
            transformBtn.disabled = false;
        }
    };
}

function renderServices(container) {
    container.innerHTML = `
        <div class="max-w-7xl mx-auto px-8 py-32 space-y-32">
            <div class="text-center space-y-8 max-w-5xl mx-auto">
                <h1 class="text-7xl md:text-9xl font-bold text-amber-100 leading-none glow-text-gold uppercase tracking-tighter">Tatjana NeuroArt</h1>
                <p class="text-xl md:text-2xl text-amber-100/60 font-light leading-relaxed uppercase tracking-[0.3em] glow-text-gold font-sans">
                    Превращаем задумку в результат через призму Искусственного Интеллекта.
                </p>
            </div>

            <div class="grid md:grid-cols-2 gap-12">
                <div class="glass p-12 rounded-[60px] space-y-8">
                    <h3 class="text-3xl font-bold text-amber-500 uppercase glow-text-gold">Открытки</h3>
                    <div class="space-y-4">
                        ${renderPriceItem('Индивидуальное изображение', '350 ₽')}
                        ${renderPriceItem('С вашим лицом', '400 ₽')}
                        ${renderPriceItem('Набор 3 шт', '800-1000 ₽')}
                    </div>
                </div>
                <div class="glass p-12 rounded-[60px] space-y-8">
                    <h3 class="text-3xl font-bold text-amber-500 uppercase glow-text-gold">Видео и Аудио</h3>
                    <div class="space-y-4">
                        ${renderPriceItem('Видео 15 сек', '700 ₽')}
                        ${renderPriceItem('Видео 30-60 сек', '1000 ₽')}
                        ${renderPriceItem('ПЕСНЯ: Музыка + Текст', '600 ₽')}
                    </div>
                </div>
                <div class="glass p-12 rounded-[60px] space-y-8 md:col-span-2">
                    <h3 class="text-3xl font-bold text-amber-500 uppercase glow-text-gold text-center">Разработка Сайтов</h3>
                    <div class="grid md:grid-cols-2 gap-4">
                        ${renderPriceItem('Лендинг', 'от 3500 ₽')}
                        ${renderPriceItem('Многостраничный сайт', 'от 7000 ₽')}
                    </div>
                </div>
            </div>

            <div class="text-center pt-20">
                <a href="https://t.me/tatjananejroart" target="_blank" class="px-20 py-10 bg-amber-500 text-[#1a0b2e] rounded-full font-black tracking-[0.5em] uppercase shadow-2xl hover:scale-105 transition-all inline-block">Оформить Заказ</a>
            </div>
        </div>
    `;
}

function renderPriceItem(label, price) {
    return `
        <div class="flex justify-between items-center py-4 border-b border-white/10">
            <span class="text-sm uppercase tracking-widest text-amber-100/60 font-mystical">${label}</span>
            <span class="font-bold text-amber-400 glow-text-gold font-mystical">${price}</span>
        </div>
    `;
}
