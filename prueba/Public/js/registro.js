// Versión independiente de registro.js
function mostrarNotificacion(message, type = 'info') {
    const alertClass = {
        'success': 'alert-success',
        'error': 'alert-danger',
        'warning': 'alert-warning',
        'info': 'alert-info'
    }[type] || 'alert-info';

    const alertDiv = document.createElement('div');
    alertDiv.className = `alert ${alertClass} alert-dismissible fade show position-fixed`;
    alertDiv.style.cssText = 'top: 20px; right: 20px; z-index: 1050; min-width: 300px;';
    alertDiv.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    
    document.body.appendChild(alertDiv);
    
    setTimeout(() => {
        if (alertDiv.parentNode) {
            alertDiv.remove();
        }
    }, 5000);
}

// Lógica específica para el registro de usuarios
document.addEventListener('DOMContentLoaded', function() {
    console.log('Página de registro cargada');
    
    // Configurar validación personalizada
    setupValidacionPersonalizada();
    
    // Configurar tarjetas de membresía
    setupMembresiaCards();
    
    // Configurar verificación de contraseña
    setupVerificacionPassword();
    
    // Configurar envío del formulario
    setupEnvioFormulario();
});

// Configurar validación personalizada
function setupValidacionPersonalizada() {
    const formulario = document.getElementById('formRegistro');
    
    // Validación de edad mínima (18 años)
    const fechaNacimiento = document.getElementById('fecha_nacimiento');
    fechaNacimiento.addEventListener('change', function() {
        const fecha = new Date(this.value);
        const hoy = new Date();
        const edad = hoy.getFullYear() - fecha.getFullYear();
        const mes = hoy.getMonth() - fecha.getMonth();
        
        if (mes < 0 || (mes === 0 && hoy.getDate() < fecha.getDate())) {
            edad--;
        }
        
        if (edad < 18) {
            this.setCustomValidity('Debes ser mayor de 18 años para registrarte.');
        } else {
            this.setCustomValidity('');
        }
    });
}

// Configurar tarjetas de membresía
function setupMembresiaCards() {
    const cards = document.querySelectorAll('.membership-card');
    
    cards.forEach(card => {
        const radio = card.querySelector('input[type="radio"]');
        
        card.addEventListener('click', function(e) {
            if (!e.target.closest('input')) {
                radio.checked = true;
                actualizarSeleccionMembresia();
            }
        });
        
        radio.addEventListener('change', function() {
            actualizarSeleccionMembresia();
        });
    });
    
    // Selección inicial
    actualizarSeleccionMembresia();
}

// Actualizar visualización de membresía seleccionada
function actualizarSeleccionMembresia() {
    const cards = document.querySelectorAll('.membership-card');
    
    cards.forEach(card => {
        const radio = card.querySelector('input[type="radio"]');
        
        if (radio.checked) {
            card.classList.add('selected');
            card.style.borderColor = '#0066cc';
            card.style.boxShadow = '0 4px 15px rgba(0, 102, 204, 0.2)';
        } else {
            card.classList.remove('selected');
            card.style.borderColor = '';
            card.style.boxShadow = '';
        }
    });
}

// Configurar verificación de contraseña
function setupVerificacionPassword() {
    const password = document.getElementById('password');
    const confirmPassword = document.getElementById('confirm_password');
    
    function validarPassword() {
        if (password.value !== confirmPassword.value) {
            confirmPassword.setCustomValidity('Las contraseñas no coinciden.');
        } else {
            confirmPassword.setCustomValidity('');
        }
    }
    
    password.addEventListener('input', validarPassword);
    confirmPassword.addEventListener('input', validarPassword);
}

// Configurar envío del formulario
function setupEnvioFormulario() {
    const formulario = document.getElementById('formRegistro');
    const btnRegistro = document.getElementById('btnRegistro');
    const spinner = btnRegistro.querySelector('.spinner-border');
    
    formulario.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        if (!formulario.checkValidity()) {
            e.stopPropagation();
            formulario.classList.add('was-validated');
            return;
        }
        
        // Mostrar loading
        btnRegistro.disabled = true;
        spinner.classList.remove('d-none');
        
        try {
            // Enviar datos al servidor
            await enviarDatosRegistro(new FormData(formulario));
            
            // Éxito
            mostrarNotificacion('¡Registro exitoso! Bienvenido a FitLife Club.', 'success');
            
            // Redirigir después de 2 segundos
            setTimeout(() => {
                window.location.href = 'login.php?registro=exitoso';
            }, 2000);
            
        } catch (error) {
            // Error
            mostrarNotificacion('Error en el registro: ' + error.message, 'error');
            btnRegistro.disabled = false;
            spinner.classList.add('d-none');
        }
    });
}

// Función para enviar datos de registro a la API
async function enviarDatosRegistro(formData) {
    try {
        const datos = {
            nombre: formData.get('nombre'),
            apellido: formData.get('apellido'),
            email: formData.get('email'),
            password: formData.get('password'),
            telefono: formData.get('telefono'),
            fecha_nacimiento: formData.get('fecha_nacimiento'),
            genero: formData.get('genero'),
            membresia: formData.get('membresia')
        };

        console.log('Enviando datos de registro:', datos);

        // CORREGIDO: Usar auth.php en lugar de debug.php
        const response = await fetch('../api/auth.php?action=registro', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(datos)
        });

        console.log('Respuesta status:', response.status);

        // Verificar si la respuesta es JSON válido
        const responseText = await response.text();
        console.log('Respuesta texto completo:', responseText);

        let resultado;
        try {
            resultado = JSON.parse(responseText);
        } catch (e) {
            console.error('Error parseando JSON:', e);
            // Si no es JSON, podría ser un error de PHP
            if (responseText.includes('Fatal error') || responseText.includes('Parse error')) {
                throw new Error('Error interno del servidor. Revisa los logs de PHP.');
            } else {
                throw new Error('Respuesta inválida del servidor: ' + responseText.substring(0, 200));
            }
        }

        console.log('Resultado del registro:', resultado);

        if (resultado.success) {
            return resultado;
        } else {
            throw new Error(resultado.message || 'Error desconocido en el registro');
        }
    } catch (error) {
        console.error('Error en registro:', error);
        
        // Mejorar mensajes de error para el usuario
        if (error.message.includes('Failed to fetch')) {
            throw new Error('No se pudo conectar con el servidor. Verifica tu conexión.');
        } else if (error.message.includes('JSON')) {
            throw new Error('Error en la respuesta del servidor.');
        } else {
            throw error;
        }
    }
}

// Validación de fortaleza de contraseña (opcional)
function validarFortalezaPassword(password) {
    const fortaleza = {
        longitud: password.length >= 8,
        mayuscula: /[A-Z]/.test(password),
        minuscula: /[a-z]/.test(password),
        numero: /[0-9]/.test(password)
    };
    
    return fortaleza;
}

// Mostrar feedback de fortaleza de contraseña
function setupFeedbackPassword() {
    const passwordInput = document.getElementById('password');
    const feedbackDiv = document.createElement('div');
    feedbackDiv.className = 'password-feedback mt-1 small';
    passwordInput.parentNode.appendChild(feedbackDiv);
    
    passwordInput.addEventListener('input', function() {
        const fortaleza = validarFortalezaPassword(this.value);
        const criteriosCumplidos = Object.values(fortaleza).filter(Boolean).length;
        
        if (this.value.length === 0) {
            feedbackDiv.innerHTML = '';
            return;
        }
        
        let mensaje = '';
        let color = 'danger';
        
        if (criteriosCumplidos === 4) {
            mensaje = '<span class="text-success">✓ Contraseña fuerte</span>';
            color = 'success';
        } else if (criteriosCumplidos >= 2) {
            mensaje = '<span class="text-warning">⚠ Contraseña moderada</span>';
            color = 'warning';
        } else {
            mensaje = '<span class="text-danger">✗ Contraseña débil</span>';
            color = 'danger';
        }
        
        feedbackDiv.innerHTML = `
            ${mensaje}
            <div class="progress mt-1" style="height: 3px;">
                <div class="progress-bar bg-${color}" style="width: ${(criteriosCumplidos / 4) * 100}%"></div>
            </div>
        `;
    });
}

// Inicializar feedback de contraseña si existe el campo
document.addEventListener('DOMContentLoaded', function() {
    if (document.getElementById('password')) {
        setupFeedbackPassword();
    }
});