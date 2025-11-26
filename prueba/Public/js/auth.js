
// Lógica de autenticación para login y gestión de sesiones
document.addEventListener('DOMContentLoaded', function() {
    console.log('Sistema de autenticación cargada');
    
    // Verificar si hay una sesión activa (con delay para evitar el warning)
    setTimeout(() => {
        verificarSesionActiva();
    }, 100);
    
    // Configurar formulario de login
    setupLoginForm();
    
    // Configurar toggle de contraseña
    setupTogglePassword();
    
    // Configurar login social (simulado)
    setupLoginSocial();
});

// Verificar si hay una sesión activa (CORREGIDO)
function verificarSesionActiva() {
    const token = localStorage.getItem('fitlife_token');
    const userData = localStorage.getItem('fitlife_user');
    
    if (token && userData) {
        // Verificar si el token ha expirado
        try {
            const user = JSON.parse(userData);
            const tokenParts = token.split('.');
            if (tokenParts.length === 3) {
                const payload = JSON.parse(atob(tokenParts[1]));
                
                // Verificar expiración del token
                if (payload.exp && payload.exp < Date.now() / 1000) {
                    console.log('Token expirado, cerrando sesión');
                    cerrarSesion();
                    return;
                }
            }
            
            // Si hay sesión activa y estamos en login, redirigir al dashboard
            // Solo redirigir si estamos específicamente en la página de login
            if (window.location.pathname.includes('login.php') || 
                window.location.pathname.endsWith('login.php') ||
                window.location.href.includes('login.php')) {
                
                console.log('Usuario ya autenticado, redirigiendo a mi-cuenta.php');
                // Usar timeout para evitar el warning de Chrome
                setTimeout(() => {
                    window.location.href = 'mi-cuenta.php';
                }, 500);
            }
        } catch (error) {
            console.error('Error verificando sesión:', error);
            // Si hay error al parsear, limpiar sesión corrupta
            cerrarSesion();
        }
    } else {
        // Si no hay sesión y estamos en página protegida, redirigir a login
        const paginasProtegidas = ['mi-cuenta.php', 'mis-reservas.php', 'editar-perfil.php'];
        const currentPage = window.location.pathname.split('/').pop();
        
        if (paginasProtegidas.includes(currentPage)) {
            console.log('No autenticado, redirigiendo a login');
            setTimeout(() => {
                window.location.href = 'login.php?error=no_autenticado';
            }, 500);
        }
    }
}

// Configurar formulario de login (CORREGIDO)
function setupLoginForm() {
    const formulario = document.getElementById('formLogin');
    const btnLogin = document.getElementById('btnLogin');
    
    if (!formulario) return;
    
    const spinner = btnLogin?.querySelector('.spinner-border');
    
    formulario.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        if (!formulario.checkValidity()) {
            e.stopPropagation();
            formulario.classList.add('was-validated');
            return;
        }
        
        // Mostrar loading
        btnLogin.disabled = true;
        if (spinner) spinner.classList.remove('d-none');
        
        try {
            const formData = new FormData(formulario);
            const resultado = await iniciarSesion(formData);
            
            if (resultado.success) {
                // Guardar sesión
                guardarSesionUsuario(resultado.user, resultado.token);
                
                mostrarNotificacion(`¡Bienvenido ${resultado.user.nombre}!`, 'success');
                
                // Redirigir después de 1 segundo (con timeout para evitar warning)
                setTimeout(() => {
                    window.location.href = 'mi-cuenta.php';
                }, 1000);
            } else {
                throw new Error(resultado.message || 'Error en el login');
            }
            
        } catch (error) {
            mostrarNotificacion('Error: ' + error.message, 'error');
            btnLogin.disabled = false;
            if (spinner) spinner.classList.add('d-none');
        }
    });
}

// Configurar toggle de visibilidad de contraseña
function setupTogglePassword() {
    const toggleBtn = document.getElementById('togglePassword');
    const passwordInput = document.getElementById('password');
    
    if (!toggleBtn || !passwordInput) return;
    
    toggleBtn.addEventListener('click', function() {
        const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
        passwordInput.setAttribute('type', type);
        
        // Cambiar icono
        const icon = this.querySelector('i');
        if (icon) {
            icon.className = type === 'password' ? 'bi bi-eye' : 'bi bi-eye-slash';
        }
    });
}

// Función para mostrar notificaciones (agregada si no existe)
function mostrarNotificacion(message, type = 'info') {
    // Si ya existe una función global de notificaciones, usar esa
    if (typeof FitLife !== 'undefined' && FitLife.showNotification) {
        FitLife.showNotification(message, type);
        return;
    }
    
    // Si no, crear notificación básica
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

// Configurar login social (simulado)
function setupLoginSocial() {
    // Estos serían manejadores reales para OAuth2
    window.loginConGoogle = function() {
        mostrarNotificacion('Iniciando sesión con Google...', 'info');
        // En producción, aquí redirigirías a Google OAuth
        setTimeout(() => {
            mostrarNotificacion('Funcionalidad de Google Login en desarrollo', 'warning');
        }, 1000);
    };
    
    window.loginConFacebook = function() {
        mostrarNotificacion('Iniciando sesión con Facebook...', 'info');
        // En producción, aquí redirigirías a Facebook OAuth
        setTimeout(() => {
            mostrarNotificacion('Funcionalidad de Facebook Login en desarrollo', 'warning');
        }, 1000);
    };
}

// Simular inicio de sesión
async function iniciarSesion(formData) {
    try {
        const datos = {
            email: formData.get('email'),
            password: formData.get('password')
        };

        const response = await fetch('../api/auth.php?action=login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(datos)
        });

        const resultado = await response.json();

        if (resultado.success) {
            return resultado;
        } else {
            throw new Error(resultado.message);
        }
    } catch (error) {
        throw new Error('Error de conexión: ' + error.message);
    }
}

// Generar token JWT simulado
function generarToken(user) {
    // En producción, esto lo generaría tu backend
    const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
    const payload = btoa(JSON.stringify({
        userId: user.id,
        email: user.email,
        rol: user.rol,
        exp: Date.now() + (24 * 60 * 60 * 1000) // 24 horas
    }));
    const signature = btoa('fitlife_club_secret_' + Date.now());
    
    return `${header}.${payload}.${signature}`;
}

// Guardar sesión del usuario
function guardarSesionUsuario(user, token) {
    localStorage.setItem('fitlife_token', token);
    localStorage.setItem('fitlife_user', JSON.stringify(user));
    
    // También guardar en sessionStorage para mayor seguridad
    sessionStorage.setItem('fitlife_session', 'active');
    
    // Establecer cookie (opcional)
    document.cookie = `fitlife_auth=${token}; path=/; max-age=86400`; // 24 horas
}

// Cerrar sesión
function cerrarSesion() {
    localStorage.removeItem('fitlife_token');
    localStorage.removeItem('fitlife_user');
    sessionStorage.removeItem('fitlife_session');
    document.cookie = 'fitlife_auth=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
    
    mostrarNotificacion('Sesión cerrada correctamente', 'info');
    
    // Redirigir al login después de 1 segundo
    setTimeout(() => {
        window.location.href = 'login.php';
    }, 1000);
}

// Verificar autenticación en páginas protegidas
function verificarAutenticacion() {
    const token = localStorage.getItem('fitlife_token');
    const userData = localStorage.getItem('fitlife_user');
    
    if (!token || !userData) {
        setTimeout(() => {
            window.location.href = 'login.php?error=no_autenticado';
        }, 500);
        return null;
    }
    
    try {
        const user = JSON.parse(userData);
        return user;
    } catch (error) {
        cerrarSesion();
        return null;
    }
}

// Obtener datos del usuario actual
function obtenerUsuarioActual() {
    const userData = localStorage.getItem('fitlife_user');
    if (!userData) return null;
    
    try {
        return JSON.parse(userData);
    } catch (error) {
        return null;
    }
}

// Verificar si el usuario es administrador
function esAdministrador() {
    const user = obtenerUsuarioActual();
    return user && user.rol === 'admin';
}

// Gestor de autenticación
const AuthManager = {
    // Iniciar sesión
    login: async function(email, password) {
        const formData = new FormData();
        formData.append('email', email);
        formData.append('password', password);
        return await iniciarSesion(formData);
    },
    
    // Cerrar sesión
    logout: function() {
        cerrarSesion();
    },
    
    // Verificar estado de autenticación
    isAuthenticated: function() {
        return !!localStorage.getItem('fitlife_token');
    },
    
    // Obtener token
    getToken: function() {
        return localStorage.getItem('fitlife_token');
    },
    
    // Obtener usuario
    getUser: function() {
        return obtenerUsuarioActual();
    },
    
    // Verificar permisos de administrador
    isAdmin: function() {
        return esAdministrador();
    },
    
    // Renovar token (simulado)
    renovarToken: async function() {
        return new Promise((resolve) => {
            setTimeout(() => {
                const nuevoToken = generarToken(obtenerUsuarioActual());
                localStorage.setItem('fitlife_token', nuevoToken);
                resolve(nuevoToken);
            }, 500);
        });
    }
};

// Exportar para uso global
window.AuthManager = AuthManager;
window.cerrarSesion = cerrarSesion;
window.mostrarNotificacion = mostrarNotificacion;