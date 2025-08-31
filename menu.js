// Variables y constantes
const usuariosRegistrados = cargarUsuarios(); // Cargar usuarios desde localStorage o usar predefinidos

let usuarioActual = null;
let sesionActiva = false;
let intentosFallidos = 0;
const MAX_INTENTOS = 3;

// Función para mostrar recibo
function mostrarRecibo(mensaje) {
    document.getElementById('receipt').textContent = mensaje;
}

// Función para cargar usuarios desde localStorage (simulando un archivo JSON)
function cargarUsuarios() {
    const usuariosGuardados = localStorage.getItem('usuariosRegistrados');
    if (usuariosGuardados) {
        try {
            return JSON.parse(usuariosGuardados);
        } catch (e) {
            console.error("Error al parsear usuarios desde localStorage:", e);
            // Si hay un error, retornar usuarios predefinidos o un array vacío
            return [
                { usuario: "admin", pin: "1234", saldo: 5000 },
                { usuario: "usuario1", pin: "4321", saldo: 2500 }
            ];
        }
    } else {
        // Usuarios predefinidos si no hay nada en localStorage
        return [
            { usuario: "admin", pin: "1234", saldo: 5000 },
            { usuario: "usuario1", pin: "4321", saldo: 2500 }
        ];
    }
}

// Función para guardar usuarios en localStorage (simulando un archivo JSON)
function guardarUsuarios() {
    localStorage.setItem('usuariosRegistrados', JSON.stringify(usuariosRegistrados));
}

// Funciones para mostrar/ocultar formularios (sin cambios relevantes para JSON)
function showForm(formId) {
    document.getElementById('form-container').style.display = 'block';
    document.getElementById('login-form').style.display = 'none';
    document.getElementById('register-form').style.display = 'none';
    document.getElementById('deposit-form').style.display = 'none';
    document.getElementById('withdraw-form').style.display = 'none';
    document.getElementById(formId).style.display = 'block';
    mostrarRecibo(''); // Limpiar recibo al mostrar un formulario
}

function hideForms() {
    document.getElementById('form-container').style.display = 'none';
    document.getElementById('login-form').style.display = 'none';
    document.getElementById('register-form').style.display = 'none';
    document.getElementById('deposit-form').style.display = 'none';
    document.getElementById('withdraw-form').style.display = 'none';
    mostrarRecibo(''); // Limpiar recibo al ocultar formularios
    // Restaurar botones iniciales si no hay sesión activa
    if (!sesionActiva) {
        document.getElementById('Cajero-actions').innerHTML = `
            <button onclick="showLoginInputs()">Ingresar</button>
            <button onclick="showRegisterInputs()">Registrarse</button>
        `;
    }
}

function showLoginInputs() {
    showForm('login-form');
    document.getElementById('login-username').value = '';
    document.getElementById('login-pin').value = '';
}

function showRegisterInputs() {
    showForm('register-form');
    document.getElementById('register-username').value = '';
    document.getElementById('register-pin').value = '';
    document.getElementById('register-saldo').value = '';
}

function showDepositInputs() {
    showForm('deposit-form');
    document.getElementById('deposit-amount').value = '';
}

function showWithdrawInputs() {
    showForm('withdraw-form');
    document.getElementById('withdraw-amount').value = '';
}

// Función de registro
function performRegister() {
    let nuevoUsername = document.getElementById('register-username').value;
    let nuevoPin = document.getElementById('register-pin').value;
    let saldoInicial = parseFloat(document.getElementById('register-saldo').value);

    if (nuevoUsername.trim() === "") {
        alert("Nombre de usuario no válido.");
        return;
    }
    if (usuariosRegistrados.some(u => u.usuario === nuevoUsername)) {
        alert("El nombre de usuario ya existe. Por favor, elija otro.");
        return;
    }
    if (nuevoPin.length !== 4 || isNaN(nuevoPin)) {
        alert("PIN no válido. Debe ser de 4 dígitos numéricos.");
        return;
    }
    if (isNaN(saldoInicial) || saldoInicial < 0) {
        alert("Saldo inicial no válido.");
        return;
    }

    const nuevoUsuario = {
        usuario: nuevoUsername,
        pin: nuevoPin,
        saldo: saldoInicial
    };
    usuariosRegistrados.push(nuevoUsuario);
    guardarUsuarios(); // Guardar los usuarios actualizados en localStorage
    mostrarRecibo(`Usuario "${nuevoUsername}" registrado exitosamente con saldo inicial de $${saldoInicial}.`);
    alert(`Usuario "${nuevoUsername}" registrado exitosamente.`);
    hideForms();
}

// Función de login
function performLogin() {
    if (sesionActiva) {
        alert("Ya hay una sesión activa");
        return;
    }

    let username = document.getElementById('login-username').value;
    let pin = document.getElementById('login-pin').value;

    // Validar credenciales
    const usuario = usuariosRegistrados.find(u => u.usuario === username && u.pin === pin);

    if (usuario) {
        usuarioActual = usuario;
        sesionActiva = true;
        intentosFallidos = 0;
        localStorage.setItem('sesionActiva', 'true'); // Guardar estado de sesión
        localStorage.setItem('usuarioActual', JSON.stringify(usuarioActual)); // Guardar usuario actual
        mostrarRecibo(`Bienvenido, ${usuarioActual.usuario}\nSaldo actual: $${usuarioActual.saldo}`);
        mostrarMenuPrincipal();
        hideForms(); // Ocultar formulario de login
    } else {
        intentosFallidos++;
        if (intentosFallidos >= MAX_INTENTOS) {
            alert("Demasiados intentos fallidos. Acceso bloqueado.");
            document.getElementById('Cajero-actions').innerHTML = '<p>Cuenta bloqueada. Contacte al servicio al cliente.</p>';
            localStorage.removeItem('sesionActiva'); // Limpiar sesión si se bloquea
            localStorage.removeItem('usuarioActual');
            hideForms(); // Ocultar formularios
        } else {
            alert(`Credenciales incorrectas. Intento ${intentosFallidos} de ${MAX_INTENTOS}.`);
            document.getElementById('login-pin').value = ''; // Limpiar PIN para reintento
        }
    }
}

// Función para mostrar el menú principal
function mostrarMenuPrincipal() {
    document.getElementById('Cajero-actions').innerHTML = `
        <button onclick="consultarSaldo()">Consultar Saldo</button>
        <button onclick="showDepositInputs()">Realizar Depósito</button>
        <button onclick="showWithdrawInputs()">Realizar Retiro</button>
        <button onclick="cerrarSesion()">Cerrar Sesión</button>
    `;
}

// Función para consultar saldo
function consultarSaldo() {
    mostrarRecibo(`Saldo actual: $${usuarioActual.saldo}`);
}

// Función para realizar depósito
function performDeposit() {
    let monto = parseFloat(document.getElementById('deposit-amount').value);

    if (isNaN(monto) || monto <= 0) {
        alert("Monto no válido");
        return;
    }

    usuarioActual.saldo += monto;
    guardarUsuarios(); // Guardar usuarios actualizados en localStorage
    localStorage.setItem('usuarioActual', JSON.stringify(usuarioActual)); // Actualizar usuario actual
    mostrarRecibo(`Depósito exitoso\nMonto depositado: $${monto}\nNuevo saldo: $${usuarioActual.saldo}`);
    hideForms(); // Ocultar formulario de depósito
}

// Función para realizar retiro
function performWithdraw() {
    let monto = parseFloat(document.getElementById('withdraw-amount').value);

    if (isNaN(monto) || monto <= 0) {
        alert("Monto no válido");
        return;
    }

    if (monto > usuarioActual.saldo) {
        alert("Fondos insuficientes");
        return;
    }

    usuarioActual.saldo -= monto;
    guardarUsuarios(); // Guardar usuarios actualizados en localStorage
    localStorage.setItem('usuarioActual', JSON.stringify(usuarioActual)); // Actualizar usuario actual
    mostrarRecibo(`Retiro exitoso\nMonto retirado: $${monto}\nNuevo saldo: $${usuarioActual.saldo}`);
    hideForms(); // Ocultar formulario de retiro
}

// Función para cerrar sesión
function cerrarSesion() {
    if (confirm("¿Está seguro que desea cerrar la sesión?")) {
        mostrarRecibo(`Gracias por utilizar nuestros servicios\nNombre: ${usuarioActual.usuario}\nSaldo final: $${usuarioActual.saldo}`);
        usuarioActual = null;
        sesionActiva = false;
        localStorage.removeItem('sesionActiva'); // Eliminar estado de sesión
        localStorage.removeItem('usuarioActual'); // Eliminar usuario actual
        document.getElementById('Cajero-actions').innerHTML = `<button onclick="showLoginInputs()">Ingresar</button>
        <button onclick="showRegisterInputs()">Registrarse</button>`;
        hideForms(); // Asegurarse de que los formularios estén ocultos
    }
}

// Función para inicializar la aplicación al cargar la página
function inicializarCajero() {
    const sesionGuardada = localStorage.getItem('sesionActiva');
    const usuarioGuardado = localStorage.getItem('usuarioActual');

    if (sesionGuardada === 'true' && usuarioGuardado) {
        try {
            usuarioActual = JSON.parse(usuarioGuardado);
            sesionActiva = true;
            mostrarRecibo(`Bienvenido de nuevo, ${usuarioActual.usuario}\nSaldo actual: $${usuarioActual.saldo}`);
            mostrarMenuPrincipal();
        } catch (e) {
            console.error("Error al parsear usuario actual desde localStorage:", e);
            // Si hay un error, resetear la sesión
            localStorage.removeItem('sesionActiva');
            localStorage.removeItem('usuarioActual');
            document.getElementById('Cajero-actions').innerHTML =
                `<button onclick="showLoginInputs()">Ingresar</button>
                <button onclick="showRegisterInputs()">Registrarse</button>`;
        }
    } else {
        document.getElementById('Cajero-actions').innerHTML =
            `<button onclick="showLoginInputs()">Ingresar</button>
            <button onclick="showRegisterInputs()">Registrarse</button>`;
    }
}

// Llamar a la función de inicialización cuando el DOM esté cargado
document.addEventListener('DOMContentLoaded', inicializarCajero);
