// Elementos do DOM
const inputElement = document.querySelector("#password");
const upperCaseCheckElement = document.querySelector(".uppercase-check");
const numberCheckElement = document.querySelector(".number-check");
const symbolCheckElement = document.querySelector(".symbol-check");
const indicatorBarElement = document.querySelector("#indicator-bar");
const refreshButtonElement = document.querySelector("#refresh");

// Tamanho padrão da senha no reinicio
let passwordLength = 16;

/*
 * Gera uma senha aleatória com base nas opções selecionadas
 * (maiúsculas, números, símbolos) e atualiza o campo de exibição.
 */
function generatePassword() {
    // Caracteres minúsculos sempre incluídos
    let chars = "abcdefghjklmnpqrstuvwxyz";

    const upperCaseChars = "ABCDEFGHJKLMNPQRSTUVWXYZ";
    const numberChars = "123456789";
    const symbolChars = "!@#$%&*()+";

    // Adiciona caracteres extras conforme os checkboxes marcados
    if (upperCaseCheckElement.checked){
        chars += upperCaseChars;
    }

    if (numberCheckElement.checked){
        chars += numberChars;
    }

    if (symbolCheckElement.checked){
        chars += symbolChars;
    }

    // Monta a senha caractere por caractere usando geração criptograficamente segura
    let password = "";

    for(let i = 0; i < passwordLength; i++) {
        // Usa crypto.getRandomValues() em vez de Math.random() para melhor segurança
        const randomValues = new Uint32Array(1);
        crypto.getRandomValues(randomValues);
        const randomNumber = randomValues[0] % chars.length;
        password += chars.substring(randomNumber, randomNumber + 1);
    }

    // Exibe a senha no input
    inputElement.value = password;

    // Atualiza a barra de segurança e o tamanho da fonte
    calculateDificulty();
    calculateFontSize();
}

/**
 * Calcula a "dificuldade" (força) da senha e atualiza a barra.
 * A porcentagem é baseada no tamanho + tipos de caracteres habilitados.
 */
function calculateDificulty() {
    
    // Fórmula: tamanho contribui até 25%, cada tipo de caractere soma mais
    const percentage = Math.round(
        (passwordLength / 64) * 25 + 
        (upperCaseCheckElement.checked ? 15 : 0) + 
        (numberCheckElement.checked ? 25 : 0) + 
        (symbolCheckElement.checked ? 35 : 0)
    );

    // Ajusta a largura da barra
    indicatorBarElement.style.width = `${percentage}%`;

    // Troca a cor da barra conforme a porcentagem
    if (percentage > 69) {
        indicatorBarElement.classList.remove("critical");
        indicatorBarElement.classList.remove("warning");
        indicatorBarElement.classList.add("safe");
    } else if (percentage > 50) {
        indicatorBarElement.classList.remove("critical");
        indicatorBarElement.classList.add("warning");
        indicatorBarElement.classList.remove("safe");
    } else {
        indicatorBarElement.classList.add("critical");
        indicatorBarElement.classList.remove("warning");
        indicatorBarElement.classList.remove("safe");
    }

    // Se chegar a 100%, remove o arredondamento do canto direito
    if (percentage >= 100) {
        indicatorBarElement.classList.add("completed");
    } else {
        indicatorBarElement.classList.remove("completed");
    }
}

/**
 * Ajusta o tamanho da fonte do input conforme o comprimento da senha,
 * para que senhas longas caibam no campo sem quebrar.
 */
function calculateFontSize() {
    if (passwordLength > 45) {
        inputElement.classList.remove("font-sm");
        inputElement.classList.remove("font-xs");
        inputElement.classList.add("font-xxs");
    } else if (passwordLength > 32) {
        inputElement.classList.remove("font-sm");
        inputElement.classList.add("font-xs");
        inputElement.classList.remove("font-xxs");
    } else if (passwordLength > 22) {
        inputElement.classList.add("font-sm");
        inputElement.classList.remove("font-xs");
        inputElement.classList.remove("font-xxs");
    } else {
        inputElement.classList.remove("font-sm");
        inputElement.classList.remove("font-xs");
        inputElement.classList.remove("font-xxs");
    }
}

/**
 * Copia a senha atual para a área de transferência.
 */
function copyPassword() {
    navigator.clipboard.writeText(inputElement.value);
}

/**
 * Gera uma nova senha e dispara a animação de rotação no botão refresh.
 * O truque do offsetWidth força o navegador a reiniciar a animação.
 */
function refreshPassword() {
    generatePassword();

    // Remove e re-adiciona a classe para reiniciar a animação
    refreshButtonElement.classList.remove("is-spinning");
    void refreshButtonElement.offsetWidth;
    refreshButtonElement.classList.add("is-spinning");
}

// ============================
// Eventos
// ============================

// Slider de tamanho da senha
const passwordLengthElement = document.querySelector("#password-length");
passwordLengthElement.addEventListener("input", function() {
    passwordLength = Number(passwordLengthElement.value);
    document.querySelector("#password-length-text").innerText = passwordLength;

    generatePassword();
});

// Checkboxes de tipos de caracteres
upperCaseCheckElement.addEventListener("click", generatePassword);
numberCheckElement.addEventListener("click", generatePassword);
symbolCheckElement.addEventListener("click", generatePassword);

// Botões de copiar (ícone e botão principal)
document.querySelector("#copy-1").addEventListener("click", copyPassword);
document.querySelector("#copy-2").addEventListener("click", copyPassword);

// Botão de atualizar senha
refreshButtonElement.addEventListener("click", refreshPassword);

// Gera a primeira senha ao carregar a página
generatePassword();