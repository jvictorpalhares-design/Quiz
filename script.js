/* SCRIPT DO QUIZ — Versão Final */

const questions = [
    {
        question: "Qual linguagem é usada para estilizar páginas?",
        options: ["HTML", "CSS", "JavaScript", "Python"],
        answer: 1,
        explanation: "CSS é a linguagem usada para definir cores, layout e estilo de páginas web."
    },
    {
        question: "Qual é a função da tag head em um documento HTML?",
        options: [
            "Exibir o conteúdo principal",
            "Definir o rodapé da página",
            "Conter metadados e links para estilos/scripts",
            "Criar seções visuais"
        ],
        answer: 2,
        explanation: "A tag <head> contém metadados, links de CSS/JS e o título da página."
    },
    {
        question: "Qual atributo é usado para definir um link em HTML?",
        options: ["src", "href", "link", "target"],
        answer: 1,
        explanation: "O atributo 'href' define o destino de um link (<a href='...'>)."
    },
    {
        question: "Qual tag é usada para criar uma lista não ordenada?",
        options: ["ol", "li", "ul", "dl"],
        answer: 2,
        explanation: "A tag <ul> é usada para listas não ordenadas (com marcadores)."
    },
    {
        question: "Qual elemento HTML é usado para inserir uma imagem?",
        options: ["img", "image", "src", "pic"],
        answer: 0,
        explanation: "A tag <img src='...'> é usada para inserir imagens."
    },
    {
        question: "Qual atributo define o texto alternativo de uma imagem?",
        options: ["title", "alt", "caption", "description"],
        answer: 1,
        explanation: "O atributo 'alt' descreve a imagem e é essencial para acessibilidade."
    },
    {
        question: "Qual propriedade CSS altera a cor do texto?",
        options: ["background-color", "text-color", "font-color", "color"],
        answer: 3,
        explanation: "A propriedade 'color' altera a cor do texto."
    },
    {
        question: "Como se aplica uma classe chamada 'menu' em CSS?",
        options: ["#menu {}", ".menu {}", "menu {}", "*menu {}"],
        answer: 1,
        explanation: "Classes em CSS são aplicadas com ponto: .menu { ... }"
    },
    {
        question: "Qual unidade representa porcentagem da largura do elemento pai?",
        options: ["px", "em", "%", "rem"],
        answer: 2,
        explanation: "A unidade % representa uma proporção relativa ao elemento pai."
    },
    {
        question: "Qual propriedade define o espaçamento interno de um elemento?",
        options: ["margin", "padding", "border", "spacing"],
        answer: 1,
        explanation: "'padding' é o espaçamento interno de um elemento."
    },
    {
        question: "Qual valor de position fixa um elemento na tela mesmo com rolagem?",
        options: ["relative", "absolute", "fixed", "sticky"],
        answer: 2,
        explanation: "A posição 'fixed' mantém o elemento fixo na tela."
    },
    {
        question: "Qual comando exibe uma mensagem no console?",
        options: ["alert()", "console.log()", "print()", "message()"],
        answer: 1,
        explanation: "'console.log()' imprime mensagens no console do navegador."
    },
    {
        question: "Como se declara uma variável em JavaScript?",
        options: [
            "var nome = 'usuarios'",
            "let nome = 'usuarios'",
            "const nome = 'usuarios'",
            "Todas as anteriores"
        ],
        answer: 3,
        explanation: "Todas são válidas: var, let e const — cada uma com escopo diferente."
    },
    {
        question: "Qual evento é disparado ao clicar em um botão?",
        options: ["onhover", "onload", "onclick", "onsubmit"],
        answer: 2,
        explanation: "O evento 'onclick' é ativado quando o usuário clica em um elemento."
    },
    {
        question: "Qual função converte uma string em número inteiro?",
        options: ["parseInt()", "toString()", "Number()", "Math.round()"],
        answer: 0,
        explanation: "A função parseInt() converte uma string para número inteiro."
    },
    {
        question: "Qual estrutura é usada para repetir um bloco de código?",
        options: ["if", "switch", "loop", "for"],
        answer: 3,
        explanation: "A estrutura 'for' executa repetidamente um bloco de código."
    }
];

let current = 0;
let score = 0;
let username = "";
let isAnswerSelected = false;

const TIME_PER_QUESTION = 15;
let timeLeft = TIME_PER_QUESTION;
let timerInterval = null;
let autoNextTimeout = null;

// Sons via WebAudio
const audioCtx = (typeof AudioContext !== 'undefined') ? new AudioContext() : null;
let soundsMuted = false;

function playTone(freq, duration = 0.12, type = 'sine') {
    if (!audioCtx || soundsMuted) return;
    const o = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    o.type = type;
    o.frequency.value = freq;
    o.connect(g);
    g.connect(audioCtx.destination);
    g.gain.setValueAtTime(0.0001, audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.2, audioCtx.currentTime + 0.01);
    o.start();
    g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);
    o.stop(audioCtx.currentTime + duration + 0.02);
}

function playCorrectSound() { playTone(880, 0.12, 'sine'); }
function playWrongSound() { playTone(220, 0.20, 'sawtooth'); }
function playNextSound() { playTone(440, 0.07, 'triangle'); }

// Trompete de vitória
function playVictorySound() {
    if (!audioCtx || soundsMuted) return;
    const notes = [523, 659, 784, 1046];
    let delay = 0;
    notes.forEach(freq => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.type = "square";
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.001, audioCtx.currentTime + delay);
        gain.gain.exponentialRampToValueAtTime(0.25, audioCtx.currentTime + delay + 0.05);
        osc.start(audioCtx.currentTime + delay);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + delay + 0.4);
        osc.stop(audioCtx.currentTime + delay + 0.5);
        delay += 0.45;
    });
}

function showMessage(msg) {
    const msgContainer = document.getElementById("start-screen");
    let errorEl = document.getElementById("error-msg");
    if (!errorEl) {
        errorEl = document.createElement("p");
        errorEl.id = "error-msg";
        errorEl.style.color = 'red';
        errorEl.style.marginTop = '10px';
        errorEl.style.textAlign = 'center';
        msgContainer.appendChild(errorEl);
    }
    errorEl.textContent = msg;
    setTimeout(() => errorEl.textContent = '', 3000);
}

function updateProgress() {
    const progressBar = document.getElementById("progress-bar");
    const percent = ((current) / questions.length) * 100;
    progressBar.style.width = `${percent}%`;
}

// Temporizador
function startTimer() {
    stopTimer();
    timeLeft = TIME_PER_QUESTION;
    timerInterval = setInterval(() => {
        timeLeft--;
        if (timeLeft <= 0) {
            stopTimer();
            handleTimeout();
        }
    }, 1000);
}

function stopTimer() {
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
    if (autoNextTimeout) {
        clearTimeout(autoNextTimeout);
        autoNextTimeout = null;
    }
}

// Início do quiz
function startQuiz() {
    username = document.getElementById("username").value.trim();
    if (username.length < 2) return showMessage("Por favor, digite um nome válido.");

    document.getElementById("start-screen").style.display = "none";
    document.getElementById("quiz-screen").style.display = "block";

    current = 0;
    score = 0;
    showQuestion();
}

// Exibe pergunta
function showQuestion() {
    stopTimer();
    isAnswerSelected = false;
    const q = questions[current];
    const container = document.getElementById("question-container");
    const nextBtn = document.getElementById("next-btn");

    container.innerHTML = `<div class="question"><h3>${q.question}</h3></div>`;
    const options = document.createElement("div");
    options.className = "options";

    q.options.forEach((opt, i) => {
        const label = document.createElement("label");
        label.innerHTML = `<input type="radio" name="option" value="${i}"> <span>${opt}</span>`;
        label.onclick = () => {
            nextBtn.disabled = false;
            isAnswerSelected = true;
        };
        options.appendChild(label);
    });

    container.appendChild(options);
    nextBtn.disabled = true;
    updateProgress();
    startTimer();
}

// Feedback e explicação
function showFeedbackForSelection(selectedValue, selectedLabel) {
    const correctIndex = questions[current].answer;
    const isCorrect = selectedValue === correctIndex;
    const correctLabel = document.querySelector(`.options label:nth-child(${correctIndex + 1})`);

    if (isCorrect) playCorrectSound(); else playWrongSound();

    if (correctLabel) correctLabel.classList.add('correct');
    if (!isCorrect && selectedLabel) selectedLabel.classList.add('incorrect');

    const explanationText = questions[current].explanation || "";
    let expEl = document.getElementById('explanation-box');
    if (!expEl) {
        expEl = document.createElement('div');
        expEl.id = 'explanation-box';
        expEl.style.marginTop = '10px';
        expEl.style.color = '#ddd';
        document.getElementById('question-container').appendChild(expEl);
    }
    expEl.textContent = explanationText;
}

// Próxima questão
function nextQuestion() {
    const selected = document.querySelector('input[name="option"]:checked');
    if (!selected) return;

    const selectedValue = parseInt(selected.value);
    const selectedLabel = selected.closest('label');
    const correctIndex = questions[current].answer;
    const isCorrect = selectedValue === correctIndex;

    if (isCorrect) score++;
    showFeedbackForSelection(selectedValue, selectedLabel);
    stopTimer();

    autoNextTimeout = setTimeout(() => {
        playNextSound();
        current++;
        if (current < questions.length) showQuestion();
        else showResult();
    }, 1500);
}

function handleTimeout() {
    playWrongSound();
    const correctIndex = questions[current].answer;
    const correctLabel = document.querySelector(`.options label:nth-child(${correctIndex + 1})`);
    if (correctLabel) correctLabel.classList.add('correct');
    const expEl = document.createElement('div');
    expEl.id = 'explanation-box';
    expEl.style.marginTop = '10px';
    expEl.style.color = '#ddd';
    expEl.textContent = "Tempo esgotado. A resposta correta foi destacada.";
    document.getElementById('question-container').appendChild(expEl);

    autoNextTimeout = setTimeout(() => {
        playNextSound();
        current++;
        if (current < questions.length) showQuestion();
        else showResult();
    }, 1500);
}

// Resultado final com gráfico e som
function showResult() {
    stopTimer();
    document.getElementById("quiz-screen").style.display = "none";
    document.getElementById("result-screen").style.display = "block";

    const total = questions.length;
    const errors = total - score;
    const percent = Math.round((score / total) * 100);

    playVictorySound();

    document.getElementById("score-summary").textContent =
        `${username}, você acertou ${score} de ${total} questões (${percent}%)`;

    let message = "";
    if (percent === 100) message = "🏆 Perfeito! Você é um mestre!";
    else if (percent >= 80) message = "Excelente! Domínio impressionante.";
    else if (percent >= 50) message = "Bom desempenho! Continue praticando.";
    else message = "Não desista! O aprendizado vem com a prática.";
    document.getElementById("feedback-message").textContent = message;

    // aguarda 200ms para garantir renderização
    setTimeout(() => {
        const ctx = document.getElementById("result-chart");
        if (!ctx) return;
        new Chart(ctx, {
            type: "doughnut",
            data: {
                labels: ["Acertos", "Erros"],
                datasets: [{
                    data: [score, errors],
                    backgroundColor: ["#50fa7b", "#ff5555"],
                    borderColor: ["#151517", "#151517"],
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                cutout: "65%",
                plugins: {
                    legend: { labels: { color: "#f0f0f0", font: { size: 14 } } },
                    tooltip: {
                        callbacks: {
                            label: ctx => `${ctx.label}: ${ctx.parsed} questões`
                        }
                    }
                }
            }
        });
    }, 200);
}


// Reiniciar quiz
function restartQuiz() {
    stopTimer();
    current = 0;
    score = 0;
    username = "";
    document.getElementById("result-screen").style.display = "none";
    document.getElementById("start-screen").style.display = "block";
    document.getElementById("username").value = "";
}

document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('next-btn').onclick = nextQuestion;
    const restartBtn = document.getElementById('restart-btn');
    if (restartBtn) restartBtn.onclick = restartQuiz;
});
